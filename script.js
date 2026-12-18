
"use strict";

const HERO_URL = "https://browsertv.pages.dev/api/home/hero-ads.json";
const PROMOS_URL = "https://browsertv.pages.dev/api/home/promos.json";

const $ = id => document.getElementById(id);

let heroAds = [];
let currentHero = 0;
let heroTimer = null;

function getItems(data) {
    if (Array.isArray(data)) return data;

    if (data && Array.isArray(data.ads)) return data.ads;
    if (data && Array.isArray(data.promos)) return data.promos;
    if (data && Array.isArray(data.items)) return data.items;

    return [];
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
}

function safeUrl(url, fallback = "https://browsertv.pages.dev") {
    try {
        const parsed = new URL(url, window.location.href);

        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
            return parsed.href;
        }
    } catch (error) {}

    return fallback;
}



async function loadHeroAds() {
    const section = $("heroSection");
    const container = $("heroAds");
    const pagination = $("heroPagination");

    try {
        const response = await fetch(HERO_URL, {
            cache: "no-cache"
        });

        if (!response.ok) {
            throw new Error("Unable to load advertisements.");
        }

        const data = await response.json();

        heroAds = getItems(data).filter(ad => {
            return ad.image || ad.img || ad.banner;
        });

        if (!heroAds.length) {
            throw new Error("No advertisements available.");
        }

        container.replaceChildren();
        pagination.replaceChildren();

        heroAds.forEach((ad, index) => {
            const imageUrl = safeUrl(ad.image || ad.img || ad.banner, "");
            if (!imageUrl) return;

            const slide = createElement(
                "article",
                "hero-ad" + (index === 0 ? " active" : "")
            );

            const image = document.createElement("img");
            image.src = imageUrl;
            image.alt = ad.alt || ad.title || "BrowserTV advertisement";
            image.loading = index === 0 ? "eager" : "lazy";

            image.onerror = () => {
                slide.remove();
                updateHeroSlides();
            };

            slide.appendChild(image);

            if (ad.title || ad.description || ad.text || ad.link) {
                const overlay = createElement("div", "hero-ad-overlay");

                if (ad.title) {
                    overlay.appendChild(
                        createElement("h2", "", ad.title)
                    );
                }

                if (ad.description || ad.text) {
                    overlay.appendChild(
                        createElement("p", "", ad.description || ad.text)
                    );
                }

                if (ad.link || ad.url) {
                    const link = createElement(
                        "a",
                        "hero-ad-link",
                        ad.button || ad.buttonText || "Learn More"
                    );

                    link.href = safeUrl(ad.link || ad.url);
                    link.appendChild(
                        createElement("span", "material-symbols-rounded", "arrow_forward")
                    );

                    overlay.appendChild(link);
                }

                slide.appendChild(overlay);
            }

            container.appendChild(slide);

            const dot = document.createElement("button");
            dot.type = "button";
            dot.setAttribute("aria-label", "Show advertisement " + (index + 1));

            dot.className = index === 0 ? "active" : "";

            dot.addEventListener("click", () => {
                showHero(index);
                restartHeroTimer();
            });

            pagination.appendChild(dot);
        });

        if (!container.children.length) {
            throw new Error("Advertisement images could not be loaded.");
        }

        section.hidden = false;

        updateHeroSlides();
        restartHeroTimer();

    } catch (error) {
        console.warn("BrowserTV hero advertisements:", error);

        section.hidden = true;
        clearInterval(heroTimer);
    }
}

function updateHeroSlides() {
    const slides = [...$("heroAds").children];
    const dots = [...$("heroPagination").children];

    if (!slides.length) {
        $("heroSection").hidden = true;
        clearInterval(heroTimer);
        return;
    }

    if (currentHero >= slides.length) {
        currentHero = 0;
    }

    slides.forEach((slide, index) => {
        slide.classList.toggle("active", index === currentHero);
    });

    dots.forEach((dot, index) => {
        dot.classList.toggle("active", index === currentHero);
    });
}

function showHero(index) {
    const slides = $("heroAds").children;

    if (!slides.length) return;

    currentHero = (index + slides.length) % slides.length;
    updateHeroSlides();
}

function nextHero() {
    showHero(currentHero + 1);
}

function previousHero() {
    showHero(currentHero - 1);
}

function restartHeroTimer() {
    clearInterval(heroTimer);

    if (heroAds.length > 1) {
        heroTimer = setInterval(nextHero, 7000);
    }
}

$("heroNext").addEventListener("click", () => {
    nextHero();
    restartHeroTimer();
});

$("heroPrev").addEventListener("click", () => {
    previousHero();
    restartHeroTimer();
});



async function loadHomePromos() {
    const container = $("homePromos");

    try {
        const response = await fetch(PROMOS_URL, {
            cache: "no-cache"
        });

        if (!response.ok) {
            throw new Error("Unable to load promotions.");
        }

        const data = await response.json();
        const promos = getItems(data);

        container.replaceChildren();

        if (!promos.length) {
            container.appendChild(
                createElement("li", "promo-empty", "No promotions are available right now.")
            );
            return;
        }

        promos.forEach(promo => {
            const item = createElement("li", "home-promo");

            const title = promo.title || promo.heading || "";
            const subtitle = promo.subtitle || promo.name || "";
            const imageUrl = safeUrl(
                promo.image || promo.img || promo.banner,
                ""
            );

            const href = safeUrl(
                promo.link || promo.url,
                "https://browsertv.pages.dev"
            );

            const heading = createElement("h2");
            const headingSpan = createElement("span", "", title);

            heading.appendChild(headingSpan);
            item.appendChild(heading);

            const imageLink = createElement("a", "home-promo-img-link");
            imageLink.href = href;

            const imageOverlay = document.createElement("b");

            const image = document.createElement("img");
            image.src = imageUrl || "https://browsertv.pages.dev/assets/logo.png";
            image.alt = promo.alt || subtitle || title || "BrowserTV promotion";
            image.loading = "lazy";

            image.onerror = () => {
                image.src = "https://browsertv.pages.dev/assets/logo.png";
            };

            imageLink.appendChild(imageOverlay);
            imageLink.appendChild(image);

            item.appendChild(imageLink);

            const subheading = createElement("h3");
            const subheadingLink = createElement(
                "a",
                "link",
                subtitle || title || "Explore BrowserTV"
            );

            subheadingLink.href = href;
            subheading.appendChild(subheadingLink);
            item.appendChild(subheading);

            const actionContainer = createElement(
                "div",
                "home-promo-action-link"
            );

            const actionDot = document.createElement("a");
            actionDot.href = href;
            actionDot.setAttribute("aria-label", "View promotion");

            const actionLink = createElement(
                "a",
                "link",
                promo.action || promo.actionText || "Learn More"
            );

            actionLink.href = href;

            actionContainer.appendChild(actionDot);
            actionContainer.appendChild(actionLink);

            item.appendChild(actionContainer);

            container.appendChild(item);
        });

    } catch (error) {
        console.warn("BrowserTV home promotions:", error);

        container.replaceChildren(
            createElement(
                "li",
                "promo-empty",
                "No promotions are available right now."
            )
        );
    }
}



$("copyrightYear").textContent = new Date().getFullYear();



loadHeroAds();
loadHomePromos();

// anti-adblock
(function () {
      const ERROR_HTML = `
        <head>
          <meta charset="UTF-8" />
          <title>Ad Blocker Detected</title>
          <style>
            body {
              font-family: system-ui, -apple-system, sans-serif;
              display: grid;
              place-items: center;
              min-height: 100vh;
              margin: 0;
              background: #f6f7f9;
              color: #1a1d21;
              text-align: center;
              padding: 1.5rem;
            }
            .box {
              max-width: 420px;
              background: #fff;
              padding: 2rem;
              border-radius: 10px;
              box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
            }
            button {
              margin-top: 1rem;
              padding: 0.6rem 1.2rem;
              border: 0;
              border-radius: 6px;
              background: #1a1d21;
              color: #fff;
              cursor: pointer;
            }
          </style>
        </head>
        <body>
          <div class="box">
            <h1>Ad blocker detected</h1>
            <p>Please turn off your ad blocker for this site and reload the page.</p>
            <button onclick="location.reload()">Reload page</button>
          </div>
        </body>
      `;

      let replaced = false;
      function showError() {
        if (replaced) return;
        alert("Please allow ads on this site.")
        replaced = true;
        document.documentElement.innerHTML = ERROR_HTML;
      }

      function checkBaitElement() {
        const bait = document.createElement("div");
        bait.className = "adsbox ad-banner ad-placement pub_300x250 text-ad";
        bait.setAttribute("aria-hidden", "true");
        bait.style.cssText =
          "position:absolute;left:-9999px;top:-9999px;width:10px;height:10px;";
        document.body.appendChild(bait);

        const styles = window.getComputedStyle(bait);
        const blocked =
          bait.offsetHeight === 0 ||
          bait.offsetParent === null ||
          styles.display === "none" ||
          styles.visibility === "hidden";

        bait.remove();
        return blocked;
      }

      async function checkAdRequest() {
        try {
          await fetch(
            "https://googlesyndication.com",
            { method: "HEAD", mode: "no-cors", cache: "no-store" }
          );
          return false;
        } catch {
          return true;
        }
      }

      window.addEventListener("DOMContentLoaded", async () => {
        if (checkBaitElement() || (await checkAdRequest())) {
          showError();
        }
      });
    })();
