/**
 * 현재 지역과 웨이브에 맞는 몬스터를 생성합니다.
 * @name spawnEnemy
 * @function
 * @param {string} type - 대상 또는 효과 종류
 * @param {Object} position - 기준 좌표
 * @param {boolean} [summoned] - 소환된 적인지 여부
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function spawnEnemy(type, position, summoned = false) {
  const boss = type === "boss",
    base = boss
      ? {
          name: REGIONS[currentRegion].boss,
          hp: 650 + currentRegion * 250,
          speed: 26 + currentRegion * 3,
          r: 29,
          damage: 24 + currentRegion * 5,
          ai: "boss",
          color: REGIONS[currentRegion].color,
        }
      : ENEMY_TYPES[type];
  const edge = Math.floor(randomBetween(0, 4));
  let pos = position || {
    x: edge === 0 ? 75 : edge === 1 ? 885 : randomBetween(100, 860),
    y: edge === 2 ? 119 : edge === 3 ? 490 : randomBetween(130, 480),
  };
  if (!position && distance(pos, player) < 150)
    pos = {
      x: player.x < 480 ? 866 : 94,
      y: player.y < 300 ? 475 : 130,
    };
  const tuning = difficulty(),
    hp = base.hp * (boss ? 1.25 * (1 + currentRegion * 0.15) : tuning.hp);
  enemies.push({
    ...base,
    damage: base.damage * tuning.damage,
    speed: base.speed * tuning.move,
    summoned,
    id: ++nextEntityId,
    type,
    boss,
    x: pos.x,
    y: pos.y,
    hp,
    maxHp: hp,
    born: 0.65,
    flash: 0,
    freeze: 0,
    mark: 0,
    vx: 0,
    vy: 0,
    cd: randomBetween(1.4, 2.6),
    tele: 0,
    rush: 0,
    phase: randomBetween(0, TAU),
    launch: 0,
    collisions: new Set(),
  });
  addEffect("spawn", pos.x, pos.y, {
    r: boss ? 48 : 24,
    color: REGIONS[currentRegion].color,
    life: 0.65,
    max: 0.65,
  });
}

/**
 * 웨이브를 진행하고 적 스폰 수와 지역을 갱신합니다.
 * @name nextWave
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function nextWave() {
  player.actions = [];
  player.thrustTime = 0;
  currentWave++;
  currentRegion = Math.floor((currentWave - 1) / 5);
  spawnLeft = 12 + currentWave * 2;
  spawnTime = 0.7;
  clearTime = 0;
  player.hp = Math.min(player.maxHp, player.hp + (currentWave > 1 ? player.maxHp * 0.15 : 0));
  player.inv = Math.max(player.inv, 1);
  shots = [];
  zones = [];
  meteors = [];
  if (currentWave % 5 === 0) spawnEnemy("boss");
  showBanner(
    REGIONS[currentRegion].short +
      " · WAVE " +
      String(currentWave).padStart(2, "0") +
      (currentWave % 5 === 0 ? "\n" + REGIONS[currentRegion].boss : ""),
    2.3,
  );
}

/**
 * 적의 탄환을 생성하고 웨이브별 속도를 적용합니다.
 * @name enemyShot
 * @function
 * @param {Object} enemy - 처리할 적 개체
 * @param {number} angle - 회전 각도 또는 범위 시작값
 * @param {number} [speed] - 이동 속도
 * @param {Object} [extra] - 추가 투사체 속성
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function enemyShot(enemy, angle, speed = 155, extra = {}) {
  spawnProjectile("orb", enemy, angle, enemy.damage, {
    enemy: true,
    speed: speed * difficulty().bullet,
    r: 5,
    color: enemy.color,
    life: 5,
    pierce: 1,
    ...extra,
  });
}

/**
 * 적의 이동, 공격 패턴, 상태 효과와 충돌을 갱신합니다.
 * @name updateEnemy
 * @function
 * @param {Object} enemy - 처리할 적 개체
 * @param {number} deltaSeconds - 경과 시간(초)
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function updateEnemy(enemy, deltaSeconds) {
  if (enemy.dead) return;
  enemy.born = Math.max(0, enemy.born - deltaSeconds);
  enemy.flash = Math.max(0, enemy.flash - deltaSeconds);
  enemy.mark = Math.max(0, enemy.mark - deltaSeconds);
  enemy.freeze = Math.max(0, enemy.freeze - deltaSeconds);
  if (enemy.born > 0) return;
  if (enemy.freeze > 0) return;
  const d = distance(enemy, player) || 1,
    a = angleTo(enemy, player);
  let speed = enemy.speed;
  enemy.cd -= deltaSeconds * difficulty().rate;
  if (enemy.tele > 0) {
    enemy.tele -= deltaSeconds;
    speed = 0;
    if (enemy.tele <= 0) {
      if (["charge", "lance"].includes(enemy.ai)) {
        enemy.rush = 0.42;
        enemy.rushAngle = angleTo(enemy, enemy.target);
      } else if (enemy.ai === "explode") {
        areaEnemy(enemy.x, enemy.y, 74, enemy.damage);
        defeatEnemy(enemy);
        addEffect("slam", enemy.x, enemy.y, {
          r: 74,
          color: "#ffb067",
        });
      } else if (enemy.ai === "lob" || enemy.ai === "boss") {
        zones.push({
          type: "danger",
          x: enemy.target.x,
          y: enemy.target.y,
          r: enemy.boss ? 80 : 56,
          life: 0.5,
          tick: 0,
          damage: enemy.damage,
          once: true,
          enemy: true,
        });
        addEffect("slam", enemy.target.x, enemy.target.y, {
          r: enemy.boss ? 80 : 56,
          color: enemy.boss ? "#e8a176" : "#b17ad5",
        });
      }
      enemy.target = null;
    }
  }
  if (enemy.rush > 0) {
    enemy.rush -= deltaSeconds;
    enemy.x += Math.cos(enemy.rushAngle) * 320 * difficulty().move * deltaSeconds;
    enemy.y += Math.sin(enemy.rushAngle) * 320 * difficulty().move * deltaSeconds;
    speed = 0;
  } else if (enemy.cd <= 0 && enemy.tele <= 0) {
    if (enemy.ai === "charge" || enemy.ai === "lance") {
      enemy.tele = enemy.ai === "charge" ? 0.65 : 0.4;
      enemy.target = {
        x: player.x,
        y: player.y,
      };
      enemy.cd = 3.6;
    }
    if (enemy.ai === "ranged" || enemy.ai === "fan") {
      const count = (enemy.ai === "fan" ? 3 : 1) + difficulty().extra;
      for (let i = 0; i < count; i++) enemyShot(enemy, a + (i - (count - 1) / 2) * 0.18, 150);
      enemy.cd = enemy.ai === "fan" ? 3 : 2.3;
    }
    if (enemy.ai === "lob") {
      enemy.tele = 0.9;
      enemy.target = {
        x: player.x,
        y: player.y,
      };
      enemy.cd = 3.8;
    }
    if (enemy.ai === "teleport") {
      addEffect("shadow", enemy.x, enemy.y, {
        job: "assassin",
        life: 0.3,
        max: 0.3,
      });
      enemy.x = clamp(player.x + Math.cos(enemy.phase) * 130, BOUNDS.l, BOUNDS.r);
      enemy.y = clamp(player.y + Math.sin(enemy.phase) * 130, BOUNDS.t, BOUNDS.b);
      enemy.phase += 1.7;
      enemy.cd = 4;
      enemy.born = 0.4;
    }
    if (enemy.ai === "boss") {
      enemy.tele = 1.0;
      enemy.target = {
        x: player.x,
        y: player.y,
      };
      enemy.cd = 3.2;
      const n = [8, 10, 12, 14][currentRegion];
      for (let i = 0; i < n; i++)
        enemyShot(enemy, (i * TAU) / n + visual * 0.2, 115 + currentRegion * 10, {
          damage: enemy.damage * 0.5,
        });
      if (currentRegion === 3 && enemies.length < 45) {
        spawnEnemy(
          "skeleton",
          {
            x: enemy.x - 30,
            y: enemy.y,
          },
          true,
        );
        spawnEnemy(
          "skeleton",
          {
            x: enemy.x + 30,
            y: enemy.y,
          },
          true,
        );
      }
    }
  }
  if (enemy.ai === "explode" && d < 70 && enemy.tele <= 0) {
    enemy.tele = 0.65;
    enemy.target = {
      x: enemy.x,
      y: enemy.y,
    };
  }
  if (["ranged", "fan", "lob"].includes(enemy.ai)) {
    if (d < 170) speed = -18;
    else if (d < 260) speed = 0;
  }
  if (enemy.ai === "hop") speed *= Math.max(0.25, Math.sin(visual * 4 + enemy.phase) + 0.6);
  let side = enemy.ai === "bat" ? Math.sin(visual * 4 + enemy.phase) * 40 : 0;
  enemy.x += (Math.cos(a) * speed - Math.sin(a) * side + enemy.vx) * deltaSeconds;
  enemy.y += (Math.sin(a) * speed + Math.cos(a) * side + enemy.vy) * deltaSeconds;
  if (enemy.launch > 0) {
    enemy.launch -= deltaSeconds;
    let hitWall =
      enemy.x < BOUNDS.l || enemy.x > BOUNDS.r || enemy.y < BOUNDS.t || enemy.y > BOUNDS.b;
    if (hitWall) {
      damageEnemy(enemy, attackPower() * 1.1, {
        ignoreShield: true,
      });
      enemy.launch = 0;
      addEffect("slam", enemy.x, enemy.y, {
        r: 35,
        color: "#e5c594",
      });
    } else
      for (const other of enemies) {
        if (
          other === enemy ||
          other.dead ||
          enemy.collisions.has(other.id) ||
          distance(enemy, other) > enemy.r + other.r
        )
          continue;
        enemy.collisions.add(other.id);
        damageEnemy(other, attackPower() * 0.9, {
          force: 150,
          angle: Math.atan2(enemy.vy, enemy.vx),
        });
        damageEnemy(enemy, attackPower() * 0.6, {
          ignoreShield: true,
        });
      }
  }
  enemy.vx *= Math.exp(-(enemy.launch > 0 ? 2 : 9) * deltaSeconds);
  enemy.vy *= Math.exp(-(enemy.launch > 0 ? 2 : 9) * deltaSeconds);
  clampArenaPosition(enemy);
  if (distance(player, enemy) < enemy.r + 12 && player.jump <= 0) damagePlayer(enemy.damage);
}

/**
 * 적의 범위 공격에 플레이어가 들어왔으면 피해를 적용합니다.
 * @name areaEnemy
 * @function
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {number} radius - 반경 또는 지역 번호
 * @param {number} damage - 가할 피해량
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function areaEnemy(x, y, radius, damage) {
  if (
    distance(
      {
        x,
        y,
      },
      player,
    ) <
      radius + 10 &&
    player.jump <= 0
  )
    damagePlayer(damage);
}

/**
 * 소환물의 추적, 공격 및 만료를 처리합니다.
 * @name updatePets
 * @function
 * @param {number} deltaSeconds - 경과 시간(초)
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function updatePets(deltaSeconds) {
  for (const q of pets) {
    q.life -= deltaSeconds;
    q.cd -= deltaSeconds;
    const e = findNearestEnemy(q, 600);
    if (q.type === "owl" || q.type === "shadow") {
      const target = {
        x: player.x + Math.cos(visual * 1.6 + q.phase) * 42,
        y: player.y + Math.sin(visual * 1.6 + q.phase) * 24,
      };
      q.x += (target.x - q.x) * deltaSeconds * 4;
      q.y += (target.y - q.y) * deltaSeconds * 4;
      if (e && q.cd <= 0) {
        spawnProjectile(
          q.type === "owl" ? "feather" : "shuriken",
          q,
          angleTo(q, e),
          attackPower() * (q.type === "owl" ? 0.5 : 0.65),
          {
            pet: true,
            speed: 400,
            color: q.type === "owl" ? "#f5f0dc" : "#b4a1e6",
          },
        );
        q.cd = q.type === "owl" ? 0.85 : 0.45;
      }
    } else if (q.type === "dragon") {
      q.x += (player.x + Math.cos(visual * 2) * 65 - q.x) * deltaSeconds * 5;
      q.y += (player.y - 45 + Math.sin(visual * 2) * 25 - q.y) * deltaSeconds * 5;
      if (e && q.cd <= 0) {
        const a = angleTo(q, e);
        spawnProjectile("dragonbolt", q, a, attackPower() * 1.5, {
          pet: true,
          speed: 480,
          r: 16,
          pierce: 4,
          color: "#83efd2",
        });
        addEffect("thrust", q.x, q.y, {
          angle: a,
          r: 130,
          color: "#83efd2",
          life: 0.25,
          max: 0.25,
        });
        q.cd = 0.48;
      }
    } else if (e) {
      const a = angleTo(q, e),
        d = distance(q, e),
        speed = q.type === "deer" ? 330 : 105;
      if (d > 22) {
        q.x += Math.cos(a) * speed * deltaSeconds;
        q.y += Math.sin(a) * speed * deltaSeconds;
      }
      if (q.cd <= 0 && d < (q.type === "deer" ? 80 : 40)) {
        attackArea(
          q.x,
          q.y,
          q.type === "deer" ? 70 : 34,
          attackPower() * (q.type === "deer" ? 0.75 : 0.45),
          {
            pet: true,
            force: q.type === "deer" ? 160 : 30,
          },
        );
        addEffect("slash", q.x, q.y, {
          r: q.type === "deer" ? 67 : 28,
          angle: a,
          color: q.type === "deer" ? "#e7e4a4" : "#ded8ba",
        });
        q.cd = q.type === "deer" ? 0.25 : 0.8;
      }
    }
  }
  pets = pets.filter(/**
   * 현재 항목을 결과 목록에 포함할지 판단합니다.
   * @name updatePets_filter
   * @function
   * @param {Object} q - 소환물 또는 효과 개체
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (q) => q.life > 0);
}
