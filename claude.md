# PRD (Product Requirements Document)

애드센스 전면광고가 잘 나올 수 있도록 MPA 방식으로 제작 목표

## 1) 목표

* 부모 키와 아이의 현재 키/나이/성별을 기반으로 **성인 예상 키**를 계산하고, 신뢰구간(범위)과 간단한 해석 코멘트를 제공한다.
* **1분 내 입력 → 즉시 결과**. 모바일 최적화/공유용 메타 태그 포함.

## 2) 핵심 기능

1. **입력**

   * 아이 성별(남/여)
   * 아이 만 나이(년/개월)
   * 아이 현재 키(cm)
   * 아버지 키(cm)
   * 어머니 키(cm)
   * (선택) 아이 현재 체중(kg) — 결과 코멘트 보정에 사용(계산식 자체에는 미포함)
2. **계산**

   * 기본: **중간부모키(Mid-Parental Height, MPH)** 방식

     * 남아: `MPH = (아버지 + 어머니 + 13) / 2`
     * 여아: `MPH = (아버지 + 어머니 - 13) / 2`
     * **예상 성인키 = MPH**, **범위 = ± 8.5 cm** (문헌에서 자주 인용되는 대략 범위)
   * 보정(선택, 가벼운 가중): 아이 현재키가 또래 평균 대비 높/낮을 때 ±2cm 이내 미세 조정 (연령 기반 추정치 테이블을 간소화한 **휴리스틱**; 의료용 아님)
3. **결과**

   * 예상 성인키(소수점 1자리) + **범위**(최소~최대)
   * **게이지바(순수 CSS)** 시각화
   * 간단 코멘트(“부모 키 기준 예상치이며 개인차 큼”, “체중에 따른 생활습관 팁” 등)
   * 입력 값 **로컬 저장**(localStorage)
4. **부가**

   * **반응형 UI**, Pretendard 폰트, 접근성 레이블
   * **SEO/OG 메타**(제목/설명/이미지)
   * **오프라인 친화**(정적 파일)
   * **면책 문구**: 의료 진단 아님

## 3) 비기능 요구

* 성능: LCP < 2.0s(모바일), Lighthouse 90+ 목표
* 보안/프라이버시: 입력값 **서버 전송 없음**, 전부 로컬 처리
* 브라우저 호환: 최신 크롬/사파리/엣지/파폭

## 4) 페이지/플로우

* **/ (index.html)**

  1. 입력 폼 → 2) [계산하기] → 3) 결과 카드/게이지/코멘트 → 4) [리셋]/[PDF 저장] 옵션

## 5) 예외/검증

* 키 80~230cm, 체중 10~200kg, 나이 2~20세 입력 권장(범위 밖은 경고)
* 입력 누락/비정상 값 → 폼 하단 에러 메시지

## 6) 면책

* 본 계산기는 **교육·참고용**으로, 성장평가·진단/치료 목적이 아님. 정확한 평가는 전문의 상담 권장.

---

# 수식/로직 (요약)

```text
남아:  MPH = (아버지키 + 어머니키 + 13) / 2
여아:  MPH = (아버지키 + 어머니키 - 13) / 2
기본 예상키 = MPH
신뢰범위 = [MPH - 8.5, MPH + 8.5]

경량 보정(선택):
- 같은 나이 또래 평균 키(간이표)를 사용해 (현재키 - 또래평균) 차이를 구해,
  +3cm 초과면 +2cm, -3cm 미만이면 -2cm, 그 사이는 0cm (클리닉 용도 아님)
최종 예상키 = clamp(기본예상키 + 보정, 120, 220)
```

> 주: Khamis-Roche 같은 고급 모델은 참조 퍼센타일/상수표가 필요해 정적 단일페이지에선 과대. 본 설계는 간단·경향 파악 중심.

---

# 폴더 구조

```
final-height-calculator/
├─ index.html
├─ css/
│  └─ styles.css
├─ js/
│  └─ app.js
└─ assets/
   ├─ og-image.jpg         (공유 썸네일)
   └─ favicon.ico
```

---

# 전체 코드

## 1) `index.html`

```html
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>최종예상키 계산기 | 부모 키 기준 간단 예측</title>
  <meta name="description" content="부모 키와 아이의 현재 키/나이로 성인 예상 키를 간단히 계산하세요. 의료용 진단이 아닌 교육·참고용 도구입니다." />

  <!-- Open Graph / Twitter -->
  <meta property="og:type" content="website" />
  <meta property="og:title" content="최종예상키 계산기" />
  <meta property="og:description" content="부모 키 + 현재 키/나이로 성인 예상 키를 추정합니다. (교육용)" />
  <meta property="og:image" content="/assets/og-image.jpg" />
  <meta property="og:url" content="/" />
  <meta name="twitter:card" content="summary_large_image" />

  <link rel="icon" href="/assets/favicon.ico" />
  <!-- Pretendard (CDN) -->
  <link rel="preconnect" href="https://cdn.jsdelivr.net" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css" />
  <link rel="stylesheet" href="/css/styles.css" />
</head>
<body>
  <header class="container">
    <h1>최종예상키 계산기</h1>
    <p class="subtitle">부모 키 기준 간단 예측 (교육·참고용)</p>
  </header>

  <main class="container">
    <section class="card">
      <h2>입력</h2>
      <form id="calcForm" novalidate>
        <div class="grid">
          <div class="field">
            <label for="sex">아이 성별</label>
            <select id="sex" required>
              <option value="" selected disabled>선택</option>
              <option value="M">남아</option>
              <option value="F">여아</option>
            </select>
          </div>

          <div class="field">
            <label for="ageYears">나이(년)</label>
            <input id="ageYears" type="number" inputmode="numeric" min="2" max="20" placeholder="예: 12" required />
          </div>

          <div class="field">
            <label for="ageMonths">나이(개월)</label>
            <input id="ageMonths" type="number" inputmode="numeric" min="0" max="11" placeholder="0~11" value="0" />
          </div>

          <div class="field">
            <label for="childHeight">현재 키 (cm)</label>
            <input id="childHeight" type="number" inputmode="decimal" min="80" max="230" placeholder="예: 150" required />
          </div>

          <div class="field">
            <label for="fatherHeight">아버지 키 (cm)</label>
            <input id="fatherHeight" type="number" inputmode="decimal" min="120" max="230" placeholder="예: 175" required />
          </div>

          <div class="field">
            <label for="motherHeight">어머니 키 (cm)</label>
            <input id="motherHeight" type="number" inputmode="decimal" min="120" max="230" placeholder="예: 162" required />
          </div>

          <div class="field">
            <label for="childWeight">현재 체중 (kg) <span class="muted">(선택)</span></label>
            <input id="childWeight" type="number" inputmode="decimal" min="10" max="200" placeholder="예: 45" />
          </div>
        </div>

        <div class="options">
          <label class="checkbox">
            <input type="checkbox" id="useLightAdjust" checked />
            <span>또래 평균 대비 경량 보정(±2cm 이내) 적용</span>
          </label>
        </div>

        <div id="formError" class="error" role="alert" aria-live="polite"></div>

        <div class="actions">
          <button type="submit" class="btn primary">계산하기</button>
          <button type="button" id="btnReset" class="btn">리셋</button>
        </div>
      </form>
    </section>

    <section id="resultSection" class="card hidden" aria-live="polite">
      <h2>결과</h2>
      <div class="result-row">
        <div>
          <div class="result-main"><span id="finalHeightText">—</span> cm</div>
          <div class="result-sub">예상 범위: <span id="rangeText">—</span> cm</div>
          <div class="result-note" id="adjustNote"></div>
        </div>
      </div>

      <div class="gauge">
        <div class="gauge-track">
          <div class="gauge-fill" id="gaugeFill" style="width:0%"></div>
        </div>
        <div class="gauge-scale">
          <span>140</span><span>160</span><span>180</span><span>200</span>
        </div>
      </div>

      <div class="callout">
        이 계산기는 의료 진단이 아닌 <b>교육·참고용</b>입니다. 개인별 성장 속도, 영양·수면·운동, 사춘기 시기 등에 따라 실제 최종키는 크게 달라질 수 있습니다.
      </div>
    </section>
  </main>

  <footer class="container footer">
    <small>© 2025 최종예상키 계산기 · 모든 계산은 기기 내에서만 처리됩니다.</small>
  </footer>

  <script src="/js/app.js"></script>
</body>
</html>
```

## 2) `css/styles.css`

```css
:root{
  --bg:#0b0b0c; --card:#111216; --text:#e9e9ee; --muted:#a6a7ad;
  --accent:#6ea8fe; --accent2:#9be1a2; --danger:#ff6b6b; --border:#1a1b22;
}
*{box-sizing:border-box}
html,body{height:100%}
body{
  margin:0; font-family:Pretendard, system-ui, -apple-system, Segoe UI, Roboto, "Noto Sans KR", Arial, sans-serif;
  background:linear-gradient(180deg,#0b0b0c 0%, #0f1015 100%); color:var(--text);
}
.container{max-width:920px; margin:0 auto; padding:24px}
header{padding-top:28px; text-align:center}
h1{margin:0 0 6px; font-size:28px}
.subtitle{margin:0; color:var(--muted)}
.card{
  background:var(--card); border:1px solid var(--border); border-radius:16px; padding:20px; margin-top:18px;
  box-shadow:0 6px 20px rgba(0,0,0,.25)
}
h2{margin:0 0 16px; font-size:20px}
.grid{
  display:grid; gap:14px;
  grid-template-columns:repeat(2, minmax(0,1fr));
}
@media (max-width:640px){ .grid{grid-template-columns:1fr} }
.field label{display:block; margin:0 0 8px; font-weight:600}
.field input, .field select{
  width:100%; padding:12px 12px; border-radius:10px; border:1px solid var(--border);
  background:#0f1014; color:var(--text); outline:none;
}
.field input:focus, .field select:focus{border-color:#2a6bff}
.muted{color:var(--muted); font-weight:400; font-size:12px}
.options{margin-top:6px}
.checkbox{display:flex; align-items:center; gap:10px; cursor:pointer; user-select:none}
.checkbox input{width:18px; height:18px}

.actions{display:flex; gap:10px; margin-top:16px}
.btn{
  padding:12px 16px; border-radius:10px; border:1px solid var(--border); background:#171821; color:var(--text);
  cursor:pointer
}
.btn.primary{background:linear-gradient(135deg,#3461ff,#6ea8fe); border:0; font-weight:700}
.btn:hover{filter:brightness(1.05)}
.btn:active{transform:translateY(1px)}

.error{color:var(--danger); margin-top:10px; min-height:20px}
.hidden{display:none}

.result-row{display:flex; gap:20px; align-items:flex-end}
.result-main{font-size:36px; font-weight:800}
.result-sub{color:var(--muted); margin-top:6px}
.result-note{margin-top:8px; color:var(--accent2)}

.gauge{margin-top:18px}
.gauge-track{
  height:18px; width:100%; background:#0c0d12; border:1px solid var(--border); border-radius:999px; overflow:hidden
}
.gauge-fill{
  height:100%; background:linear-gradient(90deg,#22d3ee,#38bdf8,#60a5fa);
  width:0%; transition:width .6s ease
}
.gauge-scale{display:flex; justify-content:space-between; margin-top:6px; color:var(--muted); font-size:12px}

.callout{
  margin-top:14px; padding:12px 14px; border:1px dashed #2a2c36; border-radius:12px; background:#0e1118; color:#d5d7df
}

.footer{opacity:.8; text-align:center; padding-bottom:40px}
```

## 3) `js/app.js`

```javascript
// 간이 또래평균(키) 테이블: 5~17세 범위 대략치(cm) — 교육용/휴리스틱
// (실제 임상 표와 다를 수 있으므로 보정 가중치는 매우 작게 적용)
const AVG_TABLE = {
  M: {5:110,6:116,7:122,8:127,9:133,10:138,11:144,12:150,13:157,14:164,15:169,16:172,17:174},
  F: {5:109,6:115,7:121,8:127,9:133,10:139,11:145,12:151,13:156,14:159,15:161,16:162,17:163}
};

const $ = (sel)=>document.querySelector(sel);
const form = $('#calcForm');
const resultSection = $('#resultSection');
const formError = $('#formError');
const gaugeFill = $('#gaugeFill');

const inputs = {
  sex: $('#sex'),
  ageYears: $('#ageYears'),
  ageMonths: $('#ageMonths'),
  childHeight: $('#childHeight'),
  fatherHeight: $('#fatherHeight'),
  motherHeight: $('#motherHeight'),
  childWeight: $('#childWeight'),
  useLightAdjust: $('#useLightAdjust')
};

const outputs = {
  finalHeightText: $('#finalHeightText'),
  rangeText: $('#rangeText'),
  adjustNote: $('#adjustNote')
};

function saveLocal(){
  const data = {};
  Object.entries(inputs).forEach(([k,el])=>{
    data[k] = (el.type === 'checkbox') ? el.checked : el.value;
  });
  localStorage.setItem('fhc_inputs', JSON.stringify(data));
}
function loadLocal(){
  const raw = localStorage.getItem('fhc_inputs');
  if(!raw) return;
  try{
    const data = JSON.parse(raw);
    Object.entries(inputs).forEach(([k,el])=>{
      if(data[k] !== undefined){
        if(el.type === 'checkbox') el.checked = !!data[k];
        else el.value = data[k];
      }
    });
  }catch(e){}
}

function validate(){
  formError.textContent = '';
  const v = Object.fromEntries(Object.entries(inputs).map(([k,el])=>[k, (el.type==='checkbox')?el.checked:el.value.trim()]));

  if(!v.sex) return '아이 성별을 선택하세요.';
  const ageY = +v.ageYears, ageM = +(v.ageMonths||0);
  if(isNaN(ageY) || ageY<2 || ageY>20) return '나이(년)는 2~20 사이로 입력하세요.';
  if(isNaN(ageM) || ageM<0 || ageM>11) return '나이(개월)는 0~11 사이로 입력하세요.';

  const cH = +v.childHeight, fH = +v.fatherHeight, mH = +v.motherHeight;
  if([cH,fH,mH].some(x=>isNaN(x))) return '키 입력값을 확인하세요.';
  if(cH<80 || cH>230) return '현재 키는 80~230cm 내에서 입력하세요.';
  if(fH<120 || fH>230 || mH<120 || mH>230) return '부모 키는 120~230cm 내에서 입력하세요.';

  if(v.childWeight){
    const w = +v.childWeight;
    if(isNaN(w) || w<10 || w>200) return '체중은 10~200kg 내에서 입력하세요.';
  }
  return null;
}

function mph(sex, father, mother){
  return (sex === 'M')
    ? (father + mother + 13)/2
    : (father + mother - 13)/2;
}

// 간단 보정: 또래평균과 현재키 차이가 ±3cm 넘으면 ±2cm 보정
function lightAdjust(sex, ageYears, childHeight){
  const table = AVG_TABLE[sex] || {};
  // 범위 밖이면 보정 0
  if(!table[ageYears]) return 0;
  const avg = table[ageYears];
  const diff = childHeight - avg;
  if(diff >= 3) return 2;      // 평균보다 충분히 크면 +2cm
  if(diff <= -3) return -2;    // 평균보다 작으면 -2cm
  return 0;
}

// 게이지: 140~200cm 스케일
function gaugeWidth(cm){
  const min=140, max=200;
  const clamped = Math.max(min, Math.min(max, cm));
  return ((clamped - min) / (max - min))*100;
}

function format1(n){ return (Math.round(n*10)/10).toFixed(1); }

form.addEventListener('submit', (e)=>{
  e.preventDefault();
  const err = validate();
  if(err){
    formError.textContent = err;
    resultSection.classList.add('hidden');
    return;
  }
  formError.textContent = '';

  const sex = inputs.sex.value;
  const ageY = +inputs.ageYears.value;
  const ageM = +(inputs.ageMonths.value || 0);
  const childHeight = +inputs.childHeight.value;
  const father = +inputs.fatherHeight.value;
  const mother = +inputs.motherHeight.value;
  const useAdj = inputs.useLightAdjust.checked;

  // 기본 MPH
  const mphBase = mph(sex, father, mother);

  // 신뢰범위 ±8.5
  const low = mphBase - 8.5;
  const high = mphBase + 8.5;

  // 선택 보정
  let adj = 0;
  if(useAdj){
    adj = lightAdjust(sex, ageY, childHeight);
  }
  const final = Math.max(120, Math.min(220, mphBase + adj));

  // 출력
  outputs.finalHeightText.textContent = format1(final);
  outputs.rangeText.textContent = `${format1(low)} ~ ${format1(high)}`;
  outputs.adjustNote.textContent = (adj === 0)
    ? '보정 없음(부모 키 기준 예상치)'
    : (adj > 0 ? `또래 평균보다 현재키가 높은 편 → +${adj}cm 보정` : `또래 평균보다 낮은 편 → ${adj}cm 보정`);

  gaugeFill.style.width = `${gaugeWidth(final)}%`;
  resultSection.classList.remove('hidden');

  saveLocal();
});

$('#btnReset').addEventListener('click', ()=>{
  form.reset();
  inputs.ageMonths.value = '0';
  inputs.useLightAdjust.checked = true;
  formError.textContent = '';
  resultSection.classList.add('hidden');
  localStorage.removeItem('fhc_inputs');
});

window.addEventListener('DOMContentLoaded', loadLocal);
```

---

## 배포/운영 팁

* **Vercel/Cloudflare Pages**에 그대로 업로드하면 끝. (정적 호스팅)
* `assets/og-image.jpg`는 1200×630 권장, 서비스명/간단 카피 포함.
* `robots.txt`, `sitemap.xml`을 루트에 두면 SEO에 도움.
* 프라이버시 정책 문구(“입력 데이터는 서버로 전송되지 않습니다”)를 푸터에 추가하면 신뢰도 ↑.

## 향후 고도화 아이디어

* **연령별 평균 키 테이블** 정교화(공식 공개 데이터 기반) + 선택형 “정밀 모드”
* **PDF 내보내기**, **다국어(ko/en/jp)**, **다크/라이트 토글**
* **공유용 결과 이미지 자동 생성**(캔버스로 렌더, `<canvas> → toDataURL()`)
- # 수정 요청 \
- 지금과 같이 하니까 너무 이상하다. 아랫쪽에 좌우 스크롤바가 생기는 것도 마음에 들지 않아. 그냥 hover over card to pause scroll 기술을 적용해주면 좋겠어. 총 6개의 후기가 내가 손을 대지 않아도 우측에서 좌측으로 스크롤이 자동으로 매우 천천히 되면서 내가 마우스로 가져가거나 모바일에서 손가락으로 만지면 해당 후기의 카드가 멈추는 거야.