/**
 * KONTEMI Ghost Theme — Toggle Card Handler
 *
 * Handles Ghost editor toggle/accordion cards. Clicks the heading
 * to toggle open/close state via data attribute.
 *
 * Usage: GhostToggleCards.init({ ... })
 *
 * @version 1.0.0
 */
var GhostToggleCards = (function () {
    'use strict';

    var initialized = false;

    var defaults = {
        cardSelector: '.kg-toggle-card',
        headingSelector: '.kg-toggle-heading',
        stateAttribute: 'data-kg-toggle-state',
        openValue: 'open',
        closeValue: 'close'
    };

    function init(userOptions) {
        if (initialized) return;

        var opts = {};
        for (var key in defaults) {
            opts[key] = (userOptions && userOptions[key] !== undefined) ? userOptions[key] : defaults[key];
        }

        var cards = document.querySelectorAll(opts.cardSelector);
        if (!cards.length) return;
        initialized = true;

        cards.forEach(function (card) {
            var heading = card.querySelector(opts.headingSelector);
            if (!heading) return;

            heading.style.cursor = 'pointer';
            heading.addEventListener('click', function () {
                var current = card.getAttribute(opts.stateAttribute);
                card.setAttribute(
                    opts.stateAttribute,
                    current === opts.closeValue ? opts.openValue : opts.closeValue
                );
            });
        });
    }

    return {
        init: init,
        version: '1.0.0'
    };

})();
