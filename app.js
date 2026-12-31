/*
 * SleepTime — UI wiring (i18n, tabs, live clock, cards, .ics download).
 * Depends on window.SleepTimeCore (sleeptime.js) and window.SleepTimeIcs (ics.js).
 * Everything runs locally in the browser: no network calls, no storage beyond
 * the language / 12-24h / wake-time preference.
 */
(function () {
  'use strict';

  var Core = window.SleepTimeCore;
  var Ics = window.SleepTimeIcs;
  if (!Core || !Ics) return;

  /* ------------------------------------------------------------------ */
  /* Strings (ko / en)                                                   */
  /* ------------------------------------------------------------------ */
  var I18N = {
    ko: {
      title: '슬립타임 — 수면주기 계산기 (기상·취침 시간)',
      metaDesc:
        '90분 수면주기와 입면 15분으로 "지금 자면 몇 시에 일어나는지", "이 시간에 일어나려면 몇 시에 자야 하는지"를 계산해 주는 무료 수면 계산기. 결과를 캘린더(.ics)로 저장하세요.',
      brand: '슬립타임',
      langBtn: 'EN',
      langBtnAria: '영어로 보기',
      fmtAria: '시간 표시 형식 (24시간제 / 12시간제)',
      nowLabel: '지금 시각',
      tabNow: '지금 잠들면',
      tabWake: '이때 일어나려면',
      tabsAria: '계산 방식',
      nowLead: '지금 잠들면, 입면 15분을 포함해 이 시간에 일어나요.',
      wakeLead: '이 시간에 일어나려면, 아래 시간에 잠드세요.',
      wakeTimeLabel: '기상 시간',
      quickLabel: '빠른 선택',
      btnNow: '지금 바로 자면?',
      btnNowHint: '지금 시각으로 다시 계산',
      recalculated: '지금 시각으로 다시 계산했어요.',
      cycles: '{n}주기',
      recBadge: '추천',
      pastBadge: '지난 시각',
      day0: '오늘',
      day1: '내일',
      dayNeg1: '어제',
      dayPlus: '{n}일 뒤',
      dayMinus: '{n}일 전',
      subNow: '지금부터 {total} · 수면 {sleep}',
      subBed: '기상까지 {total} · 수면 {sleep}',
      tapHint: '카드를 탭하면 캘린더(.ics) 파일로 바로 저장됩니다.',
      saveCta: '캘린더에 저장',
      guideline:
        '성인 권장 수면 7~9시간(일반 가이드)을 기준으로 5주기(수면 7시간 30분)를 추천으로 표시합니다.',
      toastSaved: '캘린더 파일을 저장했어요: {file}',
      cardAriaWake: '{cycles}주기, {day} {time} 기상. 탭하면 캘린더 파일을 저장합니다.',
      cardAriaBed: '{cycles}주기, {day} {time} 취침. 탭하면 캘린더 파일을 저장합니다.',
      faqTitle: '자주 묻는 질문',
      q1: '수면주기 계산은 어떻게 하나요?',
      a1: '보통 잠드는 데 15분가량 걸리고 수면은 약 90분 주기로 반복된다고 알려져 있습니다. 그래서 "지금 잠들면"은 지금 시각에 입면 15분을 더한 뒤 90분×4·5·6주기를 더해 기상 시간을 구하고, "이때 일어나려면"은 기상 시간에서 같은 시간을 빼서 취침 시간을 구합니다. 개인차가 있어 실제와 다를 수 있습니다.',
      q2: '몇 주기가 가장 좋나요?',
      a2: '성인은 보통 7~9시간 수면이 권장됩니다. 이 도구는 5주기(수면 7시간 30분)를 "추천"으로 표시하지만 6주기(수면 9시간)도 권장 범위 안에 들어갑니다. 생활 패턴과 필요한 수면 시간에 따라 4·5·6주기 중에서 고르세요.',
      q3: '캘린더(.ics) 파일은 어떻게 쓰나요?',
      a3: '추천 시간 카드를 탭하면 .ics 파일이 바로 내려받아집니다. 아이폰은 "파일" 앱에서 열어 캘린더에 추가하고, 안드로이드는 구글 캘린더 앱으로 열면 일정이 추가됩니다. 일정은 "취침 → 기상" 블록으로 저장되며, 잘 시간 15분 전 알림(이미 지난 시각이면 생략)과 기상 시각 알림이 들어 있습니다.',
      q4: '입력한 정보가 서버로 전송되나요?',
      a4: '아니요. 모든 계산과 파일 생성은 지금 보고 있는 브라우저 안에서 처리되며 서버·외부 API로 보내는 데이터가 없습니다. 언어와 24시간제 설정만 이 브라우저(localStorage)에 남습니다.',
      disclaimer:
        '비의료 참고용 · 90분 주기와 입면 15분은 평균적인 참고값이며 개인차가 있습니다. 이 도구는 일반 정보용이며 진단·치료 등 의료적 조언이 아닙니다. 수면 문제가 지속되면 전문가와 상담하세요.',
      localNotice:
        '광고·제휴 없음 · 입력값은 서버로 전송되지 않습니다.',
      moreTools: '다른 무료 도구:',
      moreToolsAria: '다른 무료 도구',
      toolTripsplit: '트립스플릿',
      toolHub: '크롬 확장 허브',
      toolStore: '생활 도구함 스토어',
      noscript: '이 계산기는 JavaScript가 필요합니다. 브라우저에서 JavaScript를 켜고 다시 열어 주세요.'
    },
    en: {
      title: 'SleepTime — Sleep Cycle Calculator (Bedtime & Wake Time)',
      metaDesc:
        'Free 90-minute sleep cycle calculator with a 15-min fall-asleep buffer. Find the best wake-up or bedtime and save it to your calendar (.ics).',
      brand: 'SleepTime',
      langBtn: '한국어',
      langBtnAria: 'Switch to Korean',
      fmtAria: 'Time format (24-hour / 12-hour)',
      nowLabel: 'Current time',
      tabNow: 'Sleep now',
      tabWake: 'Wake at…',
      tabsAria: 'Calculation mode',
      nowLead: 'If you fall asleep now, wake up at one of these times (includes 15 min to fall asleep).',
      wakeLead: 'To wake up at this time, go to bed at one of these times.',
      wakeTimeLabel: 'Wake-up time',
      quickLabel: 'Quick pick',
      btnNow: 'Sleep right now?',
      btnNowHint: 'Recalculate with the current time',
      recalculated: 'Recalculated with the current time.',
      cycles: '{n} cycles',
      recBadge: 'Best',
      pastBadge: 'Passed',
      day0: 'Today',
      day1: 'Tomorrow',
      dayNeg1: 'Yesterday',
      dayPlus: 'In {n} days',
      dayMinus: '{n} days ago',
      subNow: 'In {total} · {sleep} sleep',
      subBed: '{total} until wake · {sleep} sleep',
      tapHint: 'Tap a card to save it to your calendar (.ics).',
      saveCta: 'Add to calendar',
      guideline:
        'General adult guideline: 7–9 hours of sleep. The 5-cycle option (7 hr 30 min of sleep) is marked “Best”.',
      toastSaved: 'Calendar file saved: {file}',
      cardAriaWake: '{cycles} cycles, wake up {day} at {time}. Tap to save a calendar file.',
      cardAriaBed: '{cycles} cycles, go to bed {day} at {time}. Tap to save a calendar file.',
      faqTitle: 'Frequently asked questions',
      q1: 'How is the sleep cycle calculated?',
      a1: 'It is commonly said that falling asleep takes about 15 minutes and that sleep repeats in roughly 90-minute cycles. “Sleep now” adds 15 minutes to the current time and then 4, 5 or 6 cycles of 90 minutes to get wake-up times. “Wake at…” subtracts the same amount from your wake-up time to get bedtimes. Individual sleep varies.',
      q2: 'Which cycle count is best?',
      a2: 'Adults are generally advised to get 7–9 hours of sleep. This tool marks 5 cycles (7 hr 30 min of sleep) as “Best”, but 6 cycles (9 hr) is also within the recommended range. Choose 4, 5 or 6 cycles based on your schedule and how much sleep you need.',
      q3: 'How do I use the calendar (.ics) file?',
      a3: 'Tap a time card to download an .ics file. On iPhone, open it from the Files app to add it to Calendar; on Android, open it with Google Calendar. The event is saved as a “bed → wake” block and includes a 15-minute-before-bedtime alert (skipped if that time has already passed) and an alert at wake-up time.',
      q4: 'Is anything I enter sent to a server?',
      a4: 'No. All calculations and file generation happen in your browser, and no data is sent to a server or external API. Only your language and 12/24-hour preferences are kept in this browser (localStorage).',
      disclaimer:
        'Not medical advice · 90-minute cycles and 15 minutes to fall asleep are general averages that vary by person. This tool is for general information only and does not diagnose or treat any condition. If sleep problems continue, talk to a health professional.',
      localNotice:
        'no ads or affiliates · nothing you enter leaves your browser.',
      moreTools: 'More free tools:',
      moreToolsAria: 'More free tools',
      toolTripsplit: 'TripSplit',
      toolHub: 'Chrome Extension Hub',
      toolStore: 'Daily Kit Lab store',
      noscript: 'This calculator needs JavaScript. Please enable JavaScript in your browser and reload.'
    }
  };

  var WAKE_CYCLES_DEFAULT = '07:00';
  var STORAGE_LANG = 'sleeptime.lang';
  var STORAGE_HOUR12 = 'sleeptime.hour12';
  var STORAGE_WAKE = 'sleeptime.wakeTime';

  var CAL_ICON =
    '<svg class="icon icon-cal" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<rect x="3" y="5" width="18" height="16" rx="3"></rect>' +
    '<path d="M8 3v4M16 3v4M3 10h18"></path>' +
    '<path d="M12 13.5v3l2 1.2"></path>' +
    '</svg>';

  /* ------------------------------------------------------------------ */
  /* Safe storage                                                        */
  /* ------------------------------------------------------------------ */
  var store = {
    get: function (key) {
      try {
        return window.localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set: function (key, value) {
      try {
        window.localStorage.setItem(key, String(value));
      } catch (e) {
        /* private mode / file:// restrictions: preferences just won't persist */
      }
    }
  };

  /* ------------------------------------------------------------------ */
  /* DOM refs                                                            */
  /* ------------------------------------------------------------------ */
  var $ = function (id) {
    return document.getElementById(id);
  };

  var nowDateEl, nowTimeEl, wakeCardsEl, bedCardsEl, wakeInputEl, toastEl;
  var tabNowEl, tabWakeEl, panelNowEl, panelWakeEl;
  var langToggleEl, fmt24El, fmt12El, recalcEl;

  /* ------------------------------------------------------------------ */
  /* State                                                               */
  /* ------------------------------------------------------------------ */
  var state = {
    lang: 'ko',
    hour12: false,
    hour12Pinned: false,
    mode: 'now',
    wakeTime: WAKE_CYCLES_DEFAULT,
    now: new Date()
  };

  var lastMinuteKey = '';
  var toastTimer = null;

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */
  function t(key, vars) {
    var dict = I18N[state.lang] || I18N.ko;
    var str = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : I18N.ko[key];
    if (str === undefined) str = key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        str = str.split('{' + name + '}').join(String(vars[name]));
      });
    }
    return str;
  }

  function fmtTime(date) {
    return Core.formatTime(date, state.lang, state.hour12);
  }

  function dayLabel(date, ref) {
    var off = Core.dayOffset(date, ref);
    if (off === 0) return t('day0');
    if (off === 1) return t('day1');
    if (off === -1) return t('dayNeg1');
    if (off > 1) return t('dayPlus', { n: off });
    return t('dayMinus', { n: Math.abs(off) });
  }

  function formatDateHeading(date) {
    if (state.lang === 'ko') {
      var wdKo = ['일', '월', '화', '수', '목', '금', '토'][date.getDay()];
      return date.getMonth() + 1 + '월 ' + date.getDate() + '일 ' + wdKo + '요일';
    }
    var wdEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()];
    var moEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getMonth()];
    return wdEn + ', ' + moEn + ' ' + date.getDate();
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function minuteKey(date) {
    return (
      date.getFullYear() +
      '-' +
      date.getMonth() +
      '-' +
      date.getDate() +
      '-' +
      date.getHours() +
      '-' +
      date.getMinutes()
    );
  }

  function safeParseTime(value) {
    return Core.parseTimeInput(value) || Core.parseTimeInput(state.wakeTime) || { hours: 7, minutes: 0 };
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */
  function renderClock() {
    nowTimeEl.textContent = fmtTime(state.now);
    nowDateEl.textContent = formatDateHeading(state.now);
  }

  function renderCards(container, items, kind, refDate) {
    container.textContent = '';

    items.forEach(function (item, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'card' + (item.recommended ? ' card--rec' : '') + (item.isPast ? ' card--past' : '');
      btn.setAttribute('data-kind', kind);
      btn.setAttribute('data-cycles', String(item.cycles));
      btn.setAttribute('data-index', String(index));

      var top = el('span', 'card-top');
      var cycleWrap = el('span', 'card-cyclewrap');
      cycleWrap.appendChild(el('span', 'card-cycle', t('cycles', { n: item.cycles })));
      if (item.recommended) {
        cycleWrap.appendChild(el('span', 'badge badge--rec', t('recBadge')));
      }
      if (item.isPast) {
        cycleWrap.appendChild(el('span', 'badge badge--past', t('pastBadge')));
      }
      top.appendChild(cycleWrap);
      top.appendChild(el('span', 'day-chip', dayLabel(item.time, refDate)));
      btn.appendChild(top);

      btn.appendChild(el('span', 'card-time', fmtTime(item.time)));

      var totalStr = Core.formatDuration(item.minutes, state.lang);
      var sleepStr = Core.formatDuration(item.sleepMinutes, state.lang);
      var subKey = kind === 'wake' ? 'subNow' : 'subBed';
      btn.appendChild(el('span', 'card-sub', t(subKey, { total: totalStr, sleep: sleepStr })));

      var cta = el('span', 'card-cta');
      cta.innerHTML = CAL_ICON;
      cta.appendChild(el('span', 'card-cta-text', t('saveCta')));
      cta.appendChild(el('span', 'card-cta-ext', '.ics'));
      btn.appendChild(cta);

      var ariaKey = kind === 'wake' ? 'cardAriaWake' : 'cardAriaBed';
      btn.setAttribute(
        'aria-label',
        t(ariaKey, {
          cycles: item.cycles,
          day: dayLabel(item.time, refDate),
          time: fmtTime(item.time)
        })
      );

      btn.addEventListener('click', function () {
        handleCardClick(kind, index);
      });

      container.appendChild(btn);
    });
  }

  function renderNowCards() {
    var items = Core.wakeTimes(state.now);
    renderCards(wakeCardsEl, items, 'wake', state.now);
  }

  function renderBedCards() {
    var parsed = safeParseTime(wakeInputEl.value);
    var wakeDate = Core.nextOccurrence(state.now, parsed.hours, parsed.minutes);
    var items = Core.annotatePast(Core.bedTimes(wakeDate), state.now);
    renderCards(bedCardsEl, items, 'bed', state.now);
  }

  function applyQuickChips() {
    var chips = document.querySelectorAll('.quick [data-quick]');
    var ref = new Date();
    Array.prototype.forEach.call(chips, function (chip) {
      var parsed = Core.parseTimeInput(chip.getAttribute('data-quick'));
      if (parsed) {
        chip.textContent = fmtTime(Core.atTime(ref, parsed.hours, parsed.minutes));
      }
      var active = chip.getAttribute('data-quick') === state.wakeTime;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
  }

  /** Static texts, <html lang>, title/meta, toggle states. */
  function applyStatic() {
    document.documentElement.lang = state.lang;
    document.title = t('title');
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('metaDesc'));

    var textNodes = document.querySelectorAll('[data-i18n]');
    Array.prototype.forEach.call(textNodes, function (node) {
      node.textContent = t(node.getAttribute('data-i18n'));
    });

    var ariaNodes = document.querySelectorAll('[data-i18n-aria]');
    Array.prototype.forEach.call(ariaNodes, function (node) {
      node.setAttribute('aria-label', t(node.getAttribute('data-i18n-aria')));
    });

    langToggleEl.textContent = t('langBtn');
    langToggleEl.setAttribute('aria-label', t('langBtnAria'));

    fmt24El.setAttribute('aria-pressed', String(!state.hour12));
    fmt12El.setAttribute('aria-pressed', String(state.hour12));

    applyMode();
    applyQuickChips();
  }

  function applyMode() {
    var isNow = state.mode === 'now';
    tabNowEl.setAttribute('aria-selected', String(isNow));
    tabWakeEl.setAttribute('aria-selected', String(!isNow));
    tabNowEl.tabIndex = isNow ? 0 : -1;
    tabWakeEl.tabIndex = isNow ? -1 : 0;
    panelNowEl.hidden = !isNow;
    panelWakeEl.hidden = isNow;
  }

  function renderAll() {
    state.now = new Date();
    lastMinuteKey = minuteKey(state.now);
    renderClock();
    if (state.mode === 'now') renderNowCards();
    else renderBedCards();
  }

  /* ------------------------------------------------------------------ */
  /* .ics download                                                       */
  /* ------------------------------------------------------------------ */
  function downloadFile(filename, text) {
    var blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    window.setTimeout(function () {
      if (link.parentNode) link.parentNode.removeChild(link);
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function handleCardClick(kind, index) {
    var now = new Date();
    var bed, wake, item;

    if (kind === 'wake') {
      // Mode A: sleep now → event spans from now until the chosen wake time
      var wakeList = Core.wakeTimes(now);
      item = wakeList[index];
      if (!item) return;
      bed = Core.floorToMinute(now);
      wake = item.time;
    } else {
      // Mode B: chosen bedtime → target wake time
      var parsed = safeParseTime(wakeInputEl.value);
      var wakeDate = Core.nextOccurrence(now, parsed.hours, parsed.minutes);
      var bedList = Core.bedTimes(wakeDate);
      item = bedList[index];
      if (!item) return;
      bed = item.time;
      wake = wakeDate;
    }

    var icsText = Ics.buildSleepIcs({
      bed: bed,
      wake: wake,
      cycles: item.cycles,
      lang: state.lang,
      now: now,
      hour12: state.hour12,
      includeWindDown: bed.getTime() > now.getTime()
    });
    var filename = Ics.buildFilename(kind, kind === 'wake' ? wake : bed);
    downloadFile(filename, icsText);
    showToast(t('toastSaved', { file: filename }));
  }

  /* ------------------------------------------------------------------ */
  /* Toast                                                               */
  /* ------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-show');
    }, 3400);
  }

  /* ------------------------------------------------------------------ */
  /* Actions                                                             */
  /* ------------------------------------------------------------------ */
  function setMode(mode) {
    if (state.mode === mode) return;
    state.mode = mode;
    state.now = new Date();
    applyMode();
    if (mode === 'now') renderNowCards();
    else renderBedCards();
  }

  function setWakeTime(value, opts) {
    var parsed = Core.parseTimeInput(value);
    if (!parsed) return;
    var normalized = (parsed.hours < 10 ? '0' : '') + parsed.hours + ':' + (parsed.minutes < 10 ? '0' : '') + parsed.minutes;
    state.wakeTime = normalized;
    store.set(STORAGE_WAKE, normalized);
    if (wakeInputEl.value !== normalized) wakeInputEl.value = normalized;
    applyQuickChips();
    if (!opts || opts.render !== false) {
      state.now = new Date();
      renderClock();
      renderBedCards();
    }
  }

  function setHour12(flag, pinned) {
    state.hour12 = !!flag;
    if (pinned) {
      state.hour12Pinned = true;
      store.set(STORAGE_HOUR12, state.hour12 ? '1' : '0');
    }
    applyStatic();
    renderAll();
  }

  function toggleLanguage() {
    state.lang = state.lang === 'ko' ? 'en' : 'ko';
    store.set(STORAGE_LANG, state.lang);
    if (!state.hour12Pinned) {
      state.hour12 = state.lang === 'en';
    }
    applyStatic();
    renderAll();
  }

  function recalcNow() {
    state.now = new Date();
    renderClock();
    renderNowCards();
    showToast(t('recalculated'));

    var cards = wakeCardsEl.querySelectorAll('.card');
    Array.prototype.forEach.call(cards, function (card) {
      card.classList.remove('is-flash');
      // restart the CSS animation
      void card.offsetWidth;
      card.classList.add('is-flash');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Tick: keep the clock live and refresh results at each minute change */
  /* ------------------------------------------------------------------ */
  function tick(force) {
    var now = new Date();
    state.now = now;
    renderClock();
    var key = minuteKey(now);
    if (force || key !== lastMinuteKey) {
      lastMinuteKey = key;
      if (document.hidden) return;
      if (state.mode === 'now') renderNowCards();
      else renderBedCards();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */
  function init() {
    nowDateEl = $('nowDate');
    nowTimeEl = $('nowTime');
    wakeCardsEl = $('wakeCards');
    bedCardsEl = $('bedCards');
    wakeInputEl = $('wakeInput');
    toastEl = $('toast');
    tabNowEl = $('tabNow');
    tabWakeEl = $('tabWake');
    panelNowEl = $('panelNow');
    panelWakeEl = $('panelWake');
    langToggleEl = $('langToggle');
    fmt24El = $('fmt24');
    fmt12El = $('fmt12');
    recalcEl = $('recalcNow');

    // Language: ?lang=ko|en → saved → navigator.language → ko
    var queryLang = '';
    try {
      queryLang = (new URLSearchParams(window.location.search).get('lang') || '').toLowerCase();
    } catch (e) {
      queryLang = '';
    }
    var savedLang = store.get(STORAGE_LANG);
    if (queryLang === 'ko' || queryLang === 'en') {
      state.lang = queryLang;
    } else if (savedLang === 'ko' || savedLang === 'en') {
      state.lang = savedLang;
    } else {
      var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'ko';
      state.lang = String(nav).toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en';
    }

    // 12/24h: saved → default per language (ko 24h, en 12h)
    var savedHour12 = store.get(STORAGE_HOUR12);
    if (savedHour12 === '1' || savedHour12 === '0') {
      state.hour12 = savedHour12 === '1';
      state.hour12Pinned = true;
    } else {
      state.hour12 = state.lang === 'en';
    }

    // Last used wake time
    var savedWake = store.get(STORAGE_WAKE);
    if (Core.parseTimeInput(savedWake)) {
      state.wakeTime = savedWake.length === 4 ? '0' + savedWake : savedWake;
    }
    wakeInputEl.value = state.wakeTime;

    // Events
    langToggleEl.addEventListener('click', toggleLanguage);
    fmt24El.addEventListener('click', function () {
      setHour12(false, true);
    });
    fmt12El.addEventListener('click', function () {
      setHour12(true, true);
    });
    recalcEl.addEventListener('click', recalcNow);

    tabNowEl.addEventListener('click', function () {
      setMode('now');
    });
    tabWakeEl.addEventListener('click', function () {
      setMode('wake');
    });
    [tabNowEl, tabWakeEl].forEach(function (tab) {
      tab.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          var next = state.mode === 'now' ? 'wake' : 'now';
          setMode(next);
          (next === 'now' ? tabNowEl : tabWakeEl).focus();
        }
      });
    });

    wakeInputEl.addEventListener('input', function () {
      setWakeTime(wakeInputEl.value, { render: true });
    });
    wakeInputEl.addEventListener('change', function () {
      if (!Core.parseTimeInput(wakeInputEl.value)) {
        // cleared / invalid input → restore the last valid time
        wakeInputEl.value = state.wakeTime;
        return;
      }
      setWakeTime(wakeInputEl.value, { render: true });
    });

    var quickChips = document.querySelectorAll('.quick [data-quick]');
    Array.prototype.forEach.call(quickChips, function (chip) {
      chip.addEventListener('click', function () {
        setWakeTime(chip.getAttribute('data-quick'), { render: state.mode === 'wake' });
      });
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) tick(true);
    });

    applyStatic();
    renderAll();
    window.setInterval(tick, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
