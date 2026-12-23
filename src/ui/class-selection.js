/**
 * 직업 선택 화면을 열고 선택 및 시작 동작을 연결합니다.
 * @name showSelection
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function showSelection() {
  gameState = "select";
  resetInput();
  getElement("hud").hidden = true;
  showOverlay(
    `<section class="dialog"><div class="dialog-heading"><div class="eyebrow">CHOOSE YOUR FIGHTER</div><h2>봉인을 깰 영웅</h2><p>직업마다 무기, 공격 방식, 전용 버프가 달라집니다.</p></div><div class="class-grid">${Object.entries(
      JOBS,
    )
      .map(
        /**
         * 입력 목록의 현재 항목을 결과 항목으로 변환합니다.
         * @name showSelection_map
         * @function
         * @param {Array} item1 - 구조 분해로 읽을 목록 항목
         * @returns {*} 변환된 목록 항목.
         * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
         */
        ([id, j]) =>
          `<button type="button" class="class-option" data-job="${id}" aria-pressed="false"><canvas width="100" height="110" aria-label="${j.name} 픽셀 캐릭터"></canvas><b>${j.name}</b><small>${j.tag}</small></button>`,
      )
      .join(
        "",
      )}</div><div class="class-preview" id="classPreview" aria-live="polite"></div><div class="actions"><button id="backToTitle" class="secondary">뒤로</button><button id="confirmClass" class="primary">전투 시작 ↗</button></div></section>`,
  );
  getElement("overlay")
    .querySelector(".class-grid")
    .addEventListener("click", /**
     * ‘click’ 이벤트를 받아 게임 입력 또는 화면 동작을 처리합니다.
     * @name showSelection_click
     * @function
     * @param {Event} e - 등록된 입력 이벤트
     * @returns {void} 반환값 없음.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (e) => {
      const button = e.target.closest("button[data-job]");
      if (button) chooseJob(button.dataset.job);
    });
  getElement("backToTitle").onclick = showTitle;
  getElement("confirmClass").onclick = /**
   * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name showSelection_onclick
   * @function
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => askNickname(showSelection);
  chooseJob(selectedJob);
}

/**
 * 지정한 직업을 선택하고 능력 및 스킬 미리보기를 갱신합니다.
 * @name chooseJob
 * @function
 * @param {string} id - 조회하거나 적용할 식별자
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function chooseJob(id) {
  if (!Object.hasOwn(JOBS, id)) return;
  selectedJob = id;
  const j = JOBS[id];
  player = newPlayer(id);
  document.querySelectorAll("[data-job]").forEach(/**
   * 목록의 현재 항목에 준비 또는 표시 작업을 적용합니다.
   * @name chooseJob_forEach
   * @function
   * @param {Object} b - 비교 또는 탐색할 목록 항목
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (b) => {
    b.classList.toggle("selected", b.dataset.job === id);
    b.setAttribute("aria-pressed", String(b.dataset.job === id));
  });
  getElement("classPreview").innerHTML =
    `<div><h3>${j.name}</h3><p>${j.desc}</p><div class="tags">전용 버프 · ${BUFF_DEFINITIONS.filter(
      /**
       * 현재 항목을 결과 목록에 포함할지 판단합니다.
       * @name chooseJob_filter
       * @function
       * @param {Object} b - 비교 또는 탐색할 목록 항목
       * @returns {boolean} 현재 항목의 조건 충족 여부.
       * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
       */
      (b) => b.job === id,
    )
      .map(/**
       * 입력 목록의 현재 항목을 결과 항목으로 변환합니다.
       * @name chooseJob_map
       * @function
       * @param {Object} b - 비교 또는 탐색할 목록 항목
       * @returns {*} 변환된 목록 항목.
       * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
       */
      (b) => b.name)
      .join(
        " / ",
      )}</div></div><div class="skill-detail"><b>기본 공격 · ${j.attack}</b><br>${j.detail}<br><b>E · ${j.ult}</b><br>${j.ultimate}</div>`;
  getElement("confirmClass").textContent = j.name + "로 전투 시작 ↗";
}

/**
 * 직업 선택 카드의 움직이는 초상화를 그립니다.
 * @name drawPortraits
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function drawPortraits() {
  if (gameState !== "select") return;
  document.querySelectorAll("[data-job]").forEach(/**
   * 목록의 현재 항목에 준비 또는 표시 작업을 적용합니다.
   * @name drawPortraits_forEach
   * @function
   * @param {Object} b - 비교 또는 탐색할 목록 항목
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (b) => {
    const c = b.querySelector("canvas"),
      g = c.getContext("2d");
    g.clearRect(0, 0, 100, 110);
    g.imageSmoothingEnabled = false;
    fillEllipse(g, 50, 100, 23, 7, "#030b1699");
    drawGlow(g, 50, 75, 43, JOBS[b.dataset.job].color + "18");
    drawCharacter(g, b.dataset.job, 50, 101, 2.0, {
      walk: false,
    });
    if (b.dataset.job === "warrior") {
      fillPixelRect(g, 72, 43, 3, 41, "#c5e7db");
      fillPixelRect(g, 66, 79, 15, 3, "#d8b981");
    }
  });
}
