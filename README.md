# 슬립타임 (SleepTime KR·EN) — 90분 수면주기 계산기

> **한 줄**: "지금 자면 몇 시에 일어나는 게 개운한가"와 "이 시간에 일어나려면 몇 시에 자야 하나"를 **90분 주기 + 입면 15분** 기준 3가지 후보로 보여 주고, 결과를 **캘린더(.ics)** 로 저장하는 단일 기능 정적 웹 앱.
>
> **⚠️ 겸직 확인 전 로컬 준비물입니다.** 외부 배포·업로드·광고·제휴 가입은 하지 않은 상태이며, 겸직(겸업) 허가 기준을 서면으로 확인하기 전에는 공개하지 않습니다.
> **비의료 참고용**: 90분 주기와 입면 15분은 평균적인 참고값이며 개인차가 있습니다. 진단·치료 등 의료적 조언이 아닙니다.
>
> 설계 출처: `income-engine/06-10_콘텐츠자산_1주차.md` **#6-B 「슬립타임(SleepTime KR·EN)」** (2026-12-30 v1.0)

---

## 1. 한눈에 보기

| 항목 | 내용 |
|---|---|
| 구성 | 순수 HTML 1 + CSS 1 + JS 3 (`sleeptime.js` 계산, `ics.js` 캘린더 파일, `app.js` UI) |
| 외부 의존 | **0개** — 외부 API·백엔드·CDN·웹폰트·분석 도구 없음 (모든 계산·파일 생성은 브라우저 로컬) |
| 화면 | 한 화면: 현재 시각(1분마다 갱신) → 탭 2개 → 결과 카드 3장 → FAQ → 푸터 고지 |
| 언어 | 한국어/English **자동 감지**(`navigator.languages`) + 우상단 토글 + `?lang=ko`/`?lang=en` 강제 |
| 시간 표기 | 24h/12h 토글 (기본: 한국어 24h, English 12h) |
| 캘린더 | 카드 탭 → `.ics` 파일 즉시 다운로드 (취침→기상 블록, 잘 시간 15분 전 알림 + 기상 시각 알림) |
| 테마 | 다크(야간 친화) 기본 + OS가 라이트면 따뜻한 라이트 테마 (`prefers-color-scheme`) |
| 모바일 | 375px 기준 1열 카드, 720px 이상은 3열 카드. 가로 스크롤 없음 |
| 저장 | 언어·시간 형식·마지막 기상 시간만 `localStorage` (입력값 서버 전송 0) |

### 기능 체크리스트 (brief 대응)

- [x] **모드 A "지금 잠들면"**: 지금 시각 + 입면 15분 + 90분×{4,5,6}주기 → 기상 시간 3개 (예: 22:00 → 04:15 / 05:45 / 07:15)
- [x] **모드 B "이때 일어나려면"**: 기상 시간 입력 → 취침 시간 3개 = 기상 − (입면 15분 + 90분×{6,5,4}주기) (예: 07:00 → 21:45 / 23:15 / 00:45)
- [x] **"지금 바로 자면?" 버튼**: 지금 시각으로 즉시 재계산(+카드 강조 애니메이션·토스트)
- [x] **한·영 자동 감지 + 토글 버튼**
- [x] **추천 시간 카드 클릭 → `.ics` 즉시 다운로드**
- [x] **다크/야간 친화 반응형 모바일 UI**, SEO 메타태그(타이틀·설명·canonical·JSON-LD WebApplication/FAQPage), `og`/Twitter 기본 메타, OG 이미지 1200×630
- [x] **푸터에 "겸직 확인 전 로컬 준비물 / 비의료 참고용" 고지** (한·영)
- [x] **JS 문법 검증(`node --check`) + 계산 로직 테스트 통과** (자정 넘김·00:00·23:55·입면 15분 경계 포함, 43개)
- [x] **README**: 로컬 실행·무료 배포(GitHub Pages / Cloudflare Pages / Vercel)·향후 AdSense·제휴 겸직허가 체크포인트

---

## 2. 파일 구조

```text
income-engine/sleeptime-app/
├── index.html            # 페이지 본문(기본 언어 한국어) · SEO/OG/Twitter 메타 · JSON-LD(WebApplication, FAQPage)
├── styles.css            # 다크/라이트 테마 · 모바일 우선 반응형 · prefers-reduced-motion
├── sleeptime.js          # [순수 로직] 수면주기 계산 (브라우저 전역 window.SleepTimeCore + Node module.exports)
├── ics.js                # [순수 로직] RFC 5545 .ics 생성 (window.SleepTimeIcs + Node module.exports)
├── app.js                # UI: i18n(ko/en), 탭, 시계, 카드 렌더, .ics 다운로드, localStorage 설정
├── favicon.svg           # 파비콘 (달)
├── apple-touch-icon.png  # 180×180 (iOS 홈 화면)
├── icon-192.png · icon-512.png
├── og-image.png          # OG/Twitter 카드 1200×630
├── site.webmanifest      # PWA 매니페스트(설치 없이도 동작)
├── robots.txt            # 크롤링 허용 + Sitemap (도메인 자리표시자)
├── sitemap.xml           # ko/en hreflang 포함 (도메인 자리표시자)
├── tests/
│   ├── core.test.js      # 계산 로직 단위테스트 (node:test, 26개)
│   ├── ics.test.js       # .ics 생성 단위테스트 (node:test, 17개)
│   └── e2e_playwright.py # (선택) 실제 브라우저 E2E 106개 체크 — Playwright + Chromium headless
├── preview/              # E2E가 캡처한 미리보기 스크린샷 6장 (참고용)
└── README.md
```

- **빌드 과정 없음**: 번들러·npm 패키지·`package.json` 없이 그대로 동작합니다.
- `sleeptime.js`·`ics.js`는 DOM/네트워크를 모르는 순수 함수라 Node 테스트에서 그대로 `require` 합니다.

---

## 3. 로컬 실행 방법

### 방법 A — 파일 더블클릭 (가장 간단)

`index.html`을 Chrome/Edge/Safari/Firefox에서 열면 끝. (`file://`에서도 모든 기능·`.ics` 다운로드 동작 확인)

### 방법 B — 간단한 로컬 서버 (휴대폰에서 같은 Wi-Fi로 확인할 때)

```bash
cd income-engine/sleeptime-app
python3 -m http.server 8000
# → http://localhost:8000
# 같은 Wi-Fi의 휴대폰: http://<PC의 IP>:8000
```

### 언어·표시 강제

- `index.html?lang=ko` → 한국어(24h 기본)
- `index.html?lang=en` → English(12h 기본)
- 인자 없이는 `localStorage` → `navigator.languages[0]` 순으로 자동 결정(한국어 브라우저면 한국어, 그 외는 English).
- 우상단 `24h | 12h` 버튼으로 시간 표기를 언제든 바꿀 수 있습니다.

---

## 4. 계산 규칙과 경계값

```text
CYCLE_MIN = 90분,  FALL_ASLEEP_MIN = 15분

모드 A "지금 잠들면"   기상 = 지금(분 단위로 내림) + 15분 + 90분 × {4, 5, 6}
                       4주기 = +6시간 15분 · 5주기 = +7시간 45분 · 6주기 = +9시간 15분
모드 B "이때 일어나려면" 취침 = 기상 − (15분 + 90분 × {6, 5, 4})
                       6주기 = −9시간 15분 · 5주기 = −7시간 45분 · 4주기 = −6시간 15분
```

- **실제 수면 시간** = 90분 × 주기 (4주기 6시간 / 5주기 7시간 30분 / 6주기 9시간). 15분은 "잠드는 데 걸리는 시간"으로 카드 문구에 포함해 표시합니다.
- **추천(강조)**: 가운데 카드(5주기). 성인 권장 수면 7~9시간(일반 가이드)을 기준으로 한 표시이며 의학적 판단이 아닙니다.
- **날짜 계산**: 분 단위 로컬 달력 연산(`new Date(y, m, d, h, min + Δ)`)이라 자정·월말·연말 넘김이 자동으로 처리됩니다. UTC 오프셋 변환은 `.ics` 생성 시에만 사용합니다.
- **초 이하 버림**: `22:00:59.999`는 `22:00`으로 계산합니다.
- **모드 B의 기상 시각**: 입력한 시각이 지금보다 뒤면 **오늘**, 이미 지났거나 같으면 **내일**로 해석(`nextOccurrence`). 예) 22:00에 07:00 입력 → 내일 07:00 기상 기준.
- **날짜 칩**: 카드의 `오늘/내일/어제/Today/Tomorrow/Yesterday`는 **오늘 달력 날짜** 기준입니다.
- **이미 지난 취침 시각**: 현재보다 이른 취침 후보는 흐리게 표시하고 `지난 시각/Passed` 배지. (예: 22:00에 07:00 기상 → 21:45는 지난 시각, 23:15·00:45는 유효)

### 경계값 예시 (테스트로 고정)

| 입력 | 결과 |
|---|---|
| 지금 22:00 | 04:15 / 05:45 / 07:15 (모두 내일, 4·5·6주기) |
| 지금 23:30 (자정 넘김) | 05:45 / 07:15 / 08:45 (내일) |
| 지금 00:00 | 06:15 / 07:45 / 09:15 (오늘) |
| 지금 23:55 | 06:10 / 07:40 / 09:10 (내일) |
| 지금 10:00 (입면 15분 경계) | 4주기 16:15 (16:00 아님) |
| 기상 07:00 | 21:45(어제) / 23:15(어제) / 00:45(당일) |
| 기상 00:00 | 14:45 / 16:15 / 17:45 (전날) |
| 기상 23:55 | 14:40 / 16:10 / 17:40 (당일) |
| 기상 07:15 | 6주기 22:00 정각 / 4주기 01:00(당일) |
| 연말: 지금 2026-12-31 23:30 | 2027-01-01 05:45 / 07:15 / 08:45 |
| 월말: 기상 2026-03-01 00:00 | 2026-02-28 14:45 / 16:15 / 17:45 |

---

## 5. `.ics`(캘린더) 파일 동작

- 카드를 **탭(클릭)** 하면 브라우저에서 Blob을 만들어 즉시 다운로드합니다. (서버 요청 없음)
- 파일명: 모드 A `sleeptime-YYYYMMDD-wake-HHMM.ics` (기상 시각 기준) / 모드 B `sleeptime-YYYYMMDD-bed-HHMM.ics` (취침 시각 기준)
- 일정(`VEVENT`)은 **수면 블록** 하나입니다: `DTSTART` = 잠자리에 드는 시각(모드 A는 지금, 모드 B는 추천 취침 시각), `DTEND` = 기상 시각. 모든 시각은 UTC(`…Z`)로 기록해 시간대 설정이 필요 없습니다.
- 알림(`VALARM`, `ACTION:DISPLAY`)
  1. `TRIGGER:-PT15M` — **잘 시간 15분 전** (취침 시각이 이미 지난 경우에는 생략)
  2. `TRIGGER;VALUE=DATE-TIME:<기상 UTC>` — **기상 시각 정각** 알림
- 제목·설명(한국어 24h / English 12h): 예) `수면: 07:00 기상 (5주기, 수면 7시간 30분)` / `Sleep: wake 7:00 AM (5 cycles, 7 hr 30 min sleep)`
- RFC 5545 준수: CRLF 줄바꿈, 75옥텟 줄 접기(folding, UTF-8 문자 경계 보존), TEXT 이스케이프(`, ; \ 줄바꿈`), 고유 `UID`, `DTSTAMP`.
- 가져오기: **iPhone** → 내려받은 `.ics`를 "파일" 앱에서 열어 "캘린더에 추가" / **Android** → 다운로드 알림 또는 파일 앱에서 "캘린더(Google Calendar)로 열기". 일부 캘린더 앱은 알림 세부 동작이 다를 수 있습니다.

---

## 6. 테스트

전제: Node.js 18+ (이 저장소에서는 v22.12.0으로 실행). 추가 npm 패키지 없음.

```bash
cd income-engine/sleeptime-app

# 1) 문법 검증 (node --check)
for f in sleeptime.js ics.js app.js tests/core.test.js tests/ics.test.js; do node --check "$f"; done

# 2) 계산·ICS 단위테스트 (43개)
TZ=Asia/Seoul node --test tests/core.test.js tests/ics.test.js
#   또는: TZ=Asia/Seoul node --test
```

**최근 실행 결과 (2026-12-30)**

| 검증 | 명령 | 결과 |
|---|---|---|
| JS 문법 | `node --check` (sleeptime.js, ics.js, app.js, tests 2개) | **5/5 통과** |
| 계산 로직 | `TZ=Asia/Seoul node --test tests/core.test.js` | **26/26 통과** (자정 넘김·00:00·23:55·입면 15분 경계·월말/연말·12/24h 표기·입력 파싱) |
| ICS 생성 | `TZ=Asia/Seoul node --test tests/ics.test.js` | **17/17 통과** (UTC 변환·알람 2종·줄 접기 75옥텟·이스케이프·파일명·UID·기간) |
| 브라우저 E2E(선택) | `python3 tests/e2e_playwright.py` | **106/106 통과** (Chromium 161, 아래 설명) |

### 브라우저 E2E(선택) — 실제 화면·다운로드 확인

Python Playwright + Chromium headless가 준비된 환경에서:

```bash
python3 -m playwright install chromium-headless-shell   # 최초 1회
python3 tests/e2e_playwright.py
# 미리보기 스크린샷을 다시 만들려면: E2E_UPDATE_PREVIEW=1 python3 tests/e2e_playwright.py
```

검증 항목(106개):
- 시계 고정(`page.clock`, 2026-12-30 22:00 KST) 후 모드 A: 04:15/05:45/07:15 · `추천` 배지 · 카드 문구 · ARIA 라벨
- 모드 A 카드 클릭 → 다운로드 파일명 `sleeptime-20261231-wake-0545.ics`, `DTSTART:20261230T130000Z`, `DTEND:20261230T204500Z`, 알람 1개(지난 취침이라 15분 전 알람 없음)
- "지금 바로 자면?" 버튼 → 토스트 + 재계산
- 모드 B(07:00): 21:45(`지난 시각`)/23:15(`추천`)/00:45, 카드 클릭 → `sleeptime-20261230-bed-2315.ics`, `TRIGGER:-PT15M` + 기상 절대 알람 2개, CRLF·75옥텟
- 입력 00:00 · 빠른 선택 08:00 · 지난 취침 카드(알람 1개)
- EN 토글(문구·12h·`Best`·`Add to calendar`), 24h/12h 토글, en-US 브라우저 자동 감지, `?lang=ko` 덮어쓰기
- 375px 가로 넘침 없음, 1280px 3열 배치, 다크/라이트 배경, 콘솔 오류 0, HTTP 4xx/5xx 0, **외부 요청 0건**
- `file://`로 `index.html` 직접 열기: 카드·`.ics` 다운로드 정상

> `e2e_playwright.py`의 헤드리스 Chromium은 시스템 라이브러리가 필요한데, 이 작업 환경에서는 루트 권한이 없어 Ubuntu noble의 라이브러리 `.deb`를 `/workspace/tmp/`에 풀어 `LD_LIBRARY_PATH`로 실행했습니다. 일반 PC(브라우저가 설치된 환경)에서는 `python3 -m playwright install chromium-headless-shell`만으로 실행됩니다.

---

## 7. 무료 배포 방법 (⚠️ 겸직 허가 확인 후에만)

세 호스팅 모두 **정적 파일 그대로** 올리면 됩니다. 빌드 명령·환경 변수·서버 함수 없음 → 무료 티어로 운영 비용 0원.

### 7-0. 배포 전 공통: 자리표시자 도메인 치환

현재 파일에는 `your-domain.example` 자리표시자가 들어 있습니다. 실제 도메인(또는 `*.pages.dev`, `*.vercel.app`, `*.github.io` 주소)으로 **모두** 바꾸세요.

| 파일 | 위치 |
|---|---|
| `index.html` | `link rel="canonical"`, `og:url`, `og:image`, `twitter:image`, JSON-LD `WebApplication.url` |
| `robots.txt` | `Sitemap:` |
| `sitemap.xml` | `<loc>`, `hreflang` 3개 |

```bash
# 예: 실제 도메인이 https://sleeptime.kr 이라면
grep -rl 'your-domain.example' . | xargs sed -i 's#https://your-domain.example#https://sleeptime.kr#g'
```

### 7-1. GitHub Pages

1. 별도 계정의 저장소(예: `sleeptime`)에 `sleeptime-app/` 내용을 **저장소 루트**로 push. (허가 전에는 비공개 저장소에만 두고 Pages를 켜지 않습니다.)
2. 저장소 → **Settings → Pages → Build and deployment → Source: Deploy from a branch** → Branch `main`, 폴더 `/ (root)` → Save.
3. 1~2분 뒤 `https://<계정>.github.io/<저장소>/` 공개. (저장소 이름이 `<계정>.github.io`면 루트 URL)
4. 커스텀 도메인: Settings → Pages → Custom domain 입력 → 루트에 `CNAME` 파일 생성(도메인 한 줄) → DNS CNAME 연결 → **Enforce HTTPS** 체크.
5. 주의: 상대경로(`./styles.css`, `favicon.svg`, `./` 링크)만 사용하므로 하위 경로 배포에서도 동작합니다. 단 `canonical`·`og:image`는 절대 URL이어야 하므로 `https://<계정>.github.io/<저장소>/`로 치환하세요.

### 7-2. Cloudflare Pages

**Git 연동**
1. Cloudflare 대시보드 → **Workers & Pages → Create → Pages → Connect to Git** → 저장소 선택.
2. 빌드 설정: **Framework preset: None**, **Build command: (비움)**, **Build output directory: `/`** (또는 앱 파일이 있는 폴더).
3. Save and Deploy → `https://<프로젝트>.pages.dev` 발급. 이후 push마다 자동 배포.
4. **Custom domains** 탭에서 도메인 연결(무료 플랜 가능).

**직접 업로드(가장 빠름)**
1. **Create → Pages → Upload assets** → 프로젝트 이름 입력 → `sleeptime-app/` 폴더(또는 zip)를 드래그 앤 드롭 → Deploy.

### 7-3. Vercel

**Git 연동**
1. Vercel 대시보드 → **Add New… → Project → Import Git Repository**.
2. 설정: **Framework Preset: Other**, **Build Command: (비움/Override 끔)**, **Output Directory: `.`**, Install Command 없음 → Deploy.
3. `https://<프로젝트>.vercel.app` 발급, push마다 자동 배포. Settings → Domains에서 커스텀 도메인 연결.

**CLI(참고, 이번 작업에서는 실행하지 않음)**
```bash
npm i -g vercel
cd income-engine/sleeptime-app
vercel          # 프리뷰 배포 (질문: framework Other, output ".")
vercel --prod   # 프로덕션
```

### 7-4. 배포 직후 체크리스트 (허가 후)

- [ ] 인사·복무 부서 겸직 허가(또는 신고) 서면 확인을 먼저 받았는가 — **허가 전 공개·검색 등록 금지**
- [ ] `your-domain.example` 전부 실제 도메인으로 치환했는가 (`grep -rn your-domain.example .`)
- [ ] HTTPS 접속·`robots.txt`·`sitemap.xml` 접근 확인
- [ ] Google Search Console(URL 접두어 또는 도메인) · 네이버 서치어드바이저 소유 확인 → `sitemap.xml` 제출
- [ ] OG 미리보기 확인: 카카오(개발자 도구)·Facebook Sharing Debugger·X Card Validator
- [ ] 실기기 확인: iPhone Safari에서 카드 탭 → 파일 → 캘린더 추가 / Android Chrome에서 카드 탭 → Google 캘린더 추가
- [ ] 375px 실기기 가로 스크롤 없음, 다크·라이트 모두 확인
- [ ] `index.html`·`preview/`·`README`에 소속 회사·직무·사업장·고객 정보 0건인지 검색 (현재 앱 파일 전체에서 0건)
- [ ] 방문 분석 도구를 붙인다면: 쿠키/개인정보 고지, **개인정보처리방침** 페이지 신설(현재는 수집 0이라 없음)
- [ ] `og-image.png`·`preview/`는 업로드해도 되지만, `preview/`는 문서용이므로 배포 폴더에서 빼도 됩니다(참조하는 코드 없음).

---

## 8. 향후 AdSense·제휴 연결 시 겸직허가 체크포인트

> **현재 상태**: 이 앱에는 광고·제휴·추적·외부 요청이 **0건**입니다. 아래는 겸직 허가를 받은 **뒤에만** 진행할 절차 메모입니다.

### 8-1. 허가 전 하지 않을 것 (지금 지킨 것)

- AdSense 계정 생성·사이트 심사 신청·`adsbygoogle.js` 스크립트·`ads.txt` — **금지/보류**
- 쿠팡파트너스·각종 제휴 프로그램 가입·링크·배너 삽입 — **금지/보류**
- 공개 호스팅 배포·검색 등록·SNS/블로그 공유 — **금지**
- 도메인 구매·유료 호스팅·유료 계정 가입(과금) — 허가 전에는 불필요
- 방문 분석 도구 설치(쿠키·개인정보 이슈) — 허가 후, 고지·방침과 함께

### 8-2. 인사·복무 부서 문의 문구 (초안)

> "개인이 취미로 만든 무료 계산기 웹사이트(또는 정보 블로그)에 ① 디스플레이 광고(Google AdSense), ② 제휴 링크(쿠팡파트너스 등)를 붙여 월 소액의 수익이 발생할 경우, 겸직 허가·신고 대상인지 그리고 절차는 어떻게 되는지 문의드립니다. 해당 사이트에는 소속 회사·직무와 관련된 내용이 전혀 없으며, 무료로 공개할 예정입니다."

- [ ] 겸직 허가서/신고 결과를 **서면(파일)으로 보관** — 허가 범위에 "광고/제휴 포함 여부"가 명확한지 확인
- [ ] 세무 상담: 사업자등록·부가세·종합소득세, 해외 플랫폼(AdSense 등) 정산 — 허가 후 필요 시
- [ ] 별도 필명·이메일·계정·결제 계좌 사용, 회사 기기·번호·이메일 미사용

### 8-3. AdSense 연결 시 체크포인트 (허가 후에만)

| 단계 | 확인 사항 |
|---|---|
| 심사 전 사이트 준비 | **개인정보처리방침**(별도 페이지) + **소개/연락처(사이트 운영자 정보)** + 충분한 원 콘텐츠. 현재 FAQ 4문항뿐이므로, 설계문서의 롱테일 안내 페이지(교대근무/수험생/시차 적응)를 먼저 추가하는 것을 권장 |
| 광고 위치 | 설계문서 #6-B: **결과 카드 아래 1개 + 하단 1개**만. 첫 화면 전체 광고·콘텐츠 가리기·팝업 금지 |
| 광고 라벨/정책 | "광고" 구분이 보이게 배치, 오해를 부르는 문구("최저가", "치료" 등) 금지, AdSense 정책 페이지 재확인 |
| `ads.txt` | 루트에 `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` (AdSense에서 받은 게시자 ID) |
| 쿠키·개인정보 고지 | Google 광고 쿠키·맞춤 광고 고지, 개인정보처리방침에 수집·이용·제3자 처리(Google)·거부 방법 명시. 적용 법령(한국 개인정보보호법, 방문 지역에 따라 GDPR 등)에 따른 동의 배너 필요 여부 확인 |
| 수익 전망 | 수면 카테고리 단가·RPM은 **미확인** — 예상치를 만들어 적지 말고 공개 후 실제 데이터로 판단 |
| 연결 후 점검 | 광고 스크립트로 **외부 요청이 생기므로** `e2e_playwright.py`의 "외부 요청 0건" 체크는 허가 전 전용으로만 사용. 허가 후에는 허용 도메인 목록을 갱신 |
| 세무·기록 | 광고 수익 정산 내역·계약·약관 버전 보관 |

### 8-4. 제휴 링크 연결 시 체크포인트 (허가 후에만)

| 항목 | 확인 사항 |
|---|---|
| 대가성 고지 | 페이지 상단 + 링크 주변에 **"이 페이지는 제휴 활동의 일환으로 일정액의 수수료를 받을 수 있습니다"** 고정 문구(공정위 추천·보증 심사지침) |
| 링크 속성 | `<a href="…" target="_blank" rel="sponsored nofollow noopener">` + `"광고"` 또는 제휴 배지 |
| 쿠팡파트너스 조건 | 기본 요율 **결제금액의 3%**, 실적 인정 마지막 링크 접속 후 **24시간**, 최소 지급 **10,000원** — 2026-12-02 공식 안내 인용값이므로 **가입 전 partners.coupang.com 원문 재확인** |
| 상품 관련성 | 수면안대·귀마개·가습기·수면등 등 수면 카테고리만. 계산기 사용 흐름(카드 클릭·다운로드)을 가리거나 끼워 넣지 않기 |
| 배치 | 결과 카드 아래·FAQ 아래 등 사용자가 계산을 마친 지점. 표 내부·버튼처럼 보이는 가짜 링크 금지 |
| 금지 영역 | 수면제·의료기기·보험·대출 등 금융/의료 상품 제휴 — **비의료 원칙**과 충돌하므로 연결하지 않음 |
| 가격·표현 | 가격·할인율은 최신성 유지, "무조건", "100%", "최저가" 등 단정 표현 금지 |
| 겸직 확인 | 허가받은 겸직 범위에 **제휴(쿠팡파트너스 등) 활동이 포함**되는지 서면 확인 |
| 기록 | 제휴 프로그램 약관·고지 문구·스크린샷 버전 보관 |

### 8-5. 허가 후 진행 순서 (요약)

1. 겸직 서면 확인 → 2. (필요 시) 세무 상담 → 3. 별도 계정·도메인 → 4. `your-domain.example` 치환 후 배포 → 5. Search Console·서치어드바이저 등록 → 6. 개인정보처리방침·소개/연락처·롱테일 콘텐츠(교대근무/수험생/시차 적응) → 7. AdSense 신청 → 8. 제휴 가입·링크 → 9. 대가성 고지·약관 버전 기록.

---

## 9. 알려진 한계·메모 (정직한 표기)

- **`<input type="time">` 표시 형식**은 브라우저·OS 로케일을 따릅니다(한국어 Chrome은 `오전 07:00` 형태일 수 있음). 내부 값은 항상 24시간 `HH:MM`입니다.
- **`.ics` 가져오기 동작**은 캘린더 앱마다 조금씩 다릅니다(iOS 캘린더 / Google 캘린더에서 "일정 추가" 확인). 기상 알람은 절대 UTC 시각, 잘 시간 알림은 `DTSTART` 기준 15분 전 상대 트리거입니다.
- **모드 A 이벤트**는 시작이 "지금"이라 15분 전 알람이 이미 지난 시각이므로 생략하고 기상 알람만 넣습니다.
- **건강 정보 아님**: 90분 주기·입면 15분은 일반적으로 알려진 평균값이며 개인차·수면 질환과 무관합니다. 고지 문구를 임의로 삭제하지 마세요.
- **미확인 사항**: 검색량·광고 단가·수익성은 확인하지 않았습니다(설계문서와 동일하게 `[미확인]`). 배포 후 실측으로만 판단합니다.
- `site.webmanifest`의 아이콘은 192/512 PNG와 SVG를 포함합니다. PWA 설치를 강제하지 않으며 없어도 앱 동작에는 영향 없습니다.

---

## 10. 변경 이력

| 날짜 | 내용 |
|---|---|
| 2026-12-30 | v1.0 — 설계문서 #6-B 기반 첫 완성본. 정적 HTML/CSS/JS, `.ics` 다운로드, 한·영, 24/12h, 테스트 43개 + E2E 106개 통과. 외부 배포·가입·광고 0건(로컬 전용). |
