const legacySprites = {
  hero: [
    "...........cc.........",
    ".........cccccc.......",
    "........caaaacc.......",
    "........abbbaac.......",
    ".......abbbbbaa.......",
    ".......abbddbaa.......",
    "........bdddda........",
    "......eeffffeee.......",
    ".....efffffffeee......",
    ".....efgffggfeee......",
    "....eeffgfgffeeee.....",
    "....hfffgggffh.ee.....",
    "....hhffffffhh..e.....",
    "......iijjii..........",
    "......ij..ji..........",
    ".....ikk..kki.........",
    ".....kkk..kkk.........",
  ],
  goblin: [
    "..a........a..",
    "..ab......ba..",
    "...abbbbbba...",
    "..abcccccbba..",
    ".abccdccdcba..",
    ".abcccccccba..",
    "..abceeeecba..",
    "...abcccba....",
    "..affbbbffa...",
    ".afffffffafa..",
    ".agffffffaga..",
    "..affffffa....",
    "...aaffa......",
    "..agg..gga....",
    "..aaa..aaa....",
  ],
  slime: [
    "..............",
    ".....aaaa.....",
    "...aabbbbaa...",
    "..abbbbbbbba..",
    ".abbbccbbbbba.",
    ".abbccccbbbba.",
    "abbbbbbbbbbbba",
    "abbbdbbbdbbbba",
    "abbbdbbbdbbbba",
    "abbbbbbbbbbbba",
    ".abbbeebbbba..",
    "..aaabbbbaaa..",
  ],
  wraith: [
    ".....aaaa.....",
    "....abbbba....",
    "...abcccba....",
    "..abcccccbba..",
    "..abdddddbba..",
    "..abdeeddbba..",
    "..abdddddbba..",
    "...abdddbba...",
    "..abcccccba...",
    ".abcccccccba..",
    "abcccccccccba.",
    "abcbccccbcbba.",
    ".abbaabbabba..",
    "..aa..aa..aa..",
  ],
  brute: [
    "..aa..........aa..",
    "..aba........aba..",
    "...abaaaaaaaaaba..",
    "....abbbbbbbbba...",
    "...abccccccccba...",
    "...abcddccddcba...",
    "...abccccccccba...",
    "....abceeeecba....",
    "...ffabccccbaff...",
    "..ffggabbbbaggff..",
    ".ffggggggggggggff.",
    ".fggghhgggghhgggf.",
    "afggghhgggghhgggfa",
    "afggggggggggggggfa",
    ".fggggggggggggggf.",
    "..ffffggggggffff..",
    "....affffffa......",
    "....aff..ffa......",
    "...afff..fffa.....",
    "...aaaa..aaaa.....",
  ],
};

const legacyPalettes = {
  hero: {
    a: "#47637e",
    b: "#93b2c5",
    c: "#111c2e",
    d: "#f0d5ad",
    e: "#b83e52",
    f: "#bdd6dc",
    g: "#5d8097",
    h: "#f2d0a2",
    i: "#293750",
    j: "#395571",
    k: "#182438",
  },
  goblin: {
    a: "#121c28",
    b: "#3d715d",
    c: "#89ba79",
    d: "#ffeaae",
    e: "#375446",
    f: "#565a70",
    g: "#a7bc85",
  },
  slime: {
    a: "#123741",
    b: "#2a9897",
    c: "#60cbc0",
    d: "#061f32",
    e: "#b4fff0",
  },
  wraith: {
    a: "#241d3d",
    b: "#4c396e",
    c: "#8064a0",
    d: "#14172b",
    e: "#f4b8ed",
  },
  brute: {
    a: "#141a28",
    b: "#6d5860",
    c: "#bc9a86",
    d: "#ffdd85",
    e: "#51404c",
    f: "#28394b",
    g: "#667783",
    h: "#ad9474",
  },
};

const MOB_SPRITES = {};

for (const [type, base] of Object.entries({
  slime: "slime",
  ember: "slime",
  goblin: "goblin",
  wraith: "wraith",
  golem: "brute",
})) {
  const rows = legacySprites[base],
    pal = {
      ...legacyPalettes[base],
    };
  if (type === "ember")
    Object.assign(pal, {
      a: "#4b2c2b",
      b: "#d9693e",
      c: "#f8b268",
      e: "#ffe6a3",
    });
  if (type === "golem")
    Object.assign(pal, {
      b: "#634e48",
      c: "#ae7352",
      d: "#ffcd75",
      f: "#312d36",
      g: "#755d51",
      h: "#f4ac65",
    });
  const c = document.createElement("canvas");
  c.width = Math.max(...rows.map(/**
   * 입력 목록의 현재 항목을 결과 항목으로 변환합니다.
   * @name sprites_map
   * @function
   * @param {number} r - 반경 또는 지역 번호
   * @returns {*} 변환된 목록 항목.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (r) => r.length));
  c.height = rows.length;
  const g = c.getContext("2d");
  rows.forEach(/**
   * 목록의 현재 항목에 준비 또는 표시 작업을 적용합니다.
   * @name sprites_forEach
   * @function
   * @param {*} row - 콜백에 전달되는 현재 항목
   * @param {number} y - 목록에서의 항목 위치
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (row, y) =>
    [...row].forEach(/**
     * 목록의 현재 항목에 준비 또는 표시 작업을 적용합니다.
     * @name sprites_forEach_forEach
     * @function
     * @param {*} v - 콜백에 전달되는 현재 항목
     * @param {number} x - 목록에서의 항목 위치
     * @returns {void} 반환값 없음.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (v, x) => {
      if (pal[v]) {
        g.fillStyle = pal[v];
        g.fillRect(x, y, 1, 1);
      }
    }),
  );
  MOB_SPRITES[type] = c;
}

// Pixel artwork is generated locally at integer coordinates; no remote assets.
