/*
 * SleepTime — ICS (iCalendar RFC 5545) builder for the sleep event.
 * No dependencies, no network. Works in the browser (window.SleepTimeIcs)
 * and in Node (module.exports) for tests.
 *
 * Produces one VEVENT that spans the sleep block (bed → wake):
 *   - VALARM 1 (optional): 15 minutes before DTSTART  ("wind down")
 *   - VALARM 2:            exactly at wake time       (absolute UTC trigger)
 * Date-times are written in UTC (…Z) so calendar apps need no VTIMEZONE.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (typeof window !== 'undefined') {
    root.SleepTimeIcs = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CRLF = '\r\n';
  var MAX_LINE_OCTETS = 75;
  var PRODID = '-//SleepTime//SleepTime Sleep Calculator (KR-EN)//KO-EN';
  var CYCLE_MIN = 90;
  var FALL_ASLEEP_MIN = 15;

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function pad4(n) {
    var s = String(n);
    while (s.length < 4) s = '0' + s;
    return s;
  }

  /** UTC basic format: 20261230T231500Z */
  function dtUtc(date) {
    return (
      pad4(date.getUTCFullYear()) +
      pad2(date.getUTCMonth() + 1) +
      pad2(date.getUTCDate()) +
      'T' +
      pad2(date.getUTCHours()) +
      pad2(date.getUTCMinutes()) +
      pad2(date.getUTCSeconds()) +
      'Z'
    );
  }

  /** Local compact stamp for filenames/UIDs: 20261230T231500 */
  function dtLocal(date) {
    return (
      pad4(date.getFullYear()) +
      pad2(date.getMonth() + 1) +
      pad2(date.getDate()) +
      'T' +
      pad2(date.getHours()) +
      pad2(date.getMinutes()) +
      pad2(date.getSeconds())
    );
  }

  function byteLength(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str).length;
    }
    return unescape(encodeURIComponent(str)).length;
  }

  /** RFC 5545 TEXT escaping: backslash, newline, semicolon, comma. */
  function escapeText(value) {
    return String(value == null ? '' : value)
      .replace(/\\/g, '\\\\')
      .replace(/\r\n|\r|\n/g, '\\n')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,');
  }

  /**
   * RFC 5545 line folding: no physical line exceeds 75 octets; continuation
   * lines start with a single space. Never splits a UTF-8 sequence / surrogate
   * pair because it walks code points.
   */
  function foldLine(line) {
    var text = String(line);
    if (byteLength(text) <= MAX_LINE_OCTETS) return text;

    var points = Array.from(text);
    var out = [];
    var current = '';
    var currentBytes = 0;

    for (var i = 0; i < points.length; i++) {
      var ch = points[i];
      var chBytes = byteLength(ch);
      if (currentBytes + chBytes > MAX_LINE_OCTETS) {
        out.push(current);
        current = ' ' + ch; // fold: continuation line begins with one space
        currentBytes = 1 + chBytes;
      } else {
        current += ch;
        currentBytes += chBytes;
      }
    }
    out.push(current);
    return out.join(CRLF);
  }

  /** Unfold CRLF + single space (test/helper). */
  function unfold(text) {
    return String(text)
      .replace(/\r\n[ \t]/g, '')
      .replace(/\n[ \t]/g, '');
  }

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

  /**
   * Build the .ics text for one sleep event.
   *
   * @param {object} opts
   * @param {Date}   opts.bed    event start — time you get into bed
   * @param {Date}   opts.wake   event end   — wake-up time
   * @param {number} opts.cycles 4 | 5 | 6
   * @param {'ko'|'en'} [opts.lang='ko']
   * @param {Date}   [opts.now]  DTSTAMP (defaults to current time)
   * @param {boolean}[opts.includeWindDown] 15-min-before-bedtime alarm (default true)
   * @param {boolean}[opts.hour12]          12-hour clock in text (default: lang === 'en')
   * @param {string} [opts.uid]  custom UID
   * @returns {string} ICS text with CRLF line endings
   */
  function buildSleepIcs(opts) {
    if (!opts || !(opts.bed instanceof Date) || !(opts.wake instanceof Date)) {
      throw new Error('buildSleepIcs: bed and wake must be Date objects');
    }
    if (isNaN(opts.bed.getTime()) || isNaN(opts.wake.getTime())) {
      throw new Error('buildSleepIcs: invalid bed or wake date');
    }
    if (opts.wake.getTime() <= opts.bed.getTime()) {
      throw new Error('buildSleepIcs: wake must be after bed');
    }

    var lang = opts.lang === 'en' ? 'en' : 'ko';
    var hour12 = opts.hour12 !== undefined ? !!opts.hour12 : lang === 'en';
    var now = opts.now instanceof Date && !isNaN(opts.now.getTime()) ? opts.now : new Date();
    var cycles = Number(opts.cycles);
    var includeWindDown = opts.includeWindDown !== undefined ? !!opts.includeWindDown : true;

    var bedStr = formatTime(opts.bed, lang, hour12);
    var wakeStr = formatTime(opts.wake, lang, hour12);
    var sleepMin = CYCLE_MIN * cycles;
    var totalMin = FALL_ASLEEP_MIN + sleepMin;
    var sleepStr = formatDuration(sleepMin, lang);
    var totalStr = formatDuration(totalMin, lang);

    var summary;
    var description;
    var windDownText;
    var wakeText;

    if (lang === 'ko') {
      summary = '수면: ' + wakeStr + ' 기상 (' + cycles + '주기, 수면 ' + sleepStr + ')';
      description = [
        'SleepTime 수면 계산기',
        cycles + '주기 · 수면 ' + sleepStr + ' (입면 15분 포함) · 기상까지 ' + totalStr,
        '취침 ' + bedStr + ' → 기상 ' + wakeStr,
        includeWindDown ? '알림: 잘 시간 15분 전, 기상 시각' : '알림: 기상 시각',
        '※ 90분 주기와 입면 15분은 평균 참고값이며 의료적 조언이 아닙니다.'
      ].join('\n');
      windDownText = '곧 잘 시간이에요 — ' + wakeStr + ' 기상 (' + cycles + '주기)';
      wakeText = '기상 시간 — ' + wakeStr + ' (' + cycles + '주기)';
    } else {
      summary = 'Sleep: wake ' + wakeStr + ' (' + cycles + ' cycles, ' + sleepStr + ' sleep)';
      description = [
        'SleepTime sleep calculator',
        cycles + ' cycles · ' + sleepStr + ' sleep (incl. 15 min to fall asleep) · ' + totalStr + ' until wake',
        'Bed ' + bedStr + ' → Wake ' + wakeStr,
        includeWindDown ? 'Alerts: 15 min before bedtime, at wake time' : 'Alerts: at wake time',
        'Note: 90-min cycles and 15 min to fall asleep are general averages, not medical advice.'
      ].join('\n');
      windDownText = 'Wind down — wake ' + wakeStr + ' (' + cycles + ' cycles)';
      wakeText = 'Wake up — ' + wakeStr + ' (' + cycles + ' cycles)';
    }

    var uid = opts.uid || 'sleeptime-' + dtUtc(opts.bed) + '-' + cycles + '@sleeptime.local';

    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:' + PRODID,
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + uid,
      'DTSTAMP:' + dtUtc(now),
      'DTSTART:' + dtUtc(opts.bed),
      'DTEND:' + dtUtc(opts.wake),
      'SUMMARY:' + escapeText(summary),
      'DESCRIPTION:' + escapeText(description),
      'TRANSP:OPAQUE'
    ];

    if (includeWindDown) {
      lines.push(
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'DESCRIPTION:' + escapeText(windDownText),
        'TRIGGER:-PT15M',
        'END:VALARM'
      );
    }

    lines.push(
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:' + escapeText(wakeText),
      'TRIGGER;VALUE=DATE-TIME:' + dtUtc(opts.wake),
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    );

    return lines.map(foldLine).join(CRLF) + CRLF;
  }

  /**
   * File name for the download:
   *   kind 'wake' → based on the wake-up time  (sleeptime-20261231-wake-0610.ics)
   *   kind 'bed'  → based on the bedtime       (sleeptime-20261230-bed-2315.ics)
   */
  function buildFilename(kind, targetDate) {
    if (!(targetDate instanceof Date) || isNaN(targetDate.getTime())) {
      throw new Error('buildFilename: targetDate must be a valid Date');
    }
    var k = kind === 'bed' ? 'bed' : 'wake';
    var ymd =
      pad4(targetDate.getFullYear()) + pad2(targetDate.getMonth() + 1) + pad2(targetDate.getDate());
    var hm = pad2(targetDate.getHours()) + pad2(targetDate.getMinutes());
    return 'sleeptime-' + ymd + '-' + k + '-' + hm + '.ics';
  }

  return Object.freeze({
    CRLF: CRLF,
    MAX_LINE_OCTETS: MAX_LINE_OCTETS,
    PRODID: PRODID,
    dtUtc: dtUtc,
    dtLocal: dtLocal,
    byteLength: byteLength,
    escapeText: escapeText,
    foldLine: foldLine,
    unfold: unfold,
    buildSleepIcs: buildSleepIcs,
    buildFilename: buildFilename
  });
});
