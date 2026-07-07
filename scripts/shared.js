// =====================================
// HEADER & FOOTER
// =====================================

fetch("/assets/header.html")
    .then(res => res.text())
    .then(data => {
        const header = document.getElementById("header");
        if (header) header.innerHTML = data;
    });

fetch("/assets/footer.html")
    .then(res => res.text())
    .then(data => {
        const footer = document.getElementById("footer");
        if (footer) footer.innerHTML = data;
    });

// Helper function to safely compare URLs across environments
function normalizePath(path) {
    return path
        .toLowerCase()
        .replace(".html", "")
        .replace(/\/$/, ""); // Removes trailing slash if present
}

// =====================================
// SIDEBAR
// =====================================

const sidebar = document.getElementById("sidebar");

function renderSidebar() {
    if (!sidebar || !window.advancedTallyCourse) return;

    let html = "";

    advancedTallyCourse.forEach(module => {
        html += `
            <details>
                <summary>${module.module}</summary>
                <ul>
        `;

        module.topics.forEach(topic => {
            const title = topic.replaceAll("-", " ");

            html += `
                <li>
                    <a href="/advance-tally/${module.folder}/${topic}.html">
                        ${title}
                    </a>
                </li>
            `;
        });

        html += `
                </ul>
            </details>
        `;
    });

    sidebar.innerHTML = html;

    highlightCurrentPage();
    // REMOVED: initMobileNavigation() from here to prevent premature binding
}


// =====================================
// ACTIVE PAGE
// =====================================

function highlightCurrentPage() {
    const currentPath = normalizePath(location.pathname);

    document
        .querySelectorAll("#sidebar a")
        .forEach(link => {
            const url = new URL(link.href);
            
            // Normalize path comparison for local vs Netlify compatibility
            if (normalizePath(url.pathname) === currentPath) {
                link.classList.add("active");

                const details = link.closest("details");
                if (details) {
                    details.open = true;
                }
            }
        });
}


// =====================================
// TOPIC TITLE
// =====================================

function setTopicTitle() {
    const h1 = document.getElementById("topicTitle");
    if (!h1) return;

    const title = location.pathname
        .split("/")
        .pop()
        .replace(".html", "")
        .replaceAll("-", " ");

    h1.textContent = title;
}


// =====================================
// FIND CURRENT TOPIC
// =====================================

function getCurrentTopicData() {
    const currentPath = normalizePath(location.pathname);

    for (const module of advancedTallyCourse) {
        for (let i = 0; i < module.topics.length; i++) {
            const topic = module.topics[i];
            const url = `/advance-tally/${module.folder}/${topic}.html`;

            // Standardize both targets using the normalization rule
            if (normalizePath(url) === currentPath) {
                return {
                    module,
                    topic,
                    index: i
                };
            }
        }
    }
    return null;
}


// =====================================
// BREADCRUMBS
// =====================================

function renderBreadcrumbs() {
    const container = document.getElementById("breadcrumbs");
    if (!container) return;

    const current = getCurrentTopicData();
    if (!current) return;

    container.innerHTML = `
        <a href="/index.html">Home</a>
        <span>›</span>
        <a href="/advanced-tally.html">Advanced Tally</a>
        <span>›</span>
        <span>${current.module.module}</span>
        <span>›</span>
        <strong>${current.topic.replaceAll("-", " ")}</strong>
    `;
}



// =====================================
// MODULE PROGRESS LIST WITH STATUS BAR
// =====================================

function renderModuleProgress() {
    const container = document.getElementById("moduleProgress");
    if (!container) return;

    const current = getCurrentTopicData();
    if (!current) return;

    const totalTopics = current.module.topics.length;
    const currentIndex = current.index; // 0-based index

    // 1. Generate the HTML for the thin segmented progress bar pieces
    let segmentsHtml = "";
    for (let i = 0; i < totalTopics; i++) {
        let stateClass = "upcoming";
        if (i < currentIndex) {
            stateClass = "completed";
        } else if (i === currentIndex) {
            stateClass = "current";
        }
        segmentsHtml += `<div class="progress-segment ${stateClass}"></div>`;
    }

    // 2. Position the tooltip precisely over the center of the active segment
    const tooltipPosition = ((currentIndex + 0.5) / totalTopics) * 100;

    let html = `
        <div class="module-progress-card">
            <h3>${current.module.module}</h3>
            <p>Topic ${currentIndex + 1} of ${totalTopics}</p>
            
            <div class="thin-progress-wrapper">
                <div class="progress-tooltip" style="left: ${tooltipPosition}%">
                    ${currentIndex + 1}/${totalTopics}
                </div>
                <div class="thin-segmented-bar">
                    ${segmentsHtml}
                </div>
            </div>

            <ol>
    `;

    current.module.topics.forEach((topic, index) => {
        const active = index === current.index ? "current-topic" : "";

        html += `
            <li class="${active}">
                <a href="/advance-tally/${current.module.folder}/${topic}.html">
                    ${topic.replaceAll("-", " ")}
                </a>
            </li>
        `;
    });

    html += `
            </ol>
        </div>
    `;

    container.innerHTML = html;
}
// =====================================
// IMAGE STYLE TOPIC NAVIGATOR
// =====================================

function renderTopicProgress() {
    const container = document.getElementById("topicProgress");
    if (!container) return;

    const current = getCurrentTopicData();
    if (!current) return;

    const topics = current.module.topics;
    let html = "";

    html += `
        <a class="step-control" href="/advance-tally/${current.module.folder}/${topics[0]}.html">«</a>
    `;

    if (current.index > 0) {
        html += `
            <a class="step-control" href="/advance-tally/${current.module.folder}/${topics[current.index - 1]}.html">‹</a>
        `;
    }

    topics.forEach((topic, index) => {
        const active = index === current.index ? "active" : "";

        html += `
            <a class="topic-step ${active}" 
               title="${topic.replaceAll("-", " ")}" 
               href="/advance-tally/${current.module.folder}/${topic}.html">
                ${index + 1}
            </a>
        `;
    });

    if (current.index < topics.length - 1) {
        html += `
            <a class="step-control" href="/advance-tally/${current.module.folder}/${topics[current.index + 1]}.html">›</a>
        `;
    }

    html += `
        <a class="step-control" href="/advance-tally/${current.module.folder}/${topics[topics.length - 1]}.html">»</a>
    `;

    container.innerHTML = html;
}


// =====================================
// PREV NEXT
// =====================================

function renderPrevNext() {
    const container = document.getElementById("prev-next");
    if (!container) return;

    const current = getCurrentTopicData();
    if (!current) return;

    let html = "";

    if (current.index > 0) {
        const prev = current.module.topics[current.index - 1];
        html += `
            <a class="prev-topic" href="/advance-tally/${current.module.folder}/${prev}.html">
                ← ${prev.replaceAll("-", " ")}
            </a>
        `;
    }

    if (current.index < current.module.topics.length - 1) {
        const next = current.module.topics[current.index + 1];
        html += `
            <a class="next-topic" href="/advance-tally/${current.module.folder}/${next}.html">
                ${next.replaceAll("-", " ")} →
            </a>
        `;
    }

    container.innerHTML = html;
}


// =====================================
// MOBILE SIDEBAR (UPDATED)
// =====================================

function initMobileNavigation() {
    const nav = document.getElementById("sidebar");
    if (!nav) return;

    // Use Event Delegation: Watch clicks globally across the document
    document.addEventListener("click", e => {
        // Safely check if the clicked element (or its SVG/span child) belongs to #navToggle
        const navToggle = e.target.closest("#navToggle");
        const insideNav = nav.contains(e.target);

        if (navToggle) {
            e.stopPropagation();
            nav.classList.toggle("active");
        } else if (!insideNav) {
            // Clicked outside the navigation element, close it out
            nav.classList.remove("active");
        }
    });
}


// =====================================
// INIT
// =====================================

document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    setTopicTitle();
    renderBreadcrumbs();
    renderModuleProgress();
    renderTopicProgress();
    renderPrevNext();
    
    // SAFE: Runs tracking immediately; works seamlessly whenever header.html async finishes loading
    initMobileNavigation(); 
});



// 1. Find the <h1> element by its ID
const heading = document.getElementById('topicTitle');

// 2. Make sure the element exists before trying to read it
if (heading) {
  document.title = heading.textContent;
}