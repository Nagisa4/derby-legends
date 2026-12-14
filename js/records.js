
"use strict";

// =====================================================
// DERBY LEGENDS
// Records System
// File: js/records.js
// =====================================================

const RecordsSystem = (() => {

  function renderRecords() {
    const list = document.getElementById("recordsList");

    if (!list) return;

    list.replaceChildren();

    const records = STATE.history || [];

    if (!records.length) {
      const empty = document.createElement("div");
      empty.className = "empty-records";
      empty.textContent = "まだ引退馬の記録がありません。";
      list.appendChild(empty);
      return;
    }

    records.forEach(record => {
      const item = document.createElement("div");
      item.className = "record-item";

      const name = document.createElement("strong");

      name.textContent =
        `${"★".repeat(record.rarity)} ${record.name}`;

      const career = document.createElement("span");

      career.textContent =
        `${record.wins || 0}勝 / ${record.starts || 0}戦 / G1 ${record.g1Wins || 0}勝`;

      const earnings = document.createElement("span");

      earnings.textContent =
        `獲得賞金：${formatMoney(record.earnings || 0)}`;

      const detail = document.createElement("span");

      detail.textContent =
        `${record.growthType} / ${record.destination} / ${record.finalDate}`;

      item.append(
        name,
        career,
        earnings,
        detail
      );

      if (record.mutation) {
        const mutation = document.createElement("span");
        mutation.textContent = "突然変異：あり";
        item.appendChild(mutation);
      }

      if (record.specialAbility) {
        const special = document.createElement("span");
        special.textContent =
          `特殊能力：${record.specialAbility}`;
        item.appendChild(special);
      }

      list.appendChild(item);
    });
  }

  function formatMoney(value) {
    return `¥${Math.floor(value).toLocaleString("ja-JP")}`;
  }

  return {
    renderRecords,
    formatMoney
  };

})();
