import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";

const traverse = traverseModule.default;
const html = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
const bundle = await readFile(new URL("../dist/game.js", import.meta.url), "utf8");
const paths = JSON.parse(await readFile(new URL("../scripts/source-files.json", import.meta.url), "utf8"));

/**
 * 테스트용 DOM에 빌드된 실제 게임을 불러오고 렌더링 의존성을 대체합니다.
 * @returns {JSDOM} 게임의 입력과 화면을 검사할 수 있는 DOM입니다.
 * @throws {Error} 게임을 파싱하거나 시작할 수 없는 경우.
 */
function launchGame() {
  const dom = new JSDOM(html, { url: "https://emberblade.test/", runScripts: "outside-only" });
  const { window } = dom;
  window.eval(`
    window.matchMedia = function () { return { matches: false }; };
    window.requestAnimationFrame = function () { return 1; };
    const context = new Proxy({ imageSmoothingEnabled: false }, {
      get(target, key) {
        if (key in target) return target[key];
        if (key === "createRadialGradient" || key === "createLinearGradient") {
          return function () { return { addColorStop() {} }; };
        }
        if (key === "measureText") return function () { return { width: 0 }; };
        return function () {};
      }
    });
    window.HTMLCanvasElement.prototype.getContext = function () { return context; };
  `);
  window.eval(bundle + `
    window.gameForTest = {
      playerState() { return player; },
      beginWave() { nextWave(); },
      advance(seconds) { updateCombat(seconds); updateHud(); },
      finish(win, wave, seconds) { currentWave = wave; elapsedPlaySeconds = seconds; finishRun(win); },
      render() { renderFrame(); updateHud(); }
    };
  `);
  return dom;
}

/**
 * 선택 화면에서 직업을 고른 뒤 닉네임 폼을 제출합니다.
 * @param {Window} window - 브라우저 테스트 창.
 * @param {string} job - 선택할 직업 ID.
 * @param {string} nickname - 제출할 플레이어 이름.
 * @returns {void} 반환값 없음.
 * @throws {Error} 필수 화면 요소가 없는 경우.
 */
function enterRun(window, job, nickname) {
  const { document } = window;
  document.getElementById("start").click();
  document.querySelector(`[data-job="${job}"]`).click();
  document.getElementById("confirmClass").click();
  document.getElementById("nickname").value = nickname;
  document.getElementById("nicknameForm").requestSubmit();
}

/**
 * 타이틀에서 게임 방법을 열고 닫는 동작을 확인합니다.
 * @function testGameHelp
 * @returns {void} 반환값 없음.
 * @throws {AssertionError} 안내 메뉴를 열거나 돌아올 수 없는 경우.
 */
test("타이틀에서 게임 방법 열기와 돌아가기", function testGameHelp() {
  const dom = launchGame();
  const { document } = dom.window;
  try {
    document.getElementById("gameHelp").click();
    assert.equal(document.getElementById("gameHelpTitle").textContent, "게임 방법");
    document.getElementById("closeGameHelp").click();
    assert.ok(document.getElementById("start"));
  } finally {
    dom.window.close();
  }
});

/**
 * 다섯 직업의 새 전투, 충전 시작 여부, 일시정지 및 패배 동작을 확인합니다.
 * @function testClassStarts
 * @returns {void} 반환값 없음.
 * @throws {AssertionError} 직업 시작 또는 화면 전환이 기대 동작과 다를 경우.
 */
test("다섯 직업의 전투 시작, 궁극기 초기화, 패배 화면", function testClassStarts() {
  for (const job of ["warrior", "assassin", "mage", "archer", "brawler"]) {
    const dom = launchGame();
    const { window } = dom;
    const { document, gameForTest } = window;
    try {
      enterRun(window, job, "테스트");
      assert.equal(gameForTest.playerState().job, job);
      assert.ok(gameForTest.playerState().ultCd > 0);
      gameForTest.render();
      assert.equal(document.getElementById("charge").style.width, "0%");
      gameForTest.advance(0.033);
      assert.ok(parseFloat(document.getElementById("charge").style.width) > 0);
      document.getElementById("pause").click();
      assert.ok(document.getElementById("resume"));
      document.getElementById("resume").click();
      gameForTest.finish(false, 2, 12.5);
      assert.match(document.getElementById("overlay").textContent, /GAME OVER/);
      document.getElementById("resultTitle").click();
      assert.ok(document.getElementById("ranking"));
    } finally {
      window.close();
    }
  }
});

/**
 * 완주 시간 비교와 공동 순위, 저장 및 삭제 확인 동작을 검사합니다.
 * @function testRankings
 * @returns {void} 반환값 없음.
 * @throws {AssertionError} 랭킹의 순서, 시간 또는 저장 동작이 기대 결과와 다를 경우.
 */
test("랭킹 저장, 완주 시간, 공동 순위, 삭제 및 초기화", function testRankings() {
  const dom = launchGame();
  const { window } = dom;
  const { document, gameForTest } = window;
  try {
    for (const [nickname, won, wave, seconds] of [
      ["느린 완주", true, 20, 100],
      ["빠른 완주", true, 20, 90],
      ["패배 A", false, 7, 30],
      ["패배 B", false, 7, 40],
    ]) {
      enterRun(window, "warrior", nickname);
      if (won) {
        for (let index = 1; index < 20; index++) gameForTest.beginWave();
        assert.equal(gameForTest.playerState().job, "warrior");
      }
      gameForTest.finish(won, wave, seconds);
      document.getElementById("resultTitle").click();
    }
    document.getElementById("ranking").click();
    const rows = document.querySelectorAll("#rankingTable tbody tr");
    assert.equal(rows[0].cells[1].textContent, "빠른 완주");
    assert.equal(rows[0].cells[3].textContent, "1:30.000");
    assert.equal(rows[2].cells[0].textContent, "공동 3위");
    assert.equal(rows[3].cells[0].textContent, "공동 3위");
    rows[2].querySelector("button").click();
    assert.match(document.getElementById("rankingConfirmTitle").textContent, /삭제하시겠습니까/);
    document.getElementById("rankingCancel").click();
    assert.equal(document.querySelectorAll("#rankingTable tbody tr").length, 4);
    document.querySelectorAll("#rankingTable tbody tr")[2].querySelector("button").click();
    document.getElementById("rankingConfirm").click();
    assert.equal(document.querySelectorAll("#rankingTable tbody tr").length, 3);
    document.getElementById("rankingReset").click();
    assert.match(document.getElementById("rankingConfirmTitle").textContent, /초기화하시겠습니까/);
    document.getElementById("rankingConfirm").click();
    assert.equal(window.localStorage.getItem("emberblade.ranking.v1"), "[]");
  } finally {
    window.close();
  }
});

/**
 * 모든 게임 소스 함수에 JSDoc 이름, 반환값, 설명이 연결됐는지 검사합니다.
 * @function testFunctionDocumentation
 * @returns {Promise<void>} 모든 소스를 검사하면 완료됩니다.
 * @throws {AssertionError} 문서 주석에서 누락된 함수가 있는 경우.
 */
test("모든 게임 소스 함수의 JSDoc 검사", async function testFunctionDocumentation() {
  for (const path of paths) {
    const file = await readFile(new URL(`../src/${path}`, import.meta.url), "utf8");
    let functionCount = 0;
    traverse(parse(file), {
      /**
       * AST에 포함된 선언, 함수 표현식, 화살표 함수를 셉니다.
       * @returns {void} 반환값 없음.
       */
      Function() {
        functionCount++;
      },
    });
    assert.equal((file.match(/@function\b/g) ?? []).length, functionCount, path);
    assert.equal((file.match(/@returns\b/g) ?? []).length, functionCount, path);
  }
});
