/**
 * 선택한 직업으로 전투 상태를 초기화하고 1웨이브를 시작합니다.
 * @name startRun
 * @function
 * @param {string} [job] - 직업 ID
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function startRun(job = selectedJob) {
  hitStop = 0;
  upgradeElapsed = 0;
  selectedJob = job;
  player = newPlayer(job);
  gameState = "playing";
  currentWave = 0;
  currentRegion = 0;
  kills = 0;
  elapsedPlaySeconds = 0;
  combo = 0;
  maxCombo = 0;
  comboTime = 0;
  rerolls = 2;
  nextEntityId = 0;
  enemies = [];
  shots = [];
  effects = [];
  pets = [];
  zones = [];
  meteors = [];
  texts = [];
  dust = [];
  resetInput();
  getElement("overlay").hidden = true;
  getElement("hud").hidden = false;
  getElement("pause").textContent = "Ⅱ";
  getElement("classLabel").textContent = JOBS[job].name;
  getElement("basicName").textContent = JOBS[job].attack;
  getElement("basicHint").textContent =
    job === "archer"
      ? "꾹 누른 뒤 놓기"
      : job === "mage"
        ? "마우스 위치에 낙하"
        : "클릭 한 번 · 공격 한 번";
  getElement("burstName").textContent = JOBS[job].ult;
  renderBuffStrip();
  nextWave();
  canvas.focus();
}
