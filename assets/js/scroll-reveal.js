/**
 * KONTEMI Ghost Theme — Scroll Reveal
 *
 * Adds a visibility class to elements when they enter the viewport.
 * Uses IntersectionObserver. Respects prefers-reduced-motion.
 *
 * Usage: GhostScrollReveal.init({ ... })
 *
 * @version 1.0.0
 */
var GhostScrollReveal = (function () {
    'use strict';

    var initialized = false;

    var defaults = {
        selector: '.reveal, .post-card',
        visibleClass: 'is-visible',
        threshold: 0.1,
        rootMargin: '0px'
    };

    function init(userOptions) {
        if (initialized) return;

        var opts = {};
        for (var key in defaults) {
            opts[key] = (userOptions && userOptions[key] !== undefined) ? userOptions[key] : defaults[key];
        }

        // Respect reduced motion — make all elements visible immediately
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            var elements = document.querySelectorAll(opts.selector);
            elements.forEach(function (el) {
                el.classList.add(opts.visibleClass);
            });
            return;
        }

        if (!('IntersectionObserver' in window)) return;

        var elements = document.querySelectorAll(opts.selector);
        if (!elements.length) return;
        initialized = true;

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add(opts.visibleClass);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: opts.threshold,
            rootMargin: opts.rootMargin
        });

        elements.forEach(function (el) {
            observer.observe(el);
        });
    }

    return {
        init: init,
        version: '1.0.0'
    };

})();
