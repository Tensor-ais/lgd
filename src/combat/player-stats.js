/**
 * 레벨, 버프, 궁극기를 반영한 공격력을 계산합니다.
 * @name attackPower
 * @function
 * @returns {number} 최종 공격력.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function attackPower() {
  return (
    JOBS[player.job].damage *
    (1 + (player.lv - 1) * 0.085) *
    (1 + getBuffStacks("power") * 0.12) *
    (1 + player.fervor) *
    (player.after > 0 ? 1.3 : 1) *
    (player.ultTime > 0
      ? player.job === "archer"
        ? 3
        : player.job === "brawler"
          ? 4
          : player.job === "warrior"
            ? player.rental === "dual"
              ? 2
              : player.rental === "dragon"
                ? 1.5
                : 1
            : 1
      : 1)
  );
}

/**
 * 버프와 궁극기를 반영한 공격 속도 배율을 계산합니다.
 * @name attackSpeed
 * @function
 * @returns {number} 공격 속도 배율.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function attackSpeed() {
  return (
    (1 + getBuffStacks("haste") * 0.1) * (player.job === "archer" && player.ultTime > 0 ? 1.5 : 1)
  );
}

/**
 * 궁수의 최대 차징에 필요한 시간을 계산합니다.
 * @name chargeDuration
 * @function
 * @returns {number} 필요한 충전 시간(초).
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function chargeDuration() {
  return (0.95 * (getBuffStacks("r_charge") ? 0.65 : 1)) / attackSpeed();
}

/**
 * 직업과 현재 강화 상태를 반영한 이동 속도를 계산합니다.
 * @name moveSpeed
 * @function
 * @returns {number} 이동 속도.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function moveSpeed() {
  return (
    JOBS[player.job].speed *
    (1 + getBuffStacks("speed") * 0.08) *
    (player.after > 0 ? 1.25 : 1) *
    (player.ultTime > 0 ? (player.job === "archer" ? 1.4 : player.job === "brawler" ? 1.25 : 1) : 1)
  );
}
