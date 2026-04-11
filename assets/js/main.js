(function () {
    'use strict';

    // =========================================================================
    // Mobile Menu — shared library
    // =========================================================================

    GhostMobileMenu.init({
        menuSelector: '#mobile-menu',
        toggleSelector: '#mobile-menu-toggle',
        openClass: 'is-open',
        bodyOpenClass: 'menu-open'
    });

    // =========================================================================
    // Smart Header — shared library
    // =========================================================================

    GhostSmartHeader.init({
        headerSelector: '#site-header',
        hiddenClass: 'header-hidden',
        visibleClass: 'header-visible',
        threshold: 80
    });

    // =========================================================================
    // Table of Contents (TOC) Sidebar — shared library
    // =========================================================================

    GhostTOC.init({
        contentSelector: '.post-full-content',
        navSelector: '#post-toc-nav',
        sidebarSelector: '#post-toc',
        progressBarSelector: '#post-toc-progress-bar',
        classPrefix: 'post-toc',
        minHeadings: 3,
        headerOffset: 80
    });

    // =========================================================================
    // Auth Form State Handling (theme-specific)
    // =========================================================================

    var authForms = document.querySelectorAll('[data-members-form]');

    authForms.forEach(function (form) {
        var successEl = form.parentElement.querySelector('.auth-success');

        form.addEventListener('submit', function () {
            form.classList.add('is-loading');
        });

        var errorEl = form.querySelector('[data-members-error]');
        if (errorEl) {
            var errorObserver = new MutationObserver(function () {
                if (errorEl.textContent.trim()) {
                    form.classList.remove('is-loading');
                }
            });
            errorObserver.observe(errorEl, { childList: true, characterData: true, subtree: true });
        }

        var formObserver = new MutationObserver(function (mutations) {
            mutations.forEach(function (mutation) {
                if (mutation.type === 'attributes') {
                    var success = form.classList.contains('success') ||
                                  form.hasAttribute('data-members-success');
                    if (success) {
                        form.classList.remove('is-loading');
                        form.style.display = 'none';
                        if (successEl) {
                            successEl.classList.add('is-visible');
                        }
                        var altLink = form.parentElement.querySelector('.auth-alternate');
                        if (altLink) altLink.style.display = 'none';
                    }
                }
            });
        });
        formObserver.observe(form, { attributes: true, attributeFilter: ['class', 'data-members-success'] });
    });

    // =========================================================================
    // Table Scroll Wrapper — shared library
    // =========================================================================

    GhostTableWrapper.init({
        contentSelector: '.gh-content, .post-full-content'
    });

    // =========================================================================
    // Toggle Cards — shared library
    // =========================================================================

    GhostToggleCards.init();

    // =========================================================================
    // Copy Link — shared library
    // =========================================================================

    GhostCopyLink.init({
        buttonSelector: '[data-copy-link]',
        confirmClass: 'is-copied',
        confirmDuration: 2000
    });

    // =========================================================================
    // Back to Top — shared library
    // =========================================================================

    GhostBackToTop.init({
        buttonSelector: '#back-to-top',
        visibleClass: 'is-visible',
        threshold: 300
    });

    // =========================================================================
    // Pricing Toggle — shared library
    // =========================================================================

    GhostPricingToggle.init();

    // =========================================================================
    // Scroll Reveal — shared library
    // =========================================================================

    GhostScrollReveal.init({
        selector: '.post-card, .cta-newsletter, .section-label',
        visibleClass: 'is-visible',
        threshold: 0.05,
        rootMargin: '0px 0px -30px 0px'
    });

    // =========================================================================
    // Dark theme: force dark backgrounds on Ghost card types (theme-specific)
    // =========================================================================
    // cards.min.css loads after our styles, so we override via JS

    // Fix header cards: override cards.min.css min-height, padding, and backgrounds
    document.querySelectorAll('.kg-header-card').forEach(function (el) {
        el.style.setProperty('min-height', 'auto', 'important');
        el.style.setProperty('padding', '48px', 'important');

        var inlineBg = el.getAttribute('style') || '';
        if (inlineBg.indexOf('linear-gradient') !== -1 || inlineBg.indexOf('url(') !== -1) {
            var match = inlineBg.match(/background:([^;]+)/);
            if (match) {
                el.style.setProperty('background', match[1].trim(), 'important');
            }
            if (inlineBg.indexOf('background-size') !== -1) {
                var sizeMatch = inlineBg.match(/background-size:([^;]+)/);
                if (sizeMatch) el.style.setProperty('background-size', sizeMatch[1].trim(), 'important');
            }
            if (inlineBg.indexOf('background-position') !== -1) {
                var posMatch = inlineBg.match(/background-position:([^;]+)/);
                if (posMatch) el.style.setProperty('background-position', posMatch[1].trim(), 'important');
            }
        }
    });

    // Fix btn-primary text color (Ghost accent color overrides white text)
    document.querySelectorAll('.btn-primary').forEach(function (el) {
        el.style.setProperty('color', '#FFFFFF', 'important');
    });

    document.querySelectorAll('.kg-product-card-container').forEach(function (el) {
        el.style.setProperty('background', '#111827', 'important');
        el.style.setProperty('color', '#E8ECF1', 'important');
    });
    document.querySelectorAll('.kg-product-card-title').forEach(function (el) {
        el.style.setProperty('color', '#E8ECF1', 'important');
    });
    document.querySelectorAll('.kg-product-card-description').forEach(function (el) {
        el.style.setProperty('color', '#8B95A5', 'important');
    });

    // =========================================================================
    // Bloomberg-style table cell coloring (theme-specific)
    // =========================================================================
    // Auto-apply green/red color to table cells containing +/- values

    document.querySelectorAll('.gh-content table td').forEach(function (td) {
        var text = td.textContent.trim();
        // Match patterns like +4.2%, -0.3%, +18.4, -42.1, +$24, +8bps, etc.
        if (/^[+]\d/.test(text) || /^[+]\$/.test(text)) {
            td.classList.add('td-positive');
        } else if (/^[-−]\d/.test(text) || /^[-−]\$/.test(text)) {
            td.classList.add('td-negative');
        }
        // Also match text values: "Bullish", "Growing", etc.
        var lower = text.toLowerCase();
        if (lower === 'bullish' || lower === 'growing' || lower === 'strong winner') {
            td.classList.add('td-positive');
        } else if (lower === 'bearish' || lower === 'moderate loser') {
            td.classList.add('td-negative');
        }
    });

    // =========================================================================
    // Full-bleed image positioning (theme-specific)
    // =========================================================================

    var ghContent = document.querySelector('.gh-content');
    if (ghContent) {
        var setFullBleedOffset = function () {
            var rect = ghContent.getBoundingClientRect();
            var offset = -rect.left;
            ghContent.style.setProperty('--full-bleed-offset', offset + 'px');
        };
        setFullBleedOffset();
        window.addEventListener('resize', function () {
            requestAnimationFrame(setFullBleedOffset);
        });
    }

    // Wide-image TOC hiding is now handled by GhostTOC.init() above

})();
