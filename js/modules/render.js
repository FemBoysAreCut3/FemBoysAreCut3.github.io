import { t, onLang } from "./i18n.js";
import { languages, ui } from "../data/i18n.js";
import { setLang, getLang } from "./i18n.js";

function el(tag, { className, text, attrs } = {}) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    for (const [key, value] of Object.entries(attrs ?? {})) node.setAttribute(key, value);
    return node;
}

function bindText(node, value) {
    onLang(() => {
        node.textContent = t(value);
    });
    return node;
}

function externalLink(value, url, className) {
    const node = el("a", {
        className,
        attrs: { href: url, target: "_blank", rel: "noopener noreferrer" },
    });
    return bindText(node, value);
}

function faviconUrl({ icon, iconDomain, url }) {
    if (icon) return icon;
    const domain = iconDomain ?? new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
}

export function renderSocialLinks(container, links) {
    for (const link of links) {
        const { label, url } = link;
        const anchor = el("a", {
            className: "social-link",
            attrs: { href: url, target: "_blank", rel: "noopener noreferrer", "data-bar-surface": "", "data-bar-shadow": "" },
        });

        const icon = el("img", {
            className: "social-link__icon",
            attrs: { src: faviconUrl(link), alt: "", width: "28", height: "28", loading: "lazy" },
        });
        icon.addEventListener("error", () => {
            const fallback = el("span", {
                className: "social-link__icon social-link__icon--fallback",
                text: label[0],
                attrs: { "aria-hidden": "true" },
            });
            icon.replaceWith(fallback);
        });

        anchor.append(icon, el("span", { className: "social-link__label", text: label }));
        const item = el("li");
        item.appendChild(anchor);
        container.appendChild(item);
    }
}

export function renderPages(container, sections) {
    for (const section of sections) {
        const page = el("section", { className: "page", attrs: { id: section.id, "data-page": "" } });
        page.appendChild(bindText(el("h2", { className: "page__title", attrs: { "data-bar-surface": "" } }), section.title));

        const grid = el("ul", { className: "download-grid" });
        for (const item of section.items) {
            const card = el("li", { className: "download-card", attrs: { "data-bar-surface": "" } });
            card.appendChild(externalLink(item.title, item.url, "download-card__link"));
            if (item.description) {
                card.appendChild(bindText(el("p", { className: "download-card__description" }), item.description));
            }
            grid.appendChild(card);
        }
        page.appendChild(grid);
        container.appendChild(page);
    }
}

function renderDropdown(labelValue, links) {
    const item = el("li", { className: "nav-item dropdown" });
    const toggle = el("button", {
        className: "dropdown__toggle",
        attrs: { type: "button", "aria-haspopup": "true", "aria-expanded": "false" },
    });
    bindText(toggle, labelValue);
    const menu = el("ul", { className: "dropdown__menu", attrs: { "data-bar-surface": "" } });
    for (const link of links) {
        const li = el("li");
        li.appendChild(link);
        menu.appendChild(li);
    }
    item.append(toggle, menu);
    return item;
}

export function renderNav(nav, sections, toolsMenu) {
    const list = el("ul", { className: "main-nav__list" });

    const home = el("li", { className: "nav-item" });
    home.appendChild(bindText(el("a", { className: "nav-link", attrs: { href: "#home" } }), ui.nav_home));
    list.appendChild(home);

    const downloadLinks = sections.map((s) => bindText(el("a", { attrs: { href: `#${s.id}` } }), s.title));
    list.appendChild(renderDropdown(ui.nav_downloads, downloadLinks));

    if (toolsMenu.length) {
        const toolLinks = toolsMenu.map((item) =>
            item.external === false
                ? bindText(el("a", { attrs: { href: item.url } }), item.label)
                : externalLink(item.label, item.url)
        );
        list.appendChild(renderDropdown(ui.nav_tools, toolLinks));
    }

    nav.appendChild(list);
}

export function renderLangSwitch(container) {
    if (!container) return;
    const buttons = [];
    for (const lang of languages) {
        const button = el("button", {
            className: "lang-btn",
            attrs: { type: "button", "data-lang": lang.code, title: lang.label },
        });
        button.append(
            el("span", { className: "lang-btn__flag", text: lang.flag, attrs: { "aria-hidden": "true" } }),
            el("span", { className: "lang-btn__label", text: lang.label })
        );
        button.addEventListener("click", () => setLang(lang.code));
        container.appendChild(button);
        buttons.push(button);
    }
    onLang(() => {
        container.setAttribute("aria-label", t(ui.lang_label));
        for (const button of buttons) {
            const active = button.dataset.lang === getLang();
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        }
    });
}
