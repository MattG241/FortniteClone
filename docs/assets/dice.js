/* dice.js — the Flashlight System roller.
 * Pool = Attribute + Knack(+1) + Help(+1 each, max +2) + Advantage - Disadvantage,
 * plus optional Pluck push (+2). Each 5 or 6 is a Success.
 * Pool <= 0 -> desperate roll: roll 2, keep the worst.
 * Bands: 0=Trouble, 1=Yes but, 2=Clean Hit, 3+=Yes and.
 */
(function () {
  "use strict";

  var BANDS = [
    { n: 0, name: "TROUBLE", cls: "band-0", desc: "You fail and things get worse — the GM makes a hard move. (You gain 1 Pluck: the darkest-hour rule.)" },
    { n: 1, name: "YES, BUT…", cls: "band-1", desc: "You get what you want, with a cost, complication, hard choice, or +1 Dread." },
    { n: 2, name: "CLEAN HIT", cls: "band-2", desc: "You do it. No strings attached." },
    { n: 3, name: "YES, AND…", cls: "band-3", desc: "You do it AND gain an edge: extra info, better position, +1 die soon, or clear 1 Dread." }
  ];

  function band(s) { return s >= 3 ? BANDS[3] : BANDS[s]; }

  function rollDie() { return 1 + Math.floor(Math.random() * 6); }

  function stepper(id, value, min, max) {
    return (
      '<div class="stepper">' +
      '<button type="button" data-step="-1" data-target="' + id + '">−</button>' +
      '<input id="' + id + '" type="number" value="' + value + '" min="' + min + '" max="' + max + '">' +
      '<button type="button" data-step="1" data-target="' + id + '">+</button>' +
      "</div>"
    );
  }

  function init(root) {
    root.innerHTML =
      '<div class="panel">' +
      "<h2>Flashlight Dice Roller</h2>" +
      '<p style="color:var(--muted);margin-top:-6px">Build your pool of d6. Each <strong>5 or 6</strong> is a Success.</p>' +
      '<div class="dice-controls">' +
      '<div class="field"><label>Attribute</label>' + stepper("d-attr", 2, 0, 5) + "</div>" +
      '<div class="field"><label>Knack (+1)</label>' +
      '<select id="d-knack"><option value="0">No</option><option value="1">Yes</option></select></div>' +
      '<div class="field"><label>Helpers (+1 ea, max 2)</label>' + stepper("d-help", 0, 0, 2) + "</div>" +
      '<div class="field"><label>Advantage dice</label>' + stepper("d-adv", 0, 0, 6) + "</div>" +
      '<div class="field"><label>Disadvantage dice</label>' + stepper("d-dis", 0, 0, 6) + "</div>" +
      '<div class="field"><label>Push with Pluck (+2)</label>' +
      '<select id="d-pluck"><option value="0">No</option><option value="2">Yes</option></select></div>' +
      "</div>" +
      '<div style="margin-top:18px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">' +
      '<button class="btn" id="d-roll">Roll the Pool</button>' +
      '<span class="points-left" id="d-poolsize">Pool: 2 dice</span>' +
      "</div>" +
      '<div class="dice-out" id="d-out"></div>' +
      '<div class="roll-log" id="d-log"></div>' +
      "</div>";

    var out = root.querySelector("#d-out");
    var log = root.querySelector("#d-log");
    var poolSizeEl = root.querySelector("#d-poolsize");

    function getPool() {
      var attr = +root.querySelector("#d-attr").value || 0;
      var knack = +root.querySelector("#d-knack").value || 0;
      var help = +root.querySelector("#d-help").value || 0;
      var adv = +root.querySelector("#d-adv").value || 0;
      var dis = +root.querySelector("#d-dis").value || 0;
      var pluck = +root.querySelector("#d-pluck").value || 0;
      return attr + knack + help + adv - dis + pluck;
    }

    function refreshPoolLabel() {
      var p = getPool();
      poolSizeEl.textContent = p <= 0 ? "Pool: DESPERATE (roll 2, keep worst)" : "Pool: " + p + " di" + (p === 1 ? "e" : "ce");
    }

    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-step]");
      if (!b) return;
      var inp = root.querySelector("#" + b.getAttribute("data-target"));
      var step = +b.getAttribute("data-step");
      var min = +inp.min, max = +inp.max;
      var v = (+inp.value || 0) + step;
      if (v < min) v = min;
      if (v > max) v = max;
      inp.value = v;
      refreshPoolLabel();
    });
    root.addEventListener("input", refreshPoolLabel);

    root.querySelector("#d-roll").addEventListener("click", function () {
      var pool = getPool();
      var desperate = pool <= 0;
      var n = desperate ? 2 : pool;
      var rolls = [];
      for (var i = 0; i < n; i++) rolls.push(rollDie());

      var successes;
      var kept = rolls.slice();
      if (desperate) {
        // keep the worst single die for success-counting
        var worst = Math.min.apply(null, rolls);
        successes = worst >= 5 ? 1 : 0;
      } else {
        successes = rolls.filter(function (d) { return d >= 5; }).length;
      }
      var bnd = band(successes);

      var worstVal = desperate ? Math.min.apply(null, rolls) : null;
      var diceHtml = rolls.map(function (d) {
        var hit = d >= 5;
        var isWorst = desperate && d === worstVal;
        var cls = "die" + (desperate ? (isWorst ? (hit ? " hit worst" : " worst") : "") : (hit ? " hit" : ""));
        return '<div class="' + cls + '">' + d + "</div>";
      }).join("");

      out.innerHTML =
        '<div class="dice-row">' + diceHtml + "</div>" +
        (desperate ? '<p style="color:var(--muted)">Desperate roll &mdash; only the worst die counts.</p>' : "") +
        '<div class="result-band ' + bnd.cls + '">' + successes + " success" + (successes === 1 ? "" : "es") + " — " + bnd.name + "</div>" +
        '<div class="result-desc">' + bnd.desc + "</div>";

      var entry = document.createElement("div");
      entry.textContent =
        "[" + new Date().toLocaleTimeString() + "] " +
        (desperate ? "desperate(" : "pool ") + (desperate ? "2)" : pool) +
        " → [" + rolls.join(",") + "] = " + successes + " (" + bnd.name + ")";
      log.insertBefore(entry, log.firstChild);
    });

    refreshPoolLabel();
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("dice-tool");
    if (root) init(root);
  });
  window.GloamDice = { init: init };
})();
