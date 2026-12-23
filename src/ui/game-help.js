/**
 * 진행 방식과 키보드 조작법을 표시합니다.
 * @name showGameHelp
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function showGameHelp() {
  showOverlay(`<section class="dialog game-help" aria-labelledby="gameHelpTitle">
  <div class="dialog-heading"><h2 id="gameHelpTitle">게임 방법</h2><p>직업을 고르고 네 지역에서 총 20웨이브를 돌파하세요. 레벨이 오르면 버프를 선택할 수 있어요.</p></div>
  <dl>
   <dt>이동</dt><dd>WASD / 방향키</dd>
   <dt>조준</dt><dd>마우스</dd>
   <dt>공격</dt><dd>클릭 / J</dd>
   <dt>대시</dt><dd>Space / K</dd>
   <dt>필살기</dt><dd>E</dd>
   <dt>일시정지</dt><dd>Esc</dd>
  </dl>
  <p>궁수는 공격 버튼을 누른 채로 차징하고, 놓으면 화살을 발사해요.</p>
  <div class="actions"><button class="secondary" id="closeGameHelp">돌아가기</button></div>
 </section>`);
  const close = getElement("closeGameHelp");
  close.onclick = /**
   * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name showGameHelp_onclick
   * @function
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => {
    showTitle();
    getElement("gameHelp").focus();
  };
  close.onkeydown = /**
   * ‘onkeydown’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name showGameHelp_onkeydown
   * @function
   * @param {KeyboardEvent} e - 등록된 입력 이벤트
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (e) => {
    if (e.key === "Escape") close.click();
  };
  close.focus();
}
