/**
 * 공격 키를 누른 상태로 전환하고 직업별 공격 입력을 처리합니다.
 * @name pressAttack
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function pressAttack() {
  if (gameState !== "playing" || player.held) return;
  player.held = true;
  if (player.job === "archer") player.charging = 0;
  else basicAttack();
}

/**
 * 공격 입력을 해제하고 필요한 경우 차징 화살을 발사합니다.
 * @name releaseAttack
 * @function
 * @param {boolean} [fire] - 입력 해제 시 화살을 발사할지 여부
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function releaseAttack(fire = true) {
  if (!player) return;
  if (player.held && player.job === "archer" && fire && gameState === "playing")
    basicAttack(player.charging / chargeDuration());
  player.held = false;
  player.charging = 0;
}

/**
 * 키보드 이벤트를 내부에서 사용하는 키 이름으로 변환합니다.
 * @name gameKey
 * @function
 * @param {KeyboardEvent} event - 변환할 입력 이벤트
 * @returns {string} 정규화된 키 이름.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function gameKey(event) {
  return /^Key[A-Z]$/.test(event.code)
    ? event.code.slice(3).toLowerCase()
    : event.code === "Space"
      ? " "
      : event.key.toLowerCase();
}

addEventListener("keydown", /**
 * ‘keydown’ 이벤트를 받아 게임 입력 또는 화면 동작을 처리합니다.
 * @name controls_keydown
 * @function
 * @param {KeyboardEvent} e - 등록된 입력 이벤트
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
(e) => {
  if (
    e.target.closest("button,input,select,textarea,a") ||
    ["title", "select", "ranking", "dead", "win"].includes(gameState)
  )
    return;
  const k = gameKey(e);
  if (
    [
      "w",
      "a",
      "s",
      "d",
      "arrowup",
      "arrowdown",
      "arrowleft",
      "arrowright",
      "j",
      "k",
      "e",
      " ",
      "escape",
      "b",
      "1",
      "2",
      "3",
    ].includes(k)
  ) {
    if (e.target.tagName !== "INPUT") e.preventDefault();
    if (!e.repeat) {
      if (k === "escape" || k === "b") pause();
      if (gameState === "upgrade" && ["1", "2", "3"].includes(k)) {
        const b = offered[Number(k) - 1];
        if (b) selectBuff(b.id);
      }
      if (k === "j") pressAttack();
      if (k === " " || k === "k") performDash();
      if (k === "e") activateUltimate();
    }
    pressedKeys.add(k);
  }
});

addEventListener("keyup", /**
 * ‘keyup’ 이벤트를 받아 게임 입력 또는 화면 동작을 처리합니다.
 * @name controls_keyup
 * @function
 * @param {KeyboardEvent} e - 등록된 입력 이벤트
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
(e) => {
  const k = gameKey(e);
  pressedKeys.delete(k);
  if (k === "j") releaseAttack();
});

addEventListener("blur", /**
 * ‘blur’ 이벤트를 받아 게임 입력 또는 화면 동작을 처리합니다.
 * @name controls_blur
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
() => {
  resetInput();
  if (gameState === "playing") pause();
});

document.addEventListener("visibilitychange", /**
 * ‘visibilitychange’ 이벤트를 받아 게임 입력 또는 화면 동작을 처리합니다.
 * @name controls_visibilitychange
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
() => {
  if (document.hidden && gameState === "playing") pause();
});

/**
 * 브라우저 포인터 좌표를 캔버스 게임 좌표로 변환합니다.
 * @name updatePointer
 * @function
 * @param {PointerEvent} event - 변환할 입력 이벤트
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function updatePointer(event) {
  const r = canvas.getBoundingClientRect(),
    scale = Math.min(r.width / CANVAS_WIDTH, r.height / CANVAS_HEIGHT);
  mouse.x = (event.clientX - r.left - (r.width - CANVAS_WIDTH * scale) / 2) / scale;
  mouse.y = (event.clientY - r.top - (r.height - CANVAS_HEIGHT * scale) / 2) / scale;
  mouse.active = true;
}

canvas.addEventListener("pointermove", updatePointer);

canvas.addEventListener("pointerdown", /**
 * ‘pointerdown’ 이벤트를 받아 게임 입력 또는 화면 동작을 처리합니다.
 * @name controls_pointerdown
 * @function
 * @param {PointerEvent} e - 등록된 입력 이벤트
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
(e) => {
  if (e.button !== 0) return;
  updatePointer(e);
  canvas.setPointerCapture(e.pointerId);
  mouse.down = true;
  pressAttack();
});

canvas.addEventListener("pointerup", /**
 * ‘pointerup’ 이벤트를 받아 게임 입력 또는 화면 동작을 처리합니다.
 * @name controls_pointerup
 * @function
 * @param {PointerEvent} e - 등록된 입력 이벤트
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
(e) => {
  mouse.down = false;
  releaseAttack();
});

for (const ev of ["pointercancel", "lostpointercapture"])
  canvas.addEventListener(ev, /**
   * ‘controls’ 기능에 필요한 내부 콜백을 실행합니다.
   * @name controls_addEventListener
   * @function
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => {
    mouse.down = false;
    releaseAttack(false);
  });

canvas.addEventListener("contextmenu", /**
 * ‘contextmenu’ 이벤트를 받아 게임 입력 또는 화면 동작을 처리합니다.
 * @name controls_contextmenu
 * @function
 * @param {Event} e - 등록된 입력 이벤트
 * @returns {*} 표현식 실행 결과.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
(e) => e.preventDefault());

for (const b of document.querySelectorAll("[data-move]")) {
  b.addEventListener("pointerdown", /**
   * ‘pointerdown’ 이벤트를 받아 게임 입력 또는 화면 동작을 처리합니다.
   * @name controls_pointerdown_2
   * @function
   * @param {PointerEvent} e - 등록된 입력 이벤트
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    pressedKeys.add(b.dataset.move);
    mouse.active = false;
  });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"])
    b.addEventListener(ev, /**
     * ‘controls’ 기능에 필요한 내부 콜백을 실행합니다.
     * @name controls_addEventListener_2
     * @function
     * @returns {*} 표현식 실행 결과.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    () => pressedKeys.delete(b.dataset.move));
}

getElement("touchAttack").addEventListener("pointerdown", /**
 * ‘pointerdown’ 이벤트를 받아 게임 입력 또는 화면 동작을 처리합니다.
 * @name controls_pointerdown_3
 * @function
 * @param {PointerEvent} e - 등록된 입력 이벤트
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
(e) => {
  e.preventDefault();
  e.currentTarget.setPointerCapture(e.pointerId);
  mouse.active = false;
  pressAttack();
});

getElement("touchAttack").addEventListener("pointerup", /**
 * ‘pointerup’ 이벤트를 받아 게임 입력 또는 화면 동작을 처리합니다.
 * @name controls_pointerup_2
 * @function
 * @returns {*} 표현식 실행 결과.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
() => releaseAttack());

for (const ev of ["pointercancel", "lostpointercapture"])
  getElement("touchAttack").addEventListener(ev, /**
   * ‘controls’ 기능에 필요한 내부 콜백을 실행합니다.
   * @name controls_addEventListener_3
   * @function
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => releaseAttack(false));

getElement("touchDash").onclick = performDash;

getElement("touchBurst").onclick = activateUltimate;

getElement("pause").onclick = pause;

getElement("sound").onclick = /**
 * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
 * @name controls_onclick
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
() => {
  sound = !sound;
  getElement("sound").textContent = sound ? "소리 ON" : "소리 OFF";
  playTone(500);
};

getElement("fullscreen").onclick = /**
 * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
 * @name controls_onclick_2
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await getElement("stage").requestFullscreen();
  } catch {
    showBanner("브라우저 전체 화면을 지원하지 않습니다", 2);
  }
};
