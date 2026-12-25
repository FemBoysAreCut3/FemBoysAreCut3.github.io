import { t } from "../modules/i18n.js";
import { ui } from "../data/i18n.js";

const AREA = { x: 0, y: 420, w: 2120, h: 353 };

const card = document.querySelector("#youtube-banner .tool");
const input = document.getElementById("banner-input");
const pick = document.getElementById("banner-pick");
const all = document.getElementById("banner-all");
const clear = document.getElementById("banner-clear");
const errorBox = document.getElementById("banner-error");
const list = document.getElementById("banner-list");
const results = [];

const template = new Image();
template.src = "assets/banner-template.png";
const ready = template.decode();

function loadImage(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
        image.onerror = () => { URL.revokeObjectURL(url); reject(); };
        image.src = url;
    });
}

function download({ canvas, name }) {
    canvas.toBlob((blob) => {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    }, "image/png");
}

function updateButtons() {
    all.hidden = clear.hidden = results.length === 0;
}

async function handle(files) {
    errorBox.hidden = true;
    const images = files.filter((file) => file.type.startsWith("image/"));
    if (!images.length) return;

    try {
        await ready;
    } catch {
        errorBox.textContent = t(ui.banner_err_template);
        errorBox.hidden = false;
        return;
    }

    for (const file of images) {
        let image;
        try {
            image = await loadImage(file);
        } catch {
            errorBox.textContent = t(ui.banner_err_read).replace("%s", file.name);
            errorBox.hidden = false;
            continue;
        }

        const canvas = document.createElement("canvas");
        canvas.width = template.naturalWidth;
        canvas.height = template.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(template, 0, 0);
        ctx.drawImage(image, AREA.x, AREA.y, AREA.w, AREA.h);

        const entry = { canvas, name: `${file.name.replace(/\.[^.]+$/, "")}_banner.png` };
        results.push(entry);

        const item = document.createElement("li");
        const link = document.createElement("a");
        link.textContent = t(ui.banner_download).replace("%s", entry.name);
        link.addEventListener("click", () => download(entry));
        item.append(canvas, link);
        list.prepend(item);
    }
    updateButtons();
}

pick.addEventListener("click", () => input.click());
input.addEventListener("change", () => {
    handle([...input.files]);
    input.value = "";
});

for (const type of ["dragenter", "dragover"]) {
    card.addEventListener(type, (event) => {
        event.preventDefault();
        card.classList.add("is-dragover");
    });
}
for (const type of ["dragleave", "drop"]) {
    card.addEventListener(type, (event) => {
        event.preventDefault();
        if (type === "dragleave" && card.contains(event.relatedTarget)) return;
        card.classList.remove("is-dragover");
    });
}
card.addEventListener("drop", (event) => handle([...event.dataTransfer.files]));

document.addEventListener("paste", (event) => {
    if (location.hash !== "#youtube-banner") return;
    handle([...event.clipboardData.files]);
});

all.addEventListener("click", () => {
    results.forEach((entry, index) => setTimeout(() => download(entry), index * 300));
});
clear.addEventListener("click", () => {
    results.length = 0;
    list.replaceChildren();
    updateButtons();
});
