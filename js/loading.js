// 로딩 페이지 로직
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
const loadingTip = document.getElementById('loadingTip');

const tips = [
  '부모 키 데이터를 분석하고 있습니다...',
  '또래 평균 키와 비교하고 있습니다...',
  '성장 패턴을 예측하고 있습니다...',
  '맞춤형 코멘트를 생성하고 있습니다...',
  '최종 결과를 준비하고 있습니다...'
];

let currentPercent = 0;
let currentTipIndex = 0;

// 1~100% 증가 애니메이션
const interval = setInterval(() => {
  currentPercent += 1;
  progressFill.style.width = currentPercent + '%';
  progressPercent.textContent = currentPercent;

  // 팁 변경 (20%, 40%, 60%, 80%)
  if(currentPercent === 20 || currentPercent === 40 || currentPercent === 60 || currentPercent === 80){
    currentTipIndex++;
    if(currentTipIndex < tips.length){
      loadingTip.textContent = tips[currentTipIndex];
    }
  }

  // 100% 도달 시 결과 페이지로 이동
  if(currentPercent >= 100){
    clearInterval(interval);
    setTimeout(() => {
      window.location.href = '/result.html';
    }, 500);
  }
}, 30); // 30ms마다 1% 증가 (약 3초)
