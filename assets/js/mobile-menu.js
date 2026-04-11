/**
 * KONTEMI Ghost Theme — Mobile Menu
 *
 * Fullscreen overlay menu with body scroll lock, Escape key close,
 * and auto-close on link click. Configurable selectors.
 *
 * Usage: GhostMobileMenu.init({ ... })
 *
 * @version 1.0.0
 */
var GhostMobileMenu = (function () {
    'use strict';

    var initialized = false;

    var defaults = {
        menuSelector: '.mobile-menu',
        toggleSelector: '#mobile-menu-toggle',
        openClass: 'is-open',
        bodyOpenClass: 'menu-open',
        ariaExpanded: true
    };

    function init(userOptions) {
        if (initialized) return;

        var opts = {};
        for (var key in defaults) {
            opts[key] = (userOptions && userOptions[key] !== undefined) ? userOptions[key] : defaults[key];
        }

        var menu = document.querySelector(opts.menuSelector);
        var toggle = document.querySelector(opts.toggleSelector);

        if (!menu || !toggle) return;
        initialized = true;

        function open() {
            menu.classList.add(opts.openClass);
            document.body.classList.add(opts.bodyOpenClass);
            if (opts.ariaExpanded) toggle.setAttribute('aria-expanded', 'true');
        }

        function close() {
            menu.classList.remove(opts.openClass);
            document.body.classList.remove(opts.bodyOpenClass);
            if (opts.ariaExpanded) toggle.setAttribute('aria-expanded', 'false');
        }

        function isOpen() {
            return menu.classList.contains(opts.openClass);
        }

        // Toggle button
        toggle.addEventListener('click', function () {
            if (isOpen()) {
                close();
            } else {
                open();
            }
        });

        // Close on Escape
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && isOpen()) {
                close();
            }
        });

        // Close on link click (navigate away)
        menu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', close);
        });

        // Close on overlay click (if menu itself is the overlay)
        menu.addEventListener('click', function (e) {
            if (e.target === menu) {
                close();
            }
        });
    }

    return {
        init: init,
        version: '1.0.0'
    };

})();
