/**
 * KONTEMI Ghost Theme — Table Scroll Wrapper
 *
 * Wraps bare <table> elements inside content in a scrollable
 * container for mobile. Prevents horizontal page overflow.
 *
 * Usage: GhostTableWrapper.init({ ... })
 *
 * @version 1.0.0
 */
var GhostTableWrapper = (function () {
    'use strict';

    var initialized = false;

    var defaults = {
        contentSelector: '.gh-content',
        wrapperClass: 'table-scroll-wrapper'
    };

    function init(userOptions) {
        if (initialized) return;

        var opts = {};
        for (var key in defaults) {
            opts[key] = (userOptions && userOptions[key] !== undefined) ? userOptions[key] : defaults[key];
        }

        var containers = document.querySelectorAll(opts.contentSelector);
        if (!containers.length) return;
        initialized = true;

        containers.forEach(function (container) {
            var tables = container.querySelectorAll('table');
            tables.forEach(function (table) {
                if (table.parentElement.classList.contains(opts.wrapperClass)) return;
                var wrapper = document.createElement('div');
                wrapper.className = opts.wrapperClass;
                table.parentNode.insertBefore(wrapper, table);
                wrapper.appendChild(table);
            });
        });
    }

    return {
        init: init,
        version: '1.0.0'
    };

})();
