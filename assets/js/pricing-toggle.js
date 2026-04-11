/**
 * KONTEMI Ghost Theme — Pricing Toggle
 *
 * Switches between monthly and yearly pricing display.
 * Toggles active class on buttons and show/hide class on prices.
 *
 * Usage: GhostPricingToggle.init({ ... })
 *
 * @version 1.0.0
 */
var GhostPricingToggle = (function () {
    'use strict';

    var initialized = false;

    var defaults = {
        buttonSelector: '.pricing-toggle-button',
        activeClass: 'is-active',
        containerSelector: '.pricing-section, .signup-page, .pricing-page',
        yearlyClass: 'show-yearly'
    };

    function init(userOptions) {
        if (initialized) return;

        var opts = {};
        for (var key in defaults) {
            opts[key] = (userOptions && userOptions[key] !== undefined) ? userOptions[key] : defaults[key];
        }

        var buttons = document.querySelectorAll(opts.buttonSelector);
        if (!buttons.length) return;
        initialized = true;

        var container = document.querySelector(opts.containerSelector);

        buttons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                // Toggle active state on buttons
                buttons.forEach(function (b) {
                    b.classList.remove(opts.activeClass);
                });
                btn.classList.add(opts.activeClass);

                // Toggle yearly class on container
                var isYearly = btn.getAttribute('data-interval') === 'yearly' ||
                               btn.textContent.trim().toLowerCase().indexOf('year') >= 0;

                if (container) {
                    if (isYearly) {
                        container.classList.add(opts.yearlyClass);
                    } else {
                        container.classList.remove(opts.yearlyClass);
                    }
                }
            });
        });
    }

    return {
        init: init,
        version: '1.0.0'
    };

})();
