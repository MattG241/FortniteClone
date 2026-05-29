/* app.js — shared navigation, markdown page loader, TOC, spoiler gate. */
(function () {
  "use strict";

  var NAV = [
    { href: "index.html", label: "Home" },
    { href: "rules.html", label: "Rulebook" },
    { href: "setting.html", label: "Setting" },
    { href: "bestiary.html", label: "Bestiary" },
    { href: "gm.html", label: "GM Guide" },
    { href: "adventure.html", label: "Adventure" },
    { href: "tools.html", label: "Tools" },
    { href: "about.html", label: "About" }
  ];

  function buildHeader() {
    var here = location.pathname.split("/").pop() || "index.html";
    var header = document.createElement("header");
    header.className = "site-header";
    var links = NAV.map(function (n) {
      var active = n.href === here ? ' class="active"' : "";
      return '<a href="' + n.href + '"' + active + ">" + n.label + "</a>";
    }).join("");
    header.innerHTML =
      '<nav class="nav">' +
      '<a class="brand" href="index.html">THE GLOAM<span class="dot">.</span></a>' +
      '<div class="nav-links">' + links + "</div>" +
      "</nav>";
    document.body.insertBefore(header, document.body.firstChild);
  }

  function buildFooter() {
    var f = document.createElement("footer");
    f.className = "site-footer";
    f.innerHTML =
      "<p><strong>THE GLOAM</strong> &mdash; an original tabletop RPG. " +
      "Game text &amp; setting &copy; their authors, released under " +
      '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>; ' +
      'site code under MIT.</p>' +
      "<p>Original work inspired by 1980s small-town horror. Not affiliated with, " +
      "endorsed by, or derived from any film, series, or game franchise.</p>";
    document.body.appendChild(f);
  }

  // Load a markdown file into a target, render it, and build a TOC.
  function loadDoc(target, mdPath, tocEl) {
    target.innerHTML = '<div class="loading">TUNING THE SIGNAL&hellip;</div>';
    fetch(mdPath)
      .then(function (r) {
        if (!r.ok) throw new Error(r.status + " " + r.statusText);
        return r.text();
      })
      .then(function (text) {
        var res = window.GloamMarkdown.render(text);
        target.innerHTML = res.html;
        if (tocEl && res.headings.length) {
          var items = res.headings
            .map(function (h) {
              return '<a class="lvl-' + h.level + '" href="#' + h.id + '">' + h.text + "</a>";
            })
            .join("");
          tocEl.innerHTML = "<h4>On this page</h4>" + items;
        }
        // If arriving with a hash, jump to it now that content exists.
        if (location.hash) {
          var el = document.getElementById(location.hash.slice(1));
          if (el) el.scrollIntoView();
        }
      })
      .catch(function (err) {
        target.innerHTML =
          '<div class="loading">SIGNAL LOST.<br/><br/>Could not load <code>' +
          mdPath +
          "</code> (" + err.message + ").<br/><br/>" +
          "If you opened this file directly, run a local server instead:<br/>" +
          "<code>cd docs &amp;&amp; python3 -m http.server</code><br/>then visit " +
          "<code>http://localhost:8000</code>.</div>";
      });
  }

  function initDocPage() {
    var target = document.querySelector("[data-md]");
    if (!target) return;
    var toc = document.querySelector(".toc");

    // Spoiler gate (adventure page)
    if (target.hasAttribute("data-spoiler")) {
      var key = "gloam-spoiler-ok";
      var go = function () {
        var gate = document.getElementById("spoiler-gate");
        if (gate) gate.classList.add("hidden");
        target.classList.remove("hidden");
        loadDoc(target, target.getAttribute("data-md"), toc);
      };
      if (sessionStorage.getItem(key) === "1") {
        go();
      } else {
        var btn = document.getElementById("spoiler-accept");
        if (btn)
          btn.addEventListener("click", function () {
            sessionStorage.setItem(key, "1");
            go();
          });
      }
      return;
    }

    loadDoc(target, target.getAttribute("data-md"), toc);
  }

  document.addEventListener("DOMContentLoaded", function () {
    buildHeader();
    initDocPage();
    buildFooter();
  });
})();
