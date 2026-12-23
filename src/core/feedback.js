/**
 * 효과음이 켜져 있을 때 Web Audio로 짧은 소리를 재생합니다.
 * @name playTone
 * @function
 * @param {number} [frequency] - 주파수(Hz)
 * @param {number} [duration] - 재생 시간(초)
 * @param {OscillatorType} [waveform] - 파형 종류
 * @param {number} [volume] - 음량
 * @returns {void} 반환값 없음.
 * 저장소 또는 오디오 API 예외는 함수 안에서 처리합니다.
 */
function playTone(frequency = 250, duration = 0.07, waveform = "triangle", volume = 0.025) {
  if (!sound) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const o = audio.createOscillator(),
      g = audio.createGain();
    o.type = waveform;
    o.frequency.setValueAtTime(frequency, audio.currentTime);
    o.frequency.exponentialRampToValueAtTime(
      Math.max(30, frequency * 0.4),
      audio.currentTime + duration,
    );
    g.gain.setValueAtTime(volume, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
    o.connect(g);
    g.connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + duration);
  } catch {}
}

/**
 * 게임 화면에 메시지를 지정한 시간 동안 표시합니다.
 * @name showBanner
 * @function
 * @param {string} message - 표시할 안내 문구
 * @param {number} [seconds] - 표시 시간(초)
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function showBanner(message, seconds = 2) {
  getElement("banner").textContent = message;
  bannerTime = seconds;
}

/**
 * 좌표 주변으로 퍼지는 먼지 입자를 생성합니다.
 * @name burstDust
 * @function
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {string} color - 색상 값
 * @param {number} [particleCount] - 입자 개수 또는 중첩 수
 * @param {number} [speed] - 이동 속도
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function burstDust(x, y, color, particleCount = 12, speed = 140) {
  for (let i = 0; i < particleCount; i++) {
    let a = randomBetween(0, TAU),
      v = randomBetween(20, speed);
    dust.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: randomBetween(0.18, 0.55),
      color,
      size: randomBetween(1, 4),
    });
  }
  if (dust.length > 550) dust.splice(0, dust.length - 550);
}

/**
 * 전투 좌표에 잠시 떠오르는 텍스트를 등록합니다.
 * @name addFloatingText
 * @function
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {(string|number)} text - 표시할 값
 * @param {string} [color] - 텍스트 색상
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function addFloatingText(x, y, text, color = "#ffe0a2") {
  texts.push({
    x,
    y,
    t: String(text),
    color,
    life: 0.75,
  });
  if (texts.length > 100) texts.shift();
}

/**
 * 좌표와 추가 속성으로 시각 효과를 등록합니다.
 * @name addEffect
 * @function
 * @param {string} type - 대상 또는 효과 종류
 * @param {number} x - 가로 좌표
 * @param {number} y - 세로 좌표
 * @param {Object} [data] - 효과의 추가 속성
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function addEffect(type, x, y, data = {}) {
  effects.push({
    type,
    x,
    y,
    life: 0.35,
    max: 0.35,
    ...data,
  });
}
