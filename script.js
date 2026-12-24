
/* =================================
   PANDO NETWORK
   INTERACTIONS & LATEST POSTS
================================= */

(() => {

    "use strict";


    /* =================================
       ELEMENTS
    ================================= */

    const menuButton = document.getElementById("menuButton");
    const closeMenu = document.getElementById("closeMenu");

    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("overlay");

    const searchButton = document.getElementById("searchButton");
    const searchInput = document.getElementById("searchInput");

    const latestPostsContainer =
        document.getElementById("latestPostsContainer");


    /* =================================
       SIDEBAR
    ================================= */

    function openMenu() {
        if (!sidebar || !overlay || !menuButton) return;

        sidebar.classList.add("open");
        overlay.classList.add("show");

        menuButton.setAttribute("aria-expanded", "true");
    }


    function closeSidebar() {
        if (!sidebar || !overlay || !menuButton) return;

        sidebar.classList.remove("open");
        overlay.classList.remove("show");

        menuButton.setAttribute("aria-expanded", "false");
    }


    if (menuButton) menuButton.addEventListener("click", openMenu);
    if (closeMenu) closeMenu.addEventListener("click", closeSidebar);
    if (overlay) overlay.addEventListener("click", closeSidebar);


    /* =================================
       SEARCH
    ================================= */

    function executeSearch() {

        if (!searchInput) return;

        const query = searchInput.value.trim();

        if (!query) {
            searchInput.focus();
            return;
        }

        // Search functionality will be implemented later.

    }


    if (searchButton) {
        searchButton.addEventListener("click", executeSearch);
    }

    if (searchInput) {
        searchInput.addEventListener("keydown", (event) => {

            if (event.key === "Enter") {
                executeSearch();
            }

        });
    }


    /* =================================
       DATE MANAGEMENT
    ================================= */

    function parsePublicationDate(dateString) {

        if (!dateString) return null;

        const match = String(dateString).trim().match(
            /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})(?:T(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/
        );

        if (!match) return null;

        const year = Number(match[1]);
        const month = Number(match[2]) - 1;
        const day = Number(match[3]);

        const hours = Number(match[4] || 0);
        const minutes = Number(match[5] || 0);
        const seconds = Number(match[6] || 0);

        const date = new Date(
            year,
            month,
            day,
            hours,
            minutes,
            seconds
        );

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month ||
            date.getDate() !== day ||
            date.getHours() !== hours ||
            date.getMinutes() !== minutes ||
            date.getSeconds() !== seconds
        ) {
            return null;
        }

        return date;
    }


    function formatPublicationDate(dateString) {

        const date = parsePublicationDate(dateString);

        if (!date) return "";

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}/${month}/${day}`;
    }


    /* =================================
       HTML SAFETY
    ================================= */

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, character => {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[character];

        });

    }


    /* =================================
       COLLECT PUBLICATIONS
    ================================= */

    function getLatestPosts() {

        const announcementPosts =
            typeof Announcements !== "undefined" &&
            Array.isArray(Announcements)
                ? Announcements.map(announcement => ({
                    type: "Announcement",
                    data: announcement,
                    timestamp:
                        parsePublicationDate(announcement.date)?.getTime()
                        ?? -Infinity
                }))
                : [];


        const guidePosts =
            typeof Guias !== "undefined" &&
            Array.isArray(Guias)
                ? Guias.map(guia => ({
                    type: "Guide",
                    data: guia,
                    timestamp:
                        parsePublicationDate(guia.date)?.getTime()
                        ?? -Infinity
                }))
                : [];


        const errorPosts =
            typeof Errors !== "undefined" &&
            Array.isArray(Errors)
                ? Errors.map(error => ({
                    type: "Error",
                    data: error,
                    timestamp:
                        parsePublicationDate(error.date)?.getTime()
                        ?? -Infinity
                }))
                : [];


        return [
            ...announcementPosts,
            ...guidePosts,
            ...errorPosts
        ].sort((a, b) => b.timestamp - a.timestamp);

    }


    /* =================================
       CARD INTERACTIONS
    ================================= */

    function makeCardInteractive(card, title, openModal) {

        card.tabIndex = 0;

        card.setAttribute("role", "button");

        card.setAttribute("aria-label", `Open ${title}`);

        card.addEventListener("click", openModal);

        card.addEventListener("keydown", (event) => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                openModal();

            }

        });

    }


    /* =================================
       ANNOUNCEMENT CARD
    ================================= */

    function createAnnouncementCard(announcement) {

        const card = document.createElement("article");

        card.classList.add("announcement-card");


        const categories = Array.isArray(announcement.Category)
            ? announcement.Category
            : [announcement.Category];


        const categoriesHTML = categories
            .filter(Boolean)
            .map(category => {

                const categoryClass =
                    String(category).toLowerCase() === "eden"
                        ? "eden-tag"
                        : "";

                return `
                    <span class="announcement-tag ${categoryClass}">
                        ${escapeHTML(category)}
                    </span>
                `;

            })
            .join("");


        const typeHTML = announcement.Type
            ? `
                <span class="announcement-tag post-type">
                    ${escapeHTML(announcement.Type)}
                </span>
            `
            : "";


        card.innerHTML = `

            <div class="announcement-body">

                <div class="announcement-meta">

                    <span class="announcement-date">
                        ${formatPublicationDate(announcement.date)}
                    </span>

                    ${categoriesHTML}

                    ${typeHTML}

                </div>


                <h3 class="announcement-title">
                    ${escapeHTML(announcement.title)}
                </h3>


                <p class="announcement-description">
                    ${escapeHTML(announcement.description || "")}
                </p>


                <span class="announcement-open">
                    OPEN ANNOUNCEMENT →
                </span>

            </div>

        `;


        makeCardInteractive(
            card,
            announcement.title,
            () => openAnnouncementModal(announcement)
        );


        return card;

    }


    /* =================================
       GUIDE CARD
    ================================= */

    function createGuideCard(guia) {

        const card = document.createElement("article");

        card.classList.add("guide-card");


        const typeHTML = guia.Type
            ? `
                <span class="announcement-tag post-type guide-type">
                    ${escapeHTML(guia.Type)}
                </span>
            `
            : "";


        card.innerHTML = `

            <div class="guide-card-meta">

                <span class="guide-id">
                    ${escapeHTML(guia.ID)}
                </span>

                ${typeHTML}

            </div>


            <h3 class="guide-title">
                ${escapeHTML(guia.title)}
            </h3>


            <p class="guide-description">
                ${escapeHTML(guia.description || "")}
            </p>

        `;


        makeCardInteractive(
            card,
            guia.title,
            () => openGuideModal(guia)
        );


        return card;

    }


    /* =================================
       ERROR CATEGORY TAGS
    ================================= */

    function getErrorCategories(error) {

        const categories = Array.isArray(error.Category)
            ? error.Category
            : [error.Category];

        return categories.filter(Boolean);

    }


    function createErrorCategoryTags(error) {

        return getErrorCategories(error)
            .map(category => {

                const normalized = String(category).toLowerCase().trim();

                let categoryClass = "default-tag";

                if (normalized === "nintendo switch") {
                    categoryClass = "nintendo-tag";
                }

                else if (normalized === "eden") {
                    categoryClass = "eden-tag";
                }

                return `
                    <span class="error-tag ${categoryClass}">
                        ${escapeHTML(category)}
                    </span>
                `;

            })
            .join("");

    }


    /* =================================
       ERROR CARD
    ================================= */

    function createErrorCard(error) {

        const card = document.createElement("article");

        card.classList.add("error-card");


        const dateHTML = formatPublicationDate(error.date)
            ? `
                <span class="error-date">
                    ${formatPublicationDate(error.date)}
                </span>
            `
            : "";


        const categoriesHTML = createErrorCategoryTags(error);


        const typeHTML = `
            <span class="announcement-tag error-type">
                ${escapeHTML(error.Type || "Error")}
            </span>
        `;


        card.innerHTML = `

            <div class="error-card-meta">

                ${dateHTML}

                ${categoriesHTML}

                ${typeHTML}

            </div>


            <h3 class="error-code">
                ${escapeHTML(error.Code || error.ID || "Unknown error")}
            </h3>


            <p class="error-description">
                ${escapeHTML(error.description || "")}
            </p>

        `;


        makeCardInteractive(
            card,
            error.Code || error.ID || "Error",
            () => openErrorModal(error)
        );


        return card;

    }


    /* =================================
       RENDER LATEST POSTS
    ================================= */

    function renderLatestPosts() {

        if (!latestPostsContainer) return;

        latestPostsContainer.innerHTML = "";


        const posts = getLatestPosts();


        if (posts.length === 0) {

            latestPostsContainer.innerHTML = `

                <div class="empty-state">

                    <h3>No posts available</h3>

                    <p>
                        New announcements, guides and errors will appear here.
                    </p>

                </div>

            `;

            return;

        }


        posts.forEach(post => {

            let card = null;


            if (post.type === "Announcement") {
                card = createAnnouncementCard(post.data);
            }

            else if (post.type === "Guide") {
                card = createGuideCard(post.data);
            }

            else if (post.type === "Error") {
                card = createErrorCard(post.data);
            }


            if (card) {
                latestPostsContainer.appendChild(card);
            }

        });

    }


    /* =================================
       MODAL MANAGEMENT
    ================================= */

    function closeAllModals() {

        const announcementModal =
            document.getElementById("announcementModal");

        const guideModal =
            document.getElementById("guideModal");

        const errorModal =
            document.getElementById("errorModal");


        if (announcementModal) {
            announcementModal.remove();
        }

        if (guideModal) {
            guideModal.remove();
        }

        if (errorModal) {
            errorModal.remove();
        }


        document.body.style.overflow = "";

    }


    /* =================================
       ANNOUNCEMENT MODAL
    ================================= */

    function openAnnouncementModal(announcement) {

        closeAllModals();


        const modal = document.createElement("div");

        modal.classList.add("announcement-modal");

        modal.id = "announcementModal";


        /* ANNOUNCEMENT STEPS */

        const pasosHTML = (announcement.Pasos || [])
            .map(paso => {

                const stepKey = Object.keys(paso).find(key =>
                    /^step\d+$/i.test(key)
                );

                const stepTitle = stepKey
                    ? paso[stepKey]
                    : "";


                return `

                    <div class="modal-detail">

                        <h3>${escapeHTML(stepTitle)}</h3>

                        <p>${escapeHTML(paso.description || "")}</p>

                    </div>

                `;

            })
            .join("");


        /* MODAL CONTENT */

        modal.innerHTML = `

            <div class="announcement-modal-content"
                 role="dialog"
                 aria-modal="true"
                 aria-labelledby="modalAnnouncementTitle">

                <button
                    class="announcement-modal-close"
                    id="closeAnnouncementModal"
                    aria-label="Close announcement">

                    &times;

                </button>


                <div class="modal-meta">

                    <span class="modal-date">
                        ${formatPublicationDate(announcement.date)}
                    </span>

                </div>


                <h2 id="modalAnnouncementTitle">
                    ${escapeHTML(announcement.title)}
                </h2>


                <p class="modal-description">
                    ${escapeHTML(announcement.description || "")}
                </p>


                <div class="modal-important">

                    <h3>Important Information</h3>

                    <p>${escapeHTML(announcement.Important || "")}</p>

                </div>


                <div class="modal-details">

                    ${pasosHTML}

                </div>

            </div>

        `;


        document.body.appendChild(modal);

        document.body.style.overflow = "hidden";


        document.getElementById("closeAnnouncementModal")
            .addEventListener("click", closeAllModals);


        modal.addEventListener("click", (event) => {

            if (event.target === modal) {
                closeAllModals();
            }

        });

    }


    /* =================================
       GUIDE MODAL
    ================================= */

    function openGuideModal(guia) {

        closeAllModals();


        const modal = document.createElement("div");

        modal.classList.add("guide-modal");

        modal.id = "guideModal";


        /* GUIDE STEPS */

        const stepsHTML = (guia.Pasos || [])
            .map(paso => {

                const stepKey = Object.keys(paso).find(key =>
                    /^step\d+$/i.test(key)
                );

                const stepTitle = stepKey
                    ? paso[stepKey]
                    : "";


                return `

                    <div class="guide-step">

                        <h3>${escapeHTML(stepTitle)}</h3>

                        <p>
                            ${escapeHTML(paso.description || "").replace(/\n/g, "<br>")}
                        </p>

                    </div>

                `;

            })
            .join("");


        /* MODAL CONTENT */

        modal.innerHTML = `

            <div class="guide-modal-content"
                 role="dialog"
                 aria-modal="true"
                 aria-labelledby="modalGuideTitle">

                <button
                    class="guide-modal-close"
                    id="closeGuideModal"
                    aria-label="Close guide">

                    &times;

                </button>


                <span class="guide-id">
                    ${escapeHTML(guia.ID)}
                </span>


                <h2 id="modalGuideTitle">
                    ${escapeHTML(guia.title)}
                </h2>


                <p class="guide-description">
                    ${escapeHTML(guia.description || "")}
                </p>


                <div class="guide-important">

                    <h3>Important</h3>

                    <p>${escapeHTML(guia.Important || "")}</p>

                </div>


                <div class="guide-steps">

                    ${stepsHTML}

                </div>

            </div>

        `;


        document.body.appendChild(modal);

        document.body.style.overflow = "hidden";


        document.getElementById("closeGuideModal")
            .addEventListener("click", closeAllModals);


        modal.addEventListener("click", (event) => {

            if (event.target === modal) {
                closeAllModals();
            }

        });

    }


    /* =================================
       ERROR MODAL
    ================================= */

    function openErrorModal(error) {

        closeAllModals();


        const modal = document.createElement("div");

        modal.classList.add("error-modal");

        modal.id = "errorModal";


        const categoriesHTML = createErrorCategoryTags(error);


        /* ERROR STEPS */

        const steps = (Array.isArray(error.Pasos) ? error.Pasos : [])
            .flatMap(paso => {

                if (!paso || typeof paso !== "object") return [];

                const stepKeys = Object.keys(paso)
                    .filter(key => /^step\d+$/i.test(key))
                    .sort((a, b) => {
                        const numberA = Number(a.match(/\d+/)[0]);
                        const numberB = Number(b.match(/\d+/)[0]);

                        return numberA - numberB;
                    });

                return stepKeys.map(stepKey => {

                    const stepNumber = stepKey.match(/\d+/)[0];

                    const descriptionKey =
                        Object.keys(paso).find(key =>
                            key.toLowerCase() === `description${stepNumber}`.toLowerCase()
                        ) ||
                        Object.keys(paso).find(key =>
                            key.toLowerCase() === "description"
                        );

                    return {
                        title: paso[stepKey] || "",
                        description: descriptionKey
                            ? paso[descriptionKey]
                            : ""
                    };

                });

            });


        const stepsHTML = steps
            .map((step, index) => {

                return `

                    <article class="error-step">

                        <div class="error-step-heading">

                            <span class="error-step-number">
                                ${index + 1}
                            </span>

                            <h4 class="error-step-title">
                                ${escapeHTML(step.title)}
                            </h4>

                        </div>

                        ${step.description ? `
                            <p class="error-step-description">
                                ${escapeHTML(step.description)}
                            </p>
                        ` : ""}

                    </article>

                `;

            })
            .join("");


        const importantHTML = error.Important
            ? `

                <div class="error-modal-important">

                    <h3>Important Information</h3>

                    <p>${escapeHTML(error.Important)}</p>

                </div>

            `
            : "";


        const stepsSectionHTML = stepsHTML
            ? `

                <div class="error-modal-divider"></div>

                <h3 class="error-modal-description-title">
                    Troubleshooting Steps
                </h3>

                <div class="error-modal-steps">
                    ${stepsHTML}
                </div>

            `
            : "";


        /* MODAL CONTENT */

        modal.innerHTML = `

            <div class="error-modal-content"
                 role="dialog"
                 aria-modal="true"
                 aria-labelledby="modalErrorCode">

                <button
                    class="error-modal-close"
                    id="closeErrorModal"
                    aria-label="Close error">

                    &times;

                </button>


                <span class="error-modal-label">
                    ERROR CODE
                </span>


                <h2 class="error-modal-code" id="modalErrorCode">
                    ${escapeHTML(error.Code || error.ID || "Unknown error")}
                </h2>


                <div class="error-modal-categories">
                    ${categoriesHTML}
                </div>


                <div class="error-modal-divider"></div>


                <h3 class="error-modal-description-title">
                    Description
                </h3>


                <p class="error-modal-description">
                    ${escapeHTML(error.description || "")}
                </p>


                ${importantHTML}


                ${stepsSectionHTML}

            </div>

        `;


        document.body.appendChild(modal);

        document.body.style.overflow = "hidden";


        document.getElementById("closeErrorModal")
            .addEventListener("click", closeAllModals);


        modal.addEventListener("click", (event) => {

            if (event.target === modal) {
                closeAllModals();
            }

        });

    }


    /* =================================
       KEYBOARD
    ================================= */

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {

            closeSidebar();

            closeAllModals();

        }

    });


    /* =================================
       INITIALIZATION
    ================================= */

    renderLatestPosts();


})();
