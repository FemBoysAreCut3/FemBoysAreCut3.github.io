import { site, socialLinks, toolsMenu, frames } from "./data/site.js";
import { sections } from "./data/downloads.js";
import { initFrames } from "./modules/frames.js";
import { initOverlay } from "./modules/overlay.js";
import { createMusic } from "./modules/music.js";
import { initMusicUI } from "./modules/music-ui.js";
import { initNavigation } from "./modules/navigation.js";
import { renderNav, renderPages, renderSocialLinks, renderLangSwitch } from "./modules/render.js";
import { startTitleAnimation } from "./modules/title-animation.js";
import { onLang, applyStatic } from "./modules/i18n.js";

const $ = (id) => document.getElementById(id);

onLang(applyStatic);
renderLangSwitch($("lang-switch"));

$("site-title-text").textContent = site.name;
const logo = $("site-logo");
logo.addEventListener("error", () => document.body.classList.add("no-logo"));
if (logo.complete && logo.naturalWidth === 0) document.body.classList.add("no-logo");
$("site-subtitle").textContent = site.subtitle;
$("about-avatar").src = site.profileImage;
$("footer-year").textContent = new Date().getFullYear();

renderSocialLinks($("social-links"), socialLinks);
renderPages(document.querySelector(".site-main"), sections);
renderNav($("main-nav"), sections, toolsMenu);

initNavigation($("main-nav"));
const music = site.music && site.music.repo && site.music.folder ? createMusic(site.music) : null;
const musicUI = music ? initMusicUI(music) : null;
if (!music) $("music-player").remove();
if (!music) $("music-open").remove();

initFrames(frames);
initOverlay({
    overlay: $("overlay"),
    button: $("enter-button"),
    site: $("site"),
    onEnter: () => {
        if (music) music.play();
        if (musicUI) requestAnimationFrame(musicUI.refresh);
    },
});
startTitleAnimation(`<<>> | ${site.name} | <<>>`);
