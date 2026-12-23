"use strict";

// WARRIOR LEGENDS: no dependencies; runs via file:// or any static server.
const getElement = /**
 * ID에 해당하는 화면 요소를 찾습니다.
 * @name getElement
 * @function
 * @param {string} id - 조회하거나 적용할 식별자
 * @returns {(HTMLElement|null)} 지정한 ID의 요소 또는 null.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
(id) => document.getElementById(id),
  canvas = getElement("game"),
  gameContext = canvas.getContext("2d");

const CANVAS_WIDTH = 960,
  CANVAS_HEIGHT = 600,
  TAU = Math.PI * 2,
  BOUNDS = {
    l: 67,
    r: 893,
    t: 109,
    b: 500,
  };

const clamp = /**
 * 수치를 지정한 최솟값과 최댓값 사이로 제한합니다.
 * @name clamp
 * @function
 * @param {number} value - 제한할 값
 * @param {number} minimum - 최솟값
 * @param {number} maximum - 최댓값
 * @returns {number} 제한된 값.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
(value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value)),
  randomBetween = /**
   * 주어진 범위에서 난수를 반환합니다.
   * @name randomBetween
   * @function
   * @param {number} minimum - 시작 범위
   * @param {number} maximum - 끝 범위
   * @returns {number} 범위 안의 난수.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (minimum, maximum) => minimum + Math.random() * (maximum - minimum),
  distance = /**
   * 두 좌표의 직선 거리를 계산합니다.
   * @name distance
   * @function
   * @param {Object} origin - 첫 좌표
   * @param {Object} target - 둘째 좌표
   * @returns {number} 좌표 사이의 거리.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (origin, target) => Math.hypot(origin.x - target.x, origin.y - target.y),
  angleTo = /**
   * 출발점에서 목표점으로 향하는 각도를 라디안으로 계산합니다.
   * @name angleTo
   * @function
   * @param {Object} origin - 출발 좌표
   * @param {Object} target - 목표 좌표
   * @returns {number} 라디안 각도.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (origin, target) => Math.atan2(target.y - origin.y, target.x - origin.x);

const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const dungeonArt = new Image();

dungeonArt.src = "arena.png";

const regionArt = ["forest.png", "castle.png", "volcano.png"].map(/**
 * 입력 목록의 현재 항목을 결과 항목으로 변환합니다.
 * @name environment_map
 * @function
 * @param {string} src - 이미지 리소스 경로
 * @returns {*} 변환된 목록 항목.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
(src) => {
  const image = new Image();
  image.src = src;
  return image;
});
