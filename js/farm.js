
"use strict";

// =====================================================
// DERBY LEGENDS
// Farm System
// File: js/farm.js
// =====================================================

const FarmSystem = (() => {

  const START_DATE = { year: 1, month: 10 };

  function monthIndex(date) {
    return date.year * 12 + date.month;
  }

  function advanceDate(date) {
    date.month++;

    if (date.month > 12) {
      date.month = 1;
      date.year++;
    }
  }

  function formatDate(date) {
    return `${date.year}歳${date.month}月`;
  }

  function getGrowthStage(horse) {
    const elapsed =
      monthIndex(horse.date) -
      monthIndex(START_DATE);

    return Math.max(
      0,
      Math.min(4, Math.floor(elapsed / 4))
    );
  }

  function getGrowthMultiplier(horse) {
    return CONFIG.GROWTH_TYPES[
      horse.growthType
    ].curve[getGrowthStage(horse)];
  }

  function getResultType() {
    const roll = Math.random();
    const p = CONFIG.FARM_RESULT_PROBABILITY;

    if (roll < p.great) return "great";
    if (roll < p.great + p.success) return "success";

    return "failure";
  }

  function applyGrowth(horse, resultType) {
    if (resultType === "failure") return [];

    const setting = CONFIG.FARM_GROWTH[resultType];

    const count = randomInt(
      setting.minStats,
      setting.maxStats
    );

    const candidates = CONFIG.ABILITIES.map(
      item => item.key
    );

    shuffle(candidates);

    const selected = candidates.slice(0, count);
    const gains = [];

    for (const key of selected) {
      const base = randomInt(
        setting.minGain,
        setting.maxGain
      );

      const requested = Math.max(
        1,
        Math.round(
          base *
          getGrowthMultiplier(horse) *
          horse.innateGrowth[key]
        )
      );

      const before = horse.abilities[key];

      horse.abilities[key] = Math.min(
        horse.abilityCaps[key],
        before + requested
      );

      const actual = horse.abilities[key] - before;

      if (actual > 0) {
        gains.push(
          `${HorseSystem.getAbilityLabel(key)} +${actual}`
        );
      }
    }

    return gains;
  }

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
  }

  function calculateEntryChance(horse, date) {
    const earliest = CONFIG.EARLIEST_ENTRY;
    const profile = CONFIG.ENTRY_PROFILES[horse.growthType];

    const elapsed =
      monthIndex(date) - monthIndex(earliest);

    if (elapsed < 0) return 0;

    const distance = elapsed - profile.peakOffset;

    const timeFactor = Math.exp(
      -(distance * distance) /
      (2 * profile.spread * profile.spread)
    );

    const averageAbility =
      HorseSystem.getAbilityTotal(horse) /
      CONFIG.ABILITIES.length;

    const readiness = Math.max(
      CONFIG.ENTRY_MIN_READINESS,
      Math.min(
        CONFIG.ENTRY_MAX_READINESS,
        averageAbility / CONFIG.ENTRY_ABILITY_REFERENCE
      )
    );

    return profile.maxChance * timeFactor * readiness;
  }

  function checkEntry(horse, date) {
    const earliest = CONFIG.EARLIEST_ENTRY;

    if (monthIndex(date) < monthIndex(earliest)) {
      return false;
    }

    return Math.random() < calculateEntryChance(horse, date);
  }

  function performFarmMonth(run) {
    const horse = run.horse;

    if (run.phase !== "farm") return null;

    const actionDate = { ...horse.date };

    const resultType = getResultType();
    const gains = applyGrowth(horse, resultType);

    horse.farmTurns++;

    HorseSystem.rollMonthlyEvents(horse);

    const entered = checkEntry(horse, actionDate);

    if (entered) {
      horse.entryDate = actionDate;
      horse.date = { ...actionDate };

      run.phase = "entry";

      run.lastResult = {
        type: resultType,
        gains,
        date: formatDate(actionDate)
      };

      return { entered: true, resultType, gains };
    }

    const last = CONFIG.LAST_FARM_MONTH;

    if (
      actionDate.year === last.year &&
      actionDate.month === last.month
    ) {
      horse.date = actionDate;
      run.phase = "route";

      run.lastResult = {
        type: resultType,
        gains,
        date: formatDate(actionDate)
      };

      return { route: true, resultType, gains };
    }

    advanceDate(horse.date);

    run.lastResult = {
      type: resultType,
      gains,
      date: formatDate(horse.date)
    };

    return { entered: false, resultType, gains };
  }

  return {
    performFarmMonth,
    calculateEntryChance,
    formatDate,
    monthIndex,
    advanceDate,
    getGrowthMultiplier
  };

})();
