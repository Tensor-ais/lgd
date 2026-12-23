let gameState = "title",
  selectedJob = "warrior",
  player = null,
  currentWave = 0,
  currentRegion = 0,
  kills = 0,
  elapsedPlaySeconds = 0,
  combo = 0,
  maxCombo = 0,
  comboTime = 0,
  spawnLeft = 0,
  spawnTime = 0,
  clearTime = 0,
  visual = 0,
  bannerTime = 0,
  shake = 0,
  nextEntityId = 0,
  rerolls = 2,
  offered = [],
  sound = false,
  audio = null;

let enemies = [],
  shots = [],
  effects = [],
  pets = [],
  zones = [],
  meteors = [],
  texts = [],
  dust = [];

const pressedKeys = new Set(),
  mouse = {
    x: 630,
    y: 300,
    active: false,
    down: false,
  };

/**
 * 플레이어가 보유한 버프 중첩 수를 조회합니다.
 * @name getBuffStacks
 * @function
 * @param {string} id - 조회하거나 적용할 식별자
 * @returns {number} 보유 중첩 수.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
const getBuffStacks = (id) => player?.buffs[id] || 0;

const MAX_LEVEL = 10,
  LEVEL_XP = [0, 60, 110, 170, 220, 260, 300, 340, 390, 450];

/**
 * 선택한 직업의 기본 능력치와 0% 궁극기 게이지로 플레이어를 초기화합니다.
 * @name newPlayer
 * @function
 * @param {string} job - 직업 ID
 * @returns {Object} 초기화된 플레이어 객체.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
const newPlayer = (job) => ({
  job,
  x: 480,
  y: 330,
  hp: JOBS[job].hp,
  maxHp: JOBS[job].hp,
  lv: 1,
  xp: 0,
  xpNeed: LEVEL_XP[1],
  pendingBuffs: 0,
  walkPhase: 0,
  walkBlend: 0,
  face: 0,
  cd: 0,
  chain: 0,
  chainTime: 0,
  attackAnim: 0,
  dashCd: 0,
  dashTime: 0,
  dashTotal: 0.2,
  dx: 1,
  dy: 0,
  inv: 1,
  ultCd: JOBS[job].ultCd,
  ultTime: 0,
  rental: null,
  roulette: 0,
  rentalPick: null,
  actions: [],
  thrustTime: 0,
  thrustAngle: 0,
  thrustHits: new Set(),
  transform: 0,
  charging: 0,
  held: false,
  buffs: {},
  fervor: 0,
  fervorTime: 0,
  after: 0,
  regen: 0,
  moving: false,
  seq: [],
  seqTime: 0,
  laserTime: 0,
  laserTick: 0,
  jump: 0,
  slamPending: false,
});
