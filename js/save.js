
"use strict";

// =====================================================
// DERBY LEGENDS
// Save System
// File: js/save.js
// =====================================================

const SaveSystem = (() => {

  const VERSION = 2;

  function save() {
    try {
      const data = {
        version: VERSION,
        savedAt: new Date().toISOString(),
        currentRun: STATE.currentRun,
        history: STATE.history
      };

      localStorage.setItem(
        CONFIG.STORAGE_KEY,
        JSON.stringify(data)
      );

      localStorage.setItem(
        CONFIG.HISTORY_KEY,
        JSON.stringify(STATE.history)
      );

      updateContinueButton();

      return true;
    } catch (error) {
      console.error("セーブに失敗しました。", error);
      alert("セーブに失敗しました。空き容量を確認してください。");
      return false;
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(CONFIG.STORAGE_KEY);

      if (!raw) return false;

      const data = JSON.parse(raw);

      STATE.currentRun = data.currentRun || null;
      STATE.history = Array.isArray(data.history)
        ? data.history
        : [];

      return !!STATE.currentRun;
    } catch (error) {
      console.error("ロードに失敗しました。", error);
      return false;
    }
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(CONFIG.HISTORY_KEY);

      if (!raw) return;

      const history = JSON.parse(raw);

      STATE.history = Array.isArray(history)
        ? history
        : [];
    } catch (error) {
      STATE.history = [];
    }
  }

  function exportData() {
    const data = {
      version: VERSION,
      exportedAt: new Date().toISOString(),
      currentRun: STATE.currentRun,
      history: STATE.history
    };

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `derby_legends_backup_${Date.now()}.json`;

    link.click();

    URL.revokeObjectURL(url);
  }

  function importData(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);

          if (
            !data ||
            !Array.isArray(data.history)
          ) {
            throw new Error("不正なセーブデータです。");
          }

          STATE.currentRun = data.currentRun || null;
          STATE.history = data.history;

          save();

          resolve(true);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => {
        reject(new Error("ファイルを読み込めませんでした。"));
      };

      reader.readAsText(file);
    });
  }

  function updateContinueButton() {
    const button = document.getElementById("continueButton");

    if (button) {
      button.disabled = !STATE.currentRun;
    }
  }

  return {
    save,
    load,
    loadHistory,
    exportData,
    importData,
    updateContinueButton,
    VERSION
  };

})();
