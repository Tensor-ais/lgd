let lastFrameTime = 0;

/**
 * 경과 시간을 계산해 전투 로직과 화면을 갱신하고 다음 프레임을 예약합니다.
 * @name tickFrame
 * @function
 * @param {number} timestamp - 프레임 시각 또는 효과 진행률
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function tickFrame(timestamp) {
  const dt = Math.min((timestamp - lastFrameTime) / 1000, 0.033);
  lastFrameTime = timestamp;
  if (gameState === "upgrade") updateUpgrade(dt);
  if (gameState === "playing") {
    const step = hitStop > 0 ? dt * 0.12 : dt;
    hitStop = Math.max(0, hitStop - dt);
    updateCombat(step);
  }
  if (gameState !== "paused" && gameState !== "upgrade") updateEffects(dt);
  renderFrame();
  updateHud();
  drawPortraits();
  requestAnimationFrame(tickFrame);
}
