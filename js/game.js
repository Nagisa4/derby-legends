
"use strict";

// =====================================================
// DERBY LEGENDS
// Main Game Controller
// File: js/game.js
// =====================================================

const $ = id => document.getElementById(id);

const STATE = {
  currentRun: null,
  history: []
};

function randomInt(min, max) {
  return Math.floor(
    Math.random() * (max - min + 1)
  ) + min;
}

// =====================================================
// 画面
// =====================================================

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.add("hidden");
  });

  $(id).classList.remove("hidden");

  $("headerStatus").textContent =
    id === "gameScreen"
      ? "IN GAME"
      : id === "recordsScreen"
        ? "RECORDS"
        : "NEW GAME";
}

// =====================================================
// 画面拡張
// =====================================================

function ensureExtraPanels() {
  const gameScreen = $("gameScreen");

  if (!$("careerPanel")) {
    const panel = document.createElement("section");
    panel.id = "careerPanel";
    panel.className = "panel hidden";

    panel.innerHTML = `
      <p class="eyebrow">CAREER</p>
      <h3>競走生活</h3>
      <div id="careerStatus"></div>
      <div id="careerResult"></div>
      <button id="careerNextButton" class="primary-button full">
        翌月へ進む
      </button>
      <button id="careerRestButton" class="secondary-button full">
        休養する
      </button>
    `;

    gameScreen.insertBefore(
      panel,
      $("backToTitleButton")
    );
  }

  if (!$("retirementPanel")) {
    const panel = document.createElement("section");
    panel.id = "retirementPanel";
    panel.className = "panel hidden";

    panel.innerHTML = `
      <p class="eyebrow">RETIREMENT</p>
      <h3>競走生活を終える</h3>
      <p class="panel-copy">この馬の競走生活を終了します。</p>
      <button id="retirementButton" class="primary-button full">
        引退して記録する
      </button>
    `;

    gameScreen.insertBefore(
      panel,
      $("backToTitleButton")
    );
  }

  if (!$("careerHistoryPanel")) {
    const panel = document.createElement("section");
    panel.id = "careerHistoryPanel";
    panel.className = "panel hidden";

    panel.innerHTML = `
      <p class="eyebrow">RACE HISTORY</p>
      <h3>競走成績</h3>
      <div id="raceHistoryList"></div>
    `;

    gameScreen.insertBefore(
      panel,
      $("backToTitleButton")
    );
  }

  if (!$("backupButton")) {
    const button = document.createElement("button");
    button.id = "backupButton";
    button.className = "secondary-button full";
    button.textContent = "セーブデータをバックアップ";

    $("gameScreen").appendChild(button);
  }

  if (!$("restoreInput")) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.id = "restoreInput";
    input.className = "hidden";

    $("gameScreen").appendChild(input);
  }

  if (!$("restoreButton")) {
    const button = document.createElement("button");
    button.id = "restoreButton";
    button.className = "secondary-button full";
    button.textContent = "バックアップから復元";

    $("gameScreen").appendChild(button);
  }
}

// =====================================================
// 馬情報表示
// =====================================================

function renderAbilityList(horse) {
  const list = $("abilityList");

  list.replaceChildren();

  CONFIG.ABILITIES.forEach(ability => {
    const key = ability.key;

    const item = document.createElement("div");
    item.className = "ability-item";

    const name = document.createElement("div");
    name.className = "ability-name";
    name.textContent = ability.label;

    const value = document.createElement("div");
    value.className = "ability-value";
    value.textContent = horse.abilities[key];

    const cap = document.createElement("div");
    cap.className = "ability-cap";
    cap.textContent = `/ ${horse.abilityCaps[key]}`;

    const bar = document.createElement("div");
    bar.className = "ability-bar";

    const fill = document.createElement("div");
    fill.className = "ability-bar-fill";

    fill.style.width =
      `${Math.min(100, horse.abilities[key] / horse.abilityCaps[key] * 100)}%`;

    bar.appendChild(fill);

    item.append(name, value, cap, bar);
    list.appendChild(item);
  });
}

function renderHorseMeta(horse) {
  $("horseName").textContent = horse.name;
  $("rarityLabel").textContent = "★".repeat(horse.rarity);

  $("growthLabel").textContent =
    `成長：${CONFIG.GROWTH_TYPES[horse.growthType].label}`;

  $("mutationLabel").textContent =
    `突然変異：${horse.mutation ? "あり" : "なし"}`;

  $("fatigueLabel").textContent =
    `疲労：${horse.fatigue}`;

  $("farmTurnLabel").textContent =
    `育成 ${horse.farmTurns}か月目`;

  renderAbilityList(horse);

  const special = horse.specialAbility
    ? `特殊能力：${horse.specialAbility.name}`
    : "特殊能力：なし";

  const aptitude = Object.entries(horse.aptitudes)
    .map(([key, value]) => `${key.toUpperCase()} ${value.grade}`)
    .join(" / ");

  $("commentBox").textContent =
    `${horse.comments[0] || ""} ${special} / ${aptitude}`;
}

// =====================================================
// 結果表示
// =====================================================

function renderFarmResult(result) {
  const box = $("farmResultBox");

  if (!result) {
    box.classList.add("hidden");
    return;
  }

  box.classList.remove("hidden", "great", "success", "failure");
  box.classList.add(result.type);
  box.replaceChildren();

  const title = document.createElement("strong");

  title.textContent = ({
    great: "育成大成功！",
    success: "育成成功",
    failure: "育成失敗"
  })[result.type];

  const gains = document.createElement("span");
  gains.className = "result-gain";
  gains.textContent = result.gains.length
    ? result.gains.join(" / ")
    : "能力上昇なし";

  const date = document.createElement("span");
  date.className = "result-date";
  date.textContent = result.date
    ? `次の年月：${result.date}`
    : "";

  box.append(title, gains, date);
}

function renderTrainingResult(result) {
  const box = $("trainingResultBox");

  if (!result) {
    box.classList.add("hidden");
    return;
  }

  box.classList.remove("hidden", "great", "success", "failure");
  box.classList.add(result.type);
  box.replaceChildren();

  const title = document.createElement("strong");

  title.textContent = ({
    great: "調教大成功！",
    success: "調教成功",
    failure: "調教失敗"
  })[result.type];

  const menu = document.createElement("span");
  menu.className = "result-gain";
  menu.textContent = `調教：${result.menu}`;

  const gains = document.createElement("span");
  gains.className = "result-gain";
  gains.textContent = result.gains.length
    ? result.gains.join(" / ")
    : "能力上昇なし";

  const fatigue = document.createElement("span");
  fatigue.className = "result-date";
  fatigue.textContent = `疲労 +${result.fatigueGain}`;

  box.append(title, menu, gains, fatigue);
}

// =====================================================
// フェーズ表示
// =====================================================

function renderGame() {
  const run = STATE.currentRun;

  if (!run) return;

  const horse = run.horse;

  const phaseNames = {
    farm: "育成牧場",
    entry: "入厩決定",
    training: "トレセン調教",
    debut: "デビュー可能",
    route: "進路選択",
    career: "競走生活",
    retirement: "引退"
  };

  $("phaseTitle").textContent =
    phaseNames[run.phase] || "育成";

  $("dateLabel").textContent =
    FarmSystem.formatDate(horse.date);

  renderHorseMeta(horse);

  const panels = [
    "farmPanel",
    "entryPanel",
    "trainingPanel",
    "debutPanel",
    "routePanel",
    "racePanel",
    "careerPanel",
    "retirementPanel",
    "careerHistoryPanel"
  ];

  panels.forEach(id => {
    $(id)?.classList.add("hidden");
  });

  const phasePanel = {
    farm: "farmPanel",
    entry: "entryPanel",
    training: "trainingPanel",
    debut: "debutPanel",
    route: "routePanel",
    career: "careerPanel",
    retirement: "retirementPanel"
  };

  $(phasePanel[run.phase])?.classList.remove("hidden");

  $("farmButton").disabled = run.phase !== "farm";

  if (run.phase === "farm") {
    renderFarmResult(run.lastResult);
  }

  if (run.phase === "entry") {
    $("entryMessage").textContent =
      `${horse.name}は${FarmSystem.formatDate(horse.entryDate)}に入厩しました。`;
  }

  if (run.phase === "training") {
    $("stableMonthLabel").textContent =
      `入厩${horse.stableMonths + 1}か月目`;

    $("trainingFatigue").textContent =
      `${horse.fatigue} / ${CONFIG.FATIGUE_MAX}`;

    const isChoice = run.pendingTrainingEvent === true;

    $("trainingDescription").textContent = isChoice
      ? "特別な調教機会です。好きなメニューを選択してください。"
      : "今月の調教を実施してください。";

    $("trainingChoiceArea").classList.toggle("hidden", !isChoice);
    $("trainingNormalArea").classList.toggle("hidden", isChoice);

    const list = $("trainingChoiceList");
    list.replaceChildren();

    if (isChoice) {
      run.pendingTrainingChoices.forEach(key => {
        const menu = CONFIG.TRAINING_MENU[key];

        const button = document.createElement("button");
        button.className = "training-choice-button";

        const title = document.createElement("strong");
        title.textContent = menu.label;

        const detail = document.createElement("span");
        detail.textContent =
          `${HorseSystem.getAbilityLabel(menu.main)} / ${HorseSystem.getAbilityLabel(menu.sub)}`;

        button.append(title, detail);

        button.addEventListener("click", () => {
          const result = TrainingSystem.perform(run, key);
          renderGame();
          SaveSystem.save();
        });

        list.appendChild(button);
      });
    }

    renderTrainingResult(run.lastTrainingResult);
  }

  if (run.phase === "debut") {
    $("debutMessage").textContent =
      `${horse.name}は調教を${horse.stableMonths}か月消化しました。デビュー戦へ進めます。`;
  }

  if (run.phase === "career") {
    renderCareerPanel(run);
  }

  if (run.phase === "retirement") {
    renderRetirementPanel(run);
  }
}

// =====================================================
// 競走生活表示
// =====================================================

function renderCareerPanel(run) {
  const horse = run.horse;

  $("careerStatus").textContent =
    `${FarmSystem.formatDate(horse.date)} / ${horse.career.region === "central" ? "中央競馬" : "地方競馬"} / ${horse.career.className}`;

  const result = run.lastRaceResult;

  const box = $("careerResult");
  box.replaceChildren();

  if (result) {
    const text = document.createElement("p");

    text.textContent =
      `${result.name}：${result.rank}着 / 獲得賞金 ${RecordsSystem.formatMoney(result.prize)}`;

    box.appendChild(text);
  }

  const history = $("raceHistoryList");
  history.replaceChildren();

  horse.career.races.slice().reverse().slice(0, 10).forEach(race => {
    const item = document.createElement("div");
    item.className = "record-item";
    item.textContent =
      `${race.date} ${race.name} ${race.rank}着`;
    history.appendChild(item);
  });

  $("careerHistoryPanel").classList.remove("hidden");
}

// =====================================================
// 引退表示
// =====================================================

function renderRetirementPanel(run) {
  const horse = run.horse;

  $("retirementPanel").querySelector(".panel-copy").textContent =
    `${horse.name}の競走生活が終了しました。${horse.career.starts}戦${horse.career.wins}勝、G1 ${horse.career.g1Wins}勝。獲得賞金 ${RecordsSystem.formatMoney(horse.career.earnings)}。`;
}

// =====================================================
// ゲーム開始
// =====================================================

function startNewGame() {
  if (
    STATE.currentRun &&
    !confirm("現在の育成データを終了して新しいゲームを開始しますか？")
  ) {
    return;
  }

  const horse = HorseSystem.createHorse();

  STATE.currentRun = {
    phase: "farm",
    horse,

    pendingTrainingEvent: null,
    pendingTrainingChoices: null,

    lastResult: null,
    lastTrainingResult: null,
    lastRaceResult: null
  };

  SaveSystem.save();

  showScreen("gameScreen");
  renderGame();
}

function continueGame() {
  if (!STATE.currentRun) return;

  showScreen("gameScreen");
  renderGame();
}

// =====================================================
// 引退確定
// =====================================================

function finishRetirement(reason) {
  const record = RetirementSystem.retire(
    STATE.currentRun,
    reason
  );

  if (!record) return;

  STATE.history.unshift(record);
  STATE.history = STATE.history.slice(0, 100);

  STATE.currentRun = null;

  SaveSystem.save();
  RecordsSystem.renderRecords();

  showScreen("titleScreen");
}

// =====================================================
// イベント登録
// =====================================================

function bindEvents() {
  $("newGameButton").addEventListener("click", startNewGame);
  $("continueButton").addEventListener("click", continueGame);

  $("recordsButton").addEventListener("click", () => {
    RecordsSystem.renderRecords();
    showScreen("recordsScreen");
  });

  $("recordsBackButton").addEventListener("click", () => {
    showScreen("titleScreen");
  });

  $("farmButton").addEventListener("click", () => {
    const run = STATE.currentRun;

    if (!run || run.phase !== "farm") return;

    FarmSystem.performFarmMonth(run);

    SaveSystem.save();
    renderGame();
  });

  $("entryContinueButton").addEventListener("click", () => {
    const run = STATE.currentRun;

    run.phase = "training";
    run.horse.stableMonths = 0;

    TrainingSystem.prepareMonth(run);

    SaveSystem.save();
    renderGame();
  });

  $("trainingButton").addEventListener("click", () => {
    const run = STATE.currentRun;

    if (!run || run.phase !== "training") return;
    if (run.pendingTrainingEvent) return;

    TrainingSystem.performRandom(run);

    SaveSystem.save();
    renderGame();
  });

  $("debutButton").addEventListener("click", () => {
    const run = STATE.currentRun;

    if (!run || run.phase !== "debut") return;

    run.phase = "race";

    const result = RaceSystem.createRace(
      run.horse,
      {
        race: {
          name: "新馬戦",
          surface: "turf",
          distance: 1600
        }
      }
    );

    run.lastRaceResult = result;
    run.phase = "career";

    CareerSystem.startCentralCareer(run);

    run.horse.career.races[0] = result;

    SaveSystem.save();
    renderGame();
  });

  $("continueTrainingButton").addEventListener("click", () => {
    const run = STATE.currentRun;

    if (!run || run.phase !== "debut") return;

    run.phase = "training";
    run.pendingTrainingEvent = null;
    run.pendingTrainingChoices = null;

    TrainingSystem.prepareMonth(run);

    SaveSystem.save();
    renderGame();
  });

  $("localRouteButton").addEventListener("click", () => {
    if (!confirm("地方競馬へ進みますか？")) return;

    CareerSystem.startLocalCareer(STATE.currentRun);

    SaveSystem.save();
    renderGame();
  });

  $("retireButton").addEventListener("click", () => {
    if (!confirm("この馬を引退させますか？")) return;

    finishRetirement("引退");
  });

  $("careerNextButton").addEventListener("click", () => {
    const run = STATE.currentRun;

    if (!run || run.phase !== "career") return;

    CareerSystem.processMonth(run);

    SaveSystem.save();
    renderGame();
  });

  $("careerRestButton").addEventListener("click", () => {
    const run = STATE.currentRun;

    if (!run || run.phase !== "career") return;

    const recovery = TrainingSystem.rest(run.horse);

    run.lastRaceResult = null;
    run.horse.comments.unshift(
      `休養を取り、疲労が${recovery}回復しました。`
    );

    FarmSystem.advanceDate(run.horse.date);

    SaveSystem.save();
    renderGame();
  });

  $("retirementButton").addEventListener("click", () => {
    if (!confirm("引退して生涯記録を保存しますか？")) return;

    finishRetirement("競走生活終了");
  });

  $("backToTitleButton").addEventListener("click", () => {
    if (!confirm("タイトルへ戻りますか？")) return;

    SaveSystem.save();
    showScreen("titleScreen");
  });

  $("backupButton").addEventListener("click", () => {
    SaveSystem.exportData();
  });

  $("restoreButton").addEventListener("click", () => {
    $("restoreInput").click();
  });

  $("restoreInput").addEventListener("change", async event => {
    const file = event.target.files[0];

    if (!file) return;

    try {
      if (!confirm("現在のデータをバックアップデータで上書きしますか？")) {
        event.target.value = "";
        return;
      }

      await SaveSystem.importData(file);

      alert("セーブデータを復元しました。");
      location.reload();
    } catch (error) {
      alert(error.message);
    }
  });
}

// =====================================================
// 初期化
// =====================================================

function initGame() {
  ensureExtraPanels();

  SaveSystem.loadHistory();
  SaveSystem.load();

  SaveSystem.updateContinueButton();

  bindEvents();

  showScreen("titleScreen");
  RecordsSystem.renderRecords();
}

document.addEventListener("DOMContentLoaded", initGame);
