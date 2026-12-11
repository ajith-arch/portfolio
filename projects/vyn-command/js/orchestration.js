/* VYN Command — Mission orchestration. Sample data only. */
(function () {
  "use strict";
  var I = window.VYNIcon, D = window.VYN_DATA, $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var P = [
    {
      id: "t488", sev: "warn", tag: "Needs a decision", title: "Transfer mission #488 to another robot",
      sub: "VYN-11 is predicted to reach 8% at drop-off, under the 10% reserve.",
      what: "VYN-11 is 1.4 km from Student Union with 22% battery. The route has two hills and the planner expects it to end at 8%.",
      conf: 78, basis: "9 similar trips; limited history on this route",
      cands: [
        { r: "VYN-16", pick: "2 min", batt: "81%", end: "76%", eta: "+1 min", note: "Idle at Science Center", ok: true, rec: true },
        { r: "VYN-21", pick: "5 min", batt: "88%", end: "82%", eta: "+4 min", note: "Idle at Science Center", ok: true },
        { r: "VYN-09", pick: "3 min", batt: "55%", end: "49%", eta: "+2 min", note: "Finishing handoff #485", ok: true },
        { r: "VYN-18", pick: "—", batt: "41%", end: "—", eta: "—", note: "Charging, below 50%", ok: false }
      ],
      consequences: ["Mission #488 moves to VYN-16 and the package is swapped at Hill Plaza", "The receiver sees a new ETA, about +1 min", "VYN-11 drives to Dock B and charges"],
      alt: "Send VYN-11 to charge first (about +12 min)",
      map: { markers: [{ x: 76, y: 70, kind: "warn", label: "VYN-11" }, { x: 52, y: 58, kind: "ok", label: "VYN-16 · suggested" }, { x: 64, y: 14, kind: "idle" }, { x: 47, y: 72, kind: "idle" }], routes: [{ d: "M52 58 L64 62 L76 70", color: "#1558f0" }, { d: "M76 70 L80 58 L82 48", color: "#94a3b8", dash: "2 8" }], tags: [{ x: 80, y: 40, html: I("map-pin", "icon--14") + "Student Union" }], sub: "VYN-16 meets VYN-11 about 200 m ahead" },
      cap: [["Idle robots", "5 of 24", 21, ""], ["Robots above 50% battery", "17 of 24", 71, ""], ["Missions waiting", "0", 0, ""]]
    },
    {
      id: "p1130", sev: "info", tag: "Prediction", title: "Move VYN-21 to Dining Hall before the lunch peak",
      sub: "Demand at Dining Hall usually rises from 11:30. No robot is nearby.",
      what: "Based on the last 4 weeks of sample data, Dining Hall gets about 3 times more requests between 11:30 and 12:30, and the nearest idle robot is 7 min away.",
      conf: 72, basis: "Same weekday for the last 4 weeks; no events on the campus calendar",
      cands: [
        { r: "VYN-21", pick: "—", batt: "88%", end: "—", eta: "—", note: "Idle at Science Center", ok: true, rec: true },
        { r: "VYN-02", pick: "—", batt: "71%", end: "—", eta: "—", note: "Delivering #486", ok: false },
        { r: "VYN-09", pick: "—", batt: "55%", end: "—", eta: "—", note: "Finishing handoff", ok: true }
      ],
      consequences: ["VYN-21 drives to Dining Hall now, 6 min, −2% battery", "Average wait at Dining Hall is expected to drop from about 7 min to 3 min", "Science Center keeps VYN-09 as cover"],
      alt: "Wait and let requests pull robots in automatically",
      map: { markers: [{ x: 64, y: 14, kind: "ok", label: "VYN-21 · suggested" }, { x: 24, y: 30, kind: "idle" }, { x: 47, y: 72, kind: "idle" }], routes: [{ d: "M64 14 L50 20 L36 28 L28 32", color: "#1558f0" }], tags: [{ x: 28, y: 40, html: I("map-pin", "icon--14") + "Dining Hall" }], sub: "VYN-21 pre-positions 6 min before the peak" },
      cap: [["Dining Hall coverage now", "0 robots", 0, "warn"], ["Expected demand 11:30", "High", 85, "warn"], ["Science Center coverage", "2 robots", 60, ""]]
    }
  ];
  var cur = 0, pick = [0, 0], approved = [false, false], mapInst = null;

  function renderProps() {
    $("[data-props]").innerHTML = P.map(function (p, i) {
      var done = approved[i];
      return '<button class="prop" type="button" aria-pressed="' + (i === cur) + '" data-i="' + i + '"><span class="prop__top"><span class="chip chip--' + (done ? "ok" : p.sev) + '">' + I(done ? "check-circle" : p.sev === "info" ? "sparkles" : "battery-low", "icon--14") + (done ? "Approved" : p.tag) + '</span><span class="mono q-item__id">' + (i ? "Pre-positioning" : "Mission #488") + '</span></span><span class="prop__t">' + esc(p.title) + '</span><span class="prop__s">' + esc(p.sub) + "</span></button>";
    }).join("");
    document.querySelectorAll(".prop").forEach(function (b) { b.addEventListener("click", function () { cur = +b.dataset.i; renderProps(); renderDetail(); }); });
  }

  function renderDetail() {
    var p = P[cur], sel = pick[cur], c = p.cands[sel], done = approved[cur];
    var rows = p.cands.map(function (x, i) {
      return '<tr class="' + (i === sel ? "is-sel" : "") + (x.ok ? "" : " is-no") + '" data-c="' + i + '"><td><input type="radio" name="cand" aria-label="Choose ' + x.r + '"' + (i === sel ? " checked" : "") + (x.ok && !done ? "" : " disabled") + '></td><td><span class="mono">' + x.r + "</span>" + (x.rec ? ' <span class="chip chip--info">' + I("sparkles", "icon--14") + "Best</span>" : "") + "</td><td>" + x.pick + "</td><td>" + x.batt + "</td><td>" + x.end + "</td><td>" + x.eta + '</td><td class="muted">' + (x.ok ? x.note : x.note) + "</td></tr>";
    }).join("");
    var el = $("[data-detail]");
    el.setAttribute("aria-labelledby", "pd-t");
    el.innerHTML =
      '<div class="card__head"><div class="card__title"><span class="chip chip--' + (p.sev === "info" ? "info" : "warn") + '">' + I(p.sev === "info" ? "sparkles" : "battery-low", "icon--14") + p.tag + '</span><h2 class="t-h2" id="pd-t">' + esc(p.title) + "</h2></div></div>" +
      '<div class="blk"><p class="q-col__label">What the system sees</p><p class="q-col__text">' + esc(p.what) + '</p><div class="conf"><span class="conf__value">' + p.conf + '% confidence</span><span class="conf__bar" aria-hidden="true"><span class="conf__fill" style="width:' + p.conf + '%;display:block"></span></span></div><p class="conf__basis">Basis: ' + esc(p.basis) + "</p></div>" +
      '<div class="blk"><p class="q-col__label">' + I("sparkles", "icon--14") + 'Which robot</p><div style="overflow-x:auto"><table class="cmp"><thead><tr><th></th><th>Robot</th><th>To pickup</th><th>Battery</th><th>After trip</th><th>ETA change</th><th>Status</th></tr></thead><tbody>' + rows + "</tbody></table></div></div>" +
      '<div class="impact" aria-live="polite"><p class="q-col__label">If you approve ' + c.r + '</p><ul>' + p.consequences.map(function (x) { return "<li>" + esc(x.replace("VYN-16", c.r)) + "</li>"; }).join("") + '</ul><p class="hint" style="margin-top:8px"><strong>Alternative:</strong> ' + esc(p.alt) + "</p></div>" +
      (done ? '<div class="done" role="status"><span class="done__icon">' + I("check-circle", "icon--20") + '</span><div><p class="done__title">Approved, ' + c.r + " is on its way</p><p class=\"done__sub\">Logged in the activity log. Undo available for 5 minutes.</p></div><button class=\"btn btn--secondary btn--sm\" type=\"button\" data-undo>Undo</button></div>"
        : '<div class="decide"><button class="btn btn--primary" type="button" data-approve>' + I("check-circle", "icon--16") + "Approve with " + c.r + '</button><button class="btn btn--secondary" type="button" data-toast-msg="Declined. The recommendation is logged and nothing changes.">Decline</button><span class="q-item__note">Nothing changes until you approve</span></div>');
    el.querySelectorAll("tr[data-c]").forEach(function (tr) {
      tr.addEventListener("click", function () { var i = +tr.dataset.c; if (!p.cands[i].ok || done) return; pick[cur] = i; renderDetail(); });
    });
    var ap = el.querySelector("[data-approve]");
    if (ap) ap.addEventListener("click", function () {
      VYNConfirm({ title: "Approve with " + c.r + "?", body: "This changes a live mission.", items: p.consequences.map(function (x) { return x.replace("VYN-16", c.r); }), confirm: "Approve", onConfirm: function () { approved[cur] = true; renderProps(); renderDetail(); VYNToast("Approved. Logged in the activity log."); } });
    });
    var un = el.querySelector("[data-undo]");
    if (un) un.addEventListener("click", function () { approved[cur] = false; renderProps(); renderDetail(); VYNToast("Approval undone."); });
    el.querySelectorAll("[data-toast-msg]").forEach(function (b) { b.addEventListener("click", function () { VYNToast(b.dataset.toastMsg); }); });

    $("[data-map-sub]").textContent = p.map.sub;
    mapInst = VYNMap.mount($("[data-map]"), { markers: p.map.markers, routes: p.map.routes, tags: p.map.tags });
    $("[data-legend]").innerHTML = '<span class="legend-i"><span class="legend-i__s legend-i__s--ok"></span>Suggested robot</span><span class="legend-i"><span class="legend-i__s legend-i__s--warn"></span>At risk</span><span class="legend-i"><span class="legend-i__s legend-i__s--idle"></span>Idle</span>';
    $("[data-cap]").innerHTML = p.cap.map(function (r) {
      return '<div class="cap__row"><div><span>' + r[0] + "</span><strong>" + r[1] + '</strong></div><div class="bar"><span class="' + (r[3] ? "is-" + r[3] : "") + '" style="width:' + r[2] + '%"></span></div></div>';
    }).join("");
  }

  /* Active missions */
  var all = D.missions.concat([
    { id: "#490", robot: "VYN-12", from: "Library", to: "Rec Center", status: { tone: "info", icon: "navigation", label: "Delivering" }, eta: "7 min", battery: 58 },
    { id: "#487", robot: "VYN-13", from: "Student Union", to: "Engineering", status: { tone: "info", icon: "navigation", label: "Delivering" }, eta: "10 min", battery: 66 }
  ]);
  function renderAll(f) {
    var rows = all.filter(function (m) { return f === "all" || (f === "attn" ? m.flag : !m.flag); });
    $("[data-all]").innerHTML = rows.map(function (m) {
      return '<tr class="' + (m.flag ? "m-flag" : "") + '"><td><span class="mono m-id">' + m.id + '</span></td><td><span class="mono">' + m.robot + "</span></td><td><span class=\"m-route\">" + esc(m.from) + I("arrow-right", "icon--14") + esc(m.to) + '</span></td><td><span class="chip chip--' + m.status.tone + '">' + I(m.status.icon, "icon--14") + m.status.label + "</span></td><td>" + m.eta + '</td><td class="num"><span class="m-bat"><span class="m-bat__bar"><span class="m-bat__fill' + (m.battery < 30 ? " m-bat__fill--low" : "") + '" style="width:' + m.battery + '%"></span></span>' + m.battery + "%</span></td></tr>";
    }).join("");
  }
  document.querySelectorAll("[data-mfilter] button").forEach(function (b) {
    b.addEventListener("click", function () { document.querySelectorAll("[data-mfilter] button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); renderAll(b.dataset.f); });
  });

  /* Manual dispatch */
  var CAND = [["VYN-21", "Recommended · 2 min to pickup", "88% → 83%", true], ["VYN-09", "4 min to pickup", "55% → 50%"], ["VYN-02", "Busy until 10:30", "71%"]];
  var cs = 0;
  function renderCands() {
    $("[data-cands]").innerHTML = CAND.map(function (c, i) {
      return '<label class="cand' + (i === cs ? " is-selected" : "") + '"><input type="radio" name="rob"' + (i === cs ? " checked" : "") + ' data-i="' + i + '"><span class="mono">' + c[0] + "</span><span>" + c[1] + (c[3] ? ' <span class="chip chip--info">' + I("sparkles", "icon--14") + "Best</span>" : "") + '</span><span class="muted">' + c[2] + "</span></label>";
    }).join("");
    document.querySelectorAll("[data-cands] input").forEach(function (r) { r.addEventListener("change", function () { cs = +r.dataset.i; renderCands(); }); });
  }
  document.querySelectorAll("[data-prio] button").forEach(function (b) { b.addEventListener("click", function () { document.querySelectorAll("[data-prio] button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  $("[data-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var from = $("#f-from").value, to = $("#f-to").value;
    if (from === to) { VYNToast("Pickup and drop-off must be different"); return; }
    VYNConfirm({ title: "Dispatch " + CAND[cs][0] + "?", body: from + " → " + to, items: ["The mission is created and the robot starts moving", "Sender and receiver are notified in the VYN app", "Logged with your name in the activity log"], confirm: "Dispatch", onConfirm: function () { VYNToast(CAND[cs][0] + " dispatched. Logged in the activity log."); } });
  });
  document.querySelectorAll("[data-goto]").forEach(function (b) { b.addEventListener("click", function () { $("#t-md").click(); }); });

  renderProps(); renderDetail(); renderAll("all"); renderCands();
  if (location.hash === "#dispatch") $("#t-md").click();
})();
