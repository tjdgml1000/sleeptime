/*
 * SleepTime — core sleep-cycle calculation (no DOM, no network).
 * Classic script: exposes window.SleepTimeCore in the browser and
 * module.exports in Node (used by tests/).
 *
 * Rules (see income-engine/06-10_콘텐츠자산_1주차.md #6-B):
 *   CYCLE_MIN = 90, FALL_ASLEEP_MIN = 15
 *   "지금 잠들면"  → wake = now + 15 + 90 * {4, 5, 6}   (4·5·6주기 순)
 *   "이때 일어나려면" → bed  = wake - (15 + 90 * {6, 5, 4})  (6·5·4주기 순 = 이른 순)
 * All arithmetic is minute-based calendar math in local time, so midnight,
 * month-end and year-end rollovers are handled by the Date constructor.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (typeof window !== 'undefined') {
    root.SleepTimeCore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CYCLE_MIN = 90;
  var FALL_ASLEEP_MIN = 15;
  var WAKE_CYCLES = [4, 5, 6];
  var BED_CYCLES = [6, 5, 4];
  var RECOMMENDED_CYCLES = 5;
  var MINUTES_PER_DAY = 24 * 60;

  /** Seconds and milliseconds are dropped: 22:00:59.999 behaves as 22:00. */
  function floorToMinute(date) {
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      date.getHours(),
      date.getMinutes(),
      0,
      0
    );
  }

  /** Local-time calendar addition (handles hour overflow → day/month/year). */
  function addMinutes(date, minutes) {
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      date.getHours(),
      date.getMinutes() + minutes,
      0,
      0
    );
  }

  /** Time spent in bed per cycle count: 15 min to fall asleep + 90 min per cycle. */
  function minutesInBedFor(cycles) {
    return FALL_ASLEEP_MIN + CYCLE_MIN * cycles;
  }

  /** Expected sleep time (excludes the 15 min it takes to fall asleep). */
  function sleepMinutesFor(cycles) {
    return CYCLE_MIN * cycles;
  }

  /**
   * Mode A — "지금 잠들면"
   * @param {Date} now
   * @returns {{cycles:number, minutes:number, sleepMinutes:number, time:Date, recommended:boolean}[]}
   *          ordered 4 → 5 → 6 cycles (earliest wake first).
   */
  function wakeTimes(now) {
    var base = floorToMinute(now);
    return WAKE_CYCLES.map(function (cycles) {
      var minutes = minutesInBedFor(cycles);
      return {
        cycles: cycles,
        minutes: minutes,
        sleepMinutes: sleepMinutesFor(cycles),
        time: addMinutes(base, minutes),
        recommended: cycles === RECOMMENDED_CYCLES
      };
    });
  }

  /**
   * Mode B — "이때 일어나려면"
   * @param {Date} wake target wake-up Date (already on its calendar day)
   * @returns {{cycles:number, minutes:number, sleepMinutes:number, time:Date, recommended:boolean}[]}
   *          ordered 6 → 5 → 4 cycles (earliest bedtime first).
   */
  function bedTimes(wake) {
    var base = floorToMinute(wake);
    return BED_CYCLES.map(function (cycles) {
      var minutes = minutesInBedFor(cycles);
      return {
        cycles: cycles,
        minutes: minutes,
        sleepMinutes: sleepMinutesFor(cycles),
        time: addMinutes(base, -minutes),
        recommended: cycles === RECOMMENDED_CYCLES
      };
    });
  }

  /** Marks bed candidates that are already in the past relative to `now`. */
  function annotatePast(items, now) {
    var t = now.getTime();
    return items.map(function (item) {
      item.isPast = item.time.getTime() < t;
      return item;
    });
  }

  /** Calendar-day difference: target − reference, in whole days (-1, 0, +1 …). */
  function dayOffset(target, reference) {
    var a = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
    var b = Date.UTC(reference.getFullYear(), reference.getMonth(), reference.getDate());
    return Math.round((a - b) / (24 * 60 * 60 * 1000));
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  /**
   * Time of day.
   *   hour12 = false → "06:15", "23:55"   (Korean default)
   *   hour12 = true  → "6:15 AM", "12:00 AM", "12:00 PM"  (English default)
   */
  function formatTime(date, lang, hour12) {
    var h = date.getHours();
    var m = date.getMinutes();
    if (hour12) {
      var suffix = h < 12 ? 'AM' : 'PM';
      var h12 = h % 12;
      if (h12 === 0) h12 = 12;
      return h12 + ':' + pad2(m) + ' ' + suffix;
    }
    return pad2(h) + ':' + pad2(m);
  }

  /** "7시간 45분" / "7 hr 45 min" */
  function formatDuration(minutes, lang) {
    var h = Math.floor(minutes / 60);
    var m = minutes % 60;
    if (lang === 'ko') {
      if (h && m) return h + '시간 ' + m + '분';
      if (h) return h + '시간';
      return m + '분';
    }
    if (h && m) return h + ' hr ' + m + ' min';
    if (h) return h + ' hr';
    return m + ' min';
  }

  /** "07:00" / "7:05" → {hours, minutes}; invalid → null. */
  function parseTimeInput(value) {
    var match = /^(\d{1,2}):(\d{2})$/.exec(String(value == null ? '' : value).trim());
    if (!match) return null;
    var hours = parseInt(match[1], 10);
    var minutes = parseInt(match[2], 10);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
    return { hours: hours, minutes: minutes };
  }

  /** A Date on `date`'s calendar day at hours:minutes. */
  function atTime(date, hours, minutes) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes, 0, 0);
  }

  /**
   * Next moment the clock shows hours:minutes: today if still ahead of `now`,
   * otherwise tomorrow. (Equal to now counts as passed → tomorrow.)
   */
  function nextOccurrence(now, hours, minutes) {
    var candidate = atTime(now, hours, minutes);
    if (candidate.getTime() <= now.getTime()) {
      candidate = addMinutes(candidate, MINUTES_PER_DAY);
    }
    return candidate;
  }

  return Object.freeze({
    CYCLE_MIN: CYCLE_MIN,
    FALL_ASLEEP_MIN: FALL_ASLEEP_MIN,
    WAKE_CYCLES: WAKE_CYCLES,
    BED_CYCLES: BED_CYCLES,
    RECOMMENDED_CYCLES: RECOMMENDED_CYCLES,
    floorToMinute: floorToMinute,
    addMinutes: addMinutes,
    minutesInBedFor: minutesInBedFor,
    sleepMinutesFor: sleepMinutesFor,
    wakeTimes: wakeTimes,
    bedTimes: bedTimes,
    annotatePast: annotatePast,
    dayOffset: dayOffset,
    formatTime: formatTime,
    formatDuration: formatDuration,
    parseTimeInput: parseTimeInput,
    atTime: atTime,
    nextOccurrence: nextOccurrence
  });
});
