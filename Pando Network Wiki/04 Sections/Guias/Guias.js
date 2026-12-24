

/* ========================================
   PANDO NETWORK - GUIAS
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

/* ========================================
   CATEGORIES - by JS
======================================== */

const categoriesContainer = document.getElementById("categoriesContainer");

function renderCategories() {

    categoriesContainer.innerHTML = "";

    // Obtener categorías únicas desde Database.js
    const categories = [...new Set(
        Guias.map(guia => guia.Category).filter(Boolean)
    )];

    categories.forEach(categoryName => {

        const button = document.createElement("button");

        button.classList.add("category-button");
        button.textContent = categoryName;

        button.addEventListener("click", () => {

            document.querySelectorAll(".category-button").forEach(button => {
                button.classList.remove("active");
            });

            button.classList.add("active");

        });

        categoriesContainer.appendChild(button);

    });

}

renderCategories();













/* ========================================
   GUIDES FEED
======================================== */

const guidesContainer = document.getElementById("guidesContainer");
const documentCount = document.getElementById("documentCount");


/* ========================================
   RENDER GUIDES
======================================== */

function renderGuides() {

    guidesContainer.innerHTML = "";

    // Copiar y ordenar las guías por ID
    const sortedGuides = [...Guias].sort((a, b) => {
        return Number(a.ID) - Number(b.ID);
    });

    // Actualizar contador
    documentCount.textContent = `${sortedGuides.length} DOCUMENTS`;

    // Generar tarjetas
    sortedGuides.forEach(guia => {

        const guideCard = document.createElement("article");

        guideCard.classList.add("guide-card");

        guideCard.innerHTML = `
            <span class="guide-id">${guia.ID}</span>

            <h3 class="guide-title">${guia.title}</h3>

            <p class="guide-description">${guia.description}</p>
        `;

        guideCard.addEventListener("click", () => {
            openGuideModal(guia);
        });

        guidesContainer.appendChild(guideCard);

    });

}


/* ========================================
   GUIDE MODAL
======================================== */

function openGuideModal(guia) {

    // Evitar duplicar el modal
    closeGuideModal();

    const modal = document.createElement("div");

    modal.classList.add("guide-modal");
    modal.id = "guideModal";

    // Construir los pasos
    const stepsHTML = guia.Pasos.map((paso, index) => {

        const stepTitle = Object.keys(paso).find(key => key !== "description");

        return `
            <div class="guide-step">
                <h3>${paso[stepTitle]}</h3>
                <p>${paso.description.replace(/\n/g, "<br>")}</p>
            </div>
        `;

    }).join("");

    modal.innerHTML = `
        <div class="guide-modal-content">

            <button class="guide-modal-close" id="closeGuideModal">
                &times;
            </button>

            <span class="guide-id">${guia.ID}</span>

            <h2>${guia.title}</h2>

            <p class="guide-description">
                ${guia.description}
            </p>

            <div class="guide-important">
                <h3>Important</h3>
                <p>${guia.Important}</p>
            </div>

            <div class="guide-steps">
                ${stepsHTML}
            </div>

        </div>
    `;

    document.body.appendChild(modal);

    // Cerrar con botón
    document.getElementById("closeGuideModal")
        .addEventListener("click", closeGuideModal);

    // Cerrar al hacer clic fuera del contenido
    modal.addEventListener("click", (event) => {

        if (event.target === modal) {
            closeGuideModal();
        }

    });

    // Cerrar con Escape
    document.addEventListener("keydown", handleModalEscape);

}


function closeGuideModal() {

    const modal = document.getElementById("guideModal");

    if (modal) {
        modal.remove();
    }

    document.removeEventListener("keydown", handleModalEscape);

}


function handleModalEscape(event) {

    if (event.key === "Escape") {
        closeGuideModal();
    }

}


/* ========================================
   INITIALIZE GUIDES
======================================== */

renderGuides();


