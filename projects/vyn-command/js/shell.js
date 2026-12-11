/* VYN Command — shared shell: sidebar + top bar.
 * Each page sets <body data-page="overview"> and provides <main id="main"> only.
 */
(function () {
  "use strict";

  /* built: true → tapping shows a toast instead of a dead link */
  var NAV = [
    { title: "Operate", items: [
      { key: "overview", label: "Overview", icon: "dashboard", href: "overview.html", built: true },
      { key: "attention", label: "Attention", icon: "alert", href: "incident.html", built: true, badge: 2 },
      { key: "robots", label: "Robots", icon: "bot", href: "robot.html", built: true },
      { key: "orchestration", label: "Orchestration", icon: "shuffle", href: "orchestration.html", built: true }
    ] },
    { title: "Accountability", items: [
      { key: "activity", label: "Activity log", icon: "log", href: "activity.html", built: true }
    ] },
    { title: "Setup", items: [
      { key: "deployment", label: "Deployment", icon: "tablet", href: "deployment.html", built: true }
    ] }
  ];

  var CRUMBS = {
    overview: ["Fleet", "Overview"],
    attention: ["Fleet", "Attention", "Incident workspace"],
    incident: ["Fleet", "Attention", "Incident workspace"],
    robots: ["Fleet", "Robots", "VYN-07"],
    orchestration: ["Fleet", "Orchestration"],
    activity: ["Fleet", "Activity log"],
    deployment: ["Setup", "Deployment"]
  };

  var page = document.body.dataset.page || "overview";
  var I = window.VYNIcon;

  function navHtml() {
    return NAV.map(function (g) {
      var items = g.items.map(function (n) {
        var current = n.key === page ? ' aria-current="page"' : "";
        var badge = n.badge ? '<span class="nav__badge" aria-label="' + n.badge + ' items need attention">' + n.badge + "</span>" : "";
        return '<li><a class="nav__item" href="' + n.href + '"' + current + (n.built ? "" : ' data-unbuilt="' + n.label + '"') + ">" +
          I(n.icon) + "<span>" + n.label + "</span>" + badge + "</a></li>";
      }).join("");
      return '<div><p class="nav__group-title">' + g.title + '</p><ul class="nav__list">' + items + "</ul></div>";
    }).join("");
  }

  var crumbs = (CRUMBS[page] || ["Fleet"]).map(function (c, i, a) {
    return i === a.length - 1 ? "<strong>" + c + "</strong>" : "<span>" + c + "</span>" + I("chevron-right", "icon--14");
  }).join("");

  var html =
    '<a class="skip-link" href="#main">Skip to content</a>' +
    '<aside class="sidebar" aria-label="Primary">' +
      '<div class="sidebar__brand"><a href="overview.html" class="brand__word" aria-label="VYN Command home">VYN</a><span class="brand__sub">Command</span></div>' +
      '<nav class="nav" aria-label="Main navigation">' + navHtml() + "</nav>" +
      '<div class="sidebar__foot">' +
        '<div class="sidebar__foot-row">' + I("building", "icon--16") + "<span>Riverside Campus</span></div>" +
        '<p class="sidebar__foot-note">Design concept · sample data</p>' +
      "</div>" +
    "</aside>" +
    '<header class="topbar" role="banner" style="margin-left:var(--sidebar-w)">' +
      '<nav class="crumbs" aria-label="Breadcrumb">' + crumbs + "</nav>" +
      '<div class="search" role="search">' + I("search", "icon--18") +
        '<input class="search__input" type="search" placeholder="Search robots, missions, locations" aria-label="Search robots, missions or locations" data-search>' +
        '<span class="search__kbd" aria-hidden="true">⌘K</span></div>' +
      '<div class="topbar__right">' +
        '<button class="select-btn" type="button" aria-label="Campus: Riverside Campus">' + I("map-pin", "icon--16") + "<span>Riverside Campus</span>" + I("chevron-down", "icon--16") + "</button>" +
        '<button class="icon-btn" type="button" aria-label="Notifications, 2 unread">' + I("bell") + '<span class="icon-btn__dot"></span></button>' +
        '<button class="user" type="button" aria-label="Account: Jordan Diaz, Operations"><span class="user__avatar" aria-hidden="true">JD</span>' +
          '<span><span class="user__name" style="display:block">Jordan Diaz</span><span class="user__role" style="display:block">Operations</span></span>' + I("chevron-down", "icon--16") + "</button>" +
      "</div>" +
    "</header>" +
    '<div class="toast" data-toast role="status" aria-live="polite"></div>';

  document.body.insertAdjacentHTML("afterbegin", html);

  /* Toast for screens not built yet */
  var toast = document.querySelector("[data-toast]");
  var timer;
  window.VYNToast = function (msg) {
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove("is-visible"); }, 2200);
  };
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-unbuilt]");
    if (!a) return;
    e.preventDefault();
    window.VYNToast(a.dataset.unbuilt + " screen is next on the build list");
  });

  /* ⌘K or / focuses search */
  document.addEventListener("keydown", function (e) {
    var tag = (document.activeElement || {}).tagName;
    if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA")) {
      e.preventDefault();
      document.querySelector("[data-search]").focus();
    }
  });
})();

/* Tell a parent viewer (viewer.html) which screen this is. */
(function () {
  try {
    if (window.parent !== window) {
      var f = location.pathname.split("/").pop() || "overview.html";
      window.parent.postMessage({ vynPage: f + location.search }, "*");
    }
  } catch (e) {}
})();
