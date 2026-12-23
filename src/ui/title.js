/**
 * 게임 오버레이에 화면 마크업을 표시합니다.
 * @name showOverlay
 * @function
 * @param {string} html - 표시할 HTML
 * @returns {void} 반환값 없음.
 * @throws {TypeError} 필요한 DOM 요소나 캔버스 컨텍스트가 유효하지 않은 경우.
 */
function showOverlay(html) {
  getElement("overlay").innerHTML = html;
  getElement("overlay").hidden = false;
}

/**
 * 키와 포인터 입력 및 차징 상태를 정리합니다.
 * @name resetInput
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function resetInput() {
  pressedKeys.clear();
  mouse.down = false;
  if (player) {
    player.held = false;
    player.charging = 0;
  }
}

/**
 * 게임 상태를 초기화하고 타이틀 메뉴를 엽니다.
 * @name showTitle
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function showTitle() {
  hitStop = 0;
  upgradeElapsed = 0;
  gameState = "title";
  resetInput();
  currentRegion = 0;
  currentWave = 0;
  player = newPlayer(selectedJob);
  enemies = [];
  shots = [];
  pets = [];
  zones = [];
  meteors = [];
  effects = [];
  dust = [];
  texts = [];
  getElement("hud").hidden = true;
  showBanner("");
  showOverlay(
    `<div class="title-card"><h1>WARRIOR <span>LEGENDS</span></h1><div class="rule"></div><div class="title-actions"><button class="primary" id="start">여정 시작</button><button class="secondary title-help" id="gameHelp">게임 방법</button><button class="secondary title-help" id="ranking">랭킹</button></div></div>`,
  );
  getElement("start").onclick = showSelection;
  getElement("gameHelp").onclick = showGameHelp;
  getElement("ranking").onclick = showRankings;
}
