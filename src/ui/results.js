/**
 * 전투 결과를 기록하고 승리 또는 패배 화면을 엽니다.
 * @name finishRun
 * @function
 * @param {boolean} win - 최종 클리어 여부
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function finishRun(win) {
  const recordSaved = saveRun(win);
  showResult(win, recordSaved);
}

/**
 * 클리어 여부, 전투 통계, 랭킹 및 재도전 버튼을 표시합니다.
 * @name showResult
 * @function
 * @param {boolean} win - 최종 클리어 여부
 * @param {boolean} recordSaved - 기록 저장 성공 여부
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function showResult(win, recordSaved) {
  gameState = win ? "win" : "dead";
  resetInput();
  showBanner("");
  showOverlay(
    `<div class="title-card">${win ? '<div class="eyebrow">ALL FOUR SEALS BROKEN</div>' : ""}<h2 style="color:#efd3a1;font-size:30px">${win ? "네 개의 봉인을 해방했다" : "GAME OVER"}</h2>${win ? '<p class="intro">숲과 성, 화산과 심연에 다시 고요가 찾아온다.</p>' : ""}<p class="stats">${JOBS[player.job].name} · LV ${player.lv} · WAVE ${currentWave} / 20<br>처치 ${kills} · 최고 콤보 ${maxCombo}<br>${win ? "클리어 시간 " + formatClearTime(Math.floor(elapsedPlaySeconds * 1000)) : Math.floor(elapsedPlaySeconds / 60) + "분 " + Math.floor(elapsedPlaySeconds % 60) + "초"}</p>${recordSaved ? "" : '<p role="status">이 브라우저에 기록을 저장할 수 없습니다.</p>'}<div class="actions"><button class="secondary" id="resultRanking">랭킹</button><button class="secondary" id="chooseAgain">직업 선택</button><button class="primary" id="restart">다시 도전 ↗</button></div><button class="secondary result-title" id="resultTitle">타이틀 화면으로 돌아가기</button></div>`,
  );
  getElement("resultTitle").onclick = showTitle;
  getElement("chooseAgain").onclick = /**
   * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name showResult_onclick
   * @function
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => {
    showTitle();
    showSelection();
  };
  getElement("restart").onclick = /**
   * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name showResult_onclick_2
   * @function
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => askNickname(/**
   * ‘showResult_onclick_2’ 기능에 필요한 내부 콜백을 실행합니다.
   * @name showResult_onclick_2_askNickname
   * @function
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => showResult(win, recordSaved));
  getElement("resultRanking").onclick = /**
   * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name showResult_onclick_3
   * @function
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => showRankings(/**
   * ‘showResult_onclick_3’ 기능에 필요한 내부 콜백을 실행합니다.
   * @name showResult_onclick_3_showRankings
   * @function
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => showResult(win, recordSaved));
}
