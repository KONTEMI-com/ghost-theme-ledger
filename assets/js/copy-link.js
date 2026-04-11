/**
 * KONTEMI Ghost Theme — Copy Link Button
 *
 * Copies the current page URL to clipboard on click, shows a
 * brief visual confirmation.
 *
 * Usage: GhostCopyLink.init({ ... })
 *
 * @version 1.0.0
 */
var GhostCopyLink = (function () {
    'use strict';

    var initialized = false;

    var defaults = {
        buttonSelector: '[data-copy-link]',
        confirmClass: 'is-copied',
        confirmDuration: 2000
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

        buttons.forEach(function (button) {
            button.addEventListener('click', function (e) {
                e.preventDefault();
                var url = button.getAttribute('data-copy-link') || window.location.href;

                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(url).then(function () {
                        showConfirm(button, opts);
                    });
                } else {
                    // Fallback for older browsers
                    var input = document.createElement('input');
                    input.value = url;
                    document.body.appendChild(input);
                    input.select();
                    document.execCommand('copy');
                    document.body.removeChild(input);
                    showConfirm(button, opts);
                }
            });
        });
    }

    function showConfirm(button, opts) {
        button.classList.add(opts.confirmClass);
        setTimeout(function () {
            button.classList.remove(opts.confirmClass);
        }, opts.confirmDuration);
    }

    return {
        init: init,
        version: '1.0.0'
    };

})();
