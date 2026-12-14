
"use strict";

// =====================================================
// DERBY LEGENDS
// Retirement System
// File: js/retirement.js
// =====================================================

const RetirementSystem = (() => {

  function createRecord(horse, reason) {
    return {
      id: horse.id,
      name: horse.name,
      rarity: horse.rarity,
      growthType: CONFIG.GROWTH_TYPES[horse.growthType].label,

      destination: reason,

      finalDate: FarmSystem.formatDate(horse.date),

      abilities: { ...horse.abilities },
      abilityCaps: { ...horse.abilityCaps },

      mutation: horse.mutation,

      specialAbility: horse.specialAbility
        ? horse.specialAbility.name
        : null,

      aptitudes: JSON.parse(
        JSON.stringify(horse.aptitudes)
      ),

      runningStyle: horse.runningStyle,

      starts: horse.career.starts,
      wins: horse.career.wins,
      g1Wins: horse.career.g1Wins,
      earnings: horse.career.earnings,
      bestRank: horse.career.bestRank,

      races: [...horse.career.races],

      retiredAt: new Date().toISOString()
    };
  }

  function retire(run, reason = "引退") {
    if (!run || !run.horse) return null;

    const record = createRecord(
      run.horse,
      reason
    );

    run.horse.finished = true;

    return record;
  }

  return {
    createRecord,
    retire
  };

})();
