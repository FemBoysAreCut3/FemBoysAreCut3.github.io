import { t, onLang } from "./i18n.js";
import { ui } from "../data/i18n.js";

const COLLAPSED_KEY = "music-collapsed";

const ICONS = {
    play: '<path d="M7 4.5v15l13-7.5z"/>',
    pause: '<path d="M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z"/>',
    previous: '<path d="M5 4.5h3v15H5zM20 4.5v15L8.5 12z"/>',
    next: '<path d="M16 4.5h3v15h-3zM4 4.5v15L15.5 12z"/>',
    volume: '<path d="M3 9h4l5-4.5v15L7 15H3z"/><path d="M15 8.5a5 5 0 0 1 0 7M17.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke-width="2.2" class="music-icon__wave"/>',
    muted: '<path d="M3 9h4l5-4.5v15L7 15H3z"/><path d="M15.5 9l6 6M21.5 9l-6 6" fill="none" stroke-width="2.2" class="music-icon__wave"/>',
    minimize: '<path d="M5 10.5h14v3H5z"/>',
    note: '<path d="M9 17.5a3 3 0 1 1-2-2.83V5l11-2v12.5a3 3 0 1 1-2-2.83V6.4L9 7.7z"/>',
};

function icon(name) {
    return `<svg class="music-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
}

function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(total / 60);
    return `${minutes}:${String(total % 60).padStart(2, "0")}`;
}

function readCollapsed() {
    try {
        return localStorage.getItem(COLLAPSED_KEY) === "1";
    } catch (error) {
        return false;
    }
}

function writeCollapsed(value) {
    try {
        localStorage.setItem(COLLAPSED_KEY, value ? "1" : "0");
    } catch (error) {}
}

export function initMusicUI(player) {
    const box = document.getElementById("music-player");
    const openButton = document.getElementById("music-open");
    if (!box || !openButton || !player) return;

    const $ = (selector) => box.querySelector(selector);
    const title = $("[data-music-title]");
    const titleText = $("[data-music-title-text]");
    const progress = $("[data-music-progress]");
    const fill = $("[data-music-fill]");
    const time = $("[data-music-time]");
    const playButton = $("[data-music-play]");
    const previousButton = $("[data-music-previous]");
    const nextButton = $("[data-music-next]");
    const muteButton = $("[data-music-mute]");
    const volume = $("[data-music-volume]");
    const collapseButton = $("[data-music-collapse]");

    $("[data-music-badge]").innerHTML = icon("note");
    previousButton.innerHTML = icon("previous");
    nextButton.innerHTML = icon("next");
    collapseButton.innerHTML = icon("minimize");
    openButton.innerHTML = icon("note");

    let lastPlaying = null;
    let lastMuted = null;
    let lastTitle = null;
    let dragging = false;

    function setCollapsed(collapsed) {
        box.classList.toggle("is-hidden", collapsed);
        openButton.classList.toggle("is-hidden", !collapsed);
        writeCollapsed(collapsed);
    }

    function updateMarquee() {
        title.classList.remove("is-scrolling");
        const overflow = titleText.scrollWidth - title.clientWidth;
        if (overflow > 0) {
            title.style.setProperty("--marquee-distance", `-${overflow + 16}px`);
            title.style.setProperty("--marquee-duration", `${Math.max(6, overflow / 25)}s`);
            title.classList.add("is-scrolling");
        }
    }

    function render() {
        const state = player.state();

        let label = state.title;
        if (!state.loaded) label = t(ui.music_loading);
        else if (!state.hasTracks) label = t(ui.music_none);
        else if (!label) label = t(ui.music_press_play);
        if (label !== lastTitle) {
            lastTitle = label;
            titleText.textContent = label;
            title.title = label;
            if (!box.classList.contains("is-hidden")) updateMarquee();
        }

        const disabled = !state.hasTracks;
        [playButton, previousButton, nextButton].forEach((button) => (button.disabled = disabled));
        progress.classList.toggle("is-disabled", disabled);

        if (state.playing !== lastPlaying) {
            lastPlaying = state.playing;
            playButton.innerHTML = icon(state.playing ? "pause" : "play");
            playButton.setAttribute("aria-label", state.playing ? t(ui.aria_pause) : t(ui.aria_play));
            openButton.classList.toggle("is-playing", state.playing);
        }

        if (!dragging) {
            const ratio = state.duration ? state.time / state.duration : 0;
            fill.style.width = `${ratio * 100}%`;
            progress.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
        }
        time.textContent = `${formatTime(state.time)} / ${formatTime(state.duration)}`;

        const effective = state.muted ? 0 : state.volume;
        if (document.activeElement !== volume) volume.value = String(effective);
        volume.style.setProperty("--volume", `${effective * 100}%`);
        if (state.muted !== lastMuted) {
            lastMuted = state.muted;
            muteButton.innerHTML = icon(state.muted ? "muted" : "volume");
            muteButton.setAttribute("aria-label", state.muted ? t(ui.aria_unmute) : t(ui.aria_mute));
        }
    }

    function seekFromPointer(event) {
        const rect = progress.getBoundingClientRect();
        const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
        fill.style.width = `${ratio * 100}%`;
        return ratio;
    }

    progress.addEventListener("pointerdown", (event) => {
        if (progress.classList.contains("is-disabled")) return;
        dragging = true;
        progress.setPointerCapture(event.pointerId);
        seekFromPointer(event);
    });
    progress.addEventListener("pointermove", (event) => {
        if (dragging) seekFromPointer(event);
    });
    progress.addEventListener("pointerup", (event) => {
        if (!dragging) return;
        dragging = false;
        player.seek(seekFromPointer(event));
    });
    progress.addEventListener("pointercancel", () => {
        dragging = false;
    });
    progress.addEventListener("keydown", (event) => {
        const state = player.state();
        if (!state.duration) return;
        const step = event.key === "ArrowRight" ? 5 : event.key === "ArrowLeft" ? -5 : 0;
        if (!step) return;
        event.preventDefault();
        player.seek(Math.min(Math.max((state.time + step) / state.duration, 0), 1));
    });

    playButton.addEventListener("click", () => player.toggle());
    previousButton.addEventListener("click", () => player.previous());
    nextButton.addEventListener("click", () => player.next());
    muteButton.addEventListener("click", () => player.toggleMute());
    volume.addEventListener("input", () => player.setVolume(parseFloat(volume.value)));
    collapseButton.addEventListener("click", () => {
        setCollapsed(true);
        openButton.focus();
    });
    openButton.addEventListener("click", () => {
        setCollapsed(false);
        updateMarquee();
        collapseButton.focus();
    });
    window.addEventListener("resize", () => {
        if (!box.classList.contains("is-hidden")) updateMarquee();
    });

    setCollapsed(readCollapsed());
    player.onChange(render);
    render();
    requestAnimationFrame(updateMarquee);

    onLang(() => {
        lastPlaying = lastMuted = lastTitle = null;
        render();
    });

    return { refresh: updateMarquee };
}
