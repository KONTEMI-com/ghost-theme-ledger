/**
 * KONTEMI Ghost Theme — Smart Header
 *
 * Hides header on scroll down, reveals on scroll up.
 * Uses requestAnimationFrame for performance.
 *
 * Usage: GhostSmartHeader.init({ ... })
 *
 * @version 1.0.0
 */
var GhostSmartHeader = (function () {
    'use strict';

    var initialized = false;

    var defaults = {
        headerSelector: '#site-header',
        hiddenClass: 'header-hidden',
        visibleClass: 'header-visible',
        threshold: 80
    };

    function init(userOptions) {
        if (initialized) return;

        var opts = {};
        for (var key in defaults) {
            opts[key] = (userOptions && userOptions[key] !== undefined) ? userOptions[key] : defaults[key];
        }

        var header = document.querySelector(opts.headerSelector);
        if (!header) return;
        initialized = true;

        var lastScrollY = 0;
        var ticking = false;

        function update() {
            var currentScrollY = window.scrollY;

            if (currentScrollY < opts.threshold) {
                header.classList.remove(opts.hiddenClass);
                header.classList.remove(opts.visibleClass);
            } else if (currentScrollY > lastScrollY) {
                header.classList.add(opts.hiddenClass);
                header.classList.remove(opts.visibleClass);
            } else {
                header.classList.remove(opts.hiddenClass);
                header.classList.add(opts.visibleClass);
            }

            lastScrollY = currentScrollY;
            ticking = false;
        }

        window.addEventListener('scroll', function () {
            if (!ticking) {
                requestAnimationFrame(update);
                ticking = true;
            }
        }, { passive: true });
    }

    return {
        init: init,
        version: '1.0.0'
    };

})();
