(function () {
  var data = window.FK_RESULTS;
  if (!data || !data.verified) return;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function byKey(k) { for (var i = 0; i < data.metrics.length; i++) if (data.metrics[i].key === k) return data.metrics[i]; }

  function buildImpact() {
    var wrap = el("section", "fk-impact");
    wrap.id = "fk-impact";
    wrap.setAttribute("aria-label", "Results");
    var inner = el("div", "fk-impact__inner");
    var head = el("div", "fk-impact__head");
    head.appendChild(el("span", "fk-impact__kicker", "Results"));
    head.appendChild(el("span", "fk-impact__window", "Before vs after rollout"));
    inner.appendChild(head);
    var grid = el("div", "fk-impact__grid");
    data.headline.forEach(function (k) {
      var m = byKey(k);
      var tile = el("div", "fk-impact__tile");
      tile.appendChild(el("span", "fk-impact__group", m.group));
      tile.appendChild(el("strong", "fk-impact__value", m.after));
      tile.appendChild(el("span", "fk-impact__label", m.label));
      tile.appendChild(el("span", "fk-impact__delta tone-" + m.tone, m.change + " vs before (" + m.before + ")"));
      grid.appendChild(tile);
    });
    inner.appendChild(grid);
    var foot = el("div", "fk-impact__foot");
    var link = el("a", "fk-impact__link", "How this was measured");
    link.href = "#fk-results";
    link.addEventListener("click", function (e) {
      var t = document.getElementById("fk-results");
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    foot.appendChild(link);
    inner.appendChild(foot);
    wrap.appendChild(inner);
    return wrap;
  }

  function buildResults() {
    var wrap = el("div", "fk-results");
    wrap.id = "fk-results";
    var head = el("div", "fk-results__head");
    head.appendChild(el("span", "fk-results__kicker", "What happened after rollout"));
    head.appendChild(el("h3", null, "Recovery only counts next to safety."));
    head.appendChild(el("p", null, "Payment success and time improved, and duplicate debits fell on the same delayed attempts. Each metric lists the method behind it."));
    wrap.appendChild(head);

    var table = el("div", "fk-table");
    table.setAttribute("role", "table");
    table.setAttribute("aria-label", "Before and after metrics");
    var heads = ["Metric", "Before", "After", "Change", "Method"];
    var hr = el("div", "fk-table__row fk-table__head");
    hr.setAttribute("role", "row");
    heads.forEach(function (h) { var c = el("span", null, h); c.setAttribute("role", "columnheader"); hr.appendChild(c); });
    table.appendChild(hr);
    data.metrics.forEach(function (m) {
      var row = el("div", "fk-table__row");
      row.setAttribute("role", "row");
      var name = el("div", "fk-table__metric");
      name.appendChild(el("span", "fk-table__group", m.group));
      name.appendChild(el("strong", null, m.label));
      var cells = [name, el("span", "fk-table__num", m.before), el("span", "fk-table__num", m.after), el("span", "fk-table__delta tone-" + m.tone, m.change), el("p", "fk-table__def", m.method)];
      cells.forEach(function (c, i) { c.setAttribute("role", "cell"); c.setAttribute("data-head", heads[i]); row.appendChild(c); });
      table.appendChild(row);
    });
    wrap.appendChild(table);
    return wrap;
  }

  function mount() {
    var scope = document.getElementById("scope");
    if (scope && !document.getElementById("fk-impact")) scope.parentNode.insertBefore(buildImpact(), scope);
    var measure = document.getElementById("measure");
    var plan = measure && measure.querySelector(".measurement-plan");
    if (plan && !document.getElementById("fk-results")) plan.parentNode.insertBefore(buildResults(), plan.nextSibling);
    var d = document.querySelector("#measure .plan-disclaimer");
    if (d && !d.dataset.fkResults) { d.dataset.fkResults = "1"; d.textContent = "Planned before build; results below are from the rollout."; }
    var nodes = document.querySelectorAll("#evidence p, #evidence span");
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.dataset.fkNote || n.children.length) continue;
      if (n.textContent.indexOf("I am not inventing research quotes") === -1) continue;
      n.dataset.fkNote = "1";
      n.textContent = "Firsthand on role and direction.";
    }
  }

  function boot() {
    mount();
    var tries = 0;
    var timer = setInterval(function () { mount(); if (++tries > 20) clearInterval(timer); }, 300);
    new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
