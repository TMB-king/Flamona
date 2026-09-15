/* Flamona — casual source-view deterrent.
   NOTE: client-side code can NEVER be fully hidden. A browser must download and
   run it, so anyone can still read it via the Network tab, by disabling
   JavaScript, or with external tools. This only discourages casual users.
   Real protection = keep secrets and premium logic on the server (edge functions).

   Audit 2026-08-28 — two things changed, nothing was removed:
   1. Form fields are exempt. Blocking the context menu everywhere also killed
      paste, cut, spell-check, autofill and "undo" inside inputs and textareas —
      the Summary box, the search field, the chat composer. That cost real users
      real functionality and protected nothing: text a person typed themselves is
      not the content this file is guarding.
   2. The pages that load it were made consistent (see below). It was absent from
      speaking.html and classroom.html, so the deterrent was one URL away from
      being bypassed. The public pages (index, pricing, terms) deliberately do NOT
      load it — there is nothing to protect there, and blocking right-click on a
      landing page stops people copying the link or opening it in a new tab. */
(function () {
  // Anything the visitor types into is left alone.
  function isEditable(el) {
    for (var n = el; n && n !== document; n = n.parentNode) {
      if (!n.tagName) continue;
      var t = n.tagName.toUpperCase();
      if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return true;
      if (n.isContentEditable) return true;
    }
    return false;
  }

  // block the right-click context menu, except on form fields
  document.addEventListener('contextmenu', function (e) {
    if (isEditable(e.target)) return;
    e.preventDefault();
  }, { capture: true });

  // block the most common "view source" / "open devtools" shortcuts
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if (e.key === 'F12') { e.preventDefault(); return false; }
    if (e.ctrlKey && k === 'u') { e.preventDefault(); return false; }                         // view source
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (k === 'i' || k === 'j' || k === 'c')) {     // devtools
      e.preventDefault(); return false;
    }
    if (e.metaKey && e.altKey && (k === 'i' || k === 'j' || k === 'c')) { e.preventDefault(); return false; } // mac
  }, { capture: true });
})();
