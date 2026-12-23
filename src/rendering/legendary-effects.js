// Native Canvas weapon silhouettes: the same design is used in-hand and in the roulette.
/**
 * 점 배열로 다각형의 채우기 및 테두리를 그립니다.
 * @name drawPolygon
 * @function
 * @param {CanvasRenderingContext2D} context - 캔버스 그리기 컨텍스트
 * @param {Array<Array<number>>} points - 다각형의 꼭짓점 좌표 목록
 * @param {string} fill - 채우기 색상
 * @param {string} stroke - 윤곽선 색상
 * @returns {void} 반환값 없음.
 * @throws {TypeError} 필요한 DOM 요소나 캔버스 컨텍스트가 유효하지 않은 경우.
 */
function drawPolygon(context, points, fill, stroke) {
  context.beginPath();
  points.forEach(/**
   * 목록의 현재 항목에 준비 또는 표시 작업을 적용합니다.
   * @name drawPolygon_forEach
   * @function
   * @param {Array} item1 - 구조 분해로 읽을 목록 항목
   * @param {number} i - 목록에서의 항목 위치
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  ([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.closePath();
  context.fillStyle = fill;
  context.fill();
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = 1.5;
    context.stroke();
  }
}

/**
 * 전설 검의 종류와 변환 옵션에 맞춰 무기 형태를 그립니다.
 * @name swordArt
 * @function
 * @param {CanvasRenderingContext2D} context - 캔버스 그리기 컨텍스트
 * @param {string} swordId - 조회하거나 적용할 식별자
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {number} [scale] - 그리기 배율
 * @param {number} [angle] - 회전 각도(라디안)
 * @param {boolean} [singleWeapon] - 단일 무기 렌더링 여부
 * @returns {void} 반환값 없음.
 * @throws {TypeError} 필요한 DOM 요소나 캔버스 컨텍스트가 유효하지 않은 경우.
 */
function swordArt(context, swordId, x, y, scale = 1, angle = 0, singleWeapon = false) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.scale(scale, scale);
  context.lineJoin = "miter";
  const R = /**
   * ‘swordArt’ 기능에 필요한 내부 콜백을 실행합니다.
   * @name R_3
   * @function
   * @param {number} x - 가로 좌표
   * @param {number} y - 세로 좌표
   * @param {number} w - 웨이브 번호 또는 너비
   * @param {number} h - 높이
   * @param {string} c - 색상 값
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (x, y, w, h, c) => fillPixelRect(context, x, y, w, h, c),
    gold = "#cfaa62",
    edge = "#172331";
  if (swordId === "dual") {
    /**
     * ‘swordArt’ 기능에 필요한 내부 콜백을 실행합니다.
     * @name blade
     * @function
     * @param {*} yy - 콜백에 전달되는 현재 항목
     * @param {*} flip - 콜백에 전달되는 현재 항목
     * @returns {void} 반환값 없음.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    const blade = (yy, flip) => {
      context.save();
      context.translate(0, yy);
      context.scale(1, flip);
      drawPolygon(
        context,
        [
          [13, -3],
          [35, -5],
          [56, -17],
          [49, -3],
          [35, 7],
          [13, 6],
        ],
        "#903547",
        edge,
      );
      drawPolygon(
        context,
        [
          [17, -3],
          [38, -5],
          [56, -17],
          [40, 1],
          [17, 2],
        ],
        "#ffc2b5",
      );
      drawPolygon(
        context,
        [
          [18, 3],
          [34, 2],
          [48, -7],
          [34, 6],
        ],
        "#dc5265",
      );
      R(-7, -2, 21, 5, "#382633");
      for (let i = 0; i < 4; i++) R(-5 + i * 4, -2, 1, 5, "#b88b72");
      drawPolygon(
        context,
        [
          [10, -12],
          [15, -9],
          [16, 12],
          [10, 14],
          [12, 3],
        ],
        gold,
        edge,
      );
      R(-10, -4, 5, 9, "#b65a70");
      R(13, -2, 3, 4, "#ff6985");
      context.restore();
    };
    blade(singleWeapon ? 0 : -13, 1);
    if (!singleWeapon) blade(13, -1);
  } else if (swordId === "fire") {
    drawPolygon(
      context,
      [
        [17, -6],
        [36, -11],
        [43, -9],
        [49, -16],
        [54, -11],
        [69, -18],
        [87, -2],
        [68, 4],
        [58, 2],
        [48, 10],
        [36, 5],
        [18, 6],
      ],
      "#542734",
      edge,
    );
    drawPolygon(
      context,
      [
        [19, -4],
        [40, -8],
        [49, -12],
        [55, -6],
        [69, -13],
        [83, -2],
        [61, 0],
        [49, 6],
        [35, 2],
        [20, 4],
      ],
      "#ee763f",
    );
    drawPolygon(
      context,
      [
        [24, -2],
        [43, -4],
        [52, -8],
        [61, -4],
        [81, -2],
        [56, 0],
        [45, 3],
        [35, 0],
      ],
      "#ffe7a1",
    );
    drawPolygon(
      context,
      [
        [13, -19],
        [20, -13],
        [22, -4],
        [22, 5],
        [17, 16],
        [10, 20],
        [14, 6],
        [11, 1],
      ],
      "#c5924d",
      edge,
    );
    R(-14, -3, 28, 7, "#502e35");
    for (let i = 0; i < 5; i++) R(-11 + i * 5, -3, 2, 7, "#b17b4b");
    drawPolygon(
      context,
      [
        [-17, -5],
        [-11, -7],
        [-9, 0],
        [-11, 7],
        [-17, 5],
        [-20, 0],
      ],
      "#f3ba67",
      edge,
    );
    R(14, -3, 6, 6, "#ffd89a");
  } else if (swordId === "dragon") {
    drawPolygon(
      context,
      [
        [18, -5],
        [68, -7],
        [99, 0],
        [68, 7],
        [18, 5],
      ],
      "#2c756d",
      edge,
    );
    drawPolygon(
      context,
      [
        [22, -3],
        [72, -4],
        [99, 0],
        [28, 1],
      ],
      "#c5fff0",
    );
    drawPolygon(
      context,
      [
        [24, 2],
        [74, 2],
        [89, 0],
        [68, 5],
        [24, 4],
      ],
      "#63c7ad",
    );
    drawPolygon(
      context,
      [
        [10, -20],
        [17, -14],
        [20, -9],
        [26, -11],
        [22, -4],
        [15, 1],
        [22, 8],
        [27, 12],
        [20, 12],
        [14, 18],
        [10, 22],
        [12, 9],
        [8, 2],
        [11, -5],
      ],
      "#d8bc70",
      edge,
    );
    R(-18, -3, 30, 6, "#244b4b");
    for (let i = 0; i < 6; i++)
      drawPolygon(
        context,
        [
          [-16 + i * 4, -3],
          [-12 + i * 4, -3],
          [-14 + i * 4, 3],
          [-18 + i * 4, 3],
        ],
        "#6baf92",
      );
    drawPolygon(
      context,
      [
        [-23, 0],
        [-18, -7],
        [-12, -5],
        [-14, 0],
        [-12, 5],
        [-18, 7],
      ],
      "#bfa66a",
      edge,
    );
    R(12, -2, 6, 5, "#80ffe0");
  } else if (swordId === "katana") {
    drawPolygon(
      context,
      [
        [14, -3],
        [57, -5],
        [80, -9],
        [97, -15],
        [91, -8],
        [77, -3],
        [54, 1],
        [14, 3],
      ],
      "#7389a2",
      edge,
    );
    drawPolygon(
      context,
      [
        [16, -3],
        [58, -5],
        [81, -9],
        [97, -15],
        [83, -6],
        [58, -2],
        [16, 0],
      ],
      "#effaff",
    );
    drawPolygon(
      context,
      [
        [18, 1],
        [54, -1],
        [81, -6],
        [90, -10],
        [79, -4],
        [54, 1],
      ],
      "#bdcadb",
    );
    R(11, -10, 4, 20, "#c5ac78");
    R(10, -7, 1, 14, "#e8d9ae");
    R(-24, -3, 35, 6, "#20283c");
    for (let i = 0; i < 7; i++)
      drawPolygon(
        context,
        [
          [-22 + i * 5, 0],
          [-20 + i * 5, -3],
          [-18 + i * 5, 0],
          [-20 + i * 5, 3],
        ],
        "#9b7895",
      );
    R(-27, -4, 5, 8, "#d6b985");
  } else if (swordId === "holy") {
    drawPolygon(
      context,
      [
        [28, -10],
        [85, -10],
        [108, 0],
        [85, 10],
        [28, 10],
      ],
      "#a7bdc0",
      edge,
    );
    drawPolygon(
      context,
      [
        [30, -8],
        [84, -8],
        [108, 0],
        [30, 0],
      ],
      "#fff9d7",
    );
    drawPolygon(
      context,
      [
        [30, 0],
        [108, 0],
        [84, 8],
        [30, 8],
      ],
      "#c1d5d1",
    );
    R(34, -2, 48, 4, "#edca7c");
    for (let i = 0; i < 4; i++) {
      R(40 + i * 9, -4, 1, 8, "#a88850");
      R(38 + i * 9, -2, 5, 1, "#a88850");
    }
    drawPolygon(
      context,
      [
        [23, -36],
        [29, -29],
        [28, -13],
        [35, -8],
        [30, 0],
        [35, 8],
        [28, 13],
        [29, 29],
        [23, 36],
        [18, 29],
        [20, 13],
        [15, 6],
        [15, -6],
        [20, -13],
        [18, -29],
      ],
      gold,
      edge,
    );
    R(22, -27, 3, 54, "#ffefb9");
    R(-29, -4, 47, 8, "#4e4654");
    for (let i = 0; i < 8; i++) R(-25 + i * 5, -4, 2, 8, "#c5ab72");
    drawPolygon(
      context,
      [
        [-38, 0],
        [-31, -9],
        [-24, -5],
        [-24, 5],
        [-31, 9],
      ],
      "#f5d588",
      edge,
    );
    drawPolygon(
      context,
      [
        [21, -7],
        [28, 0],
        [21, 7],
        [16, 0],
      ],
      "#94d8d7",
      edge,
    );
    R(20, -3, 2, 4, "#f5ffff");
  } else {
    drawPolygon(
      context,
      [
        [13, -4],
        [55, -4],
        [69, 0],
        [55, 4],
        [13, 4],
      ],
      "#a4bfc0",
      edge,
    );
    drawPolygon(
      context,
      [
        [14, -3],
        [56, -3],
        [69, 0],
        [14, 0],
      ],
      "#e3f9e7",
    );
    R(10, -13, 5, 26, "#bfa274");
    R(11, -12, 2, 23, "#e9d7a5");
    R(-13, -3, 23, 6, "#594647");
    for (let i = 0; i < 4; i++) R(-10 + i * 5, -3, 2, 6, "#b09167");
    R(-18, -4, 6, 8, "#c3ab78");
  }
  context.restore();
}

/**
 * 각도와 배율에 맞춰 용의 픽셀 실루엣을 그립니다.
 * @name dragonArt
 * @function
 * @param {CanvasRenderingContext2D} context - 캔버스 그리기 컨텍스트
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {number} [angle] - 회전 각도 또는 범위 시작값
 * @param {number} [scale] - 그리기 배율
 * @returns {void} 반환값 없음.
 * @throws {TypeError} 필요한 DOM 요소나 캔버스 컨텍스트가 유효하지 않은 경우.
 */
function dragonArt(context, x, y, angle = 0, scale = 1) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.scale(scale, scale);
  context.lineJoin = "round";
  context.lineCap = "round";
  const wave = Math.sin(visual * 5) * 3,
    body = [];
  // A wingless, sinuous eastern dragon: tail to head, with a pale segmented belly.
  for (let i = 0; i <= 44; i++) {
    const t = i / 44;
    body.push({
      x: -94 + 124 * t,
      y: Math.sin(t * Math.PI * 2.35) * 18 * (1 - t * 0.35) + wave * Math.sin(t * Math.PI),
      r: 1 + 8 * Math.sin((t * Math.PI) / 2),
    });
  }
  /**
   * ‘dragonArt’ 기능에 필요한 내부 콜백을 실행합니다.
   * @name line
   * @function
   * @param {*} pts - 콜백에 전달되는 현재 항목
   * @param {string} c - 색상 값
   * @param {number} w - 웨이브 번호 또는 너비
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  const line = (pts, c, w) => {
    context.beginPath();
    pts.forEach(/**
     * 목록의 현재 항목에 준비 또는 표시 작업을 적용합니다.
     * @name line_forEach
     * @function
     * @param {Object} p - 현재 처리하는 항목
     * @param {number} i - 목록에서의 항목 위치
     * @returns {*} 표현식 실행 결과.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (p, i) => (i ? context.lineTo(p[0], p[1]) : context.moveTo(p[0], p[1])));
    context.strokeStyle = c;
    context.lineWidth = w;
    context.stroke();
  };
  // Four jointed legs with three ivory talons each.
  for (const [idx, side] of [
    [20, -1],
    [24, 1],
    [36, -1],
    [38, 1],
  ]) {
    const b = body[idx],
      px = b.x - 7,
      py = b.y + side * 20;
    line(
      [
        [b.x, b.y],
        [b.x + 4, b.y + side * 12],
        [px, py],
        [px + 7, py + side * 3],
      ],
      "#102c4c",
      6,
    );
    line(
      [
        [b.x, b.y],
        [b.x + 4, b.y + side * 12],
        [px, py],
        [px + 7, py + side * 3],
      ],
      "#519bb7",
      3,
    );
    for (let j = 0; j < 3; j++)
      line(
        [
          [px + 4 + j * 3, py + side * 2],
          [px + 8 + j * 3, py + side * (6 - j)],
        ],
        "#e1e3c6",
        1.2,
      );
  }
  for (let i = 1; i < body.length; i++) {
    const b = body[i],
      v = body[i - 1];
    line(
      [
        [v.x, v.y],
        [b.x, b.y],
      ],
      "#102a48",
      b.r * 2 + 3,
    );
  }
  for (let i = 1; i < body.length; i++) {
    const b = body[i],
      v = body[i - 1];
    line(
      [
        [v.x, v.y],
        [b.x, b.y],
      ],
      i % 4 === 0 ? "#367ba7" : "#286394",
      b.r * 2,
    );
    line(
      [
        [v.x, v.y + v.r * 0.48],
        [b.x, b.y + b.r * 0.48],
      ],
      "#b6d7d5",
      b.r * 0.7,
    );
  }
  for (let i = 5; i < body.length - 2; i += 2) {
    const b = body[i];
    drawPolygon(
      context,
      [
        [b.x - 2, b.y - b.r + 1],
        [b.x - 8, b.y - b.r - 8],
        [b.x + 1, b.y - b.r - 3],
        [b.x + 3, b.y - b.r],
      ],
      "#74b6cb",
      "#244c77",
    );
    line(
      [
        [b.x - 1, b.y + b.r * 0.12],
        [b.x + 1, b.y + b.r * 0.65],
        [b.x - 1, b.y + b.r * 0.84],
      ],
      "#608d9d",
      0.8,
    );
    for (let row = 0; row < 2; row++) {
      context.strokeStyle = "#75adc8";
      context.lineWidth = 0.7;
      context.beginPath();
      context.arc(b.x + row * 2, b.y - b.r * 0.55 + row * 4, 2, 0, Math.PI);
      context.stroke();
    }
  }
  drawPolygon(
    context,
    [
      [-94, 0],
      [-104, -9],
      [-98, 1],
      [-108, 8],
      [-95, 5],
      [-88, 2],
    ],
    "#7ac5d7",
    "#244c77",
  );
  const h = body[44];
  context.translate(h.x, h.y);
  // Swept mane, antler horns, long muzzle and flowing whiskers.
  drawPolygon(
    context,
    [
      [-8, -6],
      [-17, -18],
      [-6, -14],
      [-9, -24],
      [2, -15],
      [8, -18],
      [11, -10],
      [23, -5],
      [29, 1],
      [24, 7],
      [11, 7],
      [4, 12],
      [-8, 8],
    ],
    "#2876a3",
    "#102a48",
  );
  drawPolygon(
    context,
    [
      [-9, -4],
      [-17, -10],
      [-12, 1],
      [-19, 5],
      [-9, 7],
      [-12, 14],
      [0, 8],
      [7, 6],
    ],
    "#74b9ce",
  );
  for (const [xx, yy] of [
    [0, -12],
    [8, -11],
  ]) {
    line(
      [
        [xx, yy],
        [xx - 5, yy - 9],
        [xx - 3, yy - 17],
      ],
      "#e5dfb8",
      2.5,
    );
    line(
      [
        [xx - 5, yy - 9],
        [xx - 11, yy - 12],
      ],
      "#e5dfb8",
      1.5,
    );
  }
  drawPolygon(
    context,
    [
      [2, -9],
      [11, -7],
      [17, -2],
      [26, 0],
      [29, 4],
      [24, 8],
      [9, 7],
      [4, 3],
    ],
    "#9dd2dc",
  );
  drawPolygon(
    context,
    [
      [10, 5],
      [25, 5],
      [20, 9],
      [8, 9],
    ],
    "#e1e7cf",
  );
  line(
    [
      [5, -6],
      [13, -5],
    ],
    "#142c49",
    2,
  );
  fillPixelRect(context, 9, -5, 3, 2, "#fff4ab");
  fillPixelRect(context, 11, -5, 1, 2, "#193e61");
  fillPixelRect(context, 25, 0, 2, 2, "#163351");
  line(
    [
      [16, 5],
      [25, 4],
    ],
    "#24486a",
    1,
  );
  drawPolygon(
    context,
    [
      [18, 5],
      [20, 5],
      [19, 9],
    ],
    "#fff1ce",
  );
  for (const side of [-1, 1]) {
    context.strokeStyle = "#b9e3e5";
    context.lineWidth = 1.2;
    context.beginPath();
    context.moveTo(22, 3);
    context.bezierCurveTo(38, side * 9, 30, side * 22, 45, side * 18);
    context.stroke();
  }
  line(
    [
      [8, 9],
      [3, 18],
      [-6, 20],
    ],
    "#9ed6dd",
    2,
  );
  context.restore();
}

// A separate spectral dragon head for the thrust, drawn entirely as blue outlines.

// A separate spectral dragon head for the thrust, drawn entirely as blue outlines.
/**
 * 용검 돌진에 사용하는 파란 용 머리 윤곽을 그립니다.
 * @name dragonHeadOutline
 * @function
 * @param {CanvasRenderingContext2D} context - 캔버스 그리기 컨텍스트
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {number} [angle] - 회전 각도 또는 범위 시작값
 * @param {number} [scale] - 그리기 배율
 * @returns {void} 반환값 없음.
 * @throws {TypeError} 필요한 DOM 요소나 캔버스 컨텍스트가 유효하지 않은 경우.
 */
function dragonHeadOutline(context, x, y, angle = 0, scale = 1) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.scale(scale, scale);
  context.strokeStyle = "#398cff";
  context.lineWidth = 2;
  context.lineJoin = "round";
  context.lineCap = "round";
  /**
   * ‘dragonHeadOutline’ 기능에 필요한 내부 콜백을 실행합니다.
   * @name trace
   * @function
   * @param {Array<Array<number>>} points - 다각형의 꼭짓점 좌표 목록
   * @param {*} [close] - 콜백에 전달되는 현재 항목
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  const trace = (points, close = false) => {
    context.beginPath();
    points.forEach(/**
     * 목록의 현재 항목에 준비 또는 표시 작업을 적용합니다.
     * @name trace_forEach
     * @function
     * @param {Array} item1 - 구조 분해로 읽을 목록 항목
     * @param {number} i - 목록에서의 항목 위치
     * @returns {*} 표현식 실행 결과.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    ([px, py], i) => (i ? context.lineTo(px, py) : context.moveTo(px, py)));
    if (close) context.closePath();
    context.stroke();
  };
  // Long swept horns and an angular, open-jawed profile distinguish it from the companion.
  trace(
    [
      [-38, -6],
      [-48, -23],
      [-27, -19],
      [-43, -42],
      [-13, -28],
      [-6, -16],
      [8, -21],
      [24, -12],
      [30, -3],
      [51, 1],
      [58, 10],
      [48, 18],
      [23, 15],
      [13, 21],
      [40, 25],
      [49, 22],
      [39, 34],
      [13, 34],
      [-3, 23],
      [-22, 24],
      [-16, 14],
      [-37, 18],
      [-29, 5],
    ],
    true,
  );
  trace([
    [-17, -21],
    [-26, -49],
    [-6, -34],
    [1, -20],
  ]);
  trace([
    [4, -12],
    [15, -12],
    [23, -6],
    [11, -3],
    [4, -12],
  ]);
  trace([
    [13, -10],
    [15, -6],
  ]);
  trace([
    [45, 5],
    [49, 7],
  ]);
  trace([
    [29, 16],
    [31, 22],
    [35, 17],
  ]);
  trace([
    [39, 18],
    [41, 23],
    [44, 18],
  ]);
  trace([
    [-28, -6],
    [-12, -9],
    [-5, 1],
    [-17, 9],
  ]);
  trace([
    [-12, 16],
    [-3, 12],
    [7, 18],
  ]);
  context.beginPath();
  context.moveTo(47, 11);
  context.bezierCurveTo(63, -1, 66, -19, 83, -18);
  context.stroke();
  context.beginPath();
  context.moveTo(45, 14);
  context.bezierCurveTo(66, 21, 63, 43, 82, 36);
  context.stroke();
  context.restore();
}

/**
 * 검격의 방향, 각도 및 진행률에 맞춰 궤적을 그립니다.
 * @name drawSlash
 * @function
 * @param {Object} effect - 시각 효과
 * @param {number} progress - 프레임 시각 또는 효과 진행률
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function drawSlash(effect, progress) {
  const g = gameContext;
  g.rotate(effect.angle || 0);
  const direction = effect.flip ? -1 : 1;
  g.scale(1, direction);
  const r = effect.r,
    start = effect.full ? -Math.PI : -1.65,
    end = effect.full ? Math.PI : 1.65,
    head = start + (end - start) * Math.min(1, progress * 2.5 + 0.18),
    tail = Math.max(start, head - 1.4);
  g.globalCompositeOperation = "lighter";
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = k === 2 ? "#fffbed" : effect.color;
    g.globalAlpha = (1 - progress) * (k === 0 ? 0.18 : k === 1 ? 0.65 : 1);
    g.lineWidth = k === 0 ? (effect.heavy ? 27 : 18) : k === 1 ? 8 : 2;
    g.beginPath();
    g.arc(0, -7, r - k * 3, tail, head);
    g.stroke();
  }
  g.globalAlpha = (1 - progress) * 0.5;
  g.lineWidth = 1;
  g.beginPath();
  g.arc(0, -7, r + 10, tail + 0.1, head);
  g.stroke();
  g.globalCompositeOperation = "source-over";
}

/**
 * 전설 검의 화염구 및 용탄 전용 투사체를 그립니다.
 * @name drawLegendShot
 * @function
 * @param {Object} projectile - 투사체
 * @returns {boolean} 전용 투사체를 그렸는지 여부.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function drawLegendShot(projectile) {
  if (!["fireball", "dragonbolt"].includes(projectile.type)) return false;
  gameContext.save();
  gameContext.translate(projectile.x, projectile.y);
  gameContext.rotate(projectile.angle);
  drawGlow(gameContext, 0, 0, 38, projectile.type === "fireball" ? "#ff853a99" : "#6affc866");
  drawPolygon(
    gameContext,
    [
      [-38, -6],
      [-14, -12],
      [10, -9],
      [19, 0],
      [9, 10],
      [-15, 11],
      [-35, 5],
      [-19, 0],
    ],
    projectile.type === "fireball" ? "#f5843c" : "#74d6b1",
  );
  fillEllipse(gameContext, 0, 0, 12, 9, projectile.type === "fireball" ? "#ffd58c" : "#c4ffe6");
  fillEllipse(gameContext, 4, 0, 6, 4, "#fff9db");
  gameContext.restore();
  return true;
}

/**
 * 전설 검의 전용 시각 효과를 그리고 처리 여부를 반환합니다.
 * @name drawLegendEffect
 * @function
 * @param {Object} effect - 시각 효과
 * @param {number} progress - 프레임 시각 또는 효과 진행률
 * @returns {boolean} 전용 효과를 그렸는지 여부.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function drawLegendEffect(effect, progress) {
  const g = gameContext;
  if (effect.type === "impact") {
    g.rotate(effect.angle);
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      drawPolygon(
        g,
        [
          [0, -3],
          [effect.r * (0.5 + progress), 0],
          [0, 3],
          [-3, 0],
        ],
        i % 2 ? effect.color : "#fff8e5",
      );
    }
    return true;
  }
  if (effect.type === "cleave" || effect.type === "thrust") {
    g.rotate(effect.angle);
    g.globalCompositeOperation = "lighter";
    const end = effect.r * (0.55 + 0.45 * progress),
      w = effect.type === "thrust" ? 10 : 22;
    drawPolygon(
      g,
      [
        [0, 0],
        [end * 0.35, -w],
        [end, 0],
        [end * 0.35, w],
      ],
      effect.color,
    );
    drawPolygon(
      g,
      [
        [8, 0],
        [end * 0.5, -2],
        [end + 12, 0],
        [end * 0.5, 2],
      ],
      "#fffae9",
    );
    return true;
  }
  if (effect.type === "cross") {
    g.rotate(effect.angle);
    for (const a of [-0.56, 0.56]) {
      g.save();
      g.rotate(a);
      g.strokeStyle = effect.color;
      g.lineWidth = 12 * (1 - progress);
      g.beginPath();
      g.moveTo(-effect.r, 0);
      g.lineTo(effect.r, 0);
      g.stroke();
      g.strokeStyle = "#ffe4df";
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    }
    return true;
  }
  if (effect.type === "dragonEcho") {
    dragonHeadOutline(g, 0, -10, effect.angle, 1.15);
    return true;
  }
  if (effect.type === "fallSword") {
    g.strokeStyle = "#ffe6a3";
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(0, 0, 60, 30, 0, 0, TAU);
    g.stroke();
    g.globalAlpha = 0.9;
    const drop = (1 - progress) * 200;
    swordArt(g, "holy", 0, -drop - 75, 0.8, Math.PI / 2);
    drawGlow(g, 0, -drop, 40, "#ffdb8055");
    return true;
  }
  if (effect.type === "holyImpact") {
    drawGlow(g, 0, -30, 110 * (1 - progress), "#ffe6a066");
    swordArt(g, "holy", 0, -75, 0.8, Math.PI / 2);
    g.strokeStyle = "#fff3c9";
    g.lineWidth = 4 * (1 - progress);
    g.beginPath();
    g.ellipse(0, 0, 75 * progress, 40 * progress, 0, 0, TAU);
    g.stroke();
    return true;
  }
  if (effect.type === "drain") {
    const dx = effect.x2 - effect.x,
      dy = effect.y2 - effect.y;
    for (let i = 0; i < 5; i++) {
      const q = clamp(progress + i * 0.04, 0, 1);
      drawGlow(g, dx * q, dy * q - 20 - Math.sin(q * Math.PI) * 35, 5, "#f7df92bb");
    }
    return true;
  }
  return false;
}

/**
 * 전설 검 추첨과 현재 대여 중인 검의 상태를 그립니다.
 * @name drawRental
 * @function
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function drawRental() {
  if (!player || player.job !== "warrior") return;
  const g = gameContext;
  if (player.roulette > 0) {
    const elapsed = 2.2 - player.roulette,
      stop = elapsed > 1.65,
      centerX = clamp(player.x, 175, CANVAS_WIDTH - 175),
      centerY = clamp(player.y - 115, 100, CANVAS_HEIGHT - 180);
    g.save();
    fillEllipse(g, centerX, centerY + 7, 145, 53, "#07101cdb");
    g.strokeStyle = "#c9b483";
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(centerX, centerY + 7, 145, 53, 0, 0, TAU);
    g.stroke();
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5 + elapsed * 9 * Math.max(0, 1 - elapsed / 2.2),
        id = SWORD_IDS[i],
        chosen = id === player.rentalPick;
      const x = centerX + Math.cos(a) * 105,
        y = centerY + Math.sin(a) * 30;
      g.globalAlpha = stop ? (chosen ? 1 : 0.12) : 0.85;
      drawGlow(
        g,
        stop && chosen ? centerX : x,
        stop && chosen ? centerY : y,
        37,
        LEGENDARY_SWORDS[id].color + "55",
      );
      swordArt(
        g,
        id,
        stop && chosen ? centerX - 10 : x,
        stop && chosen ? centerY + 17 : y,
        0.48,
        stop && chosen ? -Math.PI / 2 : -Math.PI / 2 + a * 0.15,
      );
    }
    g.globalAlpha = 1;
    g.fillStyle = "#f4dbad";
    g.textAlign = "center";
    g.font = 'bold 12px "Noto Sans KR Variable",sans-serif';
    g.fillText(
      stop ? LEGENDARY_SWORDS[player.rentalPick].name : "전설의 검 대여",
      centerX,
      centerY - 58,
    );
    g.restore();
  } else if (activeSword()) {
    g.save();
    const c = LEGENDARY_SWORDS[player.rental].color;
    g.strokeStyle = c;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(
      player.x,
      player.y + 3,
      23,
      9,
      0,
      -Math.PI / 2,
      -Math.PI / 2 + (TAU * player.ultTime) / 10,
    );
    g.stroke();
    if (player.obtainTime > 0)
      swordArt(g, player.rental, player.x, player.y - 78, 0.45, -Math.PI / 2);
    g.restore();
  }
}
