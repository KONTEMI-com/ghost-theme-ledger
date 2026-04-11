/**
 * KONTEMI Ghost Theme — Back to Top Button
 *
 * Shows a button after scrolling past a threshold, smooth-scrolls
 * to top on click. Respects prefers-reduced-motion.
 *
 * Usage: GhostBackToTop.init({ ... })
 *
 * @version 1.0.0
 */
var GhostBackToTop = (function () {
    'use strict';

    var initialized = false;

    var defaults = {
        buttonSelector: '#back-to-top',
        visibleClass: 'is-visible',
        threshold: 500
    };

    function init(userOptions) {
        if (initialized) return;

        var opts = {};
        for (var key in defaults) {
            opts[key] = (userOptions && userOptions[key] !== undefined) ? userOptions[key] : defaults[key];
        }

        var button = document.querySelector(opts.buttonSelector);
        if (!button) return;
        initialized = true;

        var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var ticking = false;

        function update() {
            if (window.scrollY > opts.threshold) {
                button.classList.add(opts.visibleClass);
            } else {
                button.classList.remove(opts.visibleClass);
            }
            ticking = false;
        }

        window.addEventListener('scroll', function () {
            if (!ticking) {
                requestAnimationFrame(update);
                ticking = true;
            }
        }, { passive: true });

        button.addEventListener('click', function () {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
        });
    }

    return {
        init: init,
        version: '1.0.0'
    };

})();
