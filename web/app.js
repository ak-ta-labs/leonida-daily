// W-01: Dynamic Dispatch
"use strict";

(() => {
    const FEED_URL = "./data/feed.sample.json";

    const dispatchList = document.getElementById("dispatch-list");
    const dispatchStatus = document.getElementById("dispatch-status");

    if (!dispatchList || !dispatchStatus) {
        return;
    }

    // Safe DOM element creation

    function createElement(tag, className = "", text = "") {
        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        element.textContent = text;

        return element;
    }

    // Validate individual Dispatch items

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

    // Create a fictional news item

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

    // Render Dispatch stories

    function renderDispatch(items) {
        dispatchList.replaceChildren();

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

        console.info("Dispatch rendered:", validItems.length);
    }

    // Load the JSON feed

    async function loadFeed() {
        dispatchStatus.textContent = "Loading dispatch...";

        try {
            const response = await fetch(FEED_URL, {
                cache: "no-cache"
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const feed = await response.json();

            if (
                !feed ||
                typeof feed.generated_at !== "string" ||
                !Array.isArray(feed.buzz) ||
                !Array.isArray(feed.dispatch)
            ) {
                throw new Error("Invalid feed structure");
            }

            renderDispatch(feed.dispatch);

        } catch (error) {
            console.error("Feed loading failed:", error);

            dispatchList.replaceChildren();

            dispatchStatus.textContent =
                "Unable to load dispatch. Please try again later.";
        }
    }

    // Load newspaper articles

function isValidArticle(article) {
    return (
        article !== null &&
        typeof article === "object" &&
        typeof article.id === "string" &&
        article.label === "SATIRICAL PARODY" &&
        typeof article.headline === "string" &&
        typeof article.summary === "string" &&
        typeof article.category === "string" &&
        typeof article.tag === "string" &&
        Array.isArray(article.body) &&
        article.body.length > 0 &&
        article.body.every(p => typeof p === "string") &&
        typeof article.image === "string" &&
        /^assets\/[\w-]+\.(jpg|jpeg|png|webp)$/i.test(article.image) &&
        typeof article.image_alt === "string" &&
        typeof article.featured === "boolean" &&
        typeof article.published_at === "string" &&
        Number.isFinite(Date.parse(article.published_at))
    );
}

// Universal newspaper card renderer

function renderArticleCard(card, article) {
    const heading = card.querySelector("h1, h3");
    const content = card.querySelector(".story-content");
    const image = card.querySelector("img");
    const tag = card.querySelector(".tag");
    const footer = card.querySelector("small");

    heading.textContent = article.headline;
    tag.textContent = article.tag;

    const summary = content.querySelector("p");

    if (summary) {
        summary.textContent = article.summary;
    }

    if (footer) {
        footer.textContent = article.label + " · Demo";
    }

    image.src = article.image;
    image.alt = article.image_alt;

    card.dataset.category = article.category;
    card.dataset.articleId = article.id;
    card.dataset.articleBody = article.body.join("\n\n");

    card.setAttribute(
        "aria-label",
        `Read ${article.headline}`
    );
}

// Load all newspaper articles

async function loadArticles() {
    try {
        const response = await fetch(
            "./data/articles.sample.json",
            { cache: "no-cache" }
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (!data || !Array.isArray(data.articles)) {
            throw new Error("Invalid articles structure");
        }

        const articles = data.articles.filter(isValidArticle);

        const featured = articles.find(
            article => article.featured === true
        );

        const regular = articles
            .filter(article => article.featured === false)
            .sort(
                (a, b) =>
                    Date.parse(b.published_at) -
                    Date.parse(a.published_at)
            );

        const heroCard = document.getElementById(
            "featured-article"
        );

        const sideCards = [
            ...document.querySelectorAll(".side-stories .story")
        ];

        const latestCards = [
            ...document.querySelectorAll(".latest-grid .story")
        ];

        if (
            !featured ||
            !heroCard ||
            regular.length < sideCards.length + latestCards.length
        ) {
            throw new Error("Insufficient valid articles");
        }

        // Featured story

        renderArticleCard(heroCard, featured);

        // Side stories

        sideCards.forEach((card, index) => {
            renderArticleCard(card, regular[index]);
        });

        // Latest stories

        latestCards.forEach((card, index) => {
            renderArticleCard(
                card,
                regular[sideCards.length + index]
            );
        });

        // Refresh the existing search and category filter

        if (typeof filter === "function") {
            filter();
        }

        console.info("Newspaper articles rendered:", {
            featured: 1,
            side: sideCards.length,
            latest: latestCards.length
        });

    } catch (error) {
        console.error("Newspaper loading failed:", error);
    }
}

// Application entry point

loadFeed();
loadArticles();

})();
