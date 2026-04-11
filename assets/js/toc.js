/**
 * KONTEMI Ghost Theme — Shared TOC (Table of Contents)
 *
 * Drop-in script for any Ghost theme. Scans content for headings,
 * builds a navigation sidebar, tracks scroll position, manages
 * visibility when wide images overlap.
 *
 * Usage: include before </body>, then call GhostTOC.init({ ... })
 *
 * @version 1.1.0
 */
var GhostTOC = (function () {
    'use strict';

    var initialized = false;

    var defaults = {
        contentSelector: '.gh-content',
        navSelector: '#toc-nav',
        progressBarSelector: '#toc-progress-bar',
        sidebarSelector: '#toc-sidebar',
        headingLevels: 'h2, h3',
        minHeadings: 3,
        activeClass: 'is-active',
        hiddenClass: 'is-hidden',
        collapsedClass: 'is-collapsed',
        headerOffset: 80,
        observerMargin: '-80px 0px -70% 0px',
        wideElementSelectors: '.kg-width-full, .kg-width-wide',
        createLink: null,
        structure: 'flat',
        classPrefix: 'toc',
        updateHash: false,
        onReady: null
    };

    function init(userOptions) {
        if (initialized) return;
        initialized = true;

        var opts = {};
        for (var key in defaults) {
            opts[key] = (userOptions && userOptions[key] !== undefined) ? userOptions[key] : defaults[key];
        }

        var content = document.querySelector(opts.contentSelector);
        var nav = document.querySelector(opts.navSelector);
        var sidebar = document.querySelector(opts.sidebarSelector);

        if (!content || !nav) return;

        var headings = content.querySelectorAll(opts.headingLevels);

        if (headings.length < opts.minHeadings) {
            if (sidebar) sidebar.classList.add(opts.hiddenClass);
            return;
        }

        var items = [];
        headings.forEach(function (h, i) {
            var id = h.id || (opts.classPrefix + '-heading-' + i);
            h.id = id;
            items.push({
                element: h,
                id: id,
                text: h.textContent.trim(),
                level: parseInt(h.tagName.charAt(1), 10),
                index: i
            });
        });

        buildNav(nav, items, opts);
        setupActiveTracking(nav, items, opts);

        if (opts.progressBarSelector) {
            setupProgressBar(content, opts);
        }

        if (sidebar && opts.wideElementSelectors) {
            setupVisibilityManager(content, sidebar, opts);
        }

        if (typeof opts.onReady === 'function') {
            opts.onReady(items);
        }
    }

    // ── Build Navigation ──

    function buildNav(nav, items, opts) {
        var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (opts.structure === 'list') {
            var ul = document.createElement('ul');
            ul.className = opts.classPrefix + '-list';

            items.forEach(function (item) {
                var li = document.createElement('li');
                li.className = opts.classPrefix + '-item ' + opts.classPrefix + '-item-h' + item.level;
                var a = createLinkElement(item, opts);
                li.appendChild(a);
                ul.appendChild(li);
                addClickHandler(a, item, opts, prefersReducedMotion);
            });

            nav.appendChild(ul);
        } else {
            items.forEach(function (item) {
                var a = createLinkElement(item, opts);
                nav.appendChild(a);
                addClickHandler(a, item, opts, prefersReducedMotion);
            });
        }
    }

    function createLinkElement(item, opts) {
        if (typeof opts.createLink === 'function') {
            return opts.createLink(item);
        }
        var a = document.createElement('a');
        a.href = '#' + item.id;
        a.textContent = item.text;
        a.className = opts.classPrefix + '-link';
        a.setAttribute('data-level', item.level);
        return a;
    }

    function addClickHandler(a, item, opts, prefersReducedMotion) {
        a.addEventListener('click', function (e) {
            e.preventDefault();
            var target = document.getElementById(item.id);
            if (!target) return;

            var top = target.getBoundingClientRect().top + window.pageYOffset - opts.headerOffset;
            window.scrollTo({
                top: top,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });

            if (opts.updateHash) {
                history.pushState(null, null, '#' + item.id);
            }
        });
    }

    // ── Active Heading Tracking ──
    // C1 fix: track last intersecting heading, don't reset on batch

    function setupActiveTracking(nav, items, opts) {
        var links = nav.querySelectorAll('.' + opts.classPrefix + '-link');
        var activeId = null;

        function setActive(id) {
            if (id === activeId) return;
            activeId = id;
            links.forEach(function (link) {
                link.classList.toggle(opts.activeClass, link.getAttribute('href') === '#' + id);
            });
            var activeLink = nav.querySelector('.' + opts.activeClass);
            if (activeLink && nav.scrollHeight > nav.clientHeight) {
                activeLink.scrollIntoView({ block: 'nearest', behavior: 'auto' });
            }
        }

        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        setActive(entry.target.id);
                    }
                });
            }, {
                rootMargin: opts.observerMargin,
                threshold: 0
            });

            items.forEach(function (item) {
                observer.observe(item.element);
            });
        } else {
            // Fallback: scroll spy (aligned with IO behavior)
            var ticking = false;
            window.addEventListener('scroll', function () {
                if (!ticking) {
                    requestAnimationFrame(function () {
                        var current = null;
                        items.forEach(function (item) {
                            if (item.element.getBoundingClientRect().top <= opts.headerOffset + 20) {
                                current = item;
                            }
                        });
                        if (current) {
                            setActive(current.id);
                        }
                        ticking = false;
                    });
                    ticking = true;
                }
            }, { passive: true });
        }
    }

    // ── Progress Bar ──
    // M2 fix: accurate formula — 0% at content top, 100% at content bottom

    function setupProgressBar(content, opts) {
        var bar = document.querySelector(opts.progressBarSelector);
        if (!bar) return;

        var ticking = false;
        window.addEventListener('scroll', function () {
            if (!ticking) {
                requestAnimationFrame(function () {
                    var rect = content.getBoundingClientRect();
                    var contentTop = rect.top + window.pageYOffset;
                    var contentHeight = content.offsetHeight;
                    var windowHeight = window.innerHeight;
                    var scrollable = contentHeight - windowHeight;

                    var progress = scrollable > 0
                        ? (window.pageYOffset - contentTop) / scrollable
                        : 1;
                    bar.style.width = (Math.max(0, Math.min(1, progress)) * 100) + '%';
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    // ── Visibility Manager ──
    // C2 fix: use entry.boundingClientRect.width (no forced layout)
    // C3 fix: rAF-gated resize handler

    function setupVisibilityManager(content, sidebar, opts) {
        var wideElements = content.querySelectorAll(opts.wideElementSelectors);

        if (!wideElements.length) return;

        var visibilityMap = new Map();
        var contentWidth = content.offsetWidth;

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                // C2: use boundingClientRect from the observer — zero layout cost
                var isWide = entry.boundingClientRect.width > contentWidth + 20;
                visibilityMap.set(entry.target, entry.isIntersecting && isWide);
            });

            var anyWideVisible = false;
            visibilityMap.forEach(function (visible) {
                if (visible) anyWideVisible = true;
            });

            if (anyWideVisible) {
                sidebar.setAttribute('data-toc-wide-overlap', 'true');
                sidebar.style.opacity = '0';
                sidebar.style.pointerEvents = 'none';
                sidebar.style.transition = 'opacity 0.25s';
            } else {
                sidebar.removeAttribute('data-toc-wide-overlap');
                sidebar.style.opacity = '';
                sidebar.style.pointerEvents = '';
                sidebar.style.transition = '';
            }

            // H1: notify external code that overlap state changed
            sidebar.dispatchEvent(new CustomEvent('toc:overlapchange', {
                detail: { overlapping: anyWideVisible }
            }));
        }, { threshold: 0 });

        // C3: rAF-gated resize handler
        var resizeTicking = false;
        window.addEventListener('resize', function () {
            if (!resizeTicking) {
                requestAnimationFrame(function () {
                    contentWidth = content.offsetWidth;
                    resizeTicking = false;
                });
                resizeTicking = true;
            }
        });

        wideElements.forEach(function (el) {
            visibilityMap.set(el, false);
            observer.observe(el);
        });
    }

    // ── Public API ──

    return {
        init: init,
        version: '1.1.0'
    };

})();
