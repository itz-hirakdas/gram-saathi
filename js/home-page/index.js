
/* ==========================================
   GRAM SAATHI - HOMEPAGE JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ------------------------------------------
    // 1. ELEMENTS
    // ------------------------------------------

    const header = document.getElementById("siteHeader");
    const mobileMenu = document.getElementById("mobileMenu");
    const mobileNav = document.getElementById("mobileNav");

    const navLinks = document.querySelectorAll(
        '.main-nav a[href^="#"]'
    );

    const sections = document.querySelectorAll(
        "main section[id]"
    );

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // ------------------------------------------
    // 2. MOBILE NAVIGATION
    // ------------------------------------------

    function closeMobileMenu() {
        if (!mobileMenu || !mobileNav) return;

        mobileNav.hidden = true;

        mobileMenu.classList.remove("active");
        mobileMenu.setAttribute("aria-expanded", "false");
        mobileMenu.setAttribute(
            "aria-label",
            "Open navigation menu"
        );
    }

    function openMobileMenu() {
        if (!mobileMenu || !mobileNav) return;

        mobileNav.hidden = false;

        mobileMenu.classList.add("active");
        mobileMenu.setAttribute("aria-expanded", "true");
        mobileMenu.setAttribute(
            "aria-label",
            "Close navigation menu"
        );
    }

    if (mobileMenu && mobileNav) {
        mobileMenu.addEventListener("click", () => {
            const isOpen =
                mobileMenu.getAttribute("aria-expanded") === "true";

            if (isOpen) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
        });

        // Close after selecting a navigation link
        mobileNav.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMobileMenu);
        });

        // Close after clicking outside the menu
        document.addEventListener("click", event => {
            const insideMenu = mobileNav.contains(event.target);
            const insideButton = mobileMenu.contains(event.target);

            if (!insideMenu && !insideButton) {
                closeMobileMenu();
            }
        });

        // Close using Escape
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                const wasOpen =
                    mobileMenu.getAttribute("aria-expanded") === "true";

                closeMobileMenu();

                if (wasOpen) {
                    mobileMenu.focus();
                }
            }
        });

        // Close when returning to desktop layout
        window.addEventListener("resize", () => {
            if (window.innerWidth > 760) {
                closeMobileMenu();
            }
        });

        closeMobileMenu();
    }

    // ------------------------------------------
    // 3. SMOOTH INTERNAL NAVIGATION
    // ------------------------------------------

    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", event => {
            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.getElementById(
                targetId.substring(1)
            );

            if (!target) return;

            event.preventDefault();

            const headerHeight = header
                ? header.offsetHeight
                : 0;

            const targetPosition =
                target.getBoundingClientRect().top +
                window.scrollY -
                headerHeight -
                10;

            window.scrollTo({
                top: Math.max(0, targetPosition),
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });

            // Update URL without jumping
            history.replaceState(null, "", targetId);
        });
    });

    // ------------------------------------------
    // 4. HEADER SCROLL EFFECT
    // ------------------------------------------

    function updateHeader() {
        if (!header) return;

        header.classList.toggle(
            "scrolled",
            window.scrollY > 15
        );
    }

    // ------------------------------------------
    // 5. ACTIVE NAVIGATION
    // ------------------------------------------

    function updateActiveNavigation() {
        if (!sections.length || !navLinks.length) return;

        let currentSection = "home";

        const scrollPosition = window.scrollY + 150;

        sections.forEach(section => {
            if (scrollPosition >= section.offsetTop) {
                currentSection = section.id;
            }
        });

        navLinks.forEach(link => {
            const active =
                link.getAttribute("href") === `#${currentSection}`;

            link.classList.toggle("active", active);

            if (active) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    // ------------------------------------------
    // 6. OPTIMIZED SCROLL HANDLER
    // ------------------------------------------

    let scrollPending = false;

    function handleScroll() {
        if (scrollPending) return;

        scrollPending = true;

        window.requestAnimationFrame(() => {
            updateHeader();
            updateActiveNavigation();

            scrollPending = false;
        });
    }

    window.addEventListener("scroll", handleScroll, {
        passive: true
    });

    updateHeader();
    updateActiveNavigation();

    // ------------------------------------------
    // 7. SCROLL REVEAL ANIMATIONS
    // ------------------------------------------

    const revealElements = document.querySelectorAll(
        "[data-reveal]"
    );

    if (
        prefersReducedMotion ||
        !("IntersectionObserver" in window)
    ) {
        revealElements.forEach(element => {
            element.classList.add("is-visible");
        });
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;

                    entry.target.classList.add("is-visible");

                    observer.unobserve(entry.target);
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    }

    // ------------------------------------------
    // 8. AUTOMATIC FOOTER YEAR
    // ------------------------------------------

    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // ------------------------------------------
    // 9. INITIALIZE
    // ------------------------------------------

    document.documentElement.classList.add("js-ready");

    console.log("Gram Saathi homepage initialized.");

});

