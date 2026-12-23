/**
 * 체력, 경험치, 궁극기, 시계, 웨이브 및 보스 표시를 갱신합니다.
 * @name updateHud
 * @function
 * @returns {void} 반환값 없음.
 * @throws {TypeError} 필요한 DOM 요소나 캔버스 컨텍스트가 유효하지 않은 경우.
 */
function updateHud() {
  if (!player) return;
  getElement("health").style.width = (100 * player.hp) / player.maxHp + "%";
  getElement("healthText").textContent = Math.ceil(player.hp) + " / " + player.maxHp;
  getElement("level").textContent = "LV " + player.lv;
  getElement("xp").style.width =
    (player.lv === MAX_LEVEL ? 100 : (100 * player.xp) / player.xpNeed) + "%";
  getElement("xpText").textContent =
    player.lv === MAX_LEVEL ? "MAX LEVEL" : Math.floor(player.xp) + " / " + player.xpNeed;
  getElement("charge").style.width =
    100 * (1 - player.ultCd / (JOBS[player.job].ultCd * Math.pow(0.92, getBuffStacks("charge")))) +
    "%";
  getElement("chargeLabel").textContent =
    player.roulette > 0
      ? "전설의 검 추첨 중"
      : activeSword()
        ? LEGENDARY_SWORDS[player.rental].name + " · " + player.ultTime.toFixed(1) + "초"
        : player.ultTime > 0
          ? "강화 중 · " + player.ultTime.toFixed(1) + "초"
          : player.ultCd > 0
            ? "궁극기 재사용 · " + player.ultCd.toFixed(1) + "초"
            : "궁극기 준비 완료";
  getElement("region").textContent =
    ["I", "II", "III", "IV"][currentRegion] + " · " + REGIONS[currentRegion].name;
  getElement("wave").innerHTML =
    "WAVE " + String(currentWave || 1).padStart(2, "0") + " <em>/ 20</em>";
  getElement("remaining").textContent =
    "남은 적 " + (enemies.filter(/**
     * 현재 항목을 결과 목록에 포함할지 판단합니다.
     * @name updateHud_filter
     * @function
     * @param {Object} e - 현재 처리하는 개체
     * @returns {boolean} 현재 항목의 조건 충족 여부.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (e) => !e.dead).length + spawnLeft);
  getElement("kills").textContent = String(kills).padStart(3, "0");
  getElement("clock").textContent =
    String(Math.floor(elapsedPlaySeconds / 60)).padStart(2, "0") +
    ":" +
    String(Math.floor(elapsedPlaySeconds % 60)).padStart(2, "0");
  getElement("dashText").textContent =
    player.dashCd > 0 ? player.dashCd.toFixed(1) + "초" : "준비 완료";
  getElement("dashCard").classList.toggle("ready", player.dashCd <= 0);
  getElement("burstCard").classList.toggle("ready", player.ultCd <= 0 && player.roulette <= 0);
  getElement("burstText").textContent =
    player.ultCd > 0 ? "대기 " + player.ultCd.toFixed(1) + "초" : "지금 발동하세요";
  getElement("combo").hidden = combo < 5;
  getElement("combo").textContent = combo + " COMBO";
  const boss = enemies.find(/**
   * 조건에 맞는 첫 항목을 찾기 위해 후보를 검사합니다.
   * @name updateHud_find
   * @function
   * @param {Object} e - 현재 처리하는 개체
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (e) => e.boss && !e.dead);
  getElement("bossHud").hidden = !boss;
  if (boss) {
    getElement("bossName").textContent = boss.name;
    getElement("bossHealth").style.width = Math.max(0, boss.hp / boss.maxHp) * 100 + "%";
  }
}
