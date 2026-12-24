
/* ========================================
   PANDO NETWORK - HELP CENTER
======================================== */

(() => {

    "use strict";


    /* ========================================
       ELEMENTS
    ======================================== */

    const menuButton = document.getElementById("menuButton");
    const closeMenuButton = document.getElementById("closeMenu");

    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("overlay");


    /* ========================================
       SIDEBAR
    ======================================== */

    function openMenu() {

        sidebar.classList.add("active");
        overlay.classList.add("active");

        document.body.classList.add("menu-open");

        sidebar.setAttribute("aria-hidden", "false");
        menuButton.setAttribute("aria-expanded", "true");

    }


    function closeMenu() {

        sidebar.classList.remove("active");
        overlay.classList.remove("active");

        document.body.classList.remove("menu-open");

        sidebar.setAttribute("aria-hidden", "true");
        menuButton.setAttribute("aria-expanded", "false");

    }


    /* ========================================
       EVENT LISTENERS
    ======================================== */

    menuButton.addEventListener("click", openMenu);

    closeMenuButton.addEventListener("click", closeMenu);

    overlay.addEventListener("click", closeMenu);


    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {
            closeMenu();
        }

    });

})();
