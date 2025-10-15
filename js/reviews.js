// 후기 카드 자동 스크롤 + 호버/터치 일시정지
const reviewsTrack = document.getElementById('reviewsTrack');

if (reviewsTrack) {
  const cards = reviewsTrack.querySelectorAll('.review-card-3d');

  // 각 카드에 마우스 호버 시 애니메이션 일시정지
  cards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      reviewsTrack.classList.add('paused');
    });

    card.addEventListener('mouseleave', () => {
      reviewsTrack.classList.remove('paused');
    });

    // 터치 이벤트 (모바일)
    card.addEventListener('touchstart', () => {
      reviewsTrack.classList.add('paused');
    });

    card.addEventListener('touchend', () => {
      setTimeout(() => {
        reviewsTrack.classList.remove('paused');
      }, 2000); // 2초 후 다시 재생
    });
  });
}
