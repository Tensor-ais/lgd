/**
 * 포인터 또는 가까운 적 쪽으로 플레이어의 방향을 맞춥니다.
 * @name aimPlayer
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function aimPlayer() {
  if (mouse.active) {
    player.face = angleTo(player, mouse);
    return;
  }
  const e = findNearestEnemy(player, 330);
  if (e) player.face = angleTo(player, e);
}

/**
 * 범위 안에서 가장 가까운 살아 있는 적을 찾습니다.
 * @name findNearestEnemy
 * @function
 * @param {Object} origin - 탐색 기준 좌표
 * @param {number} [range] - 탐색 반경
 * @returns {(Object|null)} 대상 또는 null.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function findNearestEnemy(origin, range = Infinity) {
  let best = null,
    d = range;
  for (const e of enemies) {
    const n = distance(origin, e);
    if (!e.dead && n < d) {
      best = e;
      d = n;
    }
  }
  return best;
}

/**
 * 좌표를 전투장 경계 안으로 이동시킵니다.
 * @name clampArenaPosition
 * @function
 * @param {Object} position - 위치를 보정할 개체
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function clampArenaPosition(position) {
  position.x = clamp(position.x, BOUNDS.l, BOUNDS.r);
  position.y = clamp(position.y, BOUNDS.t, BOUNDS.b);
}

/**
 * 경험치를 지급하고 레벨 상승과 버프 선택 횟수를 반영합니다.
 * @name addXP
 * @function
 * @param {*} amount - 콜백에 전달되는 현재 항목
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function addXP(amount) {
  if (player.lv >= MAX_LEVEL) return;
  player.xp += amount * (1 + getBuffStacks("xp") * 0.2);
  while (player.lv < MAX_LEVEL && player.xp >= player.xpNeed) {
    player.xp -= player.xpNeed;
    player.lv++;
    player.pendingBuffs++;
    player.xpNeed = LEVEL_XP[player.lv] || 0;
    player.maxHp += 8;
    player.hp = Math.min(player.maxHp, player.hp + 8);
    addEffect("ring", player.x, player.y, {
      r: 75,
      color: "#ebcb80",
      life: 0.65,
      max: 0.65,
    });
    addFloatingText(player.x, player.y - 65, "LEVEL " + player.lv, "#f2d07e");
    playTone(720, 0.14);
  }
  if (player.lv === MAX_LEVEL) player.xp = 0;
}

/**
 * 웨이브에 따른 적과 투사체의 난이도 배율을 계산합니다.
 * @name difficulty
 * @function
 * @param {number} [waveNumber] - 웨이브 번호 또는 너비
 * @returns {Object} 웨이브별 배율.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function difficulty(waveNumber = currentWave) {
  const tier = Math.floor((waveNumber - 1) / 5),
    step = waveNumber - 1;
  return {
    hp: 1.3 * (1 + step * 0.16),
    damage: 1.2 * (1 + step * 0.045),
    move: 1 + step * 0.022 + tier * 0.035,
    bullet: 1 + step * 0.025,
    rate: 1 + step * 0.015,
    extra: tier,
  };
}

/**
 * 적을 처치 처리하고 콤보·경험치·보상 효과를 반영합니다.
 * @name defeatEnemy
 * @function
 * @param {Object} enemy - 처리할 적 개체
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function defeatEnemy(enemy) {
  if (enemy.dead) return;
  enemy.dead = true;
  kills++;
  combo++;
  maxCombo = Math.max(combo, maxCombo);
  comboTime = 4;
  if (!enemy.summoned) addXP(enemy.boss ? 55 : 4);
  if (activeSword() === "holy") {
    player.hp = Math.min(player.maxHp, player.hp + 6);
    addEffect("drain", enemy.x, enemy.y, {
      x2: player.x,
      y2: player.y,
      color: "#ffe5a0",
      life: 0.6,
      max: 0.6,
    });
    addFloatingText(player.x, player.y - 55, "+6 HP", "#dceeb0");
  }
  player.hp = Math.min(player.maxHp, player.hp + getBuffStacks("leech"));
  burstDust(enemy.x, enemy.y, enemy.color, enemy.boss ? 42 : 12, 130);
  if (Math.random() < 0.07) {
    player.hp = Math.min(player.maxHp, player.hp + 5);
    addFloatingText(enemy.x, enemy.y - 20, "+5", "#a2e7b2");
  }
  if (
    getBuffStacks("m_bone") &&
    Math.random() < 0.05 &&
    pets.filter(/**
     * 현재 항목을 결과 목록에 포함할지 판단합니다.
     * @name defeatEnemy_filter
     * @function
     * @param {Object} q - 소환물 또는 효과 개체
     * @returns {boolean} 현재 항목의 조건 충족 여부.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (q) => q.type === "skeleton").length < 6
  )
    summon("skeleton", enemy.x, enemy.y, 18);
}

/**
 * 방패 및 피해 옵션을 적용해 적의 체력을 줄입니다.
 * @name damageEnemy
 * @function
 * @param {Object} enemy - 처리할 적 개체
 * @param {number} damage - 가할 피해량
 * @param {Object} [options] - 동작 옵션
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function damageEnemy(enemy, damage, options = {}) {
  if (enemy.dead || enemy.born > 0) return;
  let n = damage;
  if (enemy.ai === "shield" && !options.ignoreShield) {
    const facing = angleTo(enemy, player),
      incoming = angleTo(enemy, options.origin || player);
    if (Math.abs(Math.atan2(Math.sin(incoming - facing), Math.cos(incoming - facing))) < 0.8)
      n *= 0.5;
  }
  enemy.hp -= n;
  enemy.flash = 0.1;
  if (options.freeze)
    enemy.freeze = Math.max(enemy.freeze, options.freeze * (enemy.boss ? 0.22 : 1));
  if (options.force) {
    const a = options.angle ?? angleTo(player, enemy);
    enemy.vx += Math.cos(a) * options.force;
    enemy.vy += Math.sin(a) * options.force;
  }
  addFloatingText(
    enemy.x + randomBetween(-5, 5),
    enemy.y - 30,
    Math.round(n),
    options.crit ? "#ffdf67" : options.pet ? "#a6d9ef" : "#f3d8a4",
  );
  if (options.melee) {
    hitStop = Math.max(hitStop, prefersReducedMotion ? 0 : 0.045);
    shake = Math.max(shake, prefersReducedMotion ? 0 : 3.5);
    addEffect("impact", enemy.x, enemy.y - 14, {
      color: options.color || "#fff3bd",
      r: 24,
      life: 0.22,
      max: 0.22,
      angle: randomBetween(0, TAU),
    });
    burstDust(enemy.x, enemy.y - 14, options.color || "#efd4a0", 8, 180);
    playTone(95, 0.045, "triangle", 0.035);
  }
  if (enemy.hp <= 0) defeatEnemy(enemy);
}

/**
 * 표식 반응을 처리하고 대상에 타격 피해를 적용합니다.
 * @name strikeEnemy
 * @function
 * @param {Object} enemy - 처리할 적 개체
 * @param {number} damage - 가할 피해량
 * @param {Object} [options] - 동작 옵션
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function strikeEnemy(enemy, damage, options = {}) {
  const marked = enemy.mark > 0;
  if (marked && player.job === "assassin" && !options.pet) {
    enemy.mark = 0;
    addEffect("ring", enemy.x, enemy.y, {
      r: 82,
      color: "#d5b1ff",
    });
    for (const other of enemies)
      if (other !== enemy && !other.dead && distance(enemy, other) < 82)
        damageEnemy(other, attackPower() * 0.8, {
          ignoreShield: true,
        });
  }
  damageEnemy(enemy, damage, options);
  if (!enemy.dead && options.mark && !marked) enemy.mark = 5;
}

/**
 * 반경 또는 부채꼴 범위의 적을 타격하고 피격 수를 반환합니다.
 * @name attackArea
 * @function
 * @param {number} x - 중심 가로 좌표
 * @param {number} y - 중심 세로 좌표
 * @param {number} radius - 공격 반경
 * @param {number} damage - 공격 피해
 * @param {Object} [options] - 타격 옵션
 * @returns {number} 타격한 적의 수.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function attackArea(x, y, radius, damage, options = {}) {
  let count = 0;
  for (const e of enemies) {
    if (
      e.dead ||
      e.born > 0 ||
      distance(
        {
          x,
          y,
        },
        e,
      ) >
        radius + e.r
    )
      continue;
    if (options.arc) {
      const a = angleTo(
          {
            x,
            y,
          },
          e,
        ),
        d = Math.atan2(Math.sin(a - options.angle), Math.cos(a - options.angle));
      if (Math.abs(d) > options.arc) continue;
    }
    strikeEnemy(e, damage, {
      ...options,
      angle: angleTo(
        {
          x,
          y,
        },
        e,
      ),
    });
    count++;
  }
  return count;
}

/**
 * 무적, 방어 및 강화 상태를 반영해 플레이어 피해를 적용합니다.
 * @name damagePlayer
 * @function
 * @param {number} damage - 가할 피해량
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function damagePlayer(damage) {
  if (gameState !== "playing" || player.inv > 0 || player.thrustTime > 0) return;
  const reduction =
    Math.pow(0.92, getBuffStacks("armor")) *
    (player.job === "brawler" && player.ultTime > 0 ? 0.2 : 1);
  player.hp = Math.max(0, player.hp - damage * reduction);
  player.inv = 0.65;
  combo = 0;
  comboTime = 0;
  shake = prefersReducedMotion ? 0 : 5;
  burstDust(player.x, player.y - 15, "#ed947f", 12);
  playTone(75, 0.1, "square");
  if (player.hp <= 0) finishRun(false);
}

/**
 * 방향과 속도가 있는 전투 투사체를 생성합니다.
 * @name spawnProjectile
 * @function
 * @param {string} type - 대상 또는 효과 종류
 * @param {Object} origin - 기준 좌표
 * @param {number} angle - 회전 각도 또는 범위 시작값
 * @param {number} damage - 가할 피해량
 * @param {Object} [options] - 생성 옵션
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function spawnProjectile(type, origin, angle, damage, options = {}) {
  const speed = options.speed || 440;
  shots.push({
    id: ++nextEntityId,
    type,
    x: origin.x,
    y: origin.y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle: angle,
    damage: damage,
    life: 2.1,
    r: 6,
    color: JOBS[player.job].color,
    enemy: false,
    pierce: 1,
    hit: new Set(),
    ...options,
  });
}

/**
 * 전투를 보조하는 소환물을 생성합니다.
 * @name summon
 * @function
 * @param {string} type - 대상 또는 효과 종류
 * @param {number} [x] - 가로 좌표
 * @param {number} [y] - 세로 좌표
 * @param {number} [life] - 지속 시간(초)
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function summon(type, x = player.x, y = player.y, life = 10) {
  pets.push({
    type,
    x,
    y,
    life,
    cd: 0.15,
    phase: randomBetween(0, TAU),
  });
  addEffect("ring", x, y, {
    r: 30,
    color: "#b6deee",
  });
}

/**
 * 직업과 입력 상태에 따라 기본 공격을 실행합니다.
 * @name basicAttack
 * @function
 * @param {number} [charge] - 0부터 1까지의 차징 진행률
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function basicAttack(charge = 0) {
  if (
    gameState !== "playing" ||
    player.cd > 0 ||
    player.dashTime > 0 ||
    player.seq.length ||
    player.jump > 0 ||
    player.roulette > 0 ||
    player.thrustTime > 0
  )
    return;
  aimPlayer();
  player.attackAnim = 0.22;
  const power = attackPower(),
    job = player.job;
  if (job === "archer") {
    const q = clamp(charge, 0, 1),
      crit = !!getBuffStacks("r_crit") && Math.random() < 0.1 + q * 0.5,
      dmg = power * (0.25 + 3.95 * q * q) * (crit ? 2 : 1),
      n = getBuffStacks("r_double") ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const off = n === 2 ? (i ? 6 : -6) : 0;
      spawnProjectile(
        "arrow",
        {
          x: player.x - Math.sin(player.face) * off,
          y: player.y + Math.cos(player.face) * off,
        },
        player.face,
        dmg,
        {
          speed: (480 + q * 160) * attackSpeed(),
          r: 4 + q * 2,
          pierce: q >= 0.98 ? 3 : 1,
          crit,
          strong: player.ultTime > 0,
          charge: q,
        },
      );
    }
    playTone(440 + q * 180, 0.06);
    return;
  }
  player.cd = (JOBS[job].cd / attackSpeed()) * (getBuffStacks("m_fast") ? 0.7 : 1);
  if (job === "assassin") {
    for (let i = 0; i < (getBuffStacks("a_double") ? 2 : 1); i++) {
      const off = getBuffStacks("a_double") ? (i ? 6 : -6) : 0;
      spawnProjectile(
        "shuriken",
        {
          x: player.x - Math.sin(player.face) * off,
          y: player.y + Math.cos(player.face) * off,
        },
        player.face,
        power,
        {
          pierce: getBuffStacks("a_pierce") ? 4 : 1,
          mark: !!getBuffStacks("a_mark"),
          speed: 430,
        },
      );
    }
    playTone(500, 0.04);
    return;
  }
  if (job === "mage") {
    let target = mouse.active
      ? mouse
      : findNearestEnemy(player) || {
          x: player.x + Math.cos(player.face) * 100,
          y: player.y + Math.sin(player.face) * 100,
        };
    meteors.push({
      x: clamp(target.x, BOUNDS.l, BOUNDS.r),
      y: clamp(target.y, BOUNDS.t, BOUNDS.b),
      delay: 0.55,
      max: 0.55,
      r: 76,
      damage: power,
      ice: !!getBuffStacks("m_ice"),
    });
    addEffect("cast", player.x, player.y, {
      color: getBuffStacks("m_ice") ? "#a4eaff" : "#ffbc71",
      r: 36,
    });
    playTone(260, 0.16);
    return;
  }
  player.chain = player.chainTime > 0 ? (player.chain + 1) % 3 : 0;
  player.chainTime = 1.2;
  if (job === "warrior") {
    warriorAttack(power);
  }
  if (job === "brawler") {
    const range = getBuffStacks("b_range") ? 1.35 : 1;
    if (player.chain === 2) {
      if (player.ultTime > 0) {
        player.jump = 0.55;
        player.slamPending = true;
        player.cd = Math.max(player.cd, 0.6);
      } else performGroundSlam();
    } else {
      addEffect("punch", player.x, player.y, {
        angle: player.face,
        r: 52 * range,
        color: "#ffce94",
      });
      for (const e of enemies) {
        if (e.dead || distance(player, e) > 52 * range + e.r) continue;
        const d = Math.atan2(
          Math.sin(angleTo(player, e) - player.face),
          Math.cos(angleTo(player, e) - player.face),
        );
        if (Math.abs(d) > 1.2) continue;
        const launch = getBuffStacks("b_launch") && Math.random() < 0.3;
        strikeEnemy(e, power, {
          force: launch ? 630 : 110,
        });
        if (launch && !e.boss) {
          e.launch = 0.65;
          e.collisions = new Set();
        }
      }
      playTone(130, 0.06, "triangle");
    }
  }
}

/**
 * 무투가의 지면 강타와 범위 피해를 적용합니다.
 * @name performGroundSlam
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function performGroundSlam() {
  const r = (player.ultTime > 0 ? 107 : 76) * (getBuffStacks("b_range") ? 1.35 : 1);
  attackArea(player.x, player.y, r, attackPower() * 1.4, {
    force: player.ultTime > 0 ? 400 : 170,
    ignoreShield: true,
  });
  addEffect("slam", player.x, player.y, {
    r,
    color: "#e6bd85",
    life: 0.5,
    max: 0.5,
  });
  burstDust(player.x, player.y, "#caa277", 25, 190);
  shake = prefersReducedMotion ? 0 : 5;
  if (getBuffStacks("b_wave"))
    spawnProjectile("groundwave", player, player.face, attackPower() * 1.25, {
      r: 34,
      pierce: 99,
      speed: 360,
    });
  playTone(70, 0.15);
}

/**
 * 입력 방향으로 대시하고 직업별 대시 효과를 적용합니다.
 * @name performDash
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function performDash() {
  if (
    gameState !== "playing" ||
    player.dashCd > 0 ||
    player.seq.length ||
    player.jump > 0 ||
    player.thrustTime > 0
  )
    return;
  let x =
      Number(pressedKeys.has("d") || pressedKeys.has("arrowright")) -
      Number(pressedKeys.has("a") || pressedKeys.has("arrowleft")),
    y =
      Number(pressedKeys.has("s") || pressedKeys.has("arrowdown")) -
      Number(pressedKeys.has("w") || pressedKeys.has("arrowup")),
    len = Math.hypot(x, y);
  player.dx = len ? x / len : Math.cos(player.face);
  player.dy = len ? y / len : Math.sin(player.face);
  player.dashTotal = getBuffStacks("r_roll") ? 0.32 : 0.2;
  player.dashTime = player.dashTotal;
  player.dashCd = 1.15 * Math.pow(0.85, getBuffStacks("dash"));
  player.inv = Math.max(player.inv, getBuffStacks("r_roll") ? 0.44 : 0.26);
  player.dashHits = new Set();
  player.gather = [];
  if (getBuffStacks("w_dash")) {
    attackArea(player.x, player.y, 90, attackPower() * 0.9, {
      force: 140,
    });
    addEffect("slash", player.x, player.y, {
      full: true,
      r: 90,
      color: "#9df5df",
    });
  }
  if (getBuffStacks("a_dash")) {
    addEffect("shadow", player.x, player.y, {
      life: 0.45,
      max: 0.45,
      job: "assassin",
    });
    zones.push({
      type: "echo",
      x: player.x,
      y: player.y,
      r: 85,
      life: 0.3,
      tick: 0.18,
      damage: attackPower() * 1.1,
      once: true,
    });
  }
  playTone(520, 0.1);
}

/**
 * 게이지가 충전된 경우 직업별 궁극기를 발동합니다.
 * @name activateUltimate
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function activateUltimate() {
  if (gameState !== "playing") return;
  if (player.ultCd > 0) {
    showBanner("필살기 재사용까지 " + player.ultCd.toFixed(1) + "초", 1);
    return;
  }
  if (player.seq.length || player.jump > 0 || player.roulette > 0) {
    showBanner("현재 동작이 끝난 뒤 사용하세요", 1);
    return;
  }
  if (
    player.job === "assassin" &&
    !enemies.some(/**
     * 조건에 맞는 항목이 있는지 검사합니다.
     * @name activateUltimate_some
     * @function
     * @param {Object} e - 현재 처리하는 개체
     * @returns {boolean} 현재 항목의 조건 충족 여부.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (e) => !e.dead && e.born <= 0 && distance(player, e) < 780)
  ) {
    showBanner("섬광 범위 안에 공격할 적이 없습니다", 1.2);
    return;
  }
  aimPlayer();
  player.ultCd = JOBS[player.job].ultCd * Math.pow(0.92, getBuffStacks("charge"));
  player.inv = Math.max(player.inv, 0.8);
  showBanner(player.job === "warrior" ? "" : JOBS[player.job].ult, 1.1);
  const power = attackPower();
  if (player.job === "warrior") {
    player.rental = null;
    player.rentalPick = SWORD_IDS[Math.floor(Math.random() * 5)];
    player.roulette = 2.2;
    player.ultTime = 0;
    player.chain = 0;
    player.chainTime = 0;
    player.inv = Math.max(player.inv, 2.5);
    resetInput();
  }
  if (player.job === "assassin") {
    player.seq = enemies
      .filter(/**
       * 현재 항목을 결과 목록에 포함할지 판단합니다.
       * @name activateUltimate_filter
       * @function
       * @param {Object} e - 현재 처리하는 개체
       * @returns {boolean} 현재 항목의 조건 충족 여부.
       * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
       */
      (e) => !e.dead && e.born <= 0 && distance(player, e) < 780)
      .sort(/**
       * 두 항목의 정렬 순서를 비교합니다.
       * @name activateUltimate_sort
       * @function
       * @param {number} a - 회전 각도 또는 범위 시작값
       * @param {Object} b - 비교 또는 탐색할 목록 항목
       * @returns {number} 정렬 비교 결과.
       * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
       */
      (a, b) => (b.mark > 0) - (a.mark > 0) || distance(player, a) - distance(player, b))
      .slice(0, 10)
      .map(/**
       * 입력 목록의 현재 항목을 결과 항목으로 변환합니다.
       * @name activateUltimate_map
       * @function
       * @param {Object} e - 현재 처리하는 개체
       * @returns {*} 변환된 목록 항목.
       * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
       */
      (e) => e.id);
    player.seqOrigin = {
      x: player.x,
      y: player.y,
    };
    player.seqTime = 0;
    player.seqDamage = power * 5;
    player.inv = Math.max(player.inv, player.seq.length * 0.09 + 0.35);
    if (getBuffStacks("a_shadow")) summon("shadow", player.x, player.y, 10);
  }
  if (player.job === "mage") {
    player.laserTime = 1.8;
    player.laserTick = 0;
  }
  if (player.job === "archer") {
    player.ultTime = 10;
    if (getBuffStacks("r_deer")) summon("deer", player.x, player.y, 5);
    addEffect("ring", player.x, player.y, {
      r: 85,
      color: "#b9edab",
      life: 0.8,
      max: 0.8,
    });
  }
  if (player.job === "brawler") {
    player.ultTime = 15;
    player.transform = 0.8;
    player.inv = Math.max(player.inv, getBuffStacks("b_inv") ? 5 : 0.8);
    addEffect("ring", player.x, player.y, {
      r: 135,
      color: "#ffd59c",
      life: 0.9,
      max: 0.9,
    });
    burstDust(player.x, player.y, "#eac48a", 50, 230);
  }
  shake = prefersReducedMotion ? 0 : 5;
  playTone(90, 0.3, "sawtooth", 0.04);
}
