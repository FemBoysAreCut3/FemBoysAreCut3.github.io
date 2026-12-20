const MAX_ERRORS_IN_A_ROW = 5;
const VOLUME_KEY = "music-volume";
const MUTED_KEY = "music-muted";

function loadTracks(repo, folder) {
    const url = `https://api.github.com/repos/${repo}/contents/${folder}`;
    return fetch(url)
        .then((response) => (response.ok ? response.json() : []))
        .then((items) =>
            (Array.isArray(items) ? items : [])
                .filter((item) => item.type === "file" && /\.mp3$/i.test(item.name))
                .map((item) => ({
                    title: item.name.replace(/\.mp3$/i, ""),
                    src: item.path.split("/").map(encodeURIComponent).join("/"),
                }))
        )
        .catch(() => []);
}

function readStored(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

function writeStored(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {}
}

export function createMusic({ repo, folder, volume = 60 }) {
    const audio = new Audio();
    audio.preload = "auto";

    const storedVolume = parseFloat(readStored(VOLUME_KEY));
    audio.volume = Number.isFinite(storedVolume)
        ? Math.min(Math.max(storedVolume, 0), 1)
        : Math.min(Math.max(volume, 0), 100) / 100;
    audio.muted = readStored(MUTED_KEY) === "1";

    const listeners = new Set();
    let tracks = [];
    let loaded = false;
    let history = [];
    let position = -1;
    let errorsInARow = 0;
    let wantsPlay = false;

    const notify = () => listeners.forEach((listener) => listener());

    const ready = loadTracks(repo, folder).then((list) => {
        tracks = list;
        loaded = true;
        notify();
    });

    function load(track) {
        audio.src = track.src;
        if (wantsPlay) audio.play().catch(() => {});
        notify();
    }

    function randomTrack() {
        const current = history[position];
        if (tracks.length < 2) return tracks[0];
        let pick = current;
        while (pick === current) pick = tracks[Math.floor(Math.random() * tracks.length)];
        return pick;
    }

    function next() {
        if (!tracks.length) return;
        if (position < history.length - 1) {
            position++;
        } else {
            history.push(randomTrack());
            position = history.length - 1;
        }
        load(history[position]);
    }

    function previous() {
        if (!tracks.length) return;
        if (audio.currentTime > 3 || position <= 0) {
            audio.currentTime = 0;
            return;
        }
        position--;
        load(history[position]);
    }

    ["play", "pause", "timeupdate", "loadedmetadata", "durationchange", "volumechange", "error", "emptied"].forEach((name) =>
        audio.addEventListener(name, notify)
    );
    audio.addEventListener("ended", next);
    audio.addEventListener("playing", () => {
        errorsInARow = 0;
    });
    audio.addEventListener("error", () => {
        errorsInARow++;
        if (errorsInARow <= MAX_ERRORS_IN_A_ROW) next();
    });

    return {
        play() {
            wantsPlay = true;
            ready.then(() => {
                if (!wantsPlay) return;
                if (position === -1) next();
                else audio.play().catch(() => {});
            });
        },
        pause() {
            wantsPlay = false;
            audio.pause();
        },
        toggle() {
            if (audio.paused) this.play();
            else this.pause();
        },
        next() {
            wantsPlay = true;
            next();
        },
        previous() {
            wantsPlay = true;
            previous();
        },
        seek(fraction) {
            if (Number.isFinite(audio.duration)) audio.currentTime = fraction * audio.duration;
        },
        setVolume(value) {
            audio.volume = Math.min(Math.max(value, 0), 1);
            if (audio.muted && value > 0) audio.muted = false;
            writeStored(VOLUME_KEY, String(audio.volume));
            writeStored(MUTED_KEY, audio.muted ? "1" : "0");
        },
        toggleMute() {
            audio.muted = !audio.muted;
            writeStored(MUTED_KEY, audio.muted ? "1" : "0");
        },
        state() {
            const track = history[position];
            return {
                loaded,
                hasTracks: tracks.length > 0,
                title: track ? track.title : "",
                playing: !audio.paused,
                time: audio.currentTime || 0,
                duration: Number.isFinite(audio.duration) ? audio.duration : 0,
                volume: audio.volume,
                muted: audio.muted,
            };
        },
        onChange(listener) {
            listeners.add(listener);
        },
    };
}
