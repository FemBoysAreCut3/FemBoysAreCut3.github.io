export function initOverlay({ overlay, button, site, onEnter }) {
    button.addEventListener("click", () => {
        overlay.classList.add("is-hidden");
        site.classList.remove("is-hidden");
        if (onEnter) onEnter();
    });
}
