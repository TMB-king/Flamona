/* Flamona logo switcher — dark theme = logo-dark.png, light = logo.png. */
(function () {
  function isDark() {
    try {
      var d = document.documentElement, b = document.body;
      return d.classList.contains('dark') ||
             d.getAttribute('data-theme') === 'dark' ||
             (b && (b.classList.contains('dark') || b.getAttribute('data-theme') === 'dark'));
    } catch (e) { return false; }
  }
  function paint() {
    var want = (isDark() ? 'logo-dark.png' : 'logo.png') + '?v=3';
    var imgs = document.querySelectorAll('img.brandlogo');
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].getAttribute('src') !== want) imgs[i].setAttribute('src', want);
    }
  }
  try {
    new MutationObserver(paint).observe(document.documentElement, {
      attributes: true, attributeFilter: ['class', 'data-theme'], childList: true, subtree: true
    });
  } catch (e) {}
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', paint);
  }
  paint();
})();
