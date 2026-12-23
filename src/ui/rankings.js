const rankingKey = "emberblade.ranking.v1";

let playerNickname = "";

/**
 * 닉네임을 입력받아 선택된 직업으로 전투를 시작합니다.
 * @name askNickname
 * @function
 * @param {function(): void} back - 이전 화면으로 돌아갈 콜백
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function askNickname(back) {
  gameState = "select";
  resetInput();
  showOverlay(`<section class="dialog"><div class="dialog-heading"><h2>닉네임 입력</h2></div>
  <form id="nicknameForm" class="nickname-form">
   <label for="nickname">랭킹에 표시할 이름</label>
   <input id="nickname" name="nickname" maxlength="16" required autocomplete="off">
   <div class="actions"><button type="button" class="secondary" id="nicknameBack">뒤로</button><button class="primary">전투 시작</button></div>
  </form>
 </section>`);
  const input = getElement("nickname");
  input.value = playerNickname;
  input.oninput = /**
   * ‘oninput’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name askNickname_oninput
   * @function
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => input.setCustomValidity("");
  getElement("nicknameBack").onclick = back;
  getElement("nicknameForm").onsubmit = /**
   * ‘onsubmit’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name askNickname_onsubmit
   * @function
   * @param {SubmitEvent} event - 등록된 입력 이벤트
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (event) => {
    event.preventDefault();
    const nickname = input.value.trim().normalize("NFC");
    if (!nickname) {
      input.setCustomValidity("닉네임을 입력하세요.");
      input.reportValidity();
      return;
    }
    playerNickname = nickname;
    startRun(selectedJob);
  };
  input.focus();
  input.select();
}

/**
 * 브라우저 저장소에서 유효한 랭킹 기록을 읽습니다.
 * @name readRankings
 * @function
 * @returns {Array<Object>} 유효한 기록 목록.
 * 저장소 또는 오디오 API 예외는 함수 안에서 처리합니다.
 */
function readRankings() {
  try {
    const entries = JSON.parse(localStorage.getItem(rankingKey) ?? "[]");
    return Array.isArray(entries)
      ? entries.filter(
          /**
           * 현재 항목을 결과 목록에 포함할지 판단합니다.
           * @name readRankings_filter
           * @function
           * @param {Object} entry - 조회할 랭킹 항목
           * @returns {boolean} 현재 항목의 조건 충족 여부.
           * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
           */
          (entry) =>
            entry &&
            typeof entry.nickname === "string" &&
            Number.isInteger(entry.progress) &&
            entry.progress >= 1 &&
            entry.progress <= 21 &&
            Object.hasOwn(JOBS, entry.job),
        )
      : [];
  } catch {
    return [];
  }
}

/**
 * 랭킹 목록을 브라우저 저장소에 씁니다.
 * @name writeRankings
 * @function
 * @param {Array<Object>} entries - 저장할 랭킹 목록
 * @returns {boolean} 저장 성공 여부.
 * 저장소 또는 오디오 API 예외는 함수 안에서 처리합니다.
 */
function writeRankings(entries) {
  try {
    localStorage.setItem(rankingKey, JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}

/**
 * 신규 또는 이전 기록에서 유효한 밀리초 값을 읽습니다.
 * @name rankingTimeMs
 * @function
 * @param {Object} entry - 조회할 랭킹 항목
 * @returns {(number|null)} 기록된 밀리초 또는 null.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function rankingTimeMs(entry) {
  const ms = entry.playMs ?? entry.clearMs;
  return Number.isSafeInteger(ms) && ms >= 0 ? ms : null;
}

/**
 * 웨이브 진행도를 먼저 비교하고, 완주 기록은 시간순으로 비교합니다.
 * @name compareRanking
 * @function
 * @param {Object} firstRecord - 첫 번째 랭킹 항목
 * @param {Object} secondRecord - 두 번째 랭킹 항목
 * @returns {number} 음수는 앞선 기록, 0은 동점, 양수는 뒤처진 기록.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function compareRanking(firstRecord, secondRecord) {
  return (
    secondRecord.progress - firstRecord.progress ||
    (firstRecord.progress === 21
      ? (rankingTimeMs(firstRecord) ?? Number.MAX_SAFE_INTEGER) -
        (rankingTimeMs(secondRecord) ?? Number.MAX_SAFE_INTEGER)
      : 0)
  );
}

/**
 * 밀리초를 분:초.밀리초 형식으로 표시합니다.
 * @name formatClearTime
 * @function
 * @param {number} ms - 경과 시간(밀리초)
 * @returns {string} 분:초.밀리초 문자열.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function formatClearTime(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = String(Math.floor(ms / 1000) % 60).padStart(2, "0");
  const milliseconds = String(ms % 1000).padStart(3, "0");
  return minutes + ":" + seconds + "." + milliseconds;
}

/**
 * 현재 판의 결과를 닉네임별 최고 기록에 반영합니다.
 * @name saveRun
 * @function
 * @param {boolean} win - 최종 클리어 여부
 * @returns {boolean} 기존 기록 유지 또는 새 기록 저장 성공 여부.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function saveRun(win) {
  const entries = readRankings();
  const entry = {
    nickname: playerNickname,
    progress: win ? 21 : currentWave,
    job: selectedJob,
    playMs: Math.floor(elapsedPlaySeconds * 1000),
  };
  const best = entries.find(/**
   * 조건에 맞는 첫 항목을 찾기 위해 후보를 검사합니다.
   * @name saveRun_find
   * @function
   * @param {*} record - 콜백에 전달되는 현재 항목
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (record) => record.nickname === playerNickname);
  if (best) {
    const order = compareRanking(best, entry);
    if (order < 0 || (order === 0 && rankingTimeMs(best) !== null)) return true;
  }
  return writeRankings([...entries.filter(/**
   * 현재 항목을 결과 목록에 포함할지 판단합니다.
   * @name saveRun_filter
   * @function
   * @param {*} record - 콜백에 전달되는 현재 항목
   * @returns {boolean} 현재 항목의 조건 충족 여부.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (record) => record.nickname !== playerNickname), entry]);
}

/**
 * 공동 순위, 진행 기록, 시간 및 관리 버튼을 표시합니다.
 * @name showRankings
 * @function
 * @param {function(): void} back - 이전 화면으로 돌아갈 콜백
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function showRankings(back) {
  if (typeof back !== "function")
    back = /**
     * ‘showRankings’ 기능에 필요한 내부 콜백을 실행합니다.
     * @name showRankings_callback
     * @function
     * @returns {void} 반환값 없음.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    () => {
      showTitle();
      getElement("ranking").focus();
    };
  gameState = "ranking";
  resetInput();
  const entries = readRankings().sort(compareRanking);
  showOverlay(`<section class="dialog ranking-dialog" aria-labelledby="rankingHeading">
  <div class="dialog-heading"><h2 id="rankingHeading">랭킹</h2><p>이 브라우저에 저장된 닉네임별 최고 기록</p></div>
  <p id="rankingStatus" role="status"></p>
  <div class="ranking-scroll"><table id="rankingTable"><thead><tr><th scope="col">순위</th><th scope="col">닉네임</th><th scope="col">기록</th><th scope="col" class="ranking-time">시간</th><th scope="col">관리</th></tr></thead><tbody></tbody></table></div>
  <div class="actions"><button class="secondary" id="rankingBack">돌아가기</button><button class="secondary" id="rankingReset">전체 초기화</button></div>
 </section>`);
  getElement("rankingBack").onclick = back;
  getElement("rankingReset").onclick = /**
   * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name showRankings_onclick
   * @function
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => confirmRankingChange(null, back);
  if (entries.length === 0) {
    getElement("rankingTable").hidden = true;
    getElement("rankingStatus").textContent = "아직 등록된 기록이 없습니다.";
  }
  const body = getElement("rankingTable").tBodies[0];
  let rank = 0;
  entries.forEach(/**
   * 목록의 현재 항목에 준비 또는 표시 작업을 적용합니다.
   * @name showRankings_forEach
   * @function
   * @param {Object} entry - 조회할 랭킹 항목
   * @param {number} index - 목록에서의 항목 위치
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (entry, index) => {
    const previous = entries[index - 1];
    const next = entries[index + 1];
    const tiedWithPrevious = previous && compareRanking(previous, entry) === 0;
    if (!tiedWithPrevious) rank = index + 1;
    const tied = tiedWithPrevious || (next && compareRanking(entry, next) === 0);
    const row = body.insertRow();
    row.insertCell().textContent = (tied ? "공동 " : "") + rank + "위";
    row.insertCell().textContent = entry.nickname;
    const result =
      entry.progress === 21
        ? "최종 클리어"
        : Math.ceil(entry.progress / 5) + " 스테이지 · WAVE " + entry.progress;
    row.insertCell().textContent = result + " · " + JOBS[entry.job].name;
    const time = row.insertCell();
    const ms = rankingTimeMs(entry);
    time.className = "ranking-time";
    time.textContent = ms === null ? "미기록" : formatClearTime(ms);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "secondary";
    remove.textContent = "삭제";
    remove.setAttribute("aria-label", entry.nickname + " 기록 삭제");
    remove.onclick = /**
     * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
     * @name showRankings_forEach_onclick
     * @function
     * @returns {*} 표현식 실행 결과.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    () => confirmRankingChange(entry.nickname, back);
    row.insertCell().append(remove);
  });
  getElement("rankingBack").focus();
}

/**
 * 개별 삭제 또는 전체 초기화를 게임 내에서 확인받습니다.
 * @name confirmRankingChange
 * @function
 * @param {(string|null)} nickname - 삭제할 닉네임, 전체 초기화면 null
 * @param {function(): void} back - 이전 화면으로 돌아갈 콜백
 * @returns {void} 반환값 없음.
 * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
 */
function confirmRankingChange(nickname, back) {
  const reset = nickname === null;
  showOverlay(`<section class="dialog" role="alertdialog" aria-labelledby="rankingConfirmTitle" aria-describedby="rankingConfirmDetails">
  <div class="dialog-heading">
   <h2 id="rankingConfirmTitle">${reset ? "초기화하시겠습니까?" : "삭제하시겠습니까?"}</h2>
   <p id="rankingConfirmDetails"></p>
  </div>
  <div class="actions">
   <button class="secondary" id="rankingCancel">취소</button>
   <button class="primary" id="rankingConfirm">${reset ? "전체 초기화" : "삭제"}</button>
  </div>
 </section>`);
  getElement("rankingConfirmDetails").textContent = reset
    ? "저장된 랭킹 기록을 모두 삭제합니다."
    : nickname + " 님의 기록을 삭제합니다.";
  const cancel = getElement("rankingCancel");
  cancel.onclick = /**
   * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name confirmRankingChange_onclick
   * @function
   * @returns {*} 표현식 실행 결과.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => showRankings(back);
  getElement("rankingConfirm").onclick = /**
   * ‘onclick’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name confirmRankingChange_onclick_2
   * @function
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  () => {
    const remaining = reset ? [] : readRankings().filter(/**
     * 현재 항목을 결과 목록에 포함할지 판단합니다.
     * @name confirmRankingChange_onclick_2_filter
     * @function
     * @param {*} record - 콜백에 전달되는 현재 항목
     * @returns {boolean} 현재 항목의 조건 충족 여부.
     * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
     */
    (record) => record.nickname !== nickname);
    const saved = writeRankings(remaining);
    showRankings(back);
    if (!saved) getElement("rankingStatus").textContent = "기록을 삭제할 수 없습니다.";
  };
  getElement("overlay").querySelector('[role="alertdialog"]').onkeydown = /**
   * ‘onkeydown’ 화면 이벤트에 연결된 동작을 실행합니다.
   * @name confirmRankingChange_onkeydown
   * @function
   * @param {KeyboardEvent} event - 등록된 입력 이벤트
   * @returns {void} 반환값 없음.
   * 정상 입력에서 의도적으로 발생시키는 예외는 없습니다.
   */
  (event) => {
    if (event.key === "Escape") cancel.click();
  };
  cancel.focus();
}
