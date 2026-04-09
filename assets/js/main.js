(function () {
    'use strict';

    // =========================================================================
    // Mobile Menu
    // =========================================================================

    var menuToggle = document.getElementById('mobile-menu-toggle');
    var mobileMenu = document.getElementById('mobile-menu');

    function closeMobileMenu() {
        if (!mobileMenu) return;
        mobileMenu.classList.remove('is-open');
        if (menuToggle) {
            menuToggle.classList.remove('is-open');
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.setAttribute('aria-label',
                menuToggle.getAttribute('data-label-open') || 'Menu');
        }
        document.body.classList.remove('menu-open');
    }

    function openMobileMenu() {
        if (!mobileMenu) return;
        mobileMenu.classList.add('is-open');
        if (menuToggle) {
            menuToggle.classList.add('is-open');
            menuToggle.setAttribute('aria-expanded', 'true');
            menuToggle.setAttribute('aria-label',
                menuToggle.getAttribute('data-label-close') || 'Close menu');
        }
        document.body.classList.add('menu-open');
    }

    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', function () {
            if (mobileMenu.classList.contains('is-open')) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
                closeMobileMenu();
            }
        });

        mobileMenu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', closeMobileMenu);
        });
    }

    // =========================================================================
    // Table of Contents (TOC) Sidebar
    // =========================================================================

    var tocNav = document.getElementById('post-toc-nav');
    var tocSidebar = document.getElementById('post-toc');
    var tocProgressBar = document.getElementById('post-toc-progress-bar');

    if (tocNav && tocSidebar) {
        var contentEl = document.querySelector('.post-full-content');

        if (contentEl) {
            var headings = contentEl.querySelectorAll('h2, h3');

            if (headings.length >= 3) {
                var headingData = [];

                headings.forEach(function (heading, index) {
                    if (!heading.id) {
                        heading.id = 'heading-' + index;
                    }

                    var level = heading.tagName === 'H2' ? 2 : 3;

                    var link = document.createElement('a');
                    link.className = 'post-toc-link';
                    link.href = '#' + heading.id;
                    link.setAttribute('data-level', level);
                    link.textContent = heading.textContent.trim();
                    tocNav.appendChild(link);

                    headingData.push({
                        id: heading.id,
                        element: heading,
                        level: level
                    });
                });

                var tocLinks = tocNav.querySelectorAll('.post-toc-link');

                tocLinks.forEach(function (link) {
                    link.addEventListener('click', function (e) {
                        e.preventDefault();
                        var targetId = this.getAttribute('href').slice(1);
                        var target = document.getElementById(targetId);
                        if (target) {
                            var headerOffset = 80;
                            var y = target.getBoundingClientRect().top + window.scrollY - headerOffset;
                            window.scrollTo({ top: y, behavior: 'smooth' });
                        }
                    });
                });

                var tocObserver = new IntersectionObserver(function (entries) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            tocLinks.forEach(function (link) {
                                link.classList.remove('is-active');
                            });
                            var activeLink = tocNav.querySelector('a[href="#' + entry.target.id + '"]');
                            if (activeLink) {
                                activeLink.classList.add('is-active');
                            }
                        }
                    });
                }, {
                    rootMargin: '-80px 0px -70% 0px',
                    threshold: 0
                });

                headingData.forEach(function (h) {
                    tocObserver.observe(h.element);
                });

                var progressTicking = false;
                function updateTocProgress() {
                    if (!progressTicking) {
                        window.requestAnimationFrame(function () {
                            if (tocProgressBar && contentEl) {
                                var contentRect = contentEl.getBoundingClientRect();
                                var contentTop = contentRect.top + window.scrollY;
                                var progress = (window.scrollY - contentTop + 200) / contentRect.height;
                                progress = Math.max(0, Math.min(1, progress));
                                tocProgressBar.style.width = (progress * 100) + '%';
                            }
                            progressTicking = false;
                        });
                        progressTicking = true;
                    }
                }

                window.addEventListener('scroll', updateTocProgress, { passive: true });
                updateTocProgress();

            } else {
                tocSidebar.classList.add('is-hidden');
            }
        } else {
            tocSidebar.classList.add('is-hidden');
        }
    }

    // =========================================================================
    // Auth Form State Handling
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
    // Table Scroll Wrapper
    // =========================================================================

    var tables = document.querySelectorAll('.gh-content table, .post-full-content table');
    tables.forEach(function (table) {
        if (!table.parentElement.classList.contains('table-scroll-wrapper')) {
            var wrapper = document.createElement('div');
            wrapper.className = 'table-scroll-wrapper';
            table.parentNode.insertBefore(wrapper, table);
            wrapper.appendChild(table);
        }
    });

    // =========================================================================
    // Toggle Card Click Handler
    // =========================================================================

    var toggleCards = document.querySelectorAll('.kg-toggle-card');
    toggleCards.forEach(function (card) {
        var heading = card.querySelector('.kg-toggle-heading');
        var content = card.querySelector('.kg-toggle-content');
        if (heading && content) {
            heading.addEventListener('click', function () {
                var expanded = heading.getAttribute('aria-expanded') === 'true';
                heading.setAttribute('aria-expanded', String(!expanded));
                content.style.display = expanded ? 'none' : 'block';
            });
        }
    });

    // =========================================================================
    // Copy Link Share Button
    // =========================================================================

    var copyButtons = document.querySelectorAll('[data-copy-link]');
    copyButtons.forEach(function (button) {
        button.addEventListener('click', function (e) {
            e.preventDefault();
            var url = window.location.href;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(url).then(function () {
                    showCopyFeedback(button);
                });
            } else {
                var textarea = document.createElement('textarea');
                textarea.value = url;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                showCopyFeedback(button);
            }
        });
    });

    function showCopyFeedback(button) {
        var originalTitle = button.getAttribute('aria-label') || '';
        button.setAttribute('aria-label', 'Copied!');
        button.classList.add('is-copied');
        setTimeout(function () {
            button.setAttribute('aria-label', originalTitle);
            button.classList.remove('is-copied');
        }, 2000);
    }

    // =========================================================================
    // Back to Top Button
    // =========================================================================

    var backToTop = document.getElementById('back-to-top');

    if (backToTop) {
        var bttTicking = false;

        function checkBackToTop() {
            if (!bttTicking) {
                window.requestAnimationFrame(function () {
                    if (window.scrollY > 300) {
                        backToTop.classList.add('is-visible');
                    } else {
                        backToTop.classList.remove('is-visible');
                    }
                    bttTicking = false;
                });
                bttTicking = true;
            }
        }

        window.addEventListener('scroll', checkBackToTop, { passive: true });

        backToTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // =========================================================================
    // Pricing Toggle (Monthly/Yearly)
    // =========================================================================

    var pricingToggle = document.querySelector('.pricing-toggle');

    if (pricingToggle) {
        var buttons = pricingToggle.querySelectorAll('.pricing-toggle-button');
        var monthlyPrices = document.querySelectorAll('[data-monthly-price]');
        var yearlyPrices = document.querySelectorAll('[data-yearly-price]');
        var periodLabels = document.querySelectorAll('[data-price-period]');

        buttons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                buttons.forEach(function (b) { b.classList.remove('is-active'); });
                btn.classList.add('is-active');

                var period = btn.getAttribute('data-period');

                monthlyPrices.forEach(function (el) {
                    el.style.display = period === 'monthly' ? '' : 'none';
                });
                yearlyPrices.forEach(function (el) {
                    el.style.display = period === 'yearly' ? '' : 'none';
                });
                periodLabels.forEach(function (el) {
                    el.textContent = period === 'yearly' ? el.getAttribute('data-yearly-label') || 'per year' : el.getAttribute('data-monthly-label') || 'per month';
                });
            });
        });
    }

    // =========================================================================
    // Scroll-Triggered Reveal Animations
    // =========================================================================

    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var revealElements = document.querySelectorAll('.post-card, .cta-newsletter, .section-label');
        var viewportHeight = window.innerHeight;

        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.05,
            rootMargin: '0px 0px -30px 0px'
        });

        revealElements.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.top >= viewportHeight) {
                el.classList.add('reveal-on-scroll');
                revealObserver.observe(el);
            }
        });
    }

})();
