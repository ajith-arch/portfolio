/* VYN Command — Fleet overview: renders sample data into the page. */
(function () {
  "use strict";
  var D = window.VYN_DATA;
  var I = window.VYNIcon;
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  document.querySelector("[data-updated]").textContent = D.updated;

  /* ---------- KPI strip ---------- */
  var f = D.fleet;
  var pct = function (n) { return Math.round((n / f.total) * 100) + "% of fleet"; };
  var kpis = [
    { label: "Total robots", value: f.total, sub: "All online", icon: "bot", tone: "" },
    { label: "On mission", value: f.onMission, sub: pct(f.onMission), icon: "navigation", tone: "info" },
    { label: "Charging", value: f.charging, sub: pct(f.charging), icon: "zap", tone: "ok" },
    { label: "Standby", value: f.standby, sub: pct(f.standby), icon: "pause-circle", tone: "" },
    { label: "Needs attention", value: f.attention, sub: "Needs a human", icon: "alert", tone: "crit", attention: true }
  ];
  $("[data-kpis]").innerHTML = kpis.map(function (k) {
    return '<div class="card kpi' + (k.attention ? " kpi--attention" : "") + '">' +
      '<span class="kpi__icon' + (k.tone ? " kpi__icon--" + k.tone : "") + '">' + I(k.icon, "icon--24") + "</span>" +
      "<div><div class=\"kpi__label\">" + k.label + '</div><div class="kpi__value">' + k.value + '</div><div class="kpi__sub">' + (k.attention ? I("alert", "icon--14") : "") + k.sub + "</div></div></div>";
  }).join("");

  /* ---------- Attention queue ---------- */
  var count = D.attention.length;
  $("[data-queue-count]").innerHTML = I("alert", "icon--14") + count + " need" + (count === 1 ? "s" : "") + " a decision";

  $("[data-queue]").innerHTML = D.attention.map(function (a) {
    var sevIcon = a.severity === "crit" ? "octagon-x" : "battery-low";
    var sec = a.secondary ? '<a class="btn btn--secondary" href="' + a.secondary.href + '" data-unbuilt="Remote assist">' + I("headset", "icon--16") + a.secondary.label + "</a>" : "";
    return '<article class="q-item" aria-labelledby="' + a.id + '-t">' +
      '<div class="q-item__top">' +
        '<span class="q-item__sev q-item__sev--' + a.severity + '">' + I(sevIcon, "icon--20") + "</span>" +
        '<div class="q-item__main">' +
          '<div class="q-item__tags">' +
            '<span class="chip chip--' + a.severity + '">' + I("alert", "icon--14") + a.severityLabel + "</span>" +
            '<span class="mono q-item__id">' + a.robot + '</span><span class="muted">·</span><span class="mono q-item__id">Mission ' + a.mission + "</span>" +
            '<span class="chip chip--' + a.state.tone + '">' + I(a.state.icon, "icon--14") + a.state.label + "</span>" +
          "</div>" +
          '<h3 class="q-item__title" id="' + a.id + '-t">' + esc(a.title) + "</h3>" +
        "</div>" +
        '<span class="q-item__age">' + I("clock", "icon--14") + a.age + "</span>" +
      "</div>" +
      '<div class="q-item__body">' +
        '<div class="q-col">' +
          '<p class="q-col__label">What happened</p>' +
          '<p class="q-col__text">' + esc(a.what) + "</p>" +
          '<div class="conf"><span class="conf__value">' + a.confidence + '% confidence</span><span class="conf__bar" aria-hidden="true"><span class="conf__fill" style="width:' + a.confidence + '%;display:block"></span></span></div>' +
          '<p class="conf__basis">Basis: ' + esc(a.basis) + "</p>" +
        "</div>" +
        '<div class="q-col">' +
          '<p class="q-col__label">' + I("sparkles", "icon--14") + "Recommended</p>" +
          '<p class="q-col__rec">' + esc(a.recommend) + "</p>" +
          '<p class="q-col__row"><strong>Consequence:</strong> ' + esc(a.consequence) + "</p>" +
          '<p class="q-col__row"><strong>Alternative:</strong> ' + esc(a.alternative) + "</p>" +
        "</div>" +
      "</div>" +
      '<div class="q-item__actions">' +
        '<a class="btn btn--primary" href="' + a.primary.href + '" data-unbuilt="' + (a.primary.href.indexOf("incident") > -1 ? "Incident workspace" : "Orchestration") + '">' + a.primary.label + I("arrow-right", "icon--16") + "</a>" + sec +
        '<span class="q-item__note">Nothing changes until you approve</span>' +
      "</div>" +
    "</article>";
  }).join("");

  /* ---------- Healthy robots (compressed) ---------- */
  $("[data-healthy-label]").textContent = D.healthyCount + " robots healthy";
  $("[data-healthy]").innerHTML = D.healthy.map(function (h) {
    return '<div class="healthy__row"><span class="mono">' + h.robot + "</span><span>" + h.state + "</span><span class=\"muted\">" + esc(h.mission) + "</span><span>" + h.battery + "%</span></div>";
  }).join("") + '<p class="healthy__more">+ ' + (D.healthyCount - D.healthy.length) + " more healthy robots</p>";

  var toggle = $("[data-healthy-toggle]");
  var list = $("[data-healthy]");
  toggle.addEventListener("click", function () {
    var open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    list.hidden = open;
  });

  /* ---------- Automation notice ---------- */
  var au = D.automation;
  $("[data-automation]").innerHTML = I("sparkles", "icon--18") +
    "<span><strong>The system handled " + au.count + " low-risk actions on its own in the " + au.window + ".</strong> " + au.detail + ".</span>" +
    '<a class="link" href="activity.html" data-unbuilt="Activity log">View activity log' + I("arrow-right", "icon--16") + "</a>";

  /* ---------- Missions ---------- */
  $("[data-mission-count]").textContent = D.missionTotal;
  $("[data-mission-total]").textContent = D.missionTotal;
  $("[data-missions]").innerHTML = D.missions.map(function (m) {
    var low = m.battery < 30;
    return '<tr class="' + (m.flag ? "m-flag" : "") + '">' +
      '<td><span class="mono m-id">' + m.id + '</span><span class="mono m-robot">' + m.robot + "</span></td>" +
      '<td><span class="m-route">' + esc(m.from) + I("arrow-right", "icon--14") + esc(m.to) + "</span></td>" +
      '<td><span class="chip chip--' + m.status.tone + '">' + I(m.status.icon, "icon--14") + m.status.label + "</span></td>" +
      "<td>" + m.eta + "</td>" +
      '<td class="num"><span class="m-bat"><span class="m-bat__bar" aria-hidden="true"><span class="m-bat__fill' + (low ? " m-bat__fill--low" : "") + '" style="width:' + m.battery + '%"></span></span>' + m.battery + "%</span></td>" +
    "</tr>";
  }).join("");

  /* ---------- Map markers ---------- */
  var kindIcon = { crit: "octagon-x", warn: "battery-low", ok: "navigation", idle: "bot" };
  $("[data-markers]").innerHTML = D.markers.map(function (m) {
    var label = m.label ? '<span class="m-pin__label">' + esc(m.label) + "</span>" : "";
    return '<div class="m-pin m-pin--' + m.kind + '" style="left:' + m.x + "%;top:" + m.y + '%">' +
      '<span class="m-pin__dot">' + I(kindIcon[m.kind]) + "</span>" + label + "</div>";
  }).join("");

  /* ---------- System health ---------- */
  $("[data-health]").innerHTML = D.health.map(function (h) {
    return '<div class="health__row"><span class="health__icon">' + I(h.icon, "icon--18") + "</span>" +
      '<div><div class="health__label">' + h.label + '</div><div class="health__value">' + h.value + "</div></div>" +
      '<span class="chip chip--' + h.tone + '">' + I("check-circle", "icon--14") + h.chip + "</span></div>";
  }).join("");

  /* ---------- Buttons that only acknowledge ---------- */
  document.querySelectorAll("[data-toast-msg]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); window.VYNToast(el.dataset.toastMsg); });
  });

  /* ---------- Design states: ?state=degraded | clear | approved ---------- */
  var state = (location.search.match(/state=(\w+)/) || [0, "normal"])[1];
  document.querySelectorAll("[data-states] button").forEach(function (b) {
    b.setAttribute("aria-pressed", String(b.dataset.s === state));
    b.addEventListener("click", function () { location.search = b.dataset.s === "normal" ? "" : "?state=" + b.dataset.s; });
  });
  var banner = $("[data-state-banner]");
  var setCount = function (n, tone) { var c = $("[data-queue-count]"); c.className = "chip chip--" + tone + " queue__count"; c.innerHTML = I(n ? "alert" : "check-circle", "icon--14") + n + " need" + (n === 1 ? "s" : "") + " a decision"; };
  var setAttn = function (n) { var v = document.querySelector(".kpi--attention .kpi__value"); if (v) v.textContent = n; var sub = document.querySelector(".kpi--attention .kpi__sub"); if (sub && !n) { sub.innerHTML = "Nothing waiting"; } var nb = document.querySelector(".nav__badge"); if (nb) { if (n) nb.textContent = n; else nb.remove(); } };

  if (state === "degraded") {
    banner.innerHTML = '<div class="banner banner--warn" role="alert">' + I("alert", "icon--18") + "<span><strong>AI recommendations are unavailable.</strong> You are seeing raw sensor and battery readings. Nothing is recommended or handled automatically, and every action needs your decision.</span>" + '<a class="link" href="orchestration.html#dispatch">Open manual dispatch' + I("arrow-right", "icon--16") + "</a></div>";
    document.querySelectorAll(".q-item").forEach(function (it, i) {
      var a = D.attention[i];
      var cols = it.querySelectorAll(".q-col");
      cols[0].querySelectorAll(".conf, .conf__basis").forEach(function (n) { n.remove(); });
      cols[0].querySelector(".q-col__label").textContent = "Raw reading";
      cols[1].className = "q-col q-col--raw";
      cols[1].innerHTML = '<p class="q-col__label">' + I("alert", "icon--14") + 'Recommendation unavailable</p><p class="q-col__text">' + (i === 0 ? "Obstacle sensor: object 2.1 m ahead. Camera: unclear. Robot is stopped." : "Battery 22%. Distance left 1.4 km. No prediction available.") + '</p><p class="q-col__row">Decide with manual dispatch or remote assist.</p>';
      it.querySelector(".q-item__note").textContent = "No automatic actions while AI is down";
      var pb = it.querySelector(".btn--primary"); pb.innerHTML = "Open manual dispatch" + I("arrow-right", "icon--16"); pb.setAttribute("href", "orchestration.html#dispatch"); pb.dataset.unbuilt = "";
    });
    $("[data-automation]").className = "banner banner--warn";
    $("[data-automation]").innerHTML = I("pause-circle", "icon--18") + "<span><strong>Automatic actions are paused.</strong> Idle-robot charging and minor reroutes resume when AI is back.</span>";
    var rows = document.querySelectorAll("[data-health] .health__row");
    if (rows[1]) { rows[1].querySelector(".health__value").textContent = "Not responding since 10:19 AM"; var c1 = rows[1].querySelector(".chip"); c1.className = "chip chip--warn"; c1.innerHTML = I("alert", "icon--14") + "Unavailable"; }
    if (rows[2]) { rows[2].querySelector(".health__value").textContent = "Manual only"; var c2 = rows[2].querySelector(".chip"); c2.className = "chip chip--warn"; c2.innerHTML = I("alert", "icon--14") + "Manual"; }
    $(".health__note").textContent = "Telemetry and manual dispatch keep working. Recommendations return automatically when the service recovers.";
  }

  if (state === "clear") {
    setCount(0, "ok"); setAttn(0);
    $("[data-queue]").innerHTML = '<div class="empty-q"><span class="empty-q__i">' + I("check-circle", "icon--24") + "</span><h3>All clear</h3><p>No robot needs a decision right now. The system is handling routine actions on its own and will bring you anything with consequences.</p><p><strong>Last decision:</strong> Reroute for VYN-04 approved by Jordan Diaz at 10:25 AM</p></div>";
    $("[data-healthy-label]").textContent = "24 robots healthy";
    banner.innerHTML = "";
    var kt = document.querySelector(".kpi--attention"); if (kt) { kt.classList.remove("kpi--attention"); kt.querySelector(".kpi__icon").className = "kpi__icon kpi__icon--ok"; kt.querySelector(".kpi__label").textContent = "Needs attention"; }
    document.querySelectorAll("[data-missions] tr").forEach(function (r, i) { r.classList.remove("m-flag"); if (i < 2) { r.children[2].innerHTML = '<span class="chip chip--info">' + I("navigation", "icon--14") + "Delivering</span>"; r.children[3].textContent = i ? "9 min" : "14 min"; } });
    document.querySelectorAll(".m-pin--crit, .m-pin--warn").forEach(function (mk) { var lab = mk.querySelector(".m-pin__label"); mk.className = "m-pin m-pin--ok"; if (lab) lab.textContent = lab.textContent.split(" · ")[0]; mk.querySelector("use").setAttribute("href", "#i-navigation"); });
  }

  if (state === "approved") {
    banner.innerHTML = '<div class="banner banner--ok" role="status">' + I("check-circle", "icon--18") + "<span><strong>Reroute approved.</strong> VYN-04 is resuming via Student Union Walkway. New ETA 10:43 AM. The receiver has been told about a short delay.</span>" + '<a class="link" href="activity.html">View in activity log' + I("arrow-right", "icon--16") + "</a></div>";
    var first = document.querySelector(".q-item"); if (first) first.remove();
    setCount(1, "warn"); setAttn(1);
    var row = document.querySelector("[data-missions] tr");
    if (row) { row.classList.remove("m-flag"); row.children[2].innerHTML = '<span class="chip chip--ok">' + I("check-circle", "icon--14") + "Resuming</span>"; row.children[3].textContent = "14 min"; }
    var mk = document.querySelector(".m-pin--crit"); if (mk) { mk.className = "m-pin m-pin--ok"; mk.querySelector(".m-pin__label").textContent = "VYN-04 · Resuming"; mk.querySelector("use").setAttribute("href", "#i-navigation"); }
  }
})();
