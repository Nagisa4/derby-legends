
"use strict";

// =====================================================
// DERBY LEGENDS
// Career System
// File: js/career.js
// =====================================================

const CareerSystem = (() => {

  function startCentralCareer(run) {
    const horse = run.horse;

    horse.career.region = "central";
    horse.career.classId = "debut";

    run.phase = "career";
    run.lastRaceResult = null;

    horse.comments.unshift(
      "中央競馬での競走生活が始まります。"
    );
  }

  function startLocalCareer(run) {
    const horse = run.horse;

    horse.career.region = "local";
    horse.career.classId = "local";

    run.phase = "career";
    run.lastRaceResult = null;

    horse.comments.unshift(
      "地方競馬で新たな競走生活が始まります。"
    );
  }

  function shouldRace(horse) {
    if (horse.career.region === "local") {
      return Math.random() < 0.48;
    }

    return Math.random() < 0.55;
  }

  function processMonth(run) {
    const horse = run.horse;

    if (run.phase !== "career") return null;

    const result = {
      race: null,
      retired: false,
      rested: false
    };

    if (shouldRace(horse) && horse.fatigue < 90) {
      const race = RaceSystem.createRace(horse);

      run.lastRaceResult = race;
      result.race = race;
    } else {
      const recovery = TrainingSystem.rest(horse);
      result.rested = true;
      result.recovery = recovery;
    }

    HorseSystem.rollMonthlyEvents(horse);

    FarmSystem.advanceDate(horse.date);

    const lastRaceDate = { year: 5, month: 12 };

    if (
      horse.date.year > lastRaceDate.year ||
      (
        horse.date.year === lastRaceDate.year &&
        horse.date.month > lastRaceDate.month
      )
    ) {
      run.phase = "retirement";
      result.retired = true;
    }

    return result;
  }

  function processLocalMonth(run) {
    return processMonth(run);
  }

  function getCareerSummary(horse) {
    return {
      starts: horse.career.starts,
      wins: horse.career.wins,
      g1Wins: horse.career.g1Wins,
      earnings: horse.career.earnings,
      bestRank: horse.career.bestRank,
      races: horse.career.races
    };
  }

  return {
    startCentralCareer,
    startLocalCareer,
    processMonth,
    processLocalMonth,
    getCareerSummary
  };

})();
