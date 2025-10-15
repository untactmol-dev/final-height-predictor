// 간이 또래평균(키) 테이블: 5~17세 범위 대략치(cm) — 교육용/휴리스틱
const AVG_TABLE = {
  M: {5:110,6:116,7:122,8:127,9:133,10:138,11:144,12:150,13:157,14:164,15:169,16:172,17:174},
  F: {5:109,6:115,7:121,8:127,9:133,10:139,11:145,12:151,13:156,14:159,15:161,16:162,17:163}
};

const $ = (sel)=>document.querySelector(sel);
const form = $('#calcForm');
const formError = $('#formError');

const inputs = {
  sex: $('#sex'),
  age: $('#age'),
  childHeight: $('#childHeight'),
  fatherHeight: $('#fatherHeight'),
  motherHeight: $('#motherHeight'),
  childWeight: $('#childWeight'),
  useLightAdjust: $('#useLightAdjust')
};

function validate(){
  formError.textContent = '';
  const v = Object.fromEntries(Object.entries(inputs).map(([k,el])=>[k, (el.type==='checkbox')?el.checked:el.value.trim()]));

  if(!v.sex) return '성별을 선택하세요.';
  const age = +v.age;
  if(isNaN(age) || age<2 || age>20) return '만 나이는 2~20 사이로 입력하세요.';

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

function lightAdjust(sex, age, childHeight){
  const table = AVG_TABLE[sex] || {};
  if(!table[age]) return 0;
  const avg = table[age];
  const diff = childHeight - avg;
  if(diff >= 3) return 2;
  if(diff <= -3) return -2;
  return 0;
}

form.addEventListener('submit', (e)=>{
  e.preventDefault();
  const err = validate();
  if(err){
    formError.textContent = err;
    return;
  }
  formError.textContent = '';

  const sex = inputs.sex.value;
  const age = +inputs.age.value;
  const childHeight = +inputs.childHeight.value;
  const father = +inputs.fatherHeight.value;
  const mother = +inputs.motherHeight.value;
  const weight = inputs.childWeight.value ? +inputs.childWeight.value : null;
  const useAdj = inputs.useLightAdjust.checked;

  // 기본 MPH
  const mphBase = mph(sex, father, mother);
  const low = mphBase - 8.5;
  const high = mphBase + 8.5;

  // 선택 보정
  let adj = 0;
  if(useAdj){
    adj = lightAdjust(sex, age, childHeight);
  }
  const final = Math.max(120, Math.min(220, mphBase + adj));

  // 데이터 저장 (MPA 방식: sessionStorage 사용)
  const resultData = {
    sex,
    age,
    childHeight,
    father,
    mother,
    weight,
    final,
    low,
    high,
    adj,
    useAdj
  };
  sessionStorage.setItem('heightCalcResult', JSON.stringify(resultData));

  // 로딩 페이지로 이동
  window.location.href = '/loading.html';
});

$('#btnReset').addEventListener('click', ()=>{
  form.reset();
  inputs.useLightAdjust.checked = true;
  formError.textContent = '';
});
