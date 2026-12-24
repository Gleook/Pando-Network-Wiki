/* ========================================
   PANDO NETWORK - ERRORS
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

    const categoriesContainer =
        document.getElementById("categoriesContainer");

    const errorsContainer =
        document.getElementById("errorsContainer");

    const errorCount =
        document.getElementById("errorCount");


    /* ========================================
       STATE
    ======================================== */

    let activeCategory = "All";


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


    menuButton.addEventListener("click", openMenu);

    closeMenuButton.addEventListener("click", closeMenu);

    overlay.addEventListener("click", closeMenu);


    /* ========================================
       DATABASE
    ======================================== */

    function getErrors() {

        return typeof Errors !== "undefined" &&
            Array.isArray(Errors)
            ? Errors
            : [];

    }


    /* ========================================
       CATEGORY MANAGEMENT
    ======================================== */

    function getErrorCategories(error) {

        if (Array.isArray(error.Category)) {
            return error.Category.filter(Boolean);
        }

        return error.Category
            ? [error.Category]
            : [];

    }


    function renderCategories() {

        categoriesContainer.innerHTML = "";


        const databaseCategories = getErrors()
            .flatMap(error => getErrorCategories(error));


        const categories = [
            "All",
            "Nintendo Switch",
            "Eden",
            ...new Set(databaseCategories)
        ].filter((category, index, array) =>
            array.indexOf(category) === index
        );


        categories.forEach(categoryName => {

            const button = document.createElement("button");

            button.classList.add("category-button");

            if (categoryName === activeCategory) {
                button.classList.add("active");
            }

            button.textContent = categoryName;


            button.addEventListener("click", () => {

                activeCategory = categoryName;

                renderCategories();
                renderErrors();

            });


            categoriesContainer.appendChild(button);

        });

    }


    /* ========================================
       HTML ESCAPING
    ======================================== */

    function escapeHTML(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    }


    /* ========================================
       DATE FORMATTING
    ======================================== */

    function formatErrorDate(date) {

        if (!date) {
            return "";
        }

        const dateString = String(date);

        const match = dateString.match(
            /^(\d{4})[-/](\d{2})[-/](\d{2})/
        );

        if (!match) {
            return dateString;
        }

        return `${match[1]}/${match[2]}/${match[3]}`;

    }


    /* ========================================
       CATEGORY TAGS
    ======================================== */

    function createCategoryTags(categories) {

        return categories.map(category => {

            let categoryClass = "default-tag";

            if (category === "Nintendo Switch") {
                categoryClass = "nintendo-tag";
            }

            else if (category === "Eden") {
                categoryClass = "eden-tag";
            }


            return `
                <span class="error-tag ${categoryClass}">
                    ${escapeHTML(category)}
                </span>
            `;

        }).join("");

    }


    /* ========================================
       ERROR CARD
    ======================================== */

    function createErrorCard(error) {

        const card = document.createElement("article");

        card.classList.add("error-card");


        const categories = getErrorCategories(error);

        const categoriesHTML =
            createCategoryTags(categories);


        const formattedDate =
            formatErrorDate(error.date);


        const dateHTML = formattedDate
            ? `
                <span class="error-date">
                    ${escapeHTML(formattedDate)}
                </span>
            `
            : "";


        card.innerHTML = `

            <div class="error-card-meta">

                <div class="error-card-info">

                    ${dateHTML}

                    <div class="error-categories">
                        ${categoriesHTML}
                    </div>

                </div>


                <span class="error-type">
                    Error
                </span>

            </div>


            <h3 class="error-code">
                ${escapeHTML(error.Code)}
            </h3>


            <p class="error-description">
                ${escapeHTML(error.description)}
            </p>

        `;


        card.tabIndex = 0;

        card.setAttribute("role", "button");

        card.setAttribute(
            "aria-label",
            `Open error ${error.Code}`
        );


        card.addEventListener("click", () => {
            openErrorModal(error);
        });


        card.addEventListener("keydown", (event) => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                openErrorModal(error);

            }

        });


        return card;

    }


    /* ========================================
       EMPTY STATE
    ======================================== */

    function renderEmptyState(message, description) {

        errorsContainer.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">

                    <svg viewBox="0 0 24 24" fill="none">

                        <circle
                            cx="12"
                            cy="12"
                            r="9"
                            stroke="currentColor"
                            stroke-width="1.5"
                        />

                        <path
                            d="M12 8V12"
                            stroke="currentColor"
                            stroke-width="1.5"
                            stroke-linecap="round"
                        />

                        <circle
                            cx="12"
                            cy="16"
                            r="0.8"
                            fill="currentColor"
                        />

                    </svg>

                </div>


                <h3>${escapeHTML(message)}</h3>

                <p>${escapeHTML(description)}</p>

            </div>

        `;

    }


    /* ========================================
       RENDER ERRORS
    ======================================== */

    function renderErrors() {

        errorsContainer.innerHTML = "";


        const allErrors = getErrors();


        /* FILTER */

        let filteredErrors = [...allErrors];


        if (activeCategory !== "All") {

            filteredErrors = filteredErrors.filter(error => {

                const categories = getErrorCategories(error);

                return categories.includes(activeCategory);

            });

        }


        /* COUNT */

        errorCount.textContent =
            `${filteredErrors.length} ERRORS`;


        /* EMPTY DATABASE */

        if (allErrors.length === 0) {

            renderEmptyState(
                "No errors available yet",
                "New error codes will be added here soon."
            );

            return;

        }


        /* EMPTY CATEGORY */

        if (filteredErrors.length === 0) {

            renderEmptyState(
                "No errors found",
                "There are no errors available in this category."
            );

            return;

        }


        /* GENERATE CARDS */

        filteredErrors.forEach(error => {

            const card = createErrorCard(error);

            errorsContainer.appendChild(card);

        });

    }


    /* ========================================
       ERROR STEPS
    ======================================== */

    function getErrorSteps(error) {

        if (!Array.isArray(error.Pasos)) {
            return [];
        }

        return error.Pasos.flatMap(stepData => {

            if (!stepData || typeof stepData !== "object") {
                return [];
            }

            const stepKeys = Object.keys(stepData)
                .filter(key => /^Step\d*$/i.test(key))
                .sort((a, b) => {

                    const numberA = Number(a.match(/\d+/)?.[0] || 0);
                    const numberB = Number(b.match(/\d+/)?.[0] || 0);

                    return numberA - numberB;

                });

            return stepKeys.map(key => {

                const number = key.match(/\d+/)?.[0] || "";
                const descriptionKey = `Description${number}`;

                return {
                    title: stepData[key],
                    description: stepData[descriptionKey] || ""
                };

            });

        });

    }


    function createErrorSteps(error) {

        const steps = getErrorSteps(error);

        if (steps.length === 0) {
            return "";
        }

        return `

            <section class="error-modal-steps">

                <h3 class="error-modal-steps-title">
                    Steps
                </h3>

                <div class="error-steps-list">

                    ${steps.map((step, index) => `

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

                    `).join("")}

                </div>

            </section>

        `;

    }


    /* ========================================
       MODAL
    ======================================== */

    function openErrorModal(error) {

        closeErrorModal();


        const modal = document.createElement("div");

        modal.classList.add("error-modal");

        modal.id = "errorModal";


        const categories = getErrorCategories(error);

        const categoriesHTML =
            createCategoryTags(categories);


        /* GENERATE ERROR STEPS */

        const stepsHTML =
            createErrorSteps(error);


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
                    ${escapeHTML(error.Code)}
                </h2>


                <div class="error-modal-categories">

                    ${categoriesHTML}

                </div>


                <div class="error-modal-divider"></div>


                <h3 class="error-modal-description-title">
                    Description
                </h3>


                <p class="error-modal-description">
                    ${escapeHTML(error.description)}
                </p>


                ${stepsHTML}


            </div>

        `;


        document.body.appendChild(modal);

        document.body.style.overflow = "hidden";


        /* CLOSE BUTTON */

        document.getElementById("closeErrorModal")
            .addEventListener("click", closeErrorModal);


        /* CLICK OUTSIDE */

        modal.addEventListener("click", (event) => {

            if (event.target === modal) {
                closeErrorModal();
            }

        });

    }


    /* ========================================
       CLOSE MODAL
    ======================================== */

    function closeErrorModal() {

        const modal = document.getElementById("errorModal");

        if (modal) {
            modal.remove();
        }

        document.body.style.overflow = "";

    }


    /* ========================================
       KEYBOARD
    ======================================== */

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {

            closeMenu();

            closeErrorModal();

        }

    });


    /* ========================================
       INITIALIZATION
    ======================================== */

    renderCategories();

    renderErrors();


})();