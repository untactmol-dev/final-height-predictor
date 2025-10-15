// 결과 페이지 로직
const data = JSON.parse(sessionStorage.getItem('heightCalcResult'));

if(!data){
  // 데이터가 없으면 메인 페이지로
  window.location.href = '/';
}

const $ = (sel) => document.querySelector(sel);

// 결과 표시
$('#finalHeightText').textContent = format1(data.final);
$('#rangeText').textContent = `${format1(data.low)} ~ ${format1(data.high)}`;

// 보정 노트
if(data.adj === 0){
  $('#adjustNote').textContent = '보정 없음 (부모 키 기준 예상치)';
} else {
  $('#adjustNote').textContent = data.adj > 0
    ? `또래 평균보다 현재키가 높은 편 → +${data.adj}cm 보정`
    : `또래 평균보다 낮은 편 → ${data.adj}cm 보정`;
}

// 게이지
const gaugeWidth = (cm) => {
  const min = 140, max = 200;
  const clamped = Math.max(min, Math.min(max, cm));
  return ((clamped - min) / (max - min)) * 100;
};
$('#gaugeFill').style.width = `${gaugeWidth(data.final)}%`;

// 소수점 1자리
function format1(n){ return (Math.round(n*10)/10).toFixed(1); }

// ========== 나이/성별별 동적 코멘트 ==========

// 1) 현재 키 분석
function getCurrentHeightAnalysis(sex, age, childHeight){
  const sexText = sex === 'M' ? '남자' : '여자';
  const AVG_TABLE = {
    M: {5:110,6:116,7:122,8:127,9:133,10:138,11:144,12:150,13:157,14:164,15:169,16:172,17:174},
    F: {5:109,6:115,7:121,8:127,9:133,10:139,11:145,12:151,13:156,14:159,15:161,16:162,17:163}
  };
  const avg = AVG_TABLE[sex][age];

  if(!avg){
    return `만 ${age}세 ${sexText}의 현재 키는 ${childHeight}cm입니다. 개인차가 크므로 지속적인 관찰이 필요합니다.`;
  }

  const diff = childHeight - avg;
  if(diff > 5){
    return `만 ${age}세 ${sexText}의 평균 키는 약 ${avg}cm인데, 현재 ${childHeight}cm로 평균보다 ${Math.abs(diff).toFixed(1)}cm 더 큽니다. 또래 대비 키가 큰 편이네요!`;
  } else if(diff < -5){
    return `만 ${age}세 ${sexText}의 평균 키는 약 ${avg}cm인데, 현재 ${childHeight}cm로 평균보다 ${Math.abs(diff).toFixed(1)}cm 작습니다. 충분한 영양과 수면이 중요합니다.`;
  } else {
    return `만 ${age}세 ${sexText}의 평균 키는 약 ${avg}cm인데, 현재 ${childHeight}cm로 평균 범위 내에 있습니다. 건강하게 성장하고 있네요!`;
  }
}

// 2) 성장 팁 (나이/성별별)
function getGrowthTips(sex, age){
  const tips = [];

  // 나이별 팁
  if(age >= 2 && age <= 7){
    tips.push('충분한 수면(하루 10~12시간)이 성장호르몬 분비에 매우 중요합니다.');
    tips.push('매일 야외활동으로 햇빛을 쬐어 비타민D를 생성하세요.');
    tips.push('편식하지 않고 균형잡힌 식사를 하는 것이 중요합니다.');
  } else if(age >= 8 && age <= 12){
    tips.push('하루 9~11시간의 규칙적인 수면 패턴을 유지하세요.');
    tips.push('점프, 달리기, 농구 같은 성장판 자극 운동이 도움이 됩니다.');
    tips.push('칼슘, 단백질, 비타민이 풍부한 식사를 챙기세요.');
  } else if(age >= 13 && age <= 17){
    tips.push('사춘기에는 하루 8~10시간 수면이 필수입니다.');
    tips.push('스트레칭과 근력운동을 병행하면 자세 교정에도 좋습니다.');
    tips.push('탄산음료, 패스트푸드는 줄이고 균형잡힌 식단을 유지하세요.');
  } else {
    tips.push('성장판이 닫히기 전까지 꾸준한 운동과 영양 관리가 중요합니다.');
    tips.push('하루 7~9시간의 충분한 수면을 취하세요.');
    tips.push('스트레스 관리와 올바른 자세 유지도 성장에 도움이 됩니다.');
  }

  // 성별 추가 팁
  if(sex === 'M'){
    if(age >= 13){
      tips.push('남자는 사춘기 시작 시점이 여자보다 늦지만, 성장 기간이 더 길 수 있습니다.');
    }
  } else {
    if(age >= 10){
      tips.push('여자는 초경 이후에도 2~3년간 성장할 수 있으니 꾸준히 관리하세요.');
    }
  }

  return tips;
}

// 3) 음식 추천 (나이별)
function getFoodRecommendations(age){
  if(age >= 2 && age <= 7){
    return [
      { icon: '🥛', name: '우유', desc: '칼슘과 단백질이 풍부해 뼈 성장에 도움' },
      { icon: '🥚', name: '계란', desc: '성장에 필수적인 단백질과 비타민D' },
      { icon: '🍌', name: '바나나', desc: '칼륨과 에너지를 공급하는 간식' }
    ];
  } else if(age >= 8 && age <= 12){
    return [
      { icon: '🐟', name: '생선', desc: '오메가-3와 단백질이 풍부한 성장 식품' },
      { icon: '🥦', name: '브로콜리', desc: '칼슘, 비타민C, 식이섬유가 풍부' },
      { icon: '🥜', name: '견과류', desc: '아연과 마그네슘이 성장판 발달에 도움' }
    ];
  } else if(age >= 13 && age <= 17){
    return [
      { icon: '🥩', name: '살코기', desc: '단백질과 철분이 풍부해 근육 성장 지원' },
      { icon: '🥬', name: '시금치', desc: '철분과 비타민K로 뼈 건강 증진' },
      { icon: '🍊', name: '오렌지', desc: '비타민C가 콜라겐 생성을 도와 성장 촉진' }
    ];
  } else {
    return [
      { icon: '🥛', name: '우유', desc: '칼슘과 단백질이 풍부' },
      { icon: '🥚', name: '계란', desc: '성장에 필수적인 단백질' },
      { icon: '🥬', name: '채소', desc: '비타민과 미네랄이 풍부' }
    ];
  }
}

// ========== 렌더링 ==========

$('#currentHeightAnalysis').textContent = getCurrentHeightAnalysis(data.sex, data.age, data.childHeight);

const tipsHtml = getGrowthTips(data.sex, data.age).map(tip => `<li>${tip}</li>`).join('');
$('#growthTips').innerHTML = `<ul>${tipsHtml}</ul>`;

const foods = getFoodRecommendations(data.age);
const foodsHtml = foods.map(f => `
  <div class="food-item">
    <div class="food-icon">${f.icon}</div>
    <div class="food-name">${f.name}</div>
    <div class="food-desc">${f.desc}</div>
  </div>
`).join('');
$('#foodRecommendations').innerHTML = foodsHtml;
