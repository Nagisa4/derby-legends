
"use strict";

// =====================================================
// DERBY LEGENDS
// Race Engine
// File: js/race.js
// =====================================================

const RaceSystem = (() => {

  const CLASSES = [
    { id: "debut", name: "新馬", rating: 78, prize: 7000000 },
    { id: "maiden", name: "未勝利", rating: 84, prize: 5500000 },
    { id: "oneWin", name: "1勝クラス", rating: 96, prize: 8000000 },
    { id: "twoWin", name: "2勝クラス", rating: 108, prize: 10000000 },
    { id: "threeWin", name: "3勝クラス", rating: 120, prize: 12000000 },
    { id: "g3", name: "G3", rating: 132, prize: 40000000 },
    { id: "g2", name: "G2", rating: 144, prize: 55000000 },
    { id: "g1", name: "G1", rating: 156, prize: 150000000 }
  ];

  const CLASS_ORDER = CLASSES.map(item => item.id);

  const RACE_TYPES = [
    { name: "芝1200m", surface: "turf", distance: 1200 },
    { name: "芝1600m", surface: "turf", distance: 1600 },
    { name: "芝2000m", surface: "turf", distance: 2000 },
    { name: "芝2400m", surface: "turf", distance: 2400 },
    { name: "芝2600m", surface: "turf", distance: 2600 },
    { name: "ダート1200m", surface: "dirt", distance: 1200 },
    { name: "ダート1600m", surface: "dirt", distance: 1600 },
    { name: "ダート2000m", surface: "dirt", distance: 2000 }
  ];

  function aptitudeMultiplier(grade) {
    return ({
      D: 0.88,
      C: 0.94,
      B: 1.00,
      A: 1.05,
      S: 1.10
    })[grade] || 1;
  }

  function distanceAptitude(horse, distance) {
    let key = "middle";

    if (distance <= 1400) key = "sprint";
    else if (distance <= 1800) key = "mile";
    else if (distance >= 2400) key = "long";

    return aptitudeMultiplier(horse.aptitudes[key].grade);
  }

  function getStat(horse, key) {
    return horse.abilities[key] || 0;
  }

  function getSpecialMultiplier(horse, race) {
    const ability = horse.specialAbility;

    if (!ability) return 1;

    if (ability.type === "stat") {
      return 1 + ability.bonus;
    }

    if (ability.type === "surface" &&
        ability.target === race.surface) {
      return 1 + ability.bonus;
    }

    if (ability.type === "distance") {
      if (
        ability.target === "short" &&
        race.distance <= 1600
      ) return 1 + ability.bonus;

      if (
        ability.target === "long" &&
        race.distance >= 2400
      ) return 1 + ability.bonus;
    }

    return 1;
  }

  function calculateScore(horse, race, classId) {
    const distance = race.distance;

    const weights =
      distance <= 1400
        ? { speed: 0.35, stamina: 0.08, power: 0.20, grit: 0.15, flexibility: 0.22 }
        : distance <= 1800
          ? { speed: 0.30, stamina: 0.16, power: 0.17, grit: 0.15, flexibility: 0.22 }
          : distance <= 2200
            ? { speed: 0.24, stamina: 0.24, power: 0.17, grit: 0.17, flexibility: 0.18 }
            : distance <= 2400
              ? { speed: 0.20, stamina: 0.29, power: 0.17, grit: 0.19, flexibility: 0.15 }
              : { speed: 0.17, stamina: 0.34, power: 0.16, grit: 0.20, flexibility: 0.13 };

    let score = 0;

    for (const [key, weight] of Object.entries(weights)) {
      score += getStat(horse, key) * weight;
    }

    score *= aptitudeMultiplier(horse.aptitudes[race.surface].grade);
    score *= distanceAptitude(horse, distance);
    score *= getSpecialMultiplier(horse, race);

    const classIndex = CLASS_ORDER.indexOf(classId);
    const classRating = CLASSES[classIndex]?.rating || 78;

    score += (score - classRating) * 0.10;

    const styleBonus = {
      "逃げ": distance <= 1600 ? 1.04 : 0.98,
      "先行": 1.02,
      "差し": distance >= 1600 ? 1.03 : 0.99,
      "追込": distance >= 2000 ? 1.04 : 0.97
    };

    score *= styleBonus[horse.runningStyle] || 1;

    score *= 1 - Math.min(0.25, horse.fatigue / 400);

    score *= 0.92 + Math.random() * 0.16;

    return score;
  }

  function promoteClass(horse) {
    const current = CLASS_ORDER.indexOf(
      horse.career.classId
    );

    if (current < 0) {
      horse.career.classId = "maiden";
      return;
    }

    if (current < CLASS_ORDER.length - 1) {
      horse.career.classId = CLASS_ORDER[current + 1];
    }
  }

  function demoteOrMaintain(horse) {
    if (horse.career.classId === "debut") {
      horse.career.classId = "maiden";
    }
  }

  function createRace(horse, options = {}) {
    const raceType = options.race || randomChoice(RACE_TYPES);

    const classId = horse.career.classId || "debut";
    const classData = CLASSES.find(item => item.id === classId);

    const playerScore = calculateScore(
      horse,
      raceType,
      classId
    );

    const rivals = [];

    for (let i = 0; i < 13; i++) {
      rivals.push(
        classData.rating + normalRandom() * 9
      );
    }

    const allScores = [
      { player: true, score: playerScore },
      ...rivals.map(score => ({ player: false, score }))
    ];

    allScores.sort((a, b) => b.score - a.score);

    const rank = allScores.findIndex(
      item => item.player
    ) + 1;

    const prize = rank <= 5
      ? Math.round(classData.prize * [1, 0.4, 0.25, 0.15, 0.1][rank - 1])
      : 0;

    const result = {
      name: raceType.name,
      surface: raceType.surface,
      distance: raceType.distance,
      classId,
      className: classData.name,
      rank,
      fieldSize: 14,
      score: Math.round(playerScore * 100) / 100,
      prize,
      date: FarmSystem.formatDate(horse.date)
    };

    horse.career.starts++;
    horse.career.earnings += prize;

    if (rank === 1) {
      horse.career.wins++;
      promoteClass(horse);
    } else {
      demoteOrMaintain(horse);
    }

    if (classId === "g1" && rank === 1) {
      horse.career.g1Wins++;
    }

    horse.career.races.push(result);

    if (
      !horse.career.bestRank ||
      rank < horse.career.bestRank
    ) {
      horse.career.bestRank = rank;
    }

    horse.career.debut = true;

    horse.fatigue = Math.min(
      CONFIG.FATIGUE_MAX,
      horse.fatigue + 15
    );

    return result;
  }

  function normalRandom() {
    let u = 0;
    let v = 0;

    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();

    return Math.sqrt(-2 * Math.log(u)) *
      Math.cos(2 * Math.PI * v);
  }

  function randomChoice(array) {
    return array[
      Math.floor(Math.random() * array.length)
    ];
  }

  return {
    createRace,
    calculateScore,
    CLASSES,
    RACE_TYPES
  };

})();
