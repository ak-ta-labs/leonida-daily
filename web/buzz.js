// W-01: Dynamic Frontend
"use strict";

const FEED_URL = "./data/feed.sample.json";

const CATEGORY_MAP = {
    clips: {
        label: "Clips",
        cssClass: "tag-clips"
    },
    meta_tips: {
        label: "Meta/Tips",
        cssClass: "tag-meta"
    },
    patch_news: {
        label: "Patch/News",
        cssClass: "tag-news"
    },
    community: {
        label: "Community",
        cssClass: "tag-community"
    }
};

// W-03: Platform labels

const PLATFORM_MAP = {
    youtube: "YouTube",
    reddit: "Reddit",
    web: "Web"
};
// DOM references

const buzzList = document.getElementById("buzz-list");
const dispatchList = document.getElementById("dispatch-list");
const buzzStatus = document.getElementById("buzz-status");
const dispatchStatus = document.getElementById("dispatch-status");

// Safe DOM element creation

function createElement(tag, className = "", text = "") {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    element.textContent = text;

    return element;
}

// Allow only HTTPS external URLs

function safeUrl(value) {
    try {
        const url = new URL(value);

        return url.protocol === "https:"
            ? url.href
            : null;
    } catch {
        return null;
    }
}
// W-03: Metric formatting

function formatViews(value) {
    return new Intl.NumberFormat("en-US", {
        notation: "compact",
        maximumFractionDigits: 1
    }).format(value);
}
// Buzz rendering

function createBuzzCard(item) {
    const card = createElement("article", "rank-card");

    // Rank

    const rank = createElement(
        "div",
        "rank-badge",
        `#${String(item.rank).padStart(2, "0")}`
    );

    // Thumbnail

    const thumbnail = createElement("div", "thumb-wrap");

    const imageUrl = safeUrl(item.thumbnail);

    if (imageUrl) {
        const image = document.createElement("img");

        image.src = imageUrl;
        image.alt = "";
        image.loading = "lazy";
        image.referrerPolicy = "no-referrer";

        image.addEventListener("error", () => {
            image.remove();
        });

        thumbnail.appendChild(image);
    }

    if (item.duration !== null && item.duration) {
        thumbnail.appendChild(
            createElement(
                "span",
                "duration-tag",
                item.duration
            )
        );
    }

    // Main content

    const content = createElement("div", "card-main");

    const creator = createElement(
        "p",
        "creator-name",
        item.creator
    );

    const title = createElement(
        "h3",
        "card-title",
        item.title
    );

    title.title = item.title;

    const tags = createElement("div", "card-tags");

    for (const key of item.tags || []) {
        if (!Object.hasOwn(CATEGORY_MAP, key)) continue;

        const category = CATEGORY_MAP[key];

        tags.appendChild(
            createElement(
                "span",
                `tag ${category.cssClass}`,
                category.label
            )
        );
    }
    // W-03: Platform label

    if (Object.hasOwn(PLATFORM_MAP, item.platform)) {
        tags.appendChild(
            createElement(
                "span",
                "platform-label",
                PLATFORM_MAP[item.platform]
            )
        );
    }
    content.append(creator, title, tags);

    // Source link

    const sourceUrl = safeUrl(item.url);

    if (sourceUrl) {
        const sourceLink = createElement(
            "a",
            "source-link",
            "Source Link ↗"
        );

        sourceLink.href = sourceUrl;
        sourceLink.target = "_blank";
        sourceLink.rel = "noopener noreferrer";

        content.appendChild(sourceLink);
    }

    // W-03: Card metrics

    const metrics = createElement("div", "card-metrics");
    const metricTop = createElement("div", "metric-top");

    // Views

    if (Number.isFinite(item.views) && item.views >= 0) {
        metricTop.appendChild(
            createElement(
                "span",
                "metric-views",
                `${formatViews(item.views)} views`
            )
        );
    }

    // Verified source

    if (item.verified === true) {
        const verified = createElement(
            "span",
            "verified-badge",
            "VERIFIED"
        );

        verified.title = "Verified source";

        metricTop.appendChild(verified);
    }

    if (metricTop.childElementCount > 0) {
        metrics.appendChild(metricTop);
    }

    // Engagement trend

    if (Number.isFinite(item.trend_pct)) {
        const value = item.trend_pct;

        const trendClass =
            value > 0 ? "trend-positive" :
                value < 0 ? "trend-negative" :
                    "trend-neutral";

        const trendText =
            value > 0 ? `↗ +${value}%` :
                value < 0 ? `↘ ${value}%` :
                    "— 0%";

        metrics.appendChild(
            createElement(
                "span",
                `metric-trend ${trendClass}`,
                trendText
            )
        );
    }

    card.append(rank, thumbnail, content, metrics);

    return card;
}

function renderBuzz(items) {
    buzzList.replaceChildren();

    if (items.length === 0) {
        buzzStatus.textContent = "No buzz items available.";
        return;
    }

    const sortedItems = [...items].sort(
        (a, b) => a.rank - b.rank
    );

    const fragment = document.createDocumentFragment();

    for (const item of sortedItems) {
        fragment.appendChild(createBuzzCard(item));
    }

    buzzList.appendChild(fragment);
    buzzStatus.textContent = "";
}

// Dispatch rendering

function isValidDispatch(item) {
    return (
        item !== null &&
        typeof item === "object" &&
        item.label === "SATIRICAL PARODY" &&
        typeof item.headline === "string" &&
        item.headline.trim().length > 0 &&
        item.headline.length <= 120 &&
        typeof item.blurb === "string" &&
        item.blurb.trim().length > 0 &&
        item.blurb.length <= 240
    );
}

function createDispatchItem(item) {
    const article = createElement(
        "article",
        "dispatch-item"
    );

    const label = createElement(
        "span",
        "badge-satire",
        "SATIRICAL PARODY"
    );

    const headline = createElement(
        "h3",
        "",
        item.headline
    );

    const blurb = createElement(
        "p",
        "",
        item.blurb
    );

    article.append(label, headline, blurb);

    return article;
}

function renderDispatch(items) {
    dispatchList.replaceChildren();

    // Validate Dispatch items against the data contract

    const validItems = items.filter(isValidDispatch);

    if (validItems.length === 0) {
        dispatchStatus.textContent =
            "No dispatch stories available.";
        return;
    }

    const fragment = document.createDocumentFragment();

    for (const item of validItems) {
        fragment.appendChild(createDispatchItem(item));
    }

    dispatchList.appendChild(fragment);
    dispatchStatus.textContent = "";
}

// Feed loading

async function loadFeed() {
    try {
        const response = await fetch(FEED_URL);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const feed = await response.json();

        // Basic feed structure validation

        if (
            !feed ||
            typeof feed.generated_at !== "string" ||
            !Array.isArray(feed.buzz) ||
            !Array.isArray(feed.dispatch)
        ) {
            throw new Error("Invalid feed structure");
        }

        renderBuzz(feed.buzz);
        renderDispatch(feed.dispatch);

        console.info("Feed loaded successfully", {
            buzz: feed.buzz.length,
            dispatch: feed.dispatch.length
        });

    } catch (error) {
        console.error("Feed loading failed:", error);

        buzzList.replaceChildren();
        dispatchList.replaceChildren();

        buzzStatus.textContent =
            "Unable to load rankings.";

        dispatchStatus.textContent =
            "Unable to load dispatch.";
    }
}

// W-02: Synchronize navigation with URL hash

function updateActiveNavigation() {
    const activeHash =
        window.location.hash === "#dispatch"
            ? "#dispatch"
            : "#rankings";

    const links = document.querySelectorAll(
        '.main-nav a[href="#rankings"], ' +
        '.main-nav a[href="#dispatch"]'
    );

    links.forEach(link => {
        const isActive =
            link.getAttribute("href") === activeHash;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

window.addEventListener("hashchange", updateActiveNavigation);

// Application entry point

updateActiveNavigation();
loadFeed();
