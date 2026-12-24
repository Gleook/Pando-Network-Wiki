
/* ========================================
   PANDO NETWORK - ANNOUNCEMENTS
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
   ANNOUNCEMENTS - ELEMENTS
======================================== */

const categoriesContainer =
    document.getElementById("categoriesContainer");

const announcementsContainer =
    document.getElementById("announcementsContainer");

const announcementCount =
    document.getElementById("announcementCount");


let activeCategory = "All";


/* ========================================
   DATE FORMAT YYYY/MM/DD
======================================== */

function formatDate(dateString) {

    if (!dateString) return "";

    const date = new Date(dateString);

    if (isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}/${month}/${day}`;

}


/* ========================================
   CATEGORIES
======================================== */

function renderCategories() {

    categoriesContainer.innerHTML = "";

    const categories = [
        "All",
        ...new Set(
            Announcements.flatMap(announcement =>
                Array.isArray(announcement.Category)
                    ? announcement.Category
                    : [announcement.Category]
            ).filter(Boolean)
        )
    ];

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
            renderAnnouncements();

        });

        categoriesContainer.appendChild(button);

    });

}


/* ========================================
   ANNOUNCEMENTS FEED
======================================== */

function renderAnnouncements() {

    announcementsContainer.innerHTML = "";

    let filteredAnnouncements = [...Announcements];

    if (activeCategory !== "All") {

        filteredAnnouncements = filteredAnnouncements.filter(
            announcement => {

                const categories = Array.isArray(announcement.Category)
                    ? announcement.Category
                    : [announcement.Category];

                return categories.includes(activeCategory);

            }
        );

    }

    filteredAnnouncements.sort((a, b) =>
        Number(b.ID) - Number(a.ID)
    );

    announcementCount.textContent =
        `${filteredAnnouncements.length} ANNOUNCEMENTS`;


    if (filteredAnnouncements.length === 0) {

        announcementsContainer.innerHTML = `
            <div class="empty-state">
                No announcements found in this category.
            </div>
        `;

        return;

    }


    filteredAnnouncements.forEach(announcement => {

        const card = document.createElement("article");

        card.classList.add("announcement-card");

        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", `Open ${announcement.title}`);


        const categories = Array.isArray(announcement.Category)
            ? announcement.Category
            : [announcement.Category];


        const categoriesHTML = categories.map(category => {

            const categoryClass = category.toLowerCase() === "eden"
                ? "eden-tag"
                : "";

            return `
                <span class="announcement-tag ${categoryClass}">
                    ${category}
                </span>
            `;

        }).join("");


        card.innerHTML = `

            <div class="announcement-body">

                <div class="announcement-meta">

                    <span class="announcement-date">
                        ${formatDate(announcement.date)}
                    </span>

                    ${categoriesHTML}

                </div>


                <h3 class="announcement-title">
                    ${announcement.title}
                </h3>


                <p class="announcement-description">
                    ${announcement.description}
                </p>


                <span class="announcement-open">
                    OPEN ANNOUNCEMENT →
                </span>

            </div>

        `;


        card.addEventListener("click", () => {
            openAnnouncementModal(announcement);
        });


        card.addEventListener("keydown", (event) => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                openAnnouncementModal(announcement);

            }

        });


        announcementsContainer.appendChild(card);

    });

}


/* ========================================
   ANNOUNCEMENT MODAL
======================================== */

function openAnnouncementModal(announcement) {

    closeAnnouncementModal();

    const modal = document.createElement("div");

    modal.classList.add("announcement-modal");
    modal.id = "announcementModal";


    /* ========================================
       ANNOUNCEMENT STEPS
    ======================================== */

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

                    <h3>${stepTitle}</h3>

                    <p>${paso.description || ""}</p>

                </div>

            `;

        })
        .join("");


    /* ========================================
       MODAL CONTENT
    ======================================== */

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
                    ${formatDate(announcement.date)}
                </span>

            </div>


            <h2 id="modalAnnouncementTitle">
                ${announcement.title}
            </h2>


            <p class="modal-description">
                ${announcement.description || ""}
            </p>


            <div class="modal-important">

                <h3>Important Information</h3>

                <p>${announcement.Important || ""}</p>

            </div>


            <div class="modal-details">

                ${pasosHTML}

            </div>

        </div>

    `;


    document.body.appendChild(modal);

    document.body.style.overflow = "hidden";


    document.getElementById("closeAnnouncementModal")
        .addEventListener("click", closeAnnouncementModal);


    modal.addEventListener("click", (event) => {

        if (event.target === modal) {
            closeAnnouncementModal();
        }

    });


    document.addEventListener("keydown", handleAnnouncementEscape);

}


/* ========================================
   CLOSE MODAL
======================================== */

function closeAnnouncementModal() {

    const modal = document.getElementById("announcementModal");

    if (modal) {
        modal.remove();
    }

    document.body.style.overflow = "";

    document.removeEventListener(
        "keydown",
        handleAnnouncementEscape
    );

}


function handleAnnouncementEscape(event) {

    if (event.key === "Escape") {
        closeAnnouncementModal();
    }

}


/* ========================================
   INITIALIZATION
======================================== */

renderCategories();
renderAnnouncements();
