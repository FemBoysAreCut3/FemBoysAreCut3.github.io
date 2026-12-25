export const site = {
    name: "FemBoysAreCut3",
    subtitle: "",
    profileImage: "https://avatars.githubusercontent.com/u/136980449?v=4",
    music: {
        repo: "FemBoysAreCut3/FemBoysAreCut3.github.io",
        folder: "assets/music",
        volume: 60,
    },
};

export const socialLinks = [
    { label: "YouTube", url: "https://youtube.com/@femboysarereallycute", iconDomain: "youtube.com" },
    { label: "Discord", url: "https://dsc.gg/rena", iconDomain: "discord.com" },
    { label: "PlanetMinecraft", url: "https://www.planetminecraft.com/member/femboysarecut3/", iconDomain: "planetminecraft.com" },
    { label: "GitHub", url: "https://github.com/FemBoysAreCut3", iconDomain: "github.com" },
];

export const toolsMenu = [
    { label: { en: "Discord Server Icon Downloader", de: "Discord-Server-Icon-Downloader", fr: "Téléchargeur d'icônes de serveur Discord" }, url: "#discord-icon", external: false },
    { label: { en: "YouTube Banner Converter", de: "YouTube-Banner-Konverter", fr: "Convertisseur de bannière YouTube" }, url: "#youtube-banner", external: false },
    { label: { en: "YouTube MP4/MP3 Downloader", de: "YouTube-MP4/MP3-Downloader", fr: "Téléchargeur YouTube MP4/MP3" }, url: "https://notube.cc/", external: false },
    { label: { en: "Free Web Proxy", de: "Kostenloser Web-Proxy", fr: "Proxy web gratuit" }, url: "https://proxygratis.id/de", external: false },
    { label: { en: "Free VM in Browser", de: "Kostenlose VM im Browser", fr: "VM gratuite dans le navigateur" }, url: "https://www.apponfly.com/", external: false },
    { label: { en: "Best IP Logger", de: "Bester IP-Logger", fr: "Meilleur IP logger" }, url: "https://github.com/FemBoysAreCut3/Best-IP-Logger", external: false },
];

const frameFiles = (prefix, count) =>
    Array.from({ length: count }, (_, i) => `assets/frames/${prefix}-${i + 1}.webp`);

export const frames = {
    intervalMs: 250,
    background: frameFiles("bg", 4),
    bars: frameFiles("bars", 4),
};
