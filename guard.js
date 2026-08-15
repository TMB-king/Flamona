/* Flamona — casual source-view deterrent.
   NOTE: client-side code can NEVER be fully hidden. A browser must download and
   run it, so anyone can still read it via the Network tab, by disabling
   JavaScript, or with external tools. This only discourages casual users.
   Real protection = keep secrets and premium logic on the server (edge functions). */
(function () {
  // block the right-click context menu
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); }, { capture: true });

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
