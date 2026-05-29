/* sheet.js — interactive character sheet for THE GLOAM.
 * Saves to localStorage, supports multiple characters, print, and JSON export.
 * Playbook presets follow GAME-CANON.md (10 attribute points, min1/max3 at creation).
 */
(function () {
  "use strict";

  var PLAYBOOKS = {
    "": { attrs: null, knacks: "", edge: "", pluck: 2 },
    "The Brain": {
      attrs: { brains: 3, guts: 2, charm: 3, brawn: 2 },
      knacks: "Bookworm, Sharp Eyes",
      edge: "I Read About This Once — once/session, ask the GM one question about a mystery or monster and get a true (if partial) answer.",
      pluck: 2
    },
    "The Heart": {
      attrs: { brains: 2, guts: 2, charm: 3, brawn: 3 },
      knacks: "First Aid, Cool Under Pressure",
      edge: "Hold On — when you comfort someone, clear 1 of their Dread and give them 1 Pluck.",
      pluck: 3
    },
    "The Daredevil": {
      attrs: { brains: 2, guts: 3, charm: 2, brawn: 3 },
      knacks: "Bike Tricks, Bravado",
      edge: "Hold My Slushie — reroll a reckless physical action; the cautious gain +1 Dread watching you.",
      pluck: 2
    },
    "The Believer": {
      attrs: { brains: 3, guts: 3, charm: 2, brawn: 2 },
      knacks: "Folklore, Bravado",
      edge: "I Knew It — your wild theory about the uncanny is partly true; you can sense thin spots.",
      pluck: 2
    },
    "The New Kid": {
      attrs: { brains: 3, guts: 2, charm: 3, brawn: 2 },
      knacks: "Fast Talker, Tracker",
      edge: "Fresh Eyes — notice what locals overlook; you may form Bonds faster.",
      pluck: 2
    },
    "The Older One": {
      attrs: { brains: 2, guts: 3, charm: 2, brawn: 3 },
      knacks: "Mechanic, Brawler",
      edge: "I've Got You — take Harm or Dread aimed at a younger PC.",
      pluck: 2
    },
    "The Hustler": {
      attrs: { brains: 3, guts: 2, charm: 3, brawn: 2 },
      knacks: "Fast Talker, Lockpick",
      edge: "I Can Get That — once/session produce a plausible useful item or favor you'd realistically have.",
      pluck: 2
    },
    "The Spark": {
      attrs: { brains: 3, guts: 3, charm: 2, brawn: 2 },
      knacks: "Cool Under Pressure, Folklore",
      edge: "Reach (optional, GM permission) — bend reality a little; every use costs +1 Dread and may cause a nosebleed (Grazed→Hurt).",
      pluck: 1
    }
  };

  var ATTRS = ["brains", "brawn", "charm", "guts"];
  var HARM = ["None", "Grazed", "Hurt", "Badly Hurt", "Down"];
  var STORE_KEY = "gloam-characters";

  function el(id, root) { return root.querySelector("#" + id); }

  function build(root) {
    var pbOptions = Object.keys(PLAYBOOKS).map(function (k) {
      return '<option value="' + k + '">' + (k || "— choose a playbook —") + "</option>";
    }).join("");

    var attrBoxes = ATTRS.map(function (a) {
      return (
        '<div class="attr-box"><label>' + a + "</label>" +
        '<input type="number" id="attr-' + a + '" min="1" max="5" value="2" data-attr></div>'
      );
    }).join("");

    var dreadPips = "";
    for (var d = 1; d <= 6; d++) dreadPips += '<div class="pip dread" data-dread="' + d + '"></div>';

    var harmOpts = HARM.map(function (h, i) {
      return '<option value="' + i + '">' + h + "</option>";
    }).join("");

    root.innerHTML =
      '<div class="panel">' +
      "<h2>Character Sheet</h2>" +
      '<div class="sheet-grid">' +
        '<div class="field full"><label>Saved characters</label>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<select id="saved" style="flex:1;min-width:160px"></select>' +
          '<button class="btn ghost no-print" id="btn-load">Load</button>' +
          '<button class="btn ghost no-print" id="btn-delete">Delete</button>' +
          "</div></div>" +

        '<div class="field"><label>Name</label><input type="text" id="c-name" placeholder="e.g. Birdie Calhoun"></div>' +
        '<div class="field"><label>Age</label><input type="text" id="c-age" placeholder="12"></div>' +
        '<div class="field"><label>Playbook</label><select id="c-playbook">' + pbOptions + "</select></div>" +
        '<div class="field"><label>Concept</label><input type="text" id="c-concept" placeholder="the one who always has a plan"></div>' +

        '<div class="field full"><label>Attributes (spend 10 at creation · min 1 · max 3) — <span class="points-left" id="pts">10 left</span></label>' +
          '<div class="attr-grid">' + attrBoxes + "</div></div>" +

        '<div class="field"><label>Knacks (+1 die each)</label><input type="text" id="c-knacks"></div>' +
        '<div class="field"><label>Pluck</label><input type="number" id="c-pluck" min="0" value="2"></div>' +

        '<div class="field full"><label>Edge (signature move)</label><textarea id="c-edge"></textarea></div>' +

        '<div class="field"><label>Flaw</label><input type="text" id="c-flaw"></div>' +
        '<div class="field"><label>Drive</label><input type="text" id="c-drive"></div>' +

        '<div class="field full"><label>Dread (click pips) — <span id="dread-val">0</span> / 6</label>' +
          '<div class="track" id="dread-track">' + dreadPips + "</div>" +
          '<p style="color:var(--muted);font-size:.82rem;margin:6px 0 0">3+ = Rattled · 6 = Overwhelmed (Break, reset to 2, take a Scar)</p></div>' +

        '<div class="field"><label>Harm</label><select id="c-harm">' + harmOpts + "</select></div>" +
        '<div class="field"><label>Scars</label><input type="text" id="c-scars" placeholder="lasting quirks"></div>' +

        '<div class="field full"><label>Bonds (name — rating 1–3 — what ties you)</label><textarea id="c-bonds" placeholder="Robbie — 2 — he stood up for me in 4th grade"></textarea></div>' +
        '<div class="field full"><label>Gear</label><textarea id="c-gear" placeholder="BMX, walkie-talkie, flashlight (spare batteries!), pocketknife"></textarea></div>' +
        '<div class="field full"><label>Notes</label><textarea id="c-notes"></textarea></div>' +
      "</div>" +

      '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px" class="no-print">' +
        '<button class="btn" id="btn-save">Save</button>' +
        '<button class="btn cyan" id="btn-new">New / Clear</button>' +
        '<button class="btn ghost" id="btn-print">Print</button>' +
        '<button class="btn ghost" id="btn-export">Export JSON</button>' +
      "</div>" +
      "</div>";

    wire(root);
  }

  function getStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); }
    catch (e) { return {}; }
  }
  function setStore(s) { localStorage.setItem(STORE_KEY, JSON.stringify(s)); }

  function refreshSaved(root) {
    var sel = el("saved", root);
    var store = getStore();
    var names = Object.keys(store);
    sel.innerHTML = names.length
      ? names.map(function (n) { return "<option>" + n + "</option>"; }).join("")
      : '<option value="">(none saved yet)</option>';
  }

  function updatePoints(root) {
    var sum = 0;
    ATTRS.forEach(function (a) { sum += +el("attr-" + a, root).value || 0; });
    var left = 10 - sum;
    var span = el("pts", root);
    span.textContent = (left === 0 ? "balanced (10/10)" : left + " left");
    span.classList.toggle("over", left < 0);
  }

  function collect(root) {
    var data = {
      name: el("c-name", root).value,
      age: el("c-age", root).value,
      playbook: el("c-playbook", root).value,
      concept: el("c-concept", root).value,
      attrs: {},
      knacks: el("c-knacks", root).value,
      pluck: el("c-pluck", root).value,
      edge: el("c-edge", root).value,
      flaw: el("c-flaw", root).value,
      drive: el("c-drive", root).value,
      dread: +el("dread-track", root).getAttribute("data-val") || 0,
      harm: el("c-harm", root).value,
      scars: el("c-scars", root).value,
      bonds: el("c-bonds", root).value,
      gear: el("c-gear", root).value,
      notes: el("c-notes", root).value
    };
    ATTRS.forEach(function (a) { data.attrs[a] = el("attr-" + a, root).value; });
    return data;
  }

  function apply(root, data) {
    el("c-name", root).value = data.name || "";
    el("c-age", root).value = data.age || "";
    el("c-playbook", root).value = data.playbook || "";
    el("c-concept", root).value = data.concept || "";
    ATTRS.forEach(function (a) { el("attr-" + a, root).value = (data.attrs && data.attrs[a]) || 2; });
    el("c-knacks", root).value = data.knacks || "";
    el("c-pluck", root).value = data.pluck != null ? data.pluck : 2;
    el("c-edge", root).value = data.edge || "";
    el("c-flaw", root).value = data.flaw || "";
    el("c-drive", root).value = data.drive || "";
    setDread(root, data.dread || 0);
    el("c-harm", root).value = data.harm || 0;
    el("c-scars", root).value = data.scars || "";
    el("c-bonds", root).value = data.bonds || "";
    el("c-gear", root).value = data.gear || "";
    el("c-notes", root).value = data.notes || "";
    updatePoints(root);
  }

  function setDread(root, val) {
    var track = el("dread-track", root);
    track.setAttribute("data-val", val);
    el("dread-val", root).textContent = val;
    track.querySelectorAll(".pip").forEach(function (p) {
      p.classList.toggle("on", +p.getAttribute("data-dread") <= val);
    });
  }

  function wire(root) {
    refreshSaved(root);
    updatePoints(root);

    root.addEventListener("input", function (e) {
      if (e.target.hasAttribute("data-attr")) updatePoints(root);
    });

    // playbook presets
    el("c-playbook", root).addEventListener("change", function () {
      var pb = PLAYBOOKS[this.value];
      if (!pb || !pb.attrs) return;
      ATTRS.forEach(function (a) { el("attr-" + a, root).value = pb.attrs[a]; });
      el("c-knacks", root).value = pb.knacks;
      el("c-edge", root).value = pb.edge;
      el("c-pluck", root).value = pb.pluck;
      updatePoints(root);
    });

    // dread pips
    el("dread-track", root).addEventListener("click", function (e) {
      var pip = e.target.closest(".pip");
      if (!pip) return;
      var v = +pip.getAttribute("data-dread");
      var cur = +this.getAttribute("data-val") || 0;
      setDread(root, cur === v ? v - 1 : v); // click same top pip to clear it
    });

    el("btn-save", root).addEventListener("click", function () {
      var data = collect(root);
      if (!data.name.trim()) { alert("Give your character a name first."); return; }
      var store = getStore();
      store[data.name.trim()] = data;
      setStore(store);
      refreshSaved(root);
      el("saved", root).value = data.name.trim();
      flash(this, "Saved!");
    });

    el("btn-load", root).addEventListener("click", function () {
      var name = el("saved", root).value;
      var store = getStore();
      if (store[name]) apply(root, store[name]);
    });

    el("btn-delete", root).addEventListener("click", function () {
      var name = el("saved", root).value;
      var store = getStore();
      if (store[name] && confirm("Delete \"" + name + "\"?")) {
        delete store[name];
        setStore(store);
        refreshSaved(root);
      }
    });

    el("btn-new", root).addEventListener("click", function () {
      if (confirm("Clear the sheet? (Saved characters are kept.)")) apply(root, { attrs: {} });
    });

    el("btn-print", root).addEventListener("click", function () { window.print(); });

    el("btn-export", root).addEventListener("click", function () {
      var data = collect(root);
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = (data.name || "gloam-character").replace(/\s+/g, "-").toLowerCase() + ".json";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  function flash(btn, text) {
    var old = btn.textContent;
    btn.textContent = text;
    setTimeout(function () { btn.textContent = old; }, 1200);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("sheet-tool");
    if (root) build(root);
  });
})();
