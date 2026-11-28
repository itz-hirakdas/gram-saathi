
// =============================================
// GRAM SAATHI - HOMEPAGE JAVASCRIPT
// =============================================

document.addEventListener("DOMContentLoaded", () => {

    // =============================================
    // 1. MOBILE NAVIGATION ELEMENTS
    // =============================================

    const mobileMenu = document.getElementById("mobileMenu");
    const mobileNav = document.getElementById("mobileNav");

    // Stop if mobile navigation elements are missing
    if (!mobileMenu || !mobileNav) {
        console.warn("Gram Saathi: Mobile navigation elements not found.");
        return;
    }

    // =============================================
    // 2. OPEN MOBILE MENU
    // =============================================

    function openMobileMenu() {
        mobileNav.hidden = false;

        mobileMenu.classList.add("active");

        mobileMenu.setAttribute("aria-expanded", "true");
        mobileMenu.setAttribute("aria-label", "Close navigation menu");
    }

    // =============================================
    // 3. CLOSE MOBILE MENU
    // =============================================

    function closeMobileMenu() {
        mobileNav.hidden = true;

        mobileMenu.classList.remove("active");

        mobileMenu.setAttribute("aria-expanded", "false");
        mobileMenu.setAttribute("aria-label", "Open navigation menu");
    }

    // =============================================
    // 4. TOGGLE MOBILE MENU
    // =============================================

    mobileMenu.addEventListener("click", () => {

        const isOpen =
            mobileMenu.getAttribute("aria-expanded") === "true";

        if (isOpen) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }

    });

    // =============================================
    // 5. CLOSE MENU AFTER CLICKING A LINK
    // =============================================

    mobileNav.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            closeMobileMenu();
        });

    });

    // =============================================
    // 6. CLOSE MENU AFTER CLICKING OUTSIDE
    // =============================================

    document.addEventListener("click", (event) => {

        const clickedInsideMenu = mobileNav.contains(event.target);
        const clickedMenuButton = mobileMenu.contains(event.target);

        if (!clickedInsideMenu && !clickedMenuButton) {
            closeMobileMenu();
        }

    });

    // =============================================
    // 7. CLOSE MENU WITH ESCAPE KEY
    // =============================================

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {
            closeMobileMenu();
        }

    });

    // =============================================
    // 8. CLOSE MENU WHEN SWITCHING TO DESKTOP
    // =============================================

    window.addEventListener("resize", () => {

        if (window.innerWidth > 760) {
            closeMobileMenu();
        }

    });

    // =============================================
    // 9. SMOOTH SCROLLING FOR INTERNAL LINKS
    // =============================================

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", (event) => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const targetElement = document.querySelector(targetId);

            if (!targetElement) return;

            event.preventDefault();

            targetElement.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });

    // =============================================
    // 10. INITIAL NAVIGATION STATE
    // =============================================

    closeMobileMenu();

    console.log("Gram Saathi homepage initialized successfully.");

});
