import { languages, ui } from "../data/i18n.js";

const KEY = "lang";
const codes = languages.map((lang) => lang.code);
const listeners = new Set();

function detect() {
    try {
        const stored = localStorage.getItem(KEY);
        if (stored && codes.includes(stored)) return stored;
    } catch (error) {}
    const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    return codes.includes(nav) ? nav : "en";
}

let current = detect();
document.documentElement.lang = current;

export function getLang() {
    return current;
}

export function t(value) {
    if (value && typeof value === "object") return value[current] ?? value.en;
    return value;
}

export function onLang(fn) {
    listeners.add(fn);
    fn();
}

export function setLang(code) {
    if (!codes.includes(code) || code === current) return;
    current = code;
    document.documentElement.lang = code;
    try {
        localStorage.setItem(KEY, code);
    } catch (error) {}
    for (const fn of listeners) fn();
}

export function applyStatic() {
    for (const node of document.querySelectorAll("[data-i18n]")) {
        const entry = ui[node.dataset.i18n];
        if (entry) node.textContent = t(entry);
    }
    for (const node of document.querySelectorAll("[data-i18n-ph]")) {
        const entry = ui[node.dataset.i18nPh];
        if (entry) node.setAttribute("placeholder", t(entry));
    }
    for (const node of document.querySelectorAll("[data-i18n-alt]")) {
        const entry = ui[node.dataset.i18nAlt];
        if (entry) node.setAttribute("alt", t(entry));
    }
    for (const node of document.querySelectorAll("[data-i18n-aria]")) {
        const entry = ui[node.dataset.i18nAria];
        if (entry) node.setAttribute("aria-label", t(entry));
    }
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", t(ui.meta_desc));
    const og = document.querySelector('meta[property="og:description"]');
    if (og) og.setAttribute("content", t(ui.meta_desc));
}
