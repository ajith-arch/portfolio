/* VYN Command — shared UI helpers: confirm dialog, tabs, buttons that only acknowledge. */
(function () {
  "use strict";
  var I = window.VYNIcon;
  window.VYNConfirm = function (o) {
    var prev = document.activeElement;
    var bg = document.createElement("div");
    bg.className = "modal-bg";
    bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="m-t"><h2 class="modal__title" id="m-t">' + o.title + "</h2>" +
      '<p class="modal__body">' + o.body + "</p>" +
      (o.items ? '<ul class="modal__list">' + o.items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="modal__foot"><button class="btn btn--secondary" type="button" data-no>Cancel</button><button class="btn btn--primary" type="button" data-yes>' + (o.confirm || "Confirm") + "</button></div></div>";
    document.body.appendChild(bg);
    var yes = bg.querySelector("[data-yes]");
    function close() { document.removeEventListener("keydown", key); bg.remove(); if (prev && prev.focus) prev.focus(); }
    function key(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", key);
    bg.addEventListener("click", function (e) { if (e.target === bg) close(); });
    bg.querySelector("[data-no]").addEventListener("click", close);
    yes.addEventListener("click", function () { close(); if (o.onConfirm) o.onConfirm(); });
    yes.focus();
  };
  document.querySelectorAll('[role="tablist"]').forEach(function (tl) {
    var tabs = tl.querySelectorAll('[role="tab"]');
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.setAttribute("aria-selected", String(x === t)); var p = document.getElementById(x.getAttribute("aria-controls")); if (p) p.hidden = x !== t; });
      });
    });
  });
  document.querySelectorAll("[data-toast-msg]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); window.VYNToast(el.dataset.toastMsg); });
  });
})();
