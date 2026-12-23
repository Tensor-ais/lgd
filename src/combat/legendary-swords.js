const LEGENDARY_SWORDS = {
  fire: {
    name: "화염 검",
    color: "#ff994f",
    subtitle: "길을 불태우는 검",
  },
  dual: {
    name: "쌍단검",
    color: "#ff5674",
    subtitle: "붉은 교차의 칼날",
  },
  dragon: {
    name: "용검",
    color: "#80f0cb",
    subtitle: "용의 숨결을 잇는 창검",
  },
  katana: {
    name: "카타나",
    color: "#c4d5ff",
    subtitle: "다섯 번의 찰나",
  },
  holy: {
    name: "성검",
    color: "#ffe5a0",
    subtitle: "하늘에서 내리는 심판",
  },
};

const SWORD_IDS = Object.keys(LEGENDARY_SWORDS);

let hitStop = 0,
  upgradeElapsed = 0,
  upgradeReady = false;

/**
 * 검사가 대여 중인 전설 검 ID를 확인합니다.
 * @name activeSword
 * @function
 * @returns {(string|null)} 대여 중인 무기 ID 또는 null.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function activeSword() {
  return player?.job === "warrior" && player.ultTime > 0 ? player.rental : null;
}

/**
 * 전설 검의 지연 공격이나 효과를 예약합니다.
 * @name scheduleLegend
 * @function
 * @param {number} delay - 실행 지연(초)
 * @param {string} type - 대상 또는 효과 종류
 * @param {Object} [data] - 효과의 추가 속성
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function scheduleLegend(delay, type, data = {}) {
  player.actions.push({
    delay,
    type,
    ...data,
  });
}

/**
 * 전설 검의 지속 피해 화염 지대를 생성합니다.
 * @name leaveFire
 * @function
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {number} r - 반경 또는 지역 번호
 * @param {number} damage - 가할 피해량
 * @param {number} [life] - 지속 시간(초)
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function leaveFire(x, y, r, damage, life = 3.5) {
  if (zones.filter(/**
   * 현재 항목을 결과 목록에 포함할지 판단합니다.
   * @name leaveFire_filter
   * @function
   * @param {*} z - 콜백에 전달되는 현재 항목
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (z) => z.legendFire).length > 100) return;
  zones.push({
    type: "fire",
    legendFire: true,
    x,
    y,
    r,
    damage,
    life,
    tick: 0.12,
  });
}

/**
 * 검격의 선형 범위에서 아직 타격하지 않은 적을 공격합니다.
 * @name bladeLine
 * @function
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {number} angle - 회전 각도 또는 범위 시작값
 * @param {number} length - 효과 또는 타격 길이
 * @param {number} width - 그리기 또는 타격 너비
 * @param {number} damage - 가할 피해량
 * @param {Set} [seen] - 이미 피해를 적용한 대상 집합
 * @param {string} [color] - 색상 값
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function bladeLine(x, y, angle, length, width, damage, seen = new Set(), color = "#e9ffff") {
  const ux = Math.cos(angle),
    uy = Math.sin(angle);
  let hits = 0;
  for (const e of enemies) {
    if (e.dead || e.born > 0 || seen.has(e.id)) continue;
    const dx = e.x - x,
      dy = e.y - y,
      dot = dx * ux + dy * uy,
      side = Math.abs(dx * uy - dy * ux);
    if (dot >= -e.r && dot <= length + e.r && side < width + e.r) {
      seen.add(e.id);
      strikeEnemy(e, damage, {
        melee: true,
        color,
        force: 95,
        angle: angle,
        ignoreShield: true,
      });
      hits++;
    }
  }
  return hits;
}

/**
 * 현재 전설 검과 공격 순서에 따라 검사의 공격을 처리합니다.
 * @name warriorAttack
 * @function
 * @param {number} power - 공격력 배율 계산값
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function warriorAttack(power) {
  const id = activeSword(),
    third = player.chain === 2,
    full = third && getBuffStacks("w_circle"),
    a = player.face,
    color = LEGENDARY_SWORDS[id]?.color || (third ? "#ffe3a4" : "#9effea");
  let hits = 0;
  player.attackAnim = id === "katana" ? 0.16 : 0.22;
  if (id === "dragon") {
    player.chain = 0;
    player.chainTime = 0;
    player.thrustTime = 0.24;
    player.thrustAngle = a;
    player.thrustHits = new Set();
    player.inv = Math.max(player.inv, 0.29);
    player.cd = 0.32 / attackSpeed();
    addEffect("thrust", player.x, player.y, {
      angle: a,
      r: 170,
      color,
      life: 0.3,
      max: 0.3,
    });
    playTone(180, 0.13, "sawtooth", 0.035);
    return;
  }
  if (id === "katana") player.cd = 0.14 / attackSpeed();
  if (id === "dual" && third) {
    const seen = new Set();
    for (const tilt of [-0.56, 0.56]) {
      const x = player.x + Math.cos(a) * 95 - Math.cos(a + tilt) * 140,
        y = player.y + Math.sin(a) * 95 - Math.sin(a + tilt) * 140;
      hits += bladeLine(x, y, a + tilt, 280, 30, power * 1.65, seen, color);
      addEffect("cleave", x, y, {
        angle: a + tilt,
        r: 280,
        color,
        life: 0.5,
        max: 0.5,
      });
    }
    addEffect("cross", player.x + Math.cos(a) * 100, player.y + Math.sin(a) * 100, {
      angle: a,
      r: 130,
      color,
      life: 0.5,
      max: 0.5,
    });
  } else {
    const r = id === "holy" ? 140 : id === "fire" ? 115 : id === "katana" ? 110 : third ? 105 : 85;
    hits = attackArea(player.x, player.y, r, power * (third ? 1.65 : 1), {
      arc: full ? null : 1.65,
      angle: a,
      force: third ? 240 : 110,
      melee: true,
      color,
    });
    addEffect("slash", player.x, player.y, {
      r,
      angle: a,
      color,
      full,
      flip: player.chain % 2,
      heavy: third,
      life: id === "katana" ? 0.18 : 0.3,
      max: id === "katana" ? 0.18 : 0.3,
    });
  }
  if (getBuffStacks("w_fervor") && hits) {
    player.fervor = Math.min(0.36, hits * 0.06);
    player.fervorTime = 4;
  }
  if (third && getBuffStacks("w_wave"))
    spawnProjectile("wave", player, a, power * 1.2, {
      r: 27,
      pierce: 99,
      speed: 410,
    });
  if (id === "fire") {
    leaveFire(
      clamp(player.x + Math.cos(a) * 72, BOUNDS.l, BOUNDS.r),
      clamp(player.y + Math.sin(a) * 72, BOUNDS.t, BOUNDS.b),
      90,
      power * 0.3,
      4,
    );
    if (third)
      for (let i = 0; i < 3; i++)
        scheduleLegend(0.05 + i * 0.2, "fireball", {
          angle: randomBetween(0, TAU),
          damage: power * 2,
        });
  }
  if (id === "katana" && third) {
    for (let i = 0; i < 5; i++)
      scheduleLegend(0.08 + i * 0.085, "katana", {
        x: player.x,
        y: player.y,
        angle: a,
        damage: power * 0.85,
        index: i,
      });
    player.cd = 0.52 / attackSpeed();
  }
  if (id === "holy" && third) {
    const targets = enemies
      .filter(/**
       * 현재 항목을 결과 목록에 포함할지 판단합니다.
       * @name warriorAttack_filter
       * @function
       * @param {Object} e - 현재 처리하는 개체
       * @returns {boolean} 현재 항목의 조건 충족 여부.
       * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
       */
      (e) => !e.dead && e.born <= 0)
      .sort(/**
       * 두 항목의 정렬 순서를 비교합니다.
       * @name warriorAttack_sort
       * @function
       * @param {number} a - 회전 각도 또는 범위 시작값
       * @param {Object} b - 비교 또는 탐색할 목록 항목
       * @returns {number} 정렬 비교 결과.
       * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
       */
      (a, b) => distance(player, a) - distance(player, b));
    for (let i = 0; i < 4; i++) {
      const e = targets[i % Math.max(1, targets.length)],
        x =
          e?.x ??
          clamp(player.x + Math.cos(a) * 100 + Math.cos((i * TAU) / 4) * 45, BOUNDS.l, BOUNDS.r),
        y =
          e?.y ??
          clamp(player.y + Math.sin(a) * 100 + Math.sin((i * TAU) / 4) * 45, BOUNDS.t, BOUNDS.b);
      scheduleLegend(0.25 + i * 0.12, "holy", {
        x,
        y,
        damage: power * 2.5,
      });
      addEffect("fallSword", x, y, {
        life: 0.25 + i * 0.12,
        max: 0.25 + i * 0.12,
        color: "#ffe5a0",
        r: 62,
      });
    }
  }
  playTone(third ? 125 : id === "katana" ? 650 : 300, third ? 0.13 : 0.07, "sawtooth", 0.025);
}

/**
 * 전설 검 추첨, 지연 동작, 지속 시간과 돌진을 갱신합니다.
 * @name updateLegend
 * @function
 * @param {number} deltaSeconds - 경과 시간(초)
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function updateLegend(deltaSeconds) {
  if (player.roulette > 0) {
    player.roulette = Math.max(0, player.roulette - deltaSeconds);
    if (player.roulette === 0) {
      player.rental = player.rentalPick;
      player.ultTime = 10;
      player.chain = 0;
      player.chainTime = 0;
      showBanner(LEGENDARY_SWORDS[player.rental].name + " 얻음", 2);
      player.obtainTime = 1.7;
      addEffect("ring", player.x, player.y, {
        r: 100,
        color: LEGENDARY_SWORDS[player.rental].color,
        life: 0.65,
        max: 0.65,
      });
      if (getBuffStacks("w_after")) player.after = 6;
      if (player.rental === "dragon") summon("dragon", player.x, player.y, 10);
      playTone(720, 0.3, "triangle", 0.05);
    }
  }
  if (player.obtainTime > 0) player.obtainTime = Math.max(0, player.obtainTime - deltaSeconds);
  if (player.rental && player.ultTime <= 0) {
    player.rental = null;
    player.thrustTime = 0;
    pets = pets.filter(/**
     * 현재 항목을 결과 목록에 포함할지 판단합니다.
     * @name updateLegend_filter
     * @function
     * @param {Object} q - 소환물 또는 효과 개체
     * @returns {boolean} 현재 항목의 조건 충족 여부.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (q) => q.type !== "dragon");
  }
  if (player.thrustTime > 0) {
    player.thrustTime = Math.max(0, player.thrustTime - deltaSeconds);
    const a = player.thrustAngle;
    player.x += Math.cos(a) * 610 * deltaSeconds;
    player.y += Math.sin(a) * 610 * deltaSeconds;
    clampArenaPosition(player);
    player.inv = Math.max(player.inv, 0.08);
    bladeLine(
      player.x - Math.cos(a) * 20,
      player.y - Math.sin(a) * 20,
      a,
      105,
      35,
      attackPower(),
      player.thrustHits,
      "#86ffe0",
    );
    player.dragonTrail = (player.dragonTrail || 0) - deltaSeconds;
    if (player.dragonTrail <= 0) {
      addEffect("dragonEcho", player.x, player.y - 10, {
        angle: a,
        life: 0.35,
        max: 0.35,
        color: "#80f0cb",
      });
      player.dragonTrail = 0.045;
    }
  }
  const pending = player.actions;
  player.actions = [];
  for (const event of pending) {
    event.delay -= deltaSeconds;
    if (event.delay > 0) {
      player.actions.push(event);
      continue;
    }
    if (event.type === "fireball")
      spawnProjectile("fireball", player, event.angle, event.damage, {
        speed: 310,
        r: 19,
        pierce: 99,
        life: 2.4,
        color: "#ffad59",
      });
    if (event.type === "katana") {
      const tilt = (event.index % 2 ? 1 : -1) * 0.35;
      bladeLine(event.x, event.y, event.angle, 260, 80, event.damage, new Set(), "#dce7ff");
      addEffect("cleave", event.x, event.y, {
        angle: event.angle + tilt,
        r: 260,
        color: "#dce7ff",
        life: 0.35,
        max: 0.35,
      });
      addEffect(
        "shadow",
        event.x + Math.cos(event.angle) * event.index * 22,
        event.y + Math.sin(event.angle) * event.index * 22,
        {
          job: "warrior",
          life: 0.18,
          max: 0.18,
        },
      );
      playTone(680 + event.index * 90, 0.055, "sawtooth", 0.03);
    }
    if (event.type === "holy") {
      attackArea(event.x, event.y, 65, event.damage, {
        ignoreShield: true,
        force: 150,
        melee: true,
        color: "#ffe5a0",
      });
      addEffect("holyImpact", event.x, event.y, {
        r: 75,
        color: "#ffe5a0",
        life: 0.65,
        max: 0.65,
      });
      burstDust(event.x, event.y, "#ffe5a0", 28, 240);
    }
  }
}

/**
 * 보상 장면의 애니메이션과 선택 가능 상태를 갱신합니다.
 * @name updateUpgrade
 * @function
 * @param {number} deltaSeconds - 경과 시간(초)
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function updateUpgrade(deltaSeconds) {
  upgradeElapsed += deltaSeconds;
  const scene = getElement("rewardScene");
  if (!scene) return;
  scene.classList.toggle("lifted", upgradeElapsed >= 0.75);
  scene.classList.toggle("cards-visible", upgradeElapsed >= 1.2);
  if (!upgradeReady && upgradeElapsed >= 2.25) {
    upgradeReady = true;
    scene.classList.add("reward-ready");
    scene.querySelectorAll("[data-buff]").forEach(/**
     * 목록의 현재 항목에 준비 또는 표시 작업을 적용합니다.
     * @name updateUpgrade_forEach
     * @function
     * @param {Object} b - 비교 또는 탐색할 목록 항목
     * @returns {*} 표현식 실행 결과.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (b) => (b.disabled = false));
    getElement("reroll").disabled = rerolls <= 0;
  }
}
// Native Canvas weapon silhouettes: the same design is used in-hand and in the roulette.
