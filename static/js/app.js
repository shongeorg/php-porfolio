(function () {
  var root = document.documentElement;

  function prefersDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function effectiveTheme() {
    var current = root.getAttribute('data-theme') || 'light';
    if (current === 'system') {
      return prefersDark() ? 'dark' : 'light';
    }
    return current === 'dark' ? 'dark' : 'light';
  }

  function syncToggle(toggle, theme) {
    var icon = toggle.querySelector('[aria-hidden="true"]');
    if (icon) {
      icon.textContent = theme === 'dark' ? '☀' : '☾';
    }
    toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    toggle.setAttribute('title', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }

  function setTheme(next) {
    root.setAttribute('data-theme', next);
    var cookie = 'app_theme=' + next + '; path=/; max-age=' + 60 * 60 * 24 * 365 + '; samesite=lax';
    if (location.protocol === 'https:') {
      cookie += '; secure';
    }
    document.cookie = cookie;
    var toggles = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].setAttribute('data-theme', next);
      syncToggle(toggles[i], next);
    }
  }

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest('[data-theme-toggle]');
    if (!toggle) {
      return;
    }
    var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    setTheme(next);
  });

  var toggles = document.querySelectorAll('[data-theme-toggle]');
  for (var i = 0; i < toggles.length; i++) {
    syncToggle(toggles[i], effectiveTheme());
  }
})();
