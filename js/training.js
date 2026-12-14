
"use strict";

// =====================================================
// DERBY LEGENDS
// Training System
// File: js/training.js
// =====================================================

const TrainingSystem = (() => {

  function prepareMonth(run) {
    if (run.pendingTrainingEvent !== null) return;

    const event =
      Math.random() <
      CONFIG.TRAINING_CHOICE_EVENT_CHANCE;

    run.pendingTrainingEvent = event;

    if (event) {
      const keys = Object.keys(CONFIG.TRAINING_MENU);
      shuffle(keys);
      run.pendingTrainingChoices = keys.slice(0, 3);
    } else {
      run.pendingTrainingChoices = null;
    }
  }

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  function getGrowthMultiplier(horse) {
    const elapsed =
      FarmSystem.monthIndex(horse.date) -
      FarmSystem.monthIndex(horse.entryDate);

    const stage = Math.max(
      0,
      Math.min(4, Math.floor(elapsed / 4))
    );

    return CONFIG.GROWTH_TYPES[
      horse.growthType
    ].curve[stage];
  }

  function applyGain(horse, key, requested) {
    const before = horse.abilities[key];
    const cap = horse.abilityCaps[key];

    const actual = Math.min(
      requested,
      Math.max(0, cap - before)
    );

    horse.abilities[key] += actual;

    const overflow = Math.min(
      CONFIG.TRAINING_OVERFLOW_MAX,
      Math.max(0, requested - actual)
    );

    const transferred = [];

    for (let i = 0; i < overflow; i++) {
      if (Math.random() >= CONFIG.TRAINING_OVERFLOW_CHANCE) {
        continue;
      }

      const candidates = CONFIG.ABILITIES.filter(
        item =>
          item.key !== key &&
          horse.abilities[item.key] < horse.abilityCaps[item.key]
      );

      if (!candidates.length) break;

      const target = candidates[
        Math.floor(Math.random() * candidates.length)
      ];

      horse.abilities[target.key]++;
      transferred.push(target.key);
    }

    return { actual, transferred };
  }

  function perform(run, menuKey) {
    if (run.phase !== "training") return null;

    const horse = run.horse;
    const menu = CONFIG.TRAINING_MENU[menuKey];

    if (!menu) return null;

    const p = CONFIG.TRAINING_RESULT_PROBABILITY;
    const roll = Math.random();

    let resultType = "failure";

    if (roll < p.great) {
      resultType = "great";
    } else if (roll < p.great + p.success) {
      resultType = "success";
    }

    const multiplier =
      CONFIG.TRAINING_RESULT_MULTIPLIER[resultType];

    const fatiguePenalty =
      horse.fatigue >= CONFIG.TRAINING_FATIGUE_THRESHOLD
        ? CONFIG.TRAINING_FATIGUE_PENALTY
        : 1;

    const growthCurve = getGrowthMultiplier(horse);

    const gains = [];
    const transferred = [];

    if (resultType !== "failure") {
      for (const target of [
        { key: menu.main, range: menu.mainGain },
        { key: menu.sub, range: menu.subGain }
      ]) {
        const base = randomInt(
          target.range[0],
          target.range[1]
        );

        const requested = Math.max(
          1,
          Math.round(
            base *
            multiplier *
            fatiguePenalty *
            growthCurve *
            horse.innateGrowth[target.key]
          )
        );

        const applied = applyGain(
          horse,
          target.key,
          requested
        );

        if (applied.actual > 0) {
          gains.push(
            `${HorseSystem.getAbilityLabel(target.key)} +${applied.actual}`
          );
        }

        transferred.push(...applied.transferred);
      }
    }

    let fatigueGain = randomInt(
      menu.fatigueMin,
      menu.fatigueMax
    );

    if (resultType === "failure") {
      fatigueGain += randomInt(2, 5);
    }

    horse.fatigue = Math.min(
      CONFIG.FATIGUE_MAX,
      horse.fatigue + fatigueGain
    );

    horse.stableMonths++;

    FarmSystem.advanceDate(horse.date);

    HorseSystem.rollMonthlyEvents(horse);

    run.lastTrainingResult = {
      type: resultType,
      menu: menu.label,
      gains,
      transferred,
      fatigueGain
    };

    run.pendingTrainingEvent = null;
    run.pendingTrainingChoices = null;

    if (horse.stableMonths >= CONFIG.STABLE_TRAINING_MONTHS) {
      run.phase = "debut";
    } else {
      prepareMonth(run);
    }

    return run.lastTrainingResult;
  }

  function performRandom(run) {
    const keys = Object.keys(CONFIG.TRAINING_MENU);
    return perform(
      run,
      keys[Math.floor(Math.random() * keys.length)]
    );
  }

  function rest(horse) {
    const recovery = randomInt(
      CONFIG.REST_RECOVERY_MIN,
      CONFIG.REST_RECOVERY_MAX
    );

    horse.fatigue = Math.max(
      0,
      horse.fatigue - recovery
    );

    return recovery;
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  return {
    prepareMonth,
    perform,
    performRandom,
    rest,
    getGrowthMultiplier
  };

})();
