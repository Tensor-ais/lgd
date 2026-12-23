/**
 * 고정된 시드에서 결정적인 난수 생성기를 만듭니다.
 * @name seeded
 * @function
 * @param {number} seed - 초기 난수 시드
 * @returns {function(): number} 고정된 시드의 난수 생성기.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function seeded(seed) {
  return (/**
   * 내부 시드를 갱신하고 다음 난수를 반환합니다.
   * @name seeded_returned
   * @function
   * @returns {number} 0 이상 1 미만의 난수.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  });
}

const backgrounds = [];

/**
 * 지역에 해당하는 대체 배경을 오프스크린 캔버스에 생성합니다.
 * @name makeBackground
 * @function
 * @param {number} regionIndex - 지역 배열 인덱스
 * @returns {HTMLCanvasElement} 생성된 배경 캔버스.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function makeBackground(regionIndex) {
  const c = document.createElement("canvas");
  c.width = CANVAS_WIDTH;
  c.height = CANVAS_HEIGHT;
  const g = c.getContext("2d"),
    rng = seeded(800 + regionIndex * 97),
    colors = [
      ["#1b302d", "#22382f", "#20342e"],
      ["#29313b", "#313944", "#30363f"],
      ["#292c32", "#343036", "#302d31"],
      ["#172331", "#20303b", "#253440"],
    ][regionIndex];
  fillPixelRect(g, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, "#0c1824");
  for (let y = 75; y < 535; y += 22)
    for (let x = 38; x < 930; x += 24) {
      const col = colors[Math.floor(rng() * 3)];
      fillPixelRect(g, x, y, 23, 21, col);
      fillPixelRect(g, x + 1, y + 1, 21, 1, regionIndex === 2 ? "#494043" : "#405046");
      if (rng() < 0.23)
        fillPixelRect(
          g,
          x + 5 + rng() * 10,
          y + 5 + rng() * 10,
          3,
          2,
          regionIndex === 0 ? "#52674b" : "#4c5152",
        );
      if (rng() < 0.1) {
        fillPixelRect(g, x, y + 17, 7, 2, "#151e25");
        fillPixelRect(g, x + 7, y + 12, 2, 7, "#151e25");
      }
    }
  // Outer walls / forest canopy / molten channels keep the arena clear.
  for (let side = 0; side < 2; side++) {
    let by = side ? 530 : 36;
    for (let x = 20; x < 940; x += 42) {
      if (regionIndex === 0) {
        fillPixelRect(g, x + 10, by, 10, 43, "#53493e");
        for (let k = 0; k < 3; k++) {
          fillPixelRect(
            g,
            x - 7 + k * 2,
            by - 5 + k * 8,
            48 - k * 4,
            17,
            ["#172f2a", "#254333", "#35513b"][k],
          );
        }
        fillPixelRect(g, x + 1, by + 14, 10, 3, "#557247");
      } else {
        fillPixelRect(g, x, by, 40, 44, "#142230");
        fillPixelRect(g, x + 2, by + 2, 36, 18, colors[1]);
        fillPixelRect(g, x + 3, by + 3, 34, 2, "#56616a");
        fillPixelRect(g, x + 2, by + 23, 36, 18, colors[0]);
        if (regionIndex === 1) {
          fillPixelRect(g, x + 8, by - 10, 24, 16, "#37424c");
          fillPixelRect(g, x + 9, by - 9, 22, 2, "#667079");
        }
      }
    }
  }
  for (let y = 80; y < 530; y += 38)
    for (const x of [15, 916]) {
      fillPixelRect(g, x, y, 28, 35, "#111d28");
      fillPixelRect(g, x + 2, y + 2, 24, 30, regionIndex === 0 ? "#274034" : "#39434c");
      fillPixelRect(g, x + 2, y + 2, 22, 3, regionIndex === 0 ? "#4a5d40" : "#626a70");
    }
  if (regionIndex === 0) {
    for (let i = 0; i < 65; i++) {
      const x = randSeed(rng, 65, 890),
        y = i % 2 ? randSeed(rng, 80, 100) : randSeed(rng, 505, 529);
      fillPixelRect(g, x, y, 2, 8, "#4d7450");
      fillPixelRect(g, x - 3, y + 2, 7, 2, "#527856");
      if (i % 9 === 0) {
        fillPixelRect(g, x, y, 4, 4, "#c5b87a");
      }
    }
    for (const [x, y] of [
      [90, 96],
      [850, 90],
      [90, 510],
      [850, 510],
    ]) {
      fillEllipse(g, x, y, 40, 11, "#0c1a2277");
      fillPixelRect(g, x - 18, y - 30, 36, 30, "#284636");
      fillPixelRect(g, x - 12, y - 38, 26, 10, "#3f5d40");
      fillPixelRect(g, x - 20, y - 19, 16, 9, "#3a5d3f");
    }
  }
  if (regionIndex === 1) {
    fillPixelRect(g, 442, 78, 76, 455, "#56333f");
    fillPixelRect(g, 447, 78, 3, 455, "#90754f");
    fillPixelRect(g, 510, 78, 3, 455, "#90754f");
    for (const x of [100, 860])
      for (const y of [155, 440]) {
        fillPixelRect(g, x - 13, y - 47, 26, 48, "#1b2734");
        fillPixelRect(g, x - 10, y - 43, 20, 36, "#566170");
        fillPixelRect(g, x - 7, y - 43, 4, 36, "#7b8590");
        fillPixelRect(g, x - 16, y - 10, 32, 10, "#6c7178");
        fillPixelRect(g, x - 16, y - 48, 32, 7, "#879099");
      }
    g.strokeStyle = "#a98d5d55";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(480, 300, 90, 0, TAU);
    g.stroke();
  }
  if (regionIndex === 2) {
    for (let y = 85; y < 531; y += 6)
      for (const x of [44, 899]) {
        const w = 13 + rng() * 7;
        fillPixelRect(g, x, y, w, 7, rng() < 0.5 ? "#b85235" : "#ee8b45");
        fillPixelRect(g, x + 4, y, 5, 4, "#eeba65");
      }
    for (let i = 0; i < 35; i++) {
      const x = randSeed(rng, 90, 860),
        y = randSeed(rng, 130, 490);
      fillPixelRect(g, x, y, 14, 2, "#a94e38");
      fillPixelRect(g, x + 12, y - 5, 2, 7, "#d16a42");
    }
    for (const x of [110, 850]) {
      fillPixelRect(g, x - 25, 67, 50, 37, "#41373b");
      fillPixelRect(g, x - 16, 54, 35, 35, "#534045");
      fillPixelRect(g, x - 2, 69, 4, 32, "#e8904c");
    }
  }
  for (const [x, y] of [
    [55, 210],
    [905, 210],
    [55, 420],
    [905, 420],
  ]) {
    fillPixelRect(g, x - 7, y - 18, 14, 24, "#1a2734");
    fillPixelRect(g, x - 9, y - 22, 18, 5, "#9b8054");
    fillPixelRect(g, x - 4, y - 34, 9, 13, "#d48346");
    fillPixelRect(g, x - 2, y - 38, 5, 13, "#f4c072");
  }
  return c;
}

/**
 * 시드 난수 생성기로 범위 안의 값을 계산합니다.
 * @name randSeed
 * @function
 * @param {function(): number} rng - 시드 난수 생성기
 * @param {number} minimum - 회전 각도 또는 범위 시작값
 * @param {number} maximum - 범위 끝값
 * @returns {number} 범위 안의 시드 난수.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function randSeed(rng, minimum, maximum) {
  return minimum + rng() * (maximum - minimum);
}

for (let i = 0; i < 4; i++) backgrounds.push(makeBackground(i));

/**
 * 배경 리소스 또는 대체 배경을 전투장에 그립니다.
 * @name drawBackground
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function drawBackground() {
  gameContext.imageSmoothingEnabled = false;
  const art = currentRegion === 3 ? dungeonArt : regionArt[currentRegion];
  if (art.complete && art.naturalWidth)
    gameContext.drawImage(art, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  else gameContext.drawImage(backgrounds[currentRegion], 0, 0);
  fillPixelRect(gameContext, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, "#05111b20");
  for (const [x, y] of [
    [55, 192],
    [905, 192],
    [55, 402],
    [905, 402],
  ])
    drawGlow(
      gameContext,
      x,
      y,
      43 + Math.sin(visual * 6 + x) * 4,
      currentRegion === 3 ? "#72dcd72b" : "#ffc37022",
    );
  if (currentRegion === 2) {
    drawGlow(gameContext, 45, 300, 220, "#ed773a15");
    drawGlow(gameContext, 915, 300, 220, "#ed773a15");
  }
  for (let i = 0; i < 22; i++) {
    const x = (i * 139 + Math.sin(visual * 0.3 + i) * 23) % CANVAS_WIDTH,
      y = CANVAS_HEIGHT - ((visual * (8 + (i % 4)) + i * 79) % CANVAS_HEIGHT);
    fillPixelRect(
      gameContext,
      x,
      y,
      2,
      2,
      currentRegion === 0 ? "#bfdc9b50" : currentRegion === 2 ? "#efac6e65" : "#9bd4d447",
    );
  }
}

/**
 * 투사체의 종류와 방향에 맞는 궤적을 그립니다.
 * @name drawShot
 * @function
 * @param {Object} projectile - 투사체
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function drawShot(projectile) {
  if (drawLegendShot(projectile)) return;
  gameContext.save();
  gameContext.translate(projectile.x, projectile.y);
  gameContext.rotate(projectile.angle);
  if (projectile.enemy) {
    drawGlow(gameContext, 0, 0, 14, projectile.color + "66");
    fillPixelRect(gameContext, -4, -4, 8, 8, projectile.color);
    fillPixelRect(gameContext, -2, -2, 4, 4, "#f7dec4");
  } else if (projectile.type === "arrow") {
    fillPixelRect(gameContext, -17, -1, 32, 2, projectile.strong ? "#fff0ae" : "#d9c4a4");
    fillPixelRect(gameContext, 11, -3, 6, 6, projectile.strong ? "#fff9d2" : "#c2ddd8");
    fillPixelRect(gameContext, -16, -4, 6, 3, projectile.strong ? "#e6c66a" : "#719d86");
    fillPixelRect(gameContext, -16, 2, 6, 3, projectile.strong ? "#e6c66a" : "#719d86");
    if (projectile.charge > 0.7 || projectile.strong)
      drawGlow(gameContext, 0, 0, 27, projectile.strong ? "#f5d98d44" : "#a6e8bd33");
  } else if (projectile.type === "shuriken") {
    gameContext.rotate(visual * 22);
    fillPixelRect(gameContext, -10, -2, 20, 4, "#dad7ed");
    fillPixelRect(gameContext, -2, -10, 4, 20, "#ad9bda");
    fillPixelRect(gameContext, -3, -3, 6, 6, "#4e4b73");
    fillPixelRect(gameContext, -1, -1, 2, 2, "#eeedf6");
  } else if (projectile.type === "feather") {
    drawGlow(gameContext, 0, 0, 13, "#ddebd555");
    fillPixelRect(gameContext, -7, -2, 13, 4, "#f1f1df");
  } else {
    gameContext.strokeStyle = projectile.type === "groundwave" ? "#e8bf88" : "#a7fff1";
    gameContext.lineWidth = 5;
    gameContext.beginPath();
    gameContext.arc(-9, 0, projectile.r, -1.2, 1.2);
    gameContext.stroke();
  }
  gameContext.restore();
}

/**
 * 전투장, 개체 및 시각 효과를 캔버스에 그립니다.
 * @name renderFrame
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function renderFrame() {
  gameContext.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  gameContext.save();
  if (shake && !prefersReducedMotion)
    gameContext.translate(randomBetween(-shake, shake), randomBetween(-shake, shake));
  drawBackground();
  for (const z of zones) {
    if (z.type === "fire") {
      fillEllipse(gameContext, z.x, z.y, z.r, z.r * 0.55, "#d46e3938");
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + visual * 0.4,
          x = z.x + Math.cos(a) * z.r * 0.65,
          y = z.y + Math.sin(a) * z.r * 0.5;
        fillPixelRect(gameContext, x, y - 8 - Math.sin(visual * 8 + i) * 5, 5, 12, "#e9a34c");
        fillPixelRect(gameContext, x + 1, y - 4, 3, 6, "#ffe4a1");
      }
    }
  }
  for (const e of enemies)
    if (e.target) {
      gameContext.strokeStyle = "#f4ab81";
      gameContext.fillStyle = "#ed895022";
      gameContext.lineWidth = 2;
      gameContext.beginPath();
      if (["charge", "lance"].includes(e.ai)) {
        gameContext.moveTo(e.x, e.y);
        gameContext.lineTo(e.target.x, e.target.y);
      } else
        gameContext.ellipse(
          e.target.x,
          e.target.y,
          e.boss ? 80 : e.ai === "explode" ? 74 : 56,
          e.boss ? 62 : 45,
          0,
          0,
          TAU,
        );
      gameContext.fill();
      gameContext.stroke();
    }
  for (const m of meteors) {
    const t = 1 - m.delay / m.max;
    gameContext.strokeStyle = m.ice ? "#a5e6ff" : "#ffc07a";
    gameContext.lineWidth = 2;
    gameContext.beginPath();
    gameContext.ellipse(m.x, m.y, m.r, m.r * 0.6, 0, 0, TAU);
    gameContext.stroke();
    fillEllipse(gameContext, m.x, m.y, m.r * t, m.r * t * 0.6, m.ice ? "#72cdf42c" : "#f1a3562b");
    const yy = m.y - 220 * (1 - t);
    drawGlow(gameContext, m.x, yy, 38, m.ice ? "#a9e8ff88" : "#ffb76788");
    fillPixelRect(gameContext, m.x - 8, yy - 12, 17, 20, m.ice ? "#beecff" : "#f6ae63");
    fillPixelRect(gameContext, m.x - 4, yy - 9, 9, 12, m.ice ? "#f0ffff" : "#ffe7b4");
  }
  const actors = enemies
    .map(/**
     * 입력 목록의 현재 항목을 결과 항목으로 변환합니다.
     * @name renderFrame_map
     * @function
     * @param {Object} e - 현재 처리하는 개체
     * @returns {*} 변환된 목록 항목.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (e) => ({
      y: e.y,
      kind: "enemy",
      e,
    }))
    .concat(
      pets.map(/**
       * 입력 목록의 현재 항목을 결과 항목으로 변환합니다.
       * @name renderFrame_map_2
       * @function
       * @param {Object} e - 현재 처리하는 개체
       * @returns {*} 변환된 목록 항목.
       * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
       */
      (e) => ({
        y: e.y,
        kind: "pet",
        e,
      })),
    );
  if (player)
    actors.push({
      y: player.y,
      kind: "player",
      e: player,
    });
  actors.sort(/**
   * 두 항목의 정렬 순서를 비교합니다.
   * @name renderFrame_sort
   * @function
   * @param {number} a - 회전 각도 또는 범위 시작값
   * @param {Object} b - 비교 또는 탐색할 목록 항목
   * @returns {number} 정렬 비교 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (a, b) => a.y - b.y);
  for (const a of actors) {
    const e = a.e;
    fillEllipse(gameContext, e.x, e.y, e.r || 11, (e.r || 11) * 0.35, "#03091777");
    if (a.kind === "enemy") {
      gameContext.globalAlpha = e.born > 0 ? 0.45 : 1;
      drawEnemy(gameContext, e);
      gameContext.globalAlpha = 1;
    } else if (a.kind === "pet") drawCompanion(e);
    else {
      const jump = player.jump > 0 ? Math.sin((player.jump / 0.55) * Math.PI) * 70 : 0;
      if (player.ultTime > 0)
        drawGlow(
          gameContext,
          player.x,
          player.y - 20,
          player.job === "brawler" ? 95 : 60,
          player.job === "brawler" ? "#f5c38833" : "#d0ed9f33",
        );
      gameContext.save();
      if (player.inv > 0 && Math.floor(visual * 20) % 2 === 0) gameContext.globalAlpha = 0.65;
      drawCharacter(gameContext, player.job, player.x, player.y - jump, 1.2, {
        walk: player.moving,
        phase: player.walkPhase,
        blend: player.walkBlend,
        flip: Math.cos(player.face) < 0,
        attack: player.attackAnim,
        awake: player.ultTime > 0,
        transform: player.transform,
        roll:
          getBuffStacks("r_roll") && player.dashTime > 0
            ? (1 - player.dashTime / player.dashTotal) * TAU
            : 0,
      });
      if (!jump) drawWeapon();
      gameContext.restore();
      if (player.held && player.job === "archer") {
        const q = player.charging / chargeDuration();
        fillPixelRect(gameContext, player.x - 23, player.y - 58, 46, 5, "#101c28");
        fillPixelRect(
          gameContext,
          player.x - 22,
          player.y - 57,
          44 * q,
          3,
          q >= 0.99 ? "#ffe8a1" : "#a2deb3",
        );
      }
      if (player.job === "mage" && gameState === "playing") {
        const at = mouse.active ? mouse : findNearestEnemy(player);
        if (at) {
          gameContext.strokeStyle = getBuffStacks("m_ice") ? "#a0daef77" : "#edb46d77";
          gameContext.beginPath();
          gameContext.ellipse(
            clamp(at.x, BOUNDS.l, BOUNDS.r),
            clamp(at.y, BOUNDS.t, BOUNDS.b),
            76,
            45,
            0,
            0,
            TAU,
          );
          gameContext.stroke();
        }
      }
    }
  }
  for (const s of shots) drawShot(s);
  if (player?.laserTime > 0) {
    gameContext.save();
    gameContext.translate(player.x, player.y - 18);
    gameContext.rotate(player.face);
    gameContext.globalAlpha = 0.65;
    fillPixelRect(gameContext, 0, -32, 1000, 64, "#749fcc");
    gameContext.globalAlpha = 0.9;
    fillPixelRect(gameContext, 0, -20, 1000, 40, "#b3e0f6");
    fillPixelRect(gameContext, 0, -7, 1000, 14, "#f6fff3");
    gameContext.restore();
  }
  for (const f of effects) {
    const t = 1 - f.life / f.max;
    gameContext.save();
    gameContext.globalAlpha = clamp(f.life / f.max, 0, 1);
    gameContext.translate(f.x, f.y);
    gameContext.strokeStyle = f.color || "#d3b8f4";
    gameContext.lineWidth = 3;
    if (drawLegendEffect(f, t)) {
    } else if (f.type === "shadow") {
      drawCharacter(gameContext, f.job, 0, 0, 1.2);
    } else if (f.type === "line") {
      gameContext.beginPath();
      gameContext.moveTo(0, -20);
      gameContext.lineTo(f.x2 - f.x, f.y2 - f.y - 20);
      gameContext.stroke();
    } else if (f.type === "slash") {
      drawSlash(f, t);
    } else if (f.type === "punch") {
      gameContext.rotate(f.angle || 0);
      gameContext.lineWidth = f.type === "punch" ? 9 : 5;
      gameContext.beginPath();
      gameContext.arc(0, -7, f.r, f.full ? 0 : -1.6, f.full ? TAU : 1.6);
      gameContext.stroke();
      gameContext.lineWidth = 1;
      gameContext.beginPath();
      gameContext.arc(0, -7, f.r + 7, f.full ? 0 : -1.2, f.full ? TAU : 1.2);
      gameContext.stroke();
    } else {
      gameContext.beginPath();
      gameContext.ellipse(
        0,
        0,
        (f.r || 50) * (0.2 + t * 0.8),
        (f.r || 50) * (0.12 + t * 0.5),
        0,
        0,
        TAU,
      );
      gameContext.stroke();
      if (f.type === "slam")
        for (let i = 0; i < 7; i++) {
          const a = (i * TAU) / 7;
          gameContext.beginPath();
          gameContext.moveTo(Math.cos(a) * 15, Math.sin(a) * 10);
          gameContext.lineTo(Math.cos(a) * f.r, Math.sin(a) * f.r * 0.6);
          gameContext.stroke();
        }
    }
    gameContext.restore();
  }
  for (const q of dust) {
    gameContext.globalAlpha = clamp(q.life * 3, 0, 1);
    fillPixelRect(gameContext, q.x, q.y, q.size, q.size, q.color);
  }
  gameContext.globalAlpha = 1;
  for (const t of texts) {
    gameContext.globalAlpha = clamp(t.life * 3, 0, 1);
    gameContext.font = 'bold 13px "Noto Sans KR Variable", monospace';
    gameContext.textAlign = "center";
    gameContext.fillStyle = "#091322";
    gameContext.fillText(t.t, t.x + 1, t.y + 2);
    gameContext.fillStyle = t.color;
    gameContext.fillText(t.t, t.x, t.y);
  }
  gameContext.globalAlpha = 1;
  drawRental();
  const v = gameContext.createRadialGradient(480, 300, 180, 480, 300, 580);
  v.addColorStop(0, "transparent");
  v.addColorStop(1, "#030a18b5");
  gameContext.fillStyle = v;
  gameContext.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  gameContext.restore();
}
