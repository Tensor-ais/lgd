// Pixel artwork is generated locally at integer coordinates; no remote assets.
/**
 * 정수 픽셀 좌표에 색이 채워진 사각형을 그립니다.
 * @name fillPixelRect
 * @function
 * @param {CanvasRenderingContext2D} context - 그릴 캔버스 컨텍스트
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {number} width - 너비
 * @param {number} height - 높이
 * @param {string} color - 채우기 색상
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function fillPixelRect(context, x, y, width, height, color) {
  context.fillStyle = color;
  context.fillRect(Math.round(x), Math.round(y), Math.ceil(width), Math.ceil(height));
}

/**
 * 캔버스에 색이 채워진 타원을 그립니다.
 * @name fillEllipse
 * @function
 * @param {CanvasRenderingContext2D} context - 그릴 캔버스 컨텍스트
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {number} radiusX - 가로 반지름
 * @param {number} radiusY - 세로 반지름
 * @param {string} color - 채우기 색상
 * @returns {void} 반환값 없음.
 * @throws {TypeError} 필요한 DOM 요소나 캔버스 컨텍스트가 유효하지 않은 경우.
 */
function fillEllipse(context, x, y, radiusX, radiusY, color) {
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(x, y, radiusX, radiusY, 0, 0, TAU);
  context.fill();
}

/**
 * 방사형 그라디언트로 광원 효과를 그립니다.
 * @name drawGlow
 * @function
 * @param {CanvasRenderingContext2D} context - 캔버스 그리기 컨텍스트
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {number} radius - 반경 또는 지역 번호
 * @param {string} color - 색상 값
 * @returns {void} 반환값 없음.
 * @throws {TypeError} 필요한 DOM 요소나 캔버스 컨텍스트가 유효하지 않은 경우.
 */
function drawGlow(context, x, y, radius, color) {
  const grd = context.createRadialGradient(x, y, 0, x, y, radius);
  grd.addColorStop(0, color);
  grd.addColorStop(1, "transparent");
  context.fillStyle = grd;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/**
 * 직업, 자세 및 애니메이션에 맞춰 픽셀 캐릭터를 그립니다.
 * @name drawCharacter
 * @function
 * @param {CanvasRenderingContext2D} context - 캔버스 그리기 컨텍스트
 * @param {string} job - 직업 ID
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {number} [scale] - 그리기 배율
 * @param {Object} [options] - 동작 옵션
 * @returns {void} 반환값 없음.
 * @throws {TypeError} 필요한 DOM 요소나 캔버스 컨텍스트가 유효하지 않은 경우.
 */
function drawCharacter(context, job, x, y, scale = 1.2, options = {}) {
  context.save();
  context.translate(Math.round(x), Math.round(y));
  const awakened = job === "brawler" && options.awake;
  const grow = awakened ? 1 + 0.55 * (1 - clamp((options.transform || 0) / 0.8, 0, 1)) : 1;
  context.scale(scale * grow * (options.flip ? -1 : 1), scale * grow);
  if (options.roll) context.rotate(options.roll);
  const phase = options.phase ?? visual * 12,
    blend = options.blend ?? Number(!!options.walk),
    walk = Math.sin(phase) * 3 * blend,
    bob = -Math.abs(Math.sin(phase)) * 1.4 * blend + Math.sin(visual * 3) * 0.25;
  context.translate(Math.sin(phase) * 0.6 * blend, bob);
  context.rotate(Math.sin(phase) * 0.025 * blend);
  const skin = job === "brawler" ? "#c99475" : "#e4bd95",
    light = "#f2d2ab",
    dark = "#151f30",
    cloth = {
      warrior: "#3d5871",
      assassin: "#403751",
      mage: "#5a4675",
      archer: "#456952",
      brawler: "#8b4143",
    }[job],
    trim = {
      warrior: "#bad2d8",
      assassin: "#b8a6d6",
      mage: "#dbb97b",
      archer: "#bcb487",
      brawler: "#e6b577",
    }[job];
  // Cloaks, rear equipment, and moving legs.
  if (job !== "brawler") {
    fillPixelRect(context, -8, -22, 16, 15, dark);
    fillPixelRect(context, -7, -21, 14, 14, job === "warrior" ? "#823c4e" : cloth);
    fillPixelRect(context, -7, -10, 3, 5, cloth);
    fillPixelRect(context, 5, -12, 3, 7, cloth);
  }
  if (job === "archer") {
    fillPixelRect(context, -10, -25, 4, 18, "#795c42");
    for (let i = 0; i < 3; i++) {
      fillPixelRect(context, -10 + i, -29 - (i % 2), 1, 8, "#d3c3a4");
      fillPixelRect(context, -11 + i, -29 - (i % 2), 2, 2, "#e6dddd");
    }
  }
  fillPixelRect(context, -5, -10, 4, 8 + walk, dark);
  fillPixelRect(context, 1, -10, 4, 8 - walk, dark);
  fillPixelRect(context, -6, -3 + walk, 5, 3, "#172033");
  fillPixelRect(context, 1, -3 - walk, 6, 3, "#172033");
  fillPixelRect(context, -5, -9, 3, 5 + walk, "#4e5b6b");
  fillPixelRect(context, 2, -9, 3, 5 - walk, "#354759");
  if (job === "mage") {
    fillPixelRect(context, -6, -19, 12, 17, cloth);
    fillPixelRect(context, -8, -6, 16, 4, cloth);
    fillPixelRect(context, -6, -4, 12, 2, "#b39873");
    fillPixelRect(context, -1, -18, 2, 14, "#907497");
  } else if (job === "brawler") {
    fillPixelRect(context, -7, -21, 14, 13, skin);
    fillPixelRect(context, -6, -21, 5, 7, light);
    fillPixelRect(context, 1, -21, 5, 7, "#dfab87");
    fillPixelRect(context, -5, -12, 10, 4, cloth);
    fillPixelRect(context, -1, -20, 1, 12, "#a56856");
    fillPixelRect(context, -5, -16, 10, 1, "#af7258");
    fillPixelRect(context, -4, -13, 3, 2, "#ba8064");
    fillPixelRect(context, 2, -13, 3, 2, "#ba8064");
    if (awakened) {
      fillPixelRect(context, -9, -23, 5, 11, "#dca37b");
      fillPixelRect(context, 5, -23, 5, 11, "#efbb8d");
      fillPixelRect(context, -8, -24, 16, 3, "#efc194");
    }
  } else {
    fillPixelRect(context, -6, -22, 12, 13, cloth);
    fillPixelRect(context, -5, -22, 10, 5, trim);
    fillPixelRect(context, -3, -17, 6, 6, job === "warrior" ? "#8dabb8" : cloth);
    fillPixelRect(context, -6, -10, 12, 2, "#a58b69");
    fillPixelRect(context, -1, -10, 3, 2, "#edca8a");
    if (job === "warrior") {
      fillPixelRect(context, -8, -23, 5, 5, "#91aebc");
      fillPixelRect(context, 4, -23, 5, 5, "#c6dadd");
      fillPixelRect(context, -5, -20, 3, 5, "#bad2d8");
      fillPixelRect(context, 3, -20, 3, 5, "#7e9eaf");
    }
  }
  // Head silhouettes give every class a different outline.
  fillPixelRect(context, -5, -31, 10, 10, dark);
  fillPixelRect(context, -4, -30, 8, 9, skin);
  fillPixelRect(context, -3, -29, 6, 5, light);
  fillPixelRect(context, 2, -27, 1, 2, "#263445");
  if (job === "warrior") {
    fillPixelRect(context, -5, -32, 10, 5, "#93b0bf");
    fillPixelRect(context, -4, -33, 8, 2, "#c5d4d8");
    fillPixelRect(context, -6, -29, 2, 7, "#637f93");
    fillPixelRect(context, 4, -29, 2, 6, "#9cbaca");
    fillPixelRect(context, 0, -33, 2, 6, "#d7e4dd");
    fillPixelRect(context, -2, -36, 4, 4, "#b84951");
  }
  if (job === "assassin") {
    fillPixelRect(context, -6, -32, 12, 7, "#252c40");
    fillPixelRect(context, -4, -35, 8, 4, "#33334b");
    fillPixelRect(context, -2, -36, 4, 2, "#4d4560");
    fillPixelRect(context, -5, -25, 10, 4, "#3b344f");
    fillPixelRect(context, 2, -27, 2, 1, "#d4c3ff");
    fillPixelRect(context, -7, -23, 14, 3, "#74628c");
  }
  if (job === "mage") {
    fillPixelRect(context, -9, -32, 18, 3, "#695783");
    fillPixelRect(context, -6, -38, 12, 6, "#594571");
    fillPixelRect(context, -3, -43, 6, 6, "#67517b");
    fillPixelRect(context, -1, -46, 4, 4, "#806289");
    fillPixelRect(context, -6, -33, 12, 2, "#bba075");
    fillPixelRect(context, 2, -32, 3, 2, "#8ed9d7");
  }
  if (job === "archer") {
    fillPixelRect(context, -6, -33, 12, 6, "#345540");
    fillPixelRect(context, -4, -35, 8, 3, "#51735a");
    fillPixelRect(context, -6, -29, 2, 10, "#3f624a");
    fillPixelRect(context, 4, -29, 2, 7, "#709079");
    fillPixelRect(context, 4, -37, 2, 5, "#e2d4a5");
    fillPixelRect(context, 5, -38, 2, 2, "#d7e4d2");
  }
  if (job === "brawler") {
    fillPixelRect(context, -5, -33, 10, 4, "#30292c");
    fillPixelRect(context, -6, -32, 3, 6, "#30292c");
    fillPixelRect(context, -5, -28, 10, 2, "#b95343");
    fillPixelRect(context, 4, -29, 5, 2, "#e6b87a");
    if (awakened) {
      fillPixelRect(context, -4, -35, 9, 3, "#edca97");
      fillPixelRect(context, -2, -37, 3, 3, "#ffe2a1");
    }
  }
  const strike = options.attack ? Math.sin(clamp(options.attack / 0.22, 0, 1) * Math.PI) * 5 : 0;
  fillPixelRect(context, -9, -21, 4, 9 - walk / 2, dark);
  fillPixelRect(context, -8, -20, 3, 8 - walk / 2, job === "brawler" ? skin : cloth);
  fillPixelRect(context, -8, -13 - walk / 2, 3, 3, skin);
  fillPixelRect(context, 6 + strike, -21, 4, 9, dark);
  fillPixelRect(context, 6 + strike, -20, 3, 7, job === "brawler" ? light : cloth);
  fillPixelRect(context, 6 + strike, -14, 3, 4, skin);
  if (job === "brawler") {
    fillPixelRect(context, -10, -15, 6, 6, "#b58152");
    fillPixelRect(context, -9, -15, 4, 4, "#edc78e");
    fillPixelRect(context, 5 + strike, -15, 6, 6, "#e9bd80");
    fillPixelRect(context, 6 + strike, -15, 4, 2, "#ffe1a6");
  }
  if (job === "mage") {
    fillPixelRect(context, 10, -32, 2, 28, "#a58a65");
    fillPixelRect(context, 8, -34, 6, 4, "#d9b575");
    fillPixelRect(context, 9, -38, 4, 5, "#8ed9de");
    fillPixelRect(context, 10, -38, 2, 3, "#d7ffff");
  }
  if (job === "archer") {
    fillPixelRect(context, 12, -27, 2, 20, "#d0aa72");
    fillPixelRect(context, 10, -30, 2, 4, "#aa7b4d");
    fillPixelRect(context, 10, -8, 2, 4, "#aa7b4d");
    fillPixelRect(context, 10, -26, 1, 19, "#e5ddbd");
  }
  if (job === "assassin") {
    fillPixelRect(context, 10, -17, 2, 7, "#e1d9ee");
    fillPixelRect(context, 8, -15, 6, 2, "#a8a5c8");
    fillPixelRect(context, 10, -15, 2, 2, "#4e3e6c");
  }

  // Broken edges, material shading and equipment details, lit from upper left.
  /**
   * ‘drawCharacter’ 기능에 필요한 내부 콜백을 실행합니다.
   * @name R
   * @function
   * @param {number} x - 가로 좌표
   * @param {number} y - 세로 좌표
   * @param {number} w - 웨이브 번호 또는 너비
   * @param {number} h - 높이
   * @param {string} c - 색상 값
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  const R = (x, y, w, h, c) => fillPixelRect(context, x, y, w, h, c);
  if (job !== "mage") {
    R(-5, -8, 1, 5, "#83929a");
    R(2, -7, 1, 4, "#697983");
    R(-6, -1 + walk, 5, 1, "#68717b");
    R(2, -1 - walk, 5, 1, "#505c66");
  }
  if (job === "warrior") {
    R(-5, -31, 4, 1, "#e0e1cf");
    R(-4, -28, 8, 3, "#263643");
    R(-3, -27, 2, 1, "#a8dbd1");
    R(2, -27, 2, 1, "#a8dbd1");
    R(0, -29, 1, 6, "#d2d5c5");
    R(-8, -23, 4, 1, "#d2d9ce");
    R(-8, -22, 1, 3, "#bbc8c5");
    R(5, -23, 3, 1, "#e6e4cc");
    R(7, -21, 1, 3, "#607583");
    for (let i = 0; i < 3; i++) {
      R(-5, -19 + i * 3, 9, 1, "#607e8b");
      R(-4, -18 + i * 3, 4, 1, "#c4cebf");
    }
    R(-2, -20, 2, 7, "#9eaa9e");
    R(-1, -18, 3, 2, "#d9bd79");
    R(-7, -14, 1, 8, "#b36764");
    R(6, -15, 1, 8, "#532d40");
    R(-8, -12, 3, 1, "#dbcf9e");
    R(6 + strike, -13, 3, 1, "#daceaa");
    R(-4, -7, 3, 2, "#90a5aa");
    R(2, -7, 3, 2, "#748b97");
  } else if (job === "assassin") {
    R(-4, -33, 4, 1, "#635d76");
    R(-5, -31, 2, 4, "#545168");
    R(-3, -28, 7, 3, "#141c29");
    R(-2, -27, 2, 1, "#d4b9ef");
    R(2, -27, 2, 1, "#c9afe6");
    for (let i = 0; i < 9; i++) R(-5 + i, -22 + i, 2, 2, i % 3 === 0 ? "#b2a28a" : "#706774");
    R(-4, -17, 2, 6, "#242d3d");
    R(3, -18, 2, 6, "#665774");
    R(-4, -11, 3, 2, "#97897b");
    R(-10, -23, 3, 6, "#695975");
    R(-12, -20, 3, 2, "#8e759a");
    R(-14, -19, 3, 1, "#514560");
    for (let i = 0; i < 3; i++) {
      R(-8, -16 + i * 2, 3, 1, "#9e9ba4");
      R(6 + strike, -18 + i * 2, 3, 1, "#8b859c");
    }
  } else if (job === "mage") {
    R(-2, -42, 2, 4, "#a087a3");
    R(-5, -37, 2, 3, "#907696");
    R(-7, -31, 14, 1, "#d0b481");
    R(-3, -27, 7, 2, "#342b42");
    R(2, -26, 2, 1, "#dbddb7");
    for (let i = 0; i < 4; i++) {
      R(-6 + i * 3, -15, 1, 10, "#382f50");
      R(-5 + i * 3, -14, 1, 9, "#8b7296");
    }
    R(-2, -20, 4, 2, "#c4a270");
    R(-1, -18, 2, 3, "#80c3c1");
    R(0, -18, 1, 2, "#d8e9d3");
    for (let i = -6; i < 7; i += 3) {
      R(i, -5, 1, 2, "#e0c794");
      R(i, -3, 2, 1, "#9f8665");
    }
    R(11, -29, 1, 22, "#ddbc87");
    R(9, -35, 1, 3, "#faf2c6");
    R(10, -39, 2, 2, "#edfcea");
  } else if (job === "archer") {
    R(-3, -34, 6, 1, "#849875");
    R(-5, -32, 1, 6, "#9eaa82");
    R(3, -29, 2, 5, "#9a7960");
    R(-2, -27, 2, 1, "#413a32");
    for (let i = 0; i < 10; i++) R(4 - i, -22 + i, 2, 2, i % 3 === 0 ? "#c1a77a" : "#8d7556");
    R(-5, -20, 2, 5, "#7c9471");
    R(3, -17, 2, 6, "#284d40");
    R(-6, -11, 4, 3, "#84644b");
    R(-5, -11, 2, 1, "#cfb784");
    R(-8, -17, 3, 4, "#88755a");
    R(-8, -17, 3, 1, "#c5b58c");
    R(6 + strike, -17, 3, 3, "#8c7859");
    R(13, -24, 1, 14, "#f0d395");
    R(11, -29, 1, 3, "#dfbd84");
    R(11, -8, 1, 3, "#dfbd84");
  } else {
    R(-4, -32, 5, 1, "#716052");
    R(-3, -27, 2, 1, "#3b3434");
    R(2, -27, 2, 1, "#3b3434");
    R(0, -24, 3, 1, "#94634f");
    R(-6, -20, 4, 1, "#ffe0af");
    R(2, -20, 3, 1, "#eec698");
    R(-5, -17, 4, 1, "#8f574b");
    R(1, -17, 4, 1, "#a26a53");
    for (let i = 0; i < 3; i++) {
      R(-3, -15 + i * 2, 2, 1, "#e4b58b");
      R(1, -15 + i * 2, 2, 1, "#f0c49b");
    }
    for (let i = 0; i < 3; i++) {
      R(-9, -14 + i * 2, 4, 1, "#f1e3c4");
      R(6 + strike, -14 + i * 2, 4, 1, "#f9e7c3");
    }
    R(-6, -10, 12, 2, "#422e38");
    R(-1, -10, 3, 2, "#e8c383");
    R(3, -8, 2, 6, "#aa4d42");
    R(4, -4, 2, 2, "#d2a373");
  }
  // Class-specific crafted gear, with the same metal edges and layered shading as the warrior.
  if (job === "assassin") {
    drawPolygon(
      context,
      [
        [-9, -23],
        [-4, -24],
        [-5, -19],
        [-9, -18],
      ],
      "#6c7188",
      "#202b40",
    );
    R(-9, -23, 4, 1, "#c0b7d2");
    R(-8, -21, 2, 1, "#a297bb");
    R(5, -23, 4, 4, "#63677d");
    R(5, -23, 4, 1, "#b9b2d2");
    R(-3, -23, 5, 1, "#b9a1c9");
    for (let k = 0; k < 3; k++) {
      R(-3, -17 + k * 2, 5, 1, "#53566c");
      R(-2, -17 + k * 2, 2, 1, "#9290a8");
    }
    R(4, -12, 3, 6, "#211f32");
    R(4, -12, 2, 1, "#ada4bf");
    R(5, -10, 1, 3, "#d0ccd6");
    R(-5, -8, 3, 2, "#85869b");
    R(2, -8, 3, 2, "#6f748c");
    R(-6, -32, 1, 7, "#8f85a5");
    R(-2, -35, 3, 1, "#9890b0");
  } else if (job === "mage") {
    drawPolygon(
      context,
      [
        [-8, -24],
        [-3, -22],
        [-5, -17],
        [-10, -20],
      ],
      "#827395",
      "#342d48",
    );
    drawPolygon(
      context,
      [
        [3, -22],
        [8, -24],
        [10, -20],
        [5, -17],
      ],
      "#665379",
      "#342d48",
    );
    R(-8, -23, 4, 1, "#e6cf9c");
    R(5, -23, 3, 1, "#d5b786");
    R(-6, -19, 1, 10, "#c5a66d");
    R(5, -19, 1, 10, "#b19162");
    for (let yy = -13; yy < -5; yy += 4) {
      R(-5, yy, 2, 1, "#edd49b");
      R(4, yy, 2, 1, "#edd49b");
    }
    R(-10, -13, 4, 7, "#382f4a");
    R(-10, -13, 3, 6, "#92735c");
    R(-10, -13, 3, 1, "#e9cc94");
    R(-9, -11, 1, 3, "#cfb780");
    R(-2, -36, 3, 2, "#cbb781");
    R(-1, -36, 1, 1, "#fff1c1");
    R(8, -36, 1, 4, "#e3c786");
    R(13, -36, 1, 4, "#a98954");
  } else if (job === "archer") {
    drawPolygon(
      context,
      [
        [-9, -23],
        [-4, -24],
        [-4, -20],
        [-8, -18],
      ],
      "#8e997b",
      "#243b35",
    );
    R(-8, -23, 3, 1, "#d4d1a7");
    R(-8, -21, 3, 1, "#b3bb94");
    R(5, -23, 4, 3, "#77886a");
    R(5, -23, 4, 1, "#bac59e");
    R(-3, -20, 4, 2, "#566c52");
    R(-2, -19, 1, 2, "#cbb884");
    for (let k = 0; k < 3; k++) {
      R(2, -16 + k * 2, 3, 1, "#8b9a76");
      R(-4, -16 + k * 2, 2, 1, "#a2ad83");
    }
    R(3, -10, 4, 4, "#634e3e");
    R(3, -10, 4, 1, "#c1a67c");
    R(5, -9, 1, 2, "#e4c593");
    R(-5, -8, 3, 2, "#8b997b");
    R(2, -8, 3, 2, "#728c72");
    R(-11, -24, 1, 12, "#be9f6f");
    R(-10, -25, 3, 1, "#e0c58d");
  } else if (job === "brawler") {
    drawPolygon(
      context,
      [
        [-9, -23],
        [-5, -23],
        [-5, -19],
        [-9, -18],
      ],
      "#986e48",
      "#503c36",
    );
    R(-9, -23, 4, 1, "#e4c791");
    R(-8, -21, 2, 1, "#f4d9a2");
    R(-7, -19, 1, 5, "#f1c39b");
    R(5, -19, 1, 4, "#9b6651");
    R(-4, -19, 2, 1, "#f6cea2");
    R(2, -18, 2, 1, "#f0c398");
    R(-10, -15, 1, 5, "#a18b72");
    R(5 + strike, -15, 1, 5, "#a18b72");
    R(-8, -13, 2, 1, "#fff1d2");
    R(7 + strike, -13, 2, 1, "#fff1d2");
    R(-5, -8, 3, 4, "#67424a");
    R(2, -8, 2, 4, "#764951");
    R(-5, -5, 3, 1, "#d0ae7e");
    R(2, -5, 3, 1, "#d0ae7e");
    R(-2, -10, 4, 1, "#ffe0a2");
    R(-1, -9, 2, 2, "#a97540");
    R(5, -28, 3, 1, "#f0ce99");
    R(7, -27, 3, 1, "#b94b45");
  }
  context.restore();
}

/**
 * 검사의 현재 무기와 공격 자세를 그립니다.
 * @name drawWeapon
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function drawWeapon() {
  if (player.job !== "warrior") return;
  const id = activeSword() || "normal",
    strike = player.attackAnim > 0;
  gameContext.save();
  gameContext.translate(player.x, player.y - 15);
  const rotation =
    player.thrustTime > 0
      ? player.thrustAngle
      : player.face +
        (strike ? (player.chain % 2 ? -1 : 1) * (player.attackAnim / 0.22 - 0.5) * 2.6 : 0.55);
  gameContext.rotate(rotation);
  swordArt(gameContext, id, 0, 0, id === "holy" ? 0.38 : 0.64, 0, id === "dual");
  if (id === "dual") swordArt(gameContext, id, 0, 13, 0.55, 0.8, true);
  gameContext.restore();
}

/**
 * 몬스터 종류와 피격 상태에 맞는 모습을 그립니다.
 * @name drawEnemy
 * @function
 * @param {CanvasRenderingContext2D} context - 캔버스 그리기 컨텍스트
 * @param {Object} enemy - 처리할 적 개체
 * @returns {void} 반환값 없음.
 * @throws {TypeError} 필요한 DOM 요소나 캔버스 컨텍스트가 유효하지 않은 경우.
 */
function drawEnemy(context, enemy) {
  const x = enemy.x,
    y = enemy.y,
    t = enemy.type,
    scale = enemy.boss ? 2.25 : enemy.r >= 18 ? 1.5 : 1.15;
  context.save();
  context.translate(Math.round(x), Math.round(y));
  context.scale(scale, scale);
  const c = enemy.color,
    ink = "#142131",
    b = Math.sin(visual * 7 + enemy.phase) * 1;
  context.translate(0, b);
  if (enemy.freeze > 0) context.globalAlpha = 0.78;
  if (MOB_SPRITES[t]) {
    const im = MOB_SPRITES[t],
      sc = t === "golem" ? 1.35 : 1.3;
    context.imageSmoothingEnabled = false;
    context.drawImage(im, (-im.width * sc) / 2, -im.height * sc, im.width * sc, im.height * sc);
  } else if (t === "slime" || t === "ember") {
    fillPixelRect(context, -9, -9, 18, 7, ink);
    fillPixelRect(context, -7, -13, 14, 11, c);
    fillPixelRect(context, -4, -15, 8, 3, c);
    fillPixelRect(context, -8, -8, 16, 6, c);
    fillPixelRect(context, -4, -12, 4, 2, "#bbecd2");
    fillPixelRect(context, -4, -8, 2, 3, ink);
    fillPixelRect(context, 3, -8, 2, 3, ink);
    fillPixelRect(context, -1, -4, 3, 1, "#f5ead5");
  } else if (t === "wolf") {
    fillPixelRect(context, -11, -14, 21, 10, ink);
    fillPixelRect(context, -9, -14, 17, 8, c);
    fillPixelRect(context, 5, -19, 9, 10, c);
    fillPixelRect(context, 6, -23, 3, 6, ink);
    fillPixelRect(context, 12, -22, 3, 6, ink);
    fillPixelRect(context, 12, -14, 5, 3, "#bac1be");
    fillPixelRect(context, 10, -17, 2, 2, "#f5d88a");
    fillPixelRect(context, -10, -5, 3, 6 + b, ink);
    fillPixelRect(context, 5, -5, 3, 6 - b, ink);
    fillPixelRect(context, -15, -17, 7, 4, c);
    fillPixelRect(context, -16, -19, 3, 3, c);
  } else if (t === "bat") {
    const f = Math.sin(visual * 18) * 3;
    fillPixelRect(context, -4, -14, 8, 11, ink);
    fillPixelRect(context, -3, -13, 6, 9, c);
    fillPixelRect(context, -16, -16 + f, 13, 4, c);
    fillPixelRect(context, 3, -16 + f, 13, 4, c);
    fillPixelRect(context, -15, -13 + f, 9, 3, "#733e59");
    fillPixelRect(context, 6, -13 + f, 9, 3, "#733e59");
    fillPixelRect(context, -4, -20, 2, 7, c);
    fillPixelRect(context, 2, -20, 2, 7, c);
    fillPixelRect(context, -2, -13, 1, 2, "#ffeeb0");
    fillPixelRect(context, 2, -13, 1, 2, "#ffeeb0");
  } else if (t === "plant") {
    fillPixelRect(context, -2, -21, 4, 19, "#547859");
    fillPixelRect(context, -9, -8, 8, 3, "#447756");
    fillPixelRect(context, 1, -12, 8, 3, "#5b9667");
    fillPixelRect(context, -8, -24, 16, 12, c);
    fillPixelRect(context, -11, -21, 22, 6, c);
    fillPixelRect(context, -4, -22, 8, 8, "#4d344b");
    fillPixelRect(context, -2, -20, 4, 4, "#e5c276");
  } else if (t === "golem" || (t === "boss" && currentRegion === 2)) {
    fillPixelRect(context, -9, -21, 18, 18, ink);
    fillPixelRect(context, -8, -20, 16, 15, "#705449");
    fillPixelRect(context, -6, -29, 12, 10, "#95705a");
    fillPixelRect(context, -12, -20, 6, 14, c);
    fillPixelRect(context, 7, -20, 6, 14, c);
    fillPixelRect(context, -7, -5, 5, 5, ink);
    fillPixelRect(context, 3, -5, 5, 5, ink);
    fillPixelRect(context, -2, -21, 3, 13, "#ef9b57");
    fillPixelRect(context, -4, -25, 2, 2, "#ffda83");
    fillPixelRect(context, 3, -25, 2, 2, "#ffda83");
    fillPixelRect(context, -6, -19, 5, 4, "#b5815b");
  } else if (t === "spirit") {
    fillPixelRect(context, -5, -15, 10, 12, "#c96741");
    fillPixelRect(context, -7, -13, 14, 7, c);
    fillPixelRect(context, -3, -21, 6, 15, "#f2a258");
    fillPixelRect(context, 1, -25, 3, 7, "#ffc772");
    fillPixelRect(context, -1, -13, 4, 9, "#ffe3a1");
    fillPixelRect(context, -3, -15, 2, 2, ink);
    fillPixelRect(context, 3, -15, 2, 2, ink);
  } else if (
    t === "wraith" ||
    t === "cultist" ||
    t === "shade" ||
    (t === "boss" && currentRegion === 3)
  ) {
    fillPixelRect(context, -7, -22, 14, 18, "#352d50");
    fillPixelRect(context, -9, -10, 18, 7, c);
    fillPixelRect(context, -7, -20, 14, 14, c);
    fillPixelRect(context, -5, -29, 10, 10, "#312744");
    fillPixelRect(context, -7, -26, 14, 7, c);
    fillPixelRect(context, -4, -25, 8, 7, "#121b2d");
    fillPixelRect(context, -3, -23, 2, 2, "#e7ceff");
    fillPixelRect(context, 2, -23, 2, 2, "#e7ceff");
    for (let i = -7; i < 8; i += 5)
      fillPixelRect(context, i, -5, 3, 4 + Math.sin(visual * 5 + i) * 2, c);
    if (t === "cultist") {
      fillPixelRect(context, 11, -25, 2, 24, "#876b9b");
      fillPixelRect(context, 9, -29, 6, 5, "#d995de");
    }
  } else if (t === "boss" && currentRegion === 0) {
    fillPixelRect(context, -7, -30, 14, 27, "#685847");
    fillPixelRect(context, -10, -22, 5, 17, "#826950");
    fillPixelRect(context, 6, -22, 5, 17, "#977954");
    fillPixelRect(context, -9, -6, 6, 6, "#4d4b3b");
    fillPixelRect(context, 3, -6, 6, 6, "#4d4b3b");
    fillPixelRect(context, -13, -35, 26, 10, "#477257");
    fillPixelRect(context, -9, -41, 18, 9, "#6a9161");
    fillPixelRect(context, -5, -28, 3, 3, "#e6d48c");
    fillPixelRect(context, 3, -28, 3, 3, "#e6d48c");
    fillPixelRect(context, -3, -20, 6, 3, "#b6ad75");
  } else {
    const bone = t === "skeleton";
    fillPixelRect(context, -5, -12, 4, 11, ink);
    fillPixelRect(context, 2, -12, 4, 11, ink);
    fillPixelRect(context, -7, -23, 14, 13, bone ? "#c1c3b2" : c);
    fillPixelRect(context, -5, -31, 10, 9, bone ? "#e0ddc5" : c);
    fillPixelRect(context, -3, -28, 2, 3, ink);
    fillPixelRect(context, 2, -28, 2, 3, ink);
    fillPixelRect(context, -9, -21, 3, 11, c);
    fillPixelRect(context, 7, -21, 3, 11, c);
    fillPixelRect(context, -5, -3, 5, 3, "#25354a");
    fillPixelRect(context, 2, -3, 5, 3, "#25354a");
    if (bone) {
      for (let i = 0; i < 3; i++) fillPixelRect(context, -5, -20 + i * 3, 10, 1, "#414a4c");
      fillPixelRect(context, -1, -23, 2, 14, "#e7ddbf");
    } else {
      fillPixelRect(context, -5, -23, 10, 3, "#dfc498");
      fillPixelRect(context, -1, -22, 2, 12, "#e4d5b6");
      fillPixelRect(context, -7, -25, 14, 4, "#5e6a80");
    }
    if (t === "guard" || t === "knight" || enemy.boss) {
      fillPixelRect(context, 8, -24, 8, 20, "#303d50");
      fillPixelRect(context, 9, -23, 6, 17, "#97a5b4");
      fillPixelRect(context, 11, -23, 2, 17, "#ded0a8");
    }
    if (t === "lancer") {
      fillPixelRect(context, 12, -35, 2, 34, "#a18b6b");
      fillPixelRect(context, 10, -38, 6, 5, "#d6e0da");
    }
    if (t === "crossbow" || t === "goblin") {
      fillPixelRect(context, 8, -17, 12, 3, "#ba9262");
      fillPixelRect(context, 14, -23, 2, 13, "#bbbca9");
    }
    if (enemy.boss) {
      fillPixelRect(context, -6, -36, 12, 4, "#dcc18b");
      fillPixelRect(context, -6, -39, 3, 4, "#dcc18b");
      fillPixelRect(context, -1, -40, 3, 5, "#dcc18b");
      fillPixelRect(context, 4, -39, 3, 4, "#dcc18b");
    }
  }
  /**
   * ‘drawEnemy’ 기능에 필요한 내부 콜백을 실행합니다.
   * @name R_2
   * @function
   * @param {number} x - 가로 좌표
   * @param {number} y - 세로 좌표
   * @param {number} w - 웨이브 번호 또는 너비
   * @param {number} h - 높이
   * @param {string} c - 색상 값
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  const R = (x, y, w, h, c) => fillPixelRect(context, x, y, w, h, c);
  if (
    ["guard", "lancer", "knight", "crossbow"].includes(t) ||
    (t === "boss" && currentRegion === 1)
  ) {
    R(-5, -32, 10, 2, "#546373");
    R(-4, -32, 5, 1, "#d2d4c6");
    R(-4, -28, 8, 3, "#1b2934");
    R(-3, -27, 2, 1, "#c8a978");
    R(2, -27, 2, 1, "#c8a978");
    R(0, -31, 1, 8, "#bcc2b6");
    for (let i = 0; i < 4; i++) {
      R(-6, -22 + i * 3, 11, 1, "#566775");
      R(-5, -21 + i * 3, 4, 1, "#b7c2bc");
    }
    R(-9, -24, 4, 3, "#758692");
    R(-9, -24, 4, 1, "#d4d1ba");
    R(6, -24, 4, 3, "#6a7a89");
    R(-4, -9, 3, 5, "#697c8b");
    R(3, -9, 2, 5, "#91a0a7");
    if (t === "guard" || t === "knight" || enemy.boss) {
      R(9, -22, 1, 15, "#e1cf9b");
      R(10, -21, 4, 13, "#48576c");
      R(11, -18, 2, 7, "#c4ad77");
      R(10, -16, 4, 2, "#c4ad77");
      R(14, -21, 1, 13, "#7f8e9b");
    }
    if (t === "knight") {
      R(-8, -27, 3, 4, "#7b4b4e");
      R(-8, -29, 1, 3, "#d6c39b");
      R(6, -27, 3, 4, "#7b4b4e");
      R(8, -29, 1, 3, "#d6c39b");
    }
  } else if (t === "wolf") {
    R(-8, -14, 9, 2, "#c0c4b9");
    R(-6, -12, 8, 2, "#7f9090");
    R(-9, -9, 13, 2, "#586f77");
    R(7, -20, 2, 3, "#53616c");
    R(13, -20, 1, 3, "#53616c");
    R(7, -15, 5, 1, "#d4d0ba");
    R(14, -13, 2, 1, "#1b2832");
    R(12, -11, 1, 2, "#e1d9be");
    for (let i = 0; i < 4; i++) R(-9 + i * 4, -15 - (i % 2), 2, 2, "#809391");
  } else if (t === "plant") {
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      R(Math.cos(a) * 8 - 2, -20 + Math.sin(a) * 7 - 2, 4, 3, i % 2 ? "#ceb1bd" : "#78637f");
    }
    R(-3, -22, 6, 5, "#352b40");
    R(-3, -22, 1, 2, "#f0ddba");
    R(2, -20, 1, 2, "#f0ddba");
    R(-1, -19, 2, 2, "#dcb976");
    R(-1, -11, 1, 7, "#8ba477");
  } else if (t === "skeleton") {
    R(-4, -31, 7, 1, "#f0e7ce");
    R(-5, -29, 1, 5, "#939e97");
    R(-3, -25, 6, 1, "#6d7771");
    R(-3, -24, 1, 2, "#e9d8b2");
    R(0, -24, 1, 2, "#e9d8b2");
    R(3, -24, 1, 2, "#e9d8b2");
    R(-6, -18, 2, 2, "#f0e4c8");
    R(4, -18, 2, 2, "#f0e4c8");
    R(10, -26, 2, 18, "#7f929c");
    R(11, -27, 1, 18, "#d3d9c9");
    R(8, -11, 6, 1, "#b79b71");
  } else if (["shade", "cultist"].includes(t) || (t === "boss" && currentRegion === 3)) {
    R(-4, -29, 7, 1, "#b69bc3");
    R(-6, -26, 2, 5, "#726382");
    R(-4, -17, 1, 10, "#c4a6cd");
    R(3, -17, 1, 10, "#51486c");
    R(-2, -15, 4, 2, "#c5af85");
    R(-1, -14, 2, 3, "#9edbd5");
    for (let i = -7; i < 8; i += 4) R(i, -5, 2, 1, "#c0a3cf");
    if (t === "shade") {
      R(-11, -18, 2, 13, "#afb8cb");
      R(-10, -17, 1, 10, "#e8e2d3");
      R(10, -20, 2, 12, "#afb8cb");
    }
  } else if (t === "bat") {
    const f = Math.sin(visual * 18) * 3;
    for (let i = 0; i < 3; i++) {
      R(-15 + i * 4, -15 + f, 1, 4, "#e4ab9c");
      R(5 + i * 4, -15 + f, 1, 4, "#e4ab9c");
    }
    R(-2, -10, 1, 2, "#e7d5be");
    R(2, -10, 1, 2, "#e7d5be");
  } else if (t === "spirit") {
    R(-2, -19, 2, 7, "#ffda87");
    R(1, -22, 1, 6, "#fff1b1");
    R(-5, -9, 2, 4, "#974833");
    R(4, -8, 2, 3, "#e18a46");
  } else if (t === "boss" && currentRegion === 0) {
    for (let i = 0; i < 7; i++) {
      R(-6 + i * 2, -24 + (i % 3), 1, 17 - (i % 4), "#473f37");
      R(-5 + i * 2, -23 + (i % 3), 1, 10, "#a38c61");
    }
    for (let i = 0; i < 12; i++)
      R(-12 + ((i * 7) % 23), -36 + ((i * 3) % 9), 3, 2, i % 2 ? "#8b9e70" : "#345b4b");
    R(-4, -28, 2, 2, "#fbdfa0");
    R(3, -28, 2, 2, "#fbdfa0");
  } else if (t === "boss" && currentRegion === 2) {
    for (let i = 0; i < 5; i++) {
      R(-7 + i * 3, -19 + (i % 2), 2, 9, "#463e3c");
      R(-6 + i * 3, -18 + (i % 2), 1, 6, "#e9a267");
    }
    R(-4, -28, 8, 1, "#c5a079");
    R(-1, -20, 2, 10, "#ffdf97");
  }
  context.restore();
  if (enemy.flash > 0) drawGlow(context, x, y - 20, 28, "#ecffd855");
  if (enemy.freeze > 0) {
    context.strokeStyle = "#a6e6ff";
    context.lineWidth = 2;
    context.strokeRect(x - enemy.r - 2, y - 37, enemy.r * 2 + 4, 38);
  }
  if (enemy.mark > 0) {
    context.strokeStyle = "#c7a2ff";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x, y - 46);
    context.lineTo(x + 6, y - 39);
    context.lineTo(x, y - 32);
    context.lineTo(x - 6, y - 39);
    context.closePath();
    context.stroke();
  }
  if (enemy.hp < enemy.maxHp && !enemy.boss) {
    fillPixelRect(context, x - 17, y - 40, 34, 4, "#0b1422");
    fillPixelRect(context, x - 17, y - 40, 34 * Math.max(0, enemy.hp / enemy.maxHp), 3, c);
  }
}

/**
 * 소환물 종류에 맞는 픽셀 그림을 그립니다.
 * @name drawCompanion
 * @function
 * @param {Object} companion - 소환물 또는 효과 개체
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function drawCompanion(companion) {
  gameContext.save();
  gameContext.translate(Math.round(companion.x), Math.round(companion.y));
  if (companion.type === "owl" || companion.type === "deer") gameContext.scale(0.7, 0.7);
  if (companion.type === "dragon") {
    dragonArt(gameContext, 0, -20, Math.cos(player.face) < 0 ? Math.PI : 0, 1);
  }
  if (companion.type === "owl") {
    const wing = Math.sin(visual * 15) * 5;
    fillEllipse(gameContext, 0, 0, 12, 4, "#030a1380");
    fillPixelRect(gameContext, -8, -27, 16, 19, "#b9cbd0");
    fillPixelRect(gameContext, -6, -29, 12, 16, "#f0eee4");
    fillPixelRect(gameContext, -18, -23 + wing, 11, 5, "#e4e8df");
    fillPixelRect(gameContext, 7, -23 + wing, 11, 5, "#e4e8df");
    fillPixelRect(gameContext, -6, -25, 5, 5, "#556573");
    fillPixelRect(gameContext, 2, -25, 5, 5, "#556573");
    fillPixelRect(gameContext, -4, -24, 2, 2, "#ffdc7f");
    fillPixelRect(gameContext, 3, -24, 2, 2, "#ffdc7f");
    fillPixelRect(gameContext, -1, -20, 3, 3, "#c29d62");
  }
  if (companion.type === "shadow") {
    gameContext.globalAlpha = 0.58;
    drawCharacter(gameContext, "assassin", 0, 0, 1.2, {
      walk: true,
    });
  }
  if (companion.type === "skeleton") {
    drawEnemy(gameContext, {
      ...ENEMY_TYPES.skeleton,
      type: "skeleton",
      x: 0,
      y: 0,
      phase: companion.phase,
      hp: 1,
      maxHp: 1,
    });
  }
  if (companion.type === "deer") {
    gameContext.globalAlpha = 0.85;
    drawGlow(gameContext, 0, -20, 52, "#d7e8ac44");
    fillPixelRect(gameContext, -20, -33, 38, 17, "#cfcca1");
    fillPixelRect(gameContext, -17, -34, 30, 7, "#f1e5b6");
    fillPixelRect(gameContext, 10, -48, 9, 25, "#dbd5a9");
    fillPixelRect(gameContext, 15, -52, 15, 8, "#f1e9be");
    for (let i = -14; i < 18; i += 10)
      fillPixelRect(gameContext, i, -16, 4, 16 + Math.sin(visual * 18 + i) * 3, "#babd9c");
    fillPixelRect(gameContext, 18, -72, 3, 22, "#f5dfaa");
    fillPixelRect(gameContext, 12, -66, 9, 3, "#f5dfaa");
    fillPixelRect(gameContext, 12, -71, 3, 7, "#f5dfaa");
    fillPixelRect(gameContext, 21, -62, 9, 3, "#f5dfaa");
    fillPixelRect(gameContext, 27, -69, 3, 9, "#f5dfaa");
    fillPixelRect(gameContext, 24, -50, 2, 2, "#75bbb6");
  }
  gameContext.restore();
}
