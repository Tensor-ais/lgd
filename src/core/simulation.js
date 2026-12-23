/**
 * 전투 시간과 이동, 공격, 생성 및 웨이브 종료를 처리합니다.
 * @name updateCombat
 * @function
 * @param {number} deltaSeconds - 경과 시간(초)
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function updateCombat(deltaSeconds) {
  elapsedPlaySeconds += deltaSeconds;
  comboTime -= deltaSeconds;
  if (comboTime <= 0) combo = 0;
  for (const key of [
    "cd",
    "chainTime",
    "attackAnim",
    "dashCd",
    "inv",
    "ultCd",
    "ultTime",
    "transform",
    "after",
    "fervorTime",
  ])
    player[key] = Math.max(0, player[key] - deltaSeconds);
  if (player.fervorTime <= 0) player.fervor = 0;
  updateLegend(deltaSeconds);
  player.regen += deltaSeconds;
  if (player.regen >= 5) {
    player.regen = 0;
    player.hp = Math.min(player.maxHp, player.hp + 3 * getBuffStacks("regen"));
  }
  if (player.seq.length) {
    player.seqTime -= deltaSeconds;
    if (player.seqTime <= 0) {
      const targetId = player.seq.shift(),
        e = enemies.find(/**
         * 조건에 맞는 첫 항목을 찾기 위해 후보를 검사합니다.
         * @name updateCombat_find
         * @function
         * @param {Object} e - 현재 처리하는 개체
         * @returns {boolean} 현재 항목의 조건 충족 여부.
         * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
         */
        (e) => e.id === targetId && !e.dead);
      if (e) {
        addEffect("shadow", player.x, player.y, {
          job: "assassin",
          life: 0.35,
          max: 0.35,
        });
        addEffect("line", player.x, player.y, {
          x2: e.x,
          y2: e.y,
          color: "#e6dcff",
        });
        player.x = e.x - 14;
        player.y = e.y;
        strikeEnemy(e, player.seqDamage, {
          ignoreShield: true,
          melee: true,
          color: "#e5c8ff",
        });
        for (const other of enemies)
          if (other !== e && !other.dead && distance(e, other) < 105)
            strikeEnemy(other, player.seqDamage * 0.3, {
              ignoreShield: true,
            });
        addEffect("slash", player.x, player.y, {
          r: 105,
          angle: randomBetween(0, TAU),
          color: "#e8ddff",
        });
      }
      player.seqTime = 0.055;
      if (!player.seq.length) {
        player.x = player.seqOrigin.x;
        player.y = player.seqOrigin.y;
      }
    }
  }
  if (player.jump > 0) {
    player.jump = Math.max(0, player.jump - deltaSeconds);
    player.inv = Math.max(player.inv, 0.06);
    if (player.jump === 0 && player.slamPending) {
      player.slamPending = false;
      performGroundSlam();
    }
  }
  let mx =
      Number(pressedKeys.has("d") || pressedKeys.has("arrowright")) -
      Number(pressedKeys.has("a") || pressedKeys.has("arrowleft")),
    my =
      Number(pressedKeys.has("s") || pressedKeys.has("arrowdown")) -
      Number(pressedKeys.has("w") || pressedKeys.has("arrowup")),
    len = Math.hypot(mx, my);
  player.moving = len > 0 && player.dashTime <= 0 && !player.seq.length && player.jump <= 0;
  player.walkBlend += (Number(player.moving) - player.walkBlend) * Math.min(1, deltaSeconds * 12);
  if (player.moving) player.walkPhase += (deltaSeconds * 12 * moveSpeed()) / JOBS[player.job].speed;
  if (player.dashTime > 0) {
    player.dashTime = Math.max(0, player.dashTime - deltaSeconds);
    player.x += player.dx * (getBuffStacks("r_roll") ? 440 : 650) * deltaSeconds;
    player.y += player.dy * (getBuffStacks("r_roll") ? 440 : 650) * deltaSeconds;
    if (!prefersReducedMotion)
      addEffect("shadow", player.x, player.y, {
        job: player.job,
        life: 0.15,
        max: 0.15,
      });
    if (getBuffStacks("b_dash")) {
      for (const e of enemies)
        if (!e.dead && distance(player, e) < 60 && !player.dashHits.has(e.id)) {
          player.dashHits.add(e.id);
          player.gather.push(e);
          strikeEnemy(e, attackPower() * 0.7, {
            ignoreShield: true,
          });
        }
      for (const e of player.gather)
        if (!e.dead) {
          e.x = player.x + player.dx * 30 + randomBetween(-9, 9);
          e.y = player.y + player.dy * 30 + randomBetween(-9, 9);
          clampArenaPosition(e);
        }
    }
  } else if (len && !player.seq.length && player.jump <= 0 && player.thrustTime <= 0) {
    player.x += (mx / len) * moveSpeed() * deltaSeconds;
    player.y += (my / len) * moveSpeed() * deltaSeconds;
    if (!mouse.active) player.face = Math.atan2(my, mx);
  }
  clampArenaPosition(player);
  aimPlayer();
  if (player.held && player.job === "archer")
    player.charging = Math.min(chargeDuration(), player.charging + deltaSeconds);
  if (player.laserTime > 0) {
    player.laserTime = Math.max(0, player.laserTime - deltaSeconds);
    player.laserTick -= deltaSeconds;
    if (player.laserTick <= 0) {
      const ux = Math.cos(player.face),
        uy = Math.sin(player.face);
      for (const e of enemies) {
        const dx = e.x - player.x,
          dy = e.y - player.y,
          along = dx * ux + dy * uy,
          cross = Math.abs(dx * uy - dy * ux);
        if (along >= -15 && along < 950 && cross < 35 + e.r)
          strikeEnemy(e, attackPower() * 0.45, {
            ignoreShield: true,
          });
      }
      player.laserTick = 0.13;
    }
  }
  spawnTime -= deltaSeconds;
  if (spawnLeft > 0 && spawnTime <= 0) {
    const num = Math.min(spawnLeft, 3 + Math.floor(currentWave / 5));
    for (let i = 0; i < num; i++) {
      const pool = REGIONS[currentRegion].types;
      const local = (currentWave - 1) % 5;
      const count = Math.min(4, 2 + Math.floor(local / 2));
      spawnEnemy(pool[Math.floor(randomBetween(0, count))]);
    }
    spawnLeft -= num;
    spawnTime = 1.55;
  }
  for (const e of enemies) updateEnemy(e, deltaSeconds);
  for (let i = 0; i < enemies.length; i++)
    for (let j = i + 1; j < enemies.length; j++) {
      const a = enemies[i],
        b = enemies[j];
      if (a.dead || b.dead) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy) || 0.1,
        min = (a.r + b.r) * 0.7;
      if (d < min) {
        const push = (min - d) * 0.4;
        a.x -= (dx / d) * push;
        a.y -= (dy / d) * push;
        b.x += (dx / d) * push;
        b.y += (dy / d) * push;
      }
    }
  for (const s of shots) {
    s.life -= deltaSeconds;
    if (s.type === "fireball") {
      s.trail = (s.trail || 0) - deltaSeconds;
      if (s.trail <= 0) {
        leaveFire(s.x, s.y, 30, s.damage * 0.16, 2.6);
        s.trail = 0.055;
      }
    }
    const ox = s.x,
      oy = s.y;
    s.x += s.vx * deltaSeconds;
    s.y += s.vy * deltaSeconds;
    if (s.enemy) {
      if (distance(s, player) < s.r + 11 && player.jump <= 0) {
        damagePlayer(s.damage);
        s.life = 0;
      }
    } else
      for (const e of enemies) {
        if (e.dead || e.born > 0 || s.hit.has(e.id)) continue;
        const vx = s.x - ox,
          vy = s.y - oy,
          t = clamp(((e.x - ox) * vx + (e.y - oy) * vy) / (vx * vx + vy * vy || 1), 0, 1);
        if (Math.hypot(e.x - (ox + vx * t), e.y - (oy + vy * t)) > e.r + s.r) continue;
        s.hit.add(e.id);
        strikeEnemy(e, s.damage, {
          mark: s.mark,
          pet: s.pet,
          crit: s.crit,
          force: s.type === "groundwave" ? 200 : 45,
          angle: s.angle,
          origin: {
            x: ox,
            y: oy,
          },
        });
        burstDust(e.x, e.y, s.color, 4, 60);
        if (--s.pierce <= 0) {
          s.life = 0;
          break;
        }
      }
  }
  shots = shots.filter(
    /**
     * 현재 항목을 결과 목록에 포함할지 판단합니다.
     * @name updateCombat_filter
     * @function
     * @param {Object} s - 투사체
     * @returns {boolean} 현재 항목의 조건 충족 여부.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (s) => s.life > 0 && s.x > -20 && s.x < CANVAS_WIDTH + 20 && s.y > 60 && s.y < CANVAS_HEIGHT,
  );
  for (const m of meteors) {
    m.delay -= deltaSeconds;
    if (m.delay <= 0) {
      attackArea(m.x, m.y, m.r, m.damage, {
        freeze: m.ice ? 1.5 : 0,
        force: 140,
        ignoreShield: true,
      });
      addEffect("slam", m.x, m.y, {
        r: m.r,
        color: m.ice ? "#a8eaff" : "#ffb267",
        life: 0.5,
        max: 0.5,
      });
      burstDust(m.x, m.y, m.ice ? "#a5e8ff" : "#ffc483", 24, 200);
      if (getBuffStacks("m_fire"))
        zones.push({
          type: "fire",
          x: m.x,
          y: m.y,
          r: m.r * 0.85,
          life: 4,
          tick: 0,
          damage: m.damage * 0.16,
        });
    }
  }
  meteors = meteors.filter(/**
   * 현재 항목을 결과 목록에 포함할지 판단합니다.
   * @name updateCombat_filter_2
   * @function
   * @param {*} m - 콜백에 전달되는 현재 항목
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (m) => m.delay > 0);
  for (const z of zones) {
    z.life -= deltaSeconds;
    z.tick -= deltaSeconds;
    if (z.tick <= 0) {
      if (z.enemy) areaEnemy(z.x, z.y, z.r, z.damage);
      else
        attackArea(z.x, z.y, z.r, z.damage, {
          ignoreShield: true,
        });
      if (z.once) z.life = 0;
      else z.tick = 0.45;
    }
  }
  zones = zones.filter(/**
   * 현재 항목을 결과 목록에 포함할지 판단합니다.
   * @name updateCombat_filter_3
   * @function
   * @param {*} z - 콜백에 전달되는 현재 항목
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (z) => z.life > 0);
  updatePets(deltaSeconds);
  enemies = enemies.filter(/**
   * 현재 항목을 결과 목록에 포함할지 판단합니다.
   * @name updateCombat_filter_4
   * @function
   * @param {Object} e - 현재 처리하는 개체
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (e) => !e.dead);
  if (gameState === "playing" && player.pendingBuffs > 0) {
    showUpgrades();
    return;
  }
  if (gameState === "playing" && spawnLeft === 0 && enemies.length === 0) {
    clearTime += deltaSeconds;
    if (clearTime === deltaSeconds) {
      showBanner(currentWave === 20 ? "마지막 봉인이 사라졌다" : "WAVE CLEAR · 다음 웨이브로", 1.4);
      shots = [];
    }
    if (clearTime > 1.4) {
      if (currentWave === 20) finishRun(true);
      else nextWave();
    }
  }
}

/**
 * 시각 효과와 입자의 위치 및 남은 수명을 갱신합니다.
 * @name updateEffects
 * @function
 * @param {number} deltaSeconds - 경과 시간(초)
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function updateEffects(deltaSeconds) {
  visual += deltaSeconds;
  for (const e of effects) e.life -= deltaSeconds;
  effects = effects.filter(/**
   * 현재 항목을 결과 목록에 포함할지 판단합니다.
   * @name updateEffects_filter
   * @function
   * @param {Object} e - 현재 처리하는 개체
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (e) => e.life > 0);
  for (const q of dust) {
    q.life -= deltaSeconds;
    q.x += q.vx * deltaSeconds;
    q.y += q.vy * deltaSeconds;
    q.vx *= 0.94;
    q.vy *= 0.94;
  }
  dust = dust.filter(/**
   * 현재 항목을 결과 목록에 포함할지 판단합니다.
   * @name updateEffects_filter_2
   * @function
   * @param {Object} q - 소환물 또는 효과 개체
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (q) => q.life > 0);
  for (const t of texts) {
    t.life -= deltaSeconds;
    t.y -= deltaSeconds * 28;
  }
  texts = texts.filter(/**
   * 현재 항목을 결과 목록에 포함할지 판단합니다.
   * @name updateEffects_filter_3
   * @function
   * @param {number} t - 프레임 시각 또는 효과 진행률
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (t) => t.life > 0);
  shake = Math.max(0, shake - deltaSeconds * 28);
  if (bannerTime > 0) {
    bannerTime -= deltaSeconds;
    if (bannerTime <= 0) getElement("banner").textContent = "";
  }
}
