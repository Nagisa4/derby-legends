
"use strict";

// =====================================================
// DERBY LEGENDS
// Horse System
// File: js/horse.js
// =====================================================

const HorseSystem = (() => {

  const SPECIAL_ABILITIES = [
    { id: "speed", name: "瞬発力強化", type: "stat", target: "speed", bonus: 0.035 },
    { id: "stamina", name: "スタミナ強化", type: "stat", target: "stamina", bonus: 0.035 },
    { id: "power", name: "パワー強化", type: "stat", target: "power", bonus: 0.035 },
    { id: "grit", name: "勝負根性", type: "stat", target: "grit", bonus: 0.035 },
    { id: "flexibility", name: "柔軟性強化", type: "stat", target: "flexibility", bonus: 0.035 },
    { id: "turf", name: "芝巧者", type: "surface", target: "turf", bonus: 0.035 },
    { id: "dirt", name: "ダート巧者", type: "surface", target: "dirt", bonus: 0.035 },
    { id: "short", name: "短距離適性", type: "distance", target: "short", bonus: 0.035 },
    { id: "long", name: "長距離適性", type: "distance", target: "long", bonus: 0.035 },
    { id: "consistency", name: "安定感", type: "consistency", target: "all", bonus: 0.035 }
  ];

  const APTITUDE_GRADES = [
    { grade: "D", probability: 0.10, multiplier: 0.88 },
    { grade: "C", probability: 0.20, multiplier: 0.94 },
    { grade: "B", probability: 0.40, multiplier: 1.00 },
    { grade: "A", probability: 0.22, multiplier: 1.05 },
    { grade: "S", probability: 0.08, multiplier: 1.10 }
  ];

  const randomInt = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  const randomChoice = array =>
    array[randomInt(0, array.length - 1)];

  function weightedChoice(items) {
    let roll = Math.random();

    for (const item of items) {
      roll -= item.probability;
      if (roll <= 0) return item;
    }

    return items[items.length - 1];
  }

  function createAptitudes() {
    const keys = [
      "turf",
      "dirt",
      "sprint",
      "mile",
      "middle",
      "long"
    ];

    const result = {};

    for (const key of keys) {
      result[key] = weightedChoice(APTITUDE_GRADES);
    }

    return result;
  }

  function createHorseName() {
    const first = [
      "グラン", "ルミナス", "ベル", "ノーブル",
      "アル", "ヴェル", "エトワール", "レガリア",
      "フォルテ", "ミスト", "アストラ", "セレス"
    ];

    const second = [
      "スター", "ブレイブ", "ハート", "ロード",
      "ウィング", "フレア", "クラウン", "ソウル",
      "アーク", "ドリーム", "レガシー", "フォース"
    ];

    return randomChoice(first) + randomChoice(second);
  }

  function createHorse() {
    const rarityData = weightedChoice(CONFIG.RARITIES);
    const abilities = {};
    const abilityCaps = {};
    const innateGrowth = {};

    for (const ability of CONFIG.ABILITIES) {
      const key = ability.key;

      abilities[key] = Math.max(
        1,
        rarityData.initial +
        randomInt(-rarityData.spread, rarityData.spread)
      );

      abilityCaps[key] = Math.min(
        CONFIG.MAX_ABILITY,
        rarityData.cap + randomInt(-12, 12)
      );

      innateGrowth[key] = randomInt(80, 120) / 100;
    }

    const growthType = randomChoice(
      Object.keys(CONFIG.GROWTH_TYPES)
    );

    const horse = {
      id: `horse_${Date.now()}_${randomInt(1000, 9999)}`,
      name: createHorseName(),

      rarity: rarityData.rarity,
      growthType,

      abilities,
      abilityCaps,
      innateGrowth,

      aptitudes: createAptitudes(),
      runningStyle: randomChoice([
        "逃げ", "先行", "差し", "追込"
      ]),

      specialAbility: null,
      mutation: false,

      date: { year: 1, month: 10 },
      entryDate: null,

      fatigue: 0,
      farmTurns: 0,
      stableMonths: 0,

      career: {
        region: "farm",
        className: "未デビュー",
        debut: false,
        races: [],
        starts: 0,
        wins: 0,
        g1Wins: 0,
        earnings: 0,
        bestRank: null
      },

      comments: [
        "新しい競走馬が誕生しました。これから育成が始まります。"
      ],

      finished: false
    };

    if (Math.random() < CONFIG.MUTATION.birthChance) {
      applyMutation(horse);
    }

    return horse;
  }

  function applyMutation(horse) {
    if (horse.mutation) return false;

    horse.mutation = true;

    for (const ability of CONFIG.ABILITIES) {
      const key = ability.key;

      horse.abilities[key] = Math.min(
        CONFIG.MAX_ABILITY,
        horse.abilities[key] +
        randomInt(
          CONFIG.MUTATION.abilityBonusMin,
          CONFIG.MUTATION.abilityBonusMax
        )
      );

      horse.abilityCaps[key] = Math.min(
        CONFIG.MAX_ABILITY,
        horse.abilityCaps[key] +
        CONFIG.MUTATION.capBonus
      );
    }

    horse.comments.unshift(
      "突然変異が発生！全能力と成長上限が大きく向上しました。"
    );

    horse.comments = horse.comments.slice(0, 5);

    return true;
  }

  function rollMonthlyEvents(horse) {
    if (!horse.mutation &&
        Math.random() < CONFIG.MUTATION.monthlyChance) {
      applyMutation(horse);
    }

    if (
      horse.specialAbility === null &&
      Math.random() < 0.001
    ) {
      assignSpecialAbility(horse);
    }
  }

  function assignSpecialAbility(horse) {
    if (horse.specialAbility) return false;

    const candidates = [...SPECIAL_ABILITIES];

    const aptitude = horse.aptitudes;

    candidates.sort((a, b) => {
      return aptitudeScore(b, horse) - aptitudeScore(a, horse);
    });

    const top = candidates.slice(0, 5);

    horse.specialAbility = randomChoice(top);

    horse.comments.unshift(
      `特殊能力「${horse.specialAbility.name}」を獲得しました！`
    );

    horse.comments = horse.comments.slice(0, 5);

    return true;
  }

  function aptitudeScore(ability, horse) {
    if (ability.type === "stat") {
      return horse.abilities[ability.target];
    }

    if (ability.target === "turf") {
      return gradeValue(horse.aptitudes.turf.grade);
    }

    if (ability.target === "dirt") {
      return gradeValue(horse.aptitudes.dirt.grade);
    }

    if (ability.target === "short") {
      return gradeValue(horse.aptitudes.sprint.grade);
    }

    if (ability.target === "long") {
      return gradeValue(horse.aptitudes.long.grade);
    }

    return 50;
  }

  function gradeValue(grade) {
    return ({ D: 1, C: 2, B: 3, A: 4, S: 5 })[grade] || 3;
  }

  function getAbilityTotal(horse) {
    return CONFIG.ABILITIES.reduce(
      (sum, item) => sum + horse.abilities[item.key],
      0
    );
  }

  function getAbilityLabel(key) {
    return CONFIG.ABILITIES.find(
      item => item.key === key
    )?.label || key;
  }

  return {
    createHorse,
    applyMutation,
    rollMonthlyEvents,
    assignSpecialAbility,
    getAbilityTotal,
    getAbilityLabel,
    SPECIAL_ABILITIES,
    gradeValue
  };

})();
