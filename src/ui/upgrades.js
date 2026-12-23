/**
 * 선택 가능한 버프만 중첩 한도 내에서 적용합니다.
 * @name addBuff
 * @function
 * @param {string} id - 조회하거나 적용할 식별자
 * @returns {boolean} 버프 적용 성공 여부.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function addBuff(id) {
  const b = BUFF_DEFINITIONS.find(/**
   * 조건에 맞는 첫 항목을 찾기 위해 후보를 검사합니다.
   * @name addBuff_find
   * @function
   * @param {Object} b - 비교 또는 탐색할 목록 항목
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (b) => b.id === id);
  if (!b || (b.job !== "common" && b.job !== player.job) || getBuffStacks(id) >= b.max)
    return false;
  player.buffs[id] = (player.buffs[id] || 0) + 1;
  if (id === "vital") {
    player.maxHp += 20;
    player.hp = Math.min(player.maxHp, player.hp + 20);
  }
  if (id === "m_owl") summon("owl", player.x, player.y, Infinity);
  renderBuffStrip();
  return true;
}

/**
 * 활성화된 버프를 전투 HUD에 표시합니다.
 * @name renderBuffStrip
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function renderBuffStrip() {
  getElement("buffStrip").innerHTML = Object.entries(player.buffs)
    .map(/**
     * 입력 목록의 현재 항목을 결과 항목으로 변환합니다.
     * @name renderBuffStrip_map
     * @function
     * @param {Array} item1 - 구조 분해로 읽을 목록 항목
     * @returns {*} 변환된 목록 항목.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    ([id, n]) => {
      const b = BUFF_DEFINITIONS.find(/**
       * 조건에 맞는 첫 항목을 찾기 위해 후보를 검사합니다.
       * @name renderBuffStrip_map_find
       * @function
       * @param {Object} b - 비교 또는 탐색할 목록 항목
       * @returns {boolean} 현재 항목의 조건 충족 여부.
       * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
       */
      (b) => b.id === id);
      return `<span class="buff-dot ${b.job === "common" ? "common" : ""}" title="${b.name} ×${n}">${n}</span>`;
    })
    .join("");
}

/**
 * 직업 버프와 공용 버프 후보를 추려 레벨업 선택지를 구성합니다.
 * @name pickOffers
 * @function
 * @returns {Array<Object>} 버프 후보 목록.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function pickOffers() {
  const unique = BUFF_DEFINITIONS.filter(/**
   * 현재 항목을 결과 목록에 포함할지 판단합니다.
   * @name pickOffers_filter
   * @function
   * @param {Object} b - 비교 또는 탐색할 목록 항목
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (b) => b.job === player.job && !getBuffStacks(b.id)),
    common = BUFF_DEFINITIONS.filter(/**
     * 현재 항목을 결과 목록에 포함할지 판단합니다.
     * @name pickOffers_filter_2
     * @function
     * @param {Object} b - 비교 또는 탐색할 목록 항목
     * @returns {boolean} 현재 항목의 조건 충족 여부.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (b) => b.job === "common" && getBuffStacks(b.id) < b.max),
    pool = [...unique, ...common];
  const result = [];
  if (unique.length) result.push(unique[Math.floor(randomBetween(0, unique.length))]);
  while (result.length < 3) {
    const eligible = pool.filter(/**
     * 현재 항목을 결과 목록에 포함할지 판단합니다.
     * @name pickOffers_filter_3
     * @function
     * @param {Object} b - 비교 또는 탐색할 목록 항목
     * @returns {boolean} 현재 항목의 조건 충족 여부.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (b) => !result.includes(b));
    if (!eligible.length) break;
    result.push(eligible[Math.floor(randomBetween(0, eligible.length))]);
  }
  return result;
}

/**
 * 레벨업 보상 화면을 열고 버프 선택과 다시 뽑기를 연결합니다.
 * @name showUpgrades
 * @function
 * @param {boolean} [reroll] - 버프 후보를 다시 뽑을지 여부
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function showUpgrades(reroll = false) {
  if (player.pendingBuffs <= 0) return;
  gameState = "upgrade";
  upgradeElapsed = 0;
  upgradeReady = false;
  resetInput();
  showBanner("");
  if (!reroll) offered = pickOffers();
  else offered = pickOffers();
  showOverlay(
    `<section class="dialog reward-scene" id="rewardScene"><div class="dialog-heading"><div class="eyebrow">LEVEL ${player.lv - player.pendingBuffs + 1} UP</div><h2>버프를 선택하시오</h2><p>하나를 선택하세요 · 주황색: ${JOBS[player.job].name} 전용 · 파란색: 공용</p></div><div class="upgrade-grid">${offered.map(/**
     * 입력 목록의 현재 항목을 결과 항목으로 변환합니다.
     * @name showUpgrades_map
     * @function
     * @param {Object} b - 비교 또는 탐색할 목록 항목
     * @param {number} i - 목록에서의 항목 위치
     * @returns {*} 변환된 목록 항목.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (b, i) => `<button disabled style="--order:${i}" class="upgrade ${b.job === "common" ? "common" : ""}" data-buff="${b.id}"><span class="buff-category">${b.job === "common" ? "공용 강화" : "직업 전용"} · ${String(i + 1).padStart(2, "0")}</span><span class="sigil">${b.job === "common" ? "◇" : "✦"}</span><h3>${b.name}${getBuffStacks(b.id) ? " " + (getBuffStacks(b.id) + 1) : ""}</h3><p>${b.desc}</p><span class="pick">선택하고 전투 계속 →</span></button>`).join("")}</div><div class="actions"><span class="hint">LV ${player.lv} / 10 · 전투 일시정지 · 남은 선택 ${player.pendingBuffs}회</span><button id="reroll" class="secondary" disabled>다시 뽑기 (${rerolls})</button></div></section>`,
  );
  document
    .querySelectorAll("[data-buff]")
    .forEach(/**
     * 목록의 현재 항목에 준비 또는 표시 작업을 적용합니다.
     * @name showUpgrades_forEach
     * @function
     * @param {Object} b - 비교 또는 탐색할 목록 항목
     * @returns {*} 표현식 실행 결과.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (b) => (b.onclick = /**
     * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
     * @name showUpgrades_forEach_onclick
     * @function
     * @returns {*} 표현식 실행 결과.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    () => selectBuff(b.dataset.buff)));
  getElement("reroll").onclick = /**
   * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name showUpgrades_onclick
   * @function
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => {
    if (upgradeReady && rerolls > 0) {
      rerolls--;
      showUpgrades(true);
    }
  };
}

/**
 * 유효한 제안의 버프를 적용하고 다음 보상 또는 전투로 넘어갑니다.
 * @name selectBuff
 * @function
 * @param {string} id - 조회하거나 적용할 식별자
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function selectBuff(id) {
  if (gameState !== "upgrade" || !upgradeReady || !offered.some(/**
   * 조건에 맞는 항목이 있는지 검사합니다.
   * @name selectBuff_some
   * @function
   * @param {Object} b - 비교 또는 탐색할 목록 항목
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (b) => b.id === id)) return;
  if (!addBuff(id)) return;
  player.pendingBuffs--;
  if (player.pendingBuffs > 0) {
    showUpgrades();
    return;
  }
  gameState = "playing";
  getElement("overlay").hidden = true;
  player.inv = Math.max(player.inv, 0.6);
  canvas.focus();
}

/**
 * 보유 버프 목록에 사용할 HTML을 생성합니다.
 * @name inventoryMarkup
 * @function
 * @returns {string} 버프 목록 HTML.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function inventoryMarkup() {
  return (
    Object.entries(player.buffs)
      .map(/**
       * 입력 목록의 현재 항목을 결과 항목으로 변환합니다.
       * @name inventoryMarkup_map
       * @function
       * @param {Array} item1 - 구조 분해로 읽을 목록 항목
       * @returns {*} 변환된 목록 항목.
       * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
       */
      ([id, n]) => {
        const b = BUFF_DEFINITIONS.find(/**
         * 조건에 맞는 첫 항목을 찾기 위해 후보를 검사합니다.
         * @name inventoryMarkup_map_find
         * @function
         * @param {Object} b - 비교 또는 탐색할 목록 항목
         * @returns {boolean} 현재 항목의 조건 충족 여부.
         * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
         */
        (b) => b.id === id);
        return `<div class="${b.job === "common" ? "" : "unique"}"><b>${b.name}${n > 1 ? " ×" + n : ""}</b><small>${b.desc}</small></div>`;
      })
      .join("") || '<p class="hint">레벨이 오르면 버프를 선택할 수 있어요.</p>'
  );
}

/**
 * 전투와 일시정지 상태를 전환하고 메뉴를 갱신합니다.
 * @name pause
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function pause() {
  if (gameState === "playing") {
    gameState = "paused";
    resetInput();
    showOverlay(
      `<section class="dialog"><div class="dialog-heading"><div class="eyebrow">TAKE A BREATH</div><h2>잠시 멈춤</h2><p>${JOBS[player.job].name} · LV ${player.lv} · ${REGIONS[currentRegion].name} · WAVE ${currentWave}</p></div><div class="inventory">${inventoryMarkup()}</div><p class="hint">WASD / 방향키 이동 · 마우스 조준 · 클릭 / J 공격 · Space / K 대시 · E 필살기<br>궁수: 누르는 동안 차징, 놓으면 발사 · 필살기: 재사용 대기 시간 완료 시 사용</p><div class="actions"><button class="secondary" id="returnTitle">직업 다시 선택</button><button class="primary" id="resume">전투 계속 ↗</button></div></section>`,
    );
    getElement("resume").onclick = pause;
    getElement("returnTitle").onclick = /**
     * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
     * @name pause_onclick
     * @function
     * @returns {void} 반환값 없음.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    () => {
      showTitle();
      showSelection();
    };
    getElement("pause").textContent = "▶";
  } else if (gameState === "paused") {
    gameState = "playing";
    getElement("overlay").hidden = true;
    getElement("pause").textContent = "Ⅱ";
    canvas.focus();
  }
}
