/* VYN Command — Remote assist. Simulated controls, sample data only. */
(function () {
  "use strict";
  var I = window.VYNIcon, $ = function (s) { return document.querySelector(s); };
  var GOAL = 30, prog = 0, speed = 0, dir = null, t0 = Date.now(), over = false;
  var log = $("[data-log]");
  function stamp() { var d = new Date(Date.now() - t0), m = Math.floor(d / 60000), s = Math.floor(d / 1000) % 60; return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s; }
  function add(h, w, cls) { log.insertAdjacentHTML("afterbegin", '<li class="' + (cls || "") + '"><time>' + stamp() + "</time><span><strong>" + h + '</strong><span class="who">' + w + "</span></span></li>"); }
  add("You took control of VYN-04", "Jordan Diaz · speed capped at 0.8 m/s", "is-human");

  VYNMap.mount($("[data-map]"), {
    routes: [{ d: "M36 55 L40 54 L46 51", color: "#16a34a" }],
    markers: [{ x: 36, y: 55, kind: "crit", label: "VYN-04" }],
    tags: [{ x: 46, y: 46, html: I("check-circle", "icon--14") + "Clear point" }]
  });

  function render() {
    var p = Math.min(GOAL, Math.max(0, prog));
    $("[data-prog]").style.width = (p / GOAL * 100) + "%";
    $("[data-prog-n]").textContent = Math.round(p) + " of " + GOAL + " m";
    $("[data-speed]").textContent = speed.toFixed(1);
    var s = 1 + (p / GOAL) * 3.2, b = $("[data-barrier]");
    b.style.transform = "translateX(" + (-p / GOAL * 260) + "px) scale(" + s + ")";
    b.style.opacity = p > 24 ? 0 : 1;
    var done = p >= GOAL;
    $("[data-hand]").disabled = !done;
    $("[data-hand-hint]").textContent = done ? "You are at the clear point. Autopilot can take over." : "Drive to the clear point to hand back.";
    document.querySelector("[data-clear]").style.opacity = p > 20 ? 1 : .55;
  }
  setInterval(function () {
    if (over) return;
    if (dir === "f") { prog += 0.8; speed = 0.8; } else if (dir === "b") { prog -= 0.5; speed = 0.5; } else if (dir === "l" || dir === "r") { speed = 0.3; } else speed = 0;
    render();
    var d = Date.now() - t0, m = Math.floor(d / 60000), s = Math.floor(d / 1000) % 60;
    $("[data-timer]").textContent = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }, 200);

  var last = null;
  function go(d, btn) { if (over) return; dir = d; if (btn) btn.classList.add("is-on"); if (last !== d) { last = d; add({ f: "Driving forward", b: "Backing up", l: "Turning left", r: "Turning right" }[d], "Operator input"); } }
  function stop() { dir = null; last = null; document.querySelectorAll(".dp").forEach(function (b) { b.classList.remove("is-on"); }); }
  document.querySelectorAll("[data-dir]").forEach(function (b) {
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); go(b.dataset.dir, b); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { b.addEventListener(ev, stop); });
  });
  $("[data-stop]").addEventListener("click", function () { stop(); add("Stopped", "Operator pressed Stop", "is-crit"); });
  var keys = { ArrowUp: "f", ArrowDown: "b", ArrowLeft: "l", ArrowRight: "r" };
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input,select,textarea")) return;
    if (keys[e.key]) { e.preventDefault(); go(keys[e.key], document.querySelector('[data-dir="' + keys[e.key] + '"]')); }
    if (e.key === " ") { e.preventDefault(); stop(); add("Stopped", "Operator pressed Stop", "is-crit"); }
  });
  document.addEventListener("keyup", function (e) { if (keys[e.key]) stop(); });

  $("[data-hand]").addEventListener("click", function () {
    VYNConfirm({ title: "Hand VYN-04 back to autopilot?", body: "The robot resumes mission #491 on its own.", items: ["Autopilot takes control now, speed limit returns to 1.5 m/s", "Mission #491 continues to Marriott Library", "This session is saved to the activity log"], confirm: "Hand back",
      onConfirm: function () { over = true; speed = 0; render(); $("[data-mode]").className = "chip chip--ok"; $("[data-mode]").lastChild.textContent = "Autopilot resumed"; add("Handed back to autopilot", "Jordan Diaz · session logged", "is-human"); VYNToast("VYN-04 is back on autopilot. Logged in the activity log."); } });
  });
  $("[data-end]").addEventListener("click", function () {
    VYNConfirm({ title: "End the session?", body: "VYN-04 stops safely where it is and waits for a decision.", confirm: "End session", onConfirm: function () { over = true; stop(); add("Session ended", "VYN-04 holding position", "is-crit"); VYNToast("Session ended. VYN-04 is holding position."); } });
  });
  render();
})();
