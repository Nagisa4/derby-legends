"use strict";

const CONFIG = {

  // =====================================================
  // 基本設定
  // =====================================================

  GAME_TITLE: "DERBY LEGENDS",

  STORAGE_KEY: "derby_legends_save_v1",
  HISTORY_KEY: "derby_legends_history_v1",

  ABILITIES: [
    { key: "speed", label: "スピード" },
    { key: "stamina", label: "スタミナ" },
    { key: "power", label: "パワー" },
    { key: "grit", label: "根性" },
    { key: "flexibility", label: "柔軟性" }
  ],

  // =====================================================
  // レアリティ
  // =====================================================

  RARITIES: [
    { rarity: 1, probability: 0.40, initial: 30, spread: 12, cap: 160 },
    { rarity: 2, probability: 0.30, initial: 37, spread: 12, cap: 185 },
    { rarity: 3, probability: 0.20, initial: 44, spread: 13, cap: 210 },
    { rarity: 4, probability: 0.08, initial: 52, spread: 14, cap: 240 },
    { rarity: 5, probability: 0.02, initial: 60, spread: 15, cap: 270 }
  ],

  MAX_ABILITY: 300,

  // =====================================================
  // 成長タイプ
  // =====================================================

  GROWTH_TYPES: {
    early: {
      label: "早熟",
      curve: [1.35, 1.20, 0.90, 0.65, 0.40]
    },

    normal: {
      label: "普通",
      curve: [0.95, 1.05, 1.10, 1.00, 0.80]
    },

    sustained: {
      label: "持続",
      curve: [0.75, 0.95, 1.10, 1.10, 0.95]
    },

    late: {
      label: "晩成",
      curve: [0.45, 0.65, 0.90, 1.25, 1.45]
    }
  },

  // =====================================================
  // 突然変異
  // =====================================================

  MUTATION: {
    birthChance: 0.001,
    monthlyChance: 0.001,
    capBonus: 30,
    abilityBonusMin: 5,
    abilityBonusMax: 12
  },

  // =====================================================
  // 牧場育成
  // =====================================================

  FARM_RESULT_PROBABILITY: {
    great: 0.15,
    success: 0.70,
    failure: 0.15
  },

  FARM_GROWTH: {
    success: {
      minStats: 3,
      maxStats: 4,
      minGain: 5,
      maxGain: 9
    },

    great: {
      minStats: 4,
      maxStats: 5,
      minGain: 9,
      maxGain: 14
    }
  },

  // =====================================================
  // 入厩判定
  // =====================================================

  EARLIEST_ENTRY: {
    year: 2,
    month: 4
  },

  LAST_FARM_MONTH: {
    year: 3,
    month: 9
  },

  ENTRY_PROFILES: {
    early: {
      peakOffset: 2,
      spread: 2.4,
      maxChance: 0.42
    },

    normal: {
      peakOffset: 8,
      spread: 3.0,
      maxChance: 0.36
    },

    sustained: {
      peakOffset: 10,
      spread: 5.0,
      maxChance: 0.25
    },

    late: {
      peakOffset: 12,
      spread: 2.8,
      maxChance: 0.40
    }
  },

  ENTRY_ABILITY_REFERENCE: 100,
  ENTRY_MIN_READINESS: 0.35,
  ENTRY_MAX_READINESS: 1.15,

  // =====================================================
  // トレセン調教
  // =====================================================

  TRAINING_CHOICE_EVENT_CHANCE: 0.10,

  TRAINING_MENU: {
    uphill: {
      label: "坂路調教",
      main: "speed",
      sub: "power",
      fatigueMin: 12,
      fatigueMax: 20,
      mainGain: [3, 7],
      subGain: [1, 3]
    },

    wood: {
      label: "ウッドチップ調教",
      main: "speed",
      sub: "flexibility",
      fatigueMin: 8,
      fatigueMax: 15,
      mainGain: [3, 7],
      subGain: [1, 3]
    },

    dirt: {
      label: "ダート調教",
      main: "power",
      sub: "grit",
      fatigueMin: 12,
      fatigueMax: 20,
      mainGain: [3, 7],
      subGain: [1, 3]
    },

    pool: {
      label: "プール調教",
      main: "stamina",
      sub: "flexibility",
      fatigueMin: 3,
      fatigueMax: 8,
      mainGain: [3, 7],
      subGain: [1, 3]
    },

    pairing: {
      label: "併せ馬調教",
      main: "grit",
      sub: "speed",
      fatigueMin: 8,
      fatigueMax: 15,
      mainGain: [3, 7],
      subGain: [1, 3]
    },

    form: {
      label: "フォーム調整",
      main: "flexibility",
      sub: "stamina",
      fatigueMin: 3,
      fatigueMax: 8,
      mainGain: [3, 7],
      subGain: [1, 3]
    }
  },

  TRAINING_RESULT_PROBABILITY: {
    great: 0.15,
    success: 0.70,
    failure: 0.15
  },

  TRAINING_RESULT_MULTIPLIER: {
    great: 1.6,
    success: 1.0,
    failure: 0
  },

  TRAINING_OVERFLOW_CHANCE: 0.20,
  TRAINING_OVERFLOW_MAX: 2,

  STABLE_TRAINING_MONTHS: 2,
  STABLE_DEBUT_MONTH: 3,

  TRAINING_FATIGUE_THRESHOLD: 70,
  TRAINING_FATIGUE_PENALTY: 0.75,
  FATIGUE_MAX: 100,

  // =====================================================
  // 疲労回復
  // =====================================================

  REST_RECOVERY_MIN: 15,
  REST_RECOVERY_MAX: 25
};