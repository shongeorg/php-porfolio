(function () {
    "use strict";

    function applyHtmxConfig() {
        if (window.htmx) {
            window.htmx.config.responseHandling = [
                { code: "204", swap: false },
                { code: "[23]..", swap: true },
                { code: "422", swap: true },
                { code: "[45]..", swap: false, error: true }
            ];
        }
    }

    function wireNavToggle() {
        var toggle = document.querySelector(".nav-toggle");
        var list = document.querySelector(".site-nav__list");
        if (!toggle || !list) {
            return;
        }
        toggle.addEventListener("click", function () {
            var open = list.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
        });
    }

    function systemDark() {
        return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    }

    function effectiveTheme() {
        var current = document.documentElement.getAttribute("data-theme") || "system";
        if (current === "dark") { return "dark"; }
        if (current === "light") { return "light"; }
        return systemDark() ? "dark" : "light";
    }

    function syncToggles() {
        var theme = effectiveTheme();
        var toggles = document.querySelectorAll("[data-theme-toggle]");
        for (var i = 0; i < toggles.length; i++) { syncToggle(toggles[i], theme); }
    }

    function syncToggle(toggle, theme) {
        var isDark = theme === "dark";
        toggle.setAttribute("aria-pressed", isDark ? "true" : "false");
        toggle.setAttribute("aria-label", isDark ? "Увімкнути світлу тему" : "Увімкнути темну тему");
        toggle.setAttribute("title", isDark ? "Увімкнути світлу тему" : "Увімкнути темну тему");
        var icon = toggle.querySelector("[data-theme-icon]");
        if (icon) { icon.textContent = isDark ? "☀" : "☾"; }
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        try { window.localStorage.setItem("app_theme", theme); } catch (e) {}
        document.cookie = "app_theme=" + theme + "; path=/; max-age=" + (60 * 60 * 24 * 365) + "; samesite=lax";
        syncToggles();
    }

    function initTheme() {
        var stored = null;
        try { stored = window.localStorage.getItem("app_theme"); } catch (e) {}
        var match = document.cookie.match(/(?:^|; )app_theme=(dark|light)/);
        var theme = stored || (match ? match[1] : "system");
        if (theme !== "dark" && theme !== "light") { theme = "system"; }
        document.documentElement.setAttribute("data-theme", theme);
        syncToggles();
        if (window.matchMedia) {
            window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
                if ((document.documentElement.getAttribute("data-theme") || "system") === "system") { syncToggles(); }
            });
        }
    }

    document.addEventListener("click", function (event) {
        var toggle = event.target.closest ? event.target.closest("[data-theme-toggle]") : null;
        if (!toggle) { return; }
        applyTheme(effectiveTheme() === "dark" ? "light" : "dark");
    });


    function wireImagePreviews() {
        var inputs = document.querySelectorAll("[data-image-input]");
        for (var i = 0; i < inputs.length; i++) {
            (function (input) {
                input.addEventListener("change", function () {
                    var field = input.closest(".field");
                    var preview = field ? field.querySelector("[data-image-preview]") : null;
                    if (!preview) { return; }
                    if (input.files && input.files[0]) {
                        var file = input.files[0];
                        if (file.type.indexOf("image/") !== 0) { return; }
                        var url = URL.createObjectURL(file);
                        preview.src = url;
                        preview.hidden = false;
                        var previous = preview.getAttribute("data-object-url");
                        if (previous) { try { URL.revokeObjectURL(previous); } catch (e) {} }
                        preview.setAttribute("data-object-url", url);
                    }
                });
            })(inputs[i]);
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        applyHtmxConfig();
        wireNavToggle();
        initTheme();
        wireImagePreviews();
    });

    if (document.readyState !== "loading") {
        applyHtmxConfig();
        initTheme();
    }
})();
