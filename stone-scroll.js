/* Stone House Scroll Hero · @systra-tools (MIT)
   Adapted: scroll position is the playhead for a portfolio story + project gallery. */
(() => {
    const root = document.querySelector(".stone-house");
    const segment = root?.querySelector(".sh-segment");
    const frame = root?.querySelector(".sh-frame");
    const house = root?.querySelector(".sh-house");
    if (!root || !segment || !frame || !house) return;

    const calm = /[?&]still/.test(location.search) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) root.classList.add("sh-calm");

    const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
    const gentle = (t) => t * t * (3 - 2 * t);

    /* Grain tile, drawn once at device resolution, shared by both stages. */
    const tile = (() => {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const side = Math.round(96 * dpr);
        const c = document.createElement("canvas");
        c.width = c.height = side;
        const g = c.getContext("2d");
        if (!g) return null;
        const image = g.createImageData(side, side);
        const d = image.data;
        for (let i = 0; i < d.length; i += 4) {
            const bright = Math.random() < 0.5;
            const v = bright ? 255 : 0;
            d[i] = d[i + 1] = d[i + 2] = v;
            d[i + 3] = Math.round(Math.random() * (bright ? 14 : 20));
        }
        g.putImageData(image, 0, 0);
        return { url: c.toDataURL("image/png"), size: side / dpr };
    })();
    if (tile) {
        root.querySelectorAll(".sh-grain").forEach((el) => {
            el.style.backgroundImage = `url(${tile.url})`;
            el.style.backgroundSize = `${tile.size}px ${tile.size}px`;
        });
    }

    const backdrops = [...frame.querySelectorAll(".sh-backdrop")];
    const beats = [...frame.querySelectorAll(".sh-beat")];
    const indexItems = [...frame.querySelectorAll(".sh-index span")];
    const exposure = frame.querySelector(".sh-exposure");
    const handover = frame.querySelector(".sh-handover");
    const cue = frame.querySelector(".sh-scroll-cue");

    /* When each line is read, in scroll progress. Exits are longer than entries. */
    const WINDOWS = [
        { enter: [0.015, 0.075], exit: [0.205, 0.255] },
        { enter: [0.265, 0.325], exit: [0.455, 0.505] },
        { enter: [0.515, 0.575], exit: [0.705, 0.755] },
        { enter: [0.765, 0.825] },
    ];
    const CENTERS = [0.135, 0.385, 0.635, 0.885];
    const STAGGER = 0.012;

    /* Cached style writes: most frames nothing changes for a given element. */
    const last = new Map();
    const write = (target, property, value) => {
        let alt = last.get(target);
        if (!alt) last.set(target, (alt = {}));
        if (alt[property] === value) return;
        alt[property] = value;
        target.style.setProperty(property, value);
    };

    const beatRows = beats.map((b) => [...b.querySelectorAll(".sh-zi")]);

    const paintSegment = (p) => {
        const high = frame.clientHeight || window.innerHeight;
        const r = segment.getBoundingClientRect();
        const travel = -r.top;
        const range = Math.max(1, r.height - high);

        backdrops.forEach((el, i) => {
            const c = CENTERS[i];
            const first = i === 0;
            const lastOne = i === backdrops.length - 1;
            const fadeIn = first ? 1 : gentle(clamp((p - (c - 0.115)) / 0.09));
            const fadeOut = lastOne ? 1 : 1 - gentle(clamp((p - (c + 0.115)) / 0.09));
            const opacity = fadeIn * fadeOut;
            const scale = 1.02 + 0.07 * clamp((p - (c - 0.2)) / 0.42);
            write(el, "opacity", opacity.toFixed(3));
            write(el, "transform", `scale(${scale.toFixed(4)})`);
        });

        if (exposure) {
            const dark = 0.84 + 0.1 * Math.sin(p * Math.PI * 3);
            write(exposure, "opacity", clamp(dark, 0.78, 0.96).toFixed(3));
        }
        if (handover) {
            write(handover, "opacity", gentle(clamp((travel - (range - high * 0.35)) / (high * 0.35))).toFixed(3));
        }
        if (cue) write(cue, "opacity", gentle(clamp(1 - p / 0.09)).toFixed(3));

        let active = 0;
        beats.forEach((el, i) => {
            const w = WINDOWS[i];
            const enter = gentle(clamp((p - w.enter[0]) / (w.enter[1] - w.enter[0])));
            const exit = w.exit ? gentle(clamp((p - w.exit[0]) / (w.exit[1] - w.exit[0]))) : 0;
            const visible = enter * (1 - exit);
            if (visible > 0.1) active = i;
            beatRows[i]?.forEach((row, j) => {
                const e = gentle(clamp((p - w.enter[0] - j * STAGGER) / (w.enter[1] - w.enter[0])));
                write(row, "transform", `translate3d(0, ${((1 - e) * 108).toFixed(2)}%, 0)`);
            });
            write(el, "opacity", visible.toFixed(3));
            write(el, "transform", `translate3d(0, ${(-exit * 10).toFixed(2)}px, 0)`);
            write(el, "filter", exit < 0.02 || visible < 0.002 ? "none" : `blur(${(exit * 1.5).toFixed(2)}px)`);
        });
        indexItems.forEach((el, i) => {
            if (el.dataset.on !== String(i === active)) el.dataset.on = String(i === active);
        });
    };

    /* ---------- sticky project gallery (reuses projectExhibition from script.js) ---------- */
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
    if (typeof projectExhibition !== "undefined" && Array.isArray(projectExhibition) && projectExhibition.length) {
        const paneEl = house.querySelector(".sh-window-pane");
        const namesEl = house.querySelector(".sh-names");
        const descEl = house.querySelector(".sh-descriptions");
        const labelFor = (p) => (p.id === "nancy" ? "Nancy AI" : p.fullTitle);
        house.style.setProperty("--sh-project-count", String(projectExhibition.length));
        if (paneEl) {
            paneEl.innerHTML = projectExhibition
                .map((p, i) => `<div class="sh-sheet"><img src="${esc(p.image.src)}" alt="${esc(p.image.alt)}" loading="${i === 0 ? "eager" : "lazy"}" decoding="async"><span class="sh-sheet-shadow" aria-hidden="true"></span></div>`)
                .join("");
        }
        if (namesEl) {
            namesEl.innerHTML = projectExhibition
                .map((p, i) => `<li class="sh-name"${i === 0 ? ' data-on="true"' : ""}><small>${esc(p.number)}</small>${esc(labelFor(p))}</li>`)
                .join("");
        }
        if (descEl) {
            descEl.innerHTML = projectExhibition
                .map((p, i) => `<p${i === 0 ? ' data-on="true"' : ""}>${esc(p.short)}</p>`)
                .join("");
        }
    }

    const sheets = [...house.querySelectorAll(".sh-sheet")];
    const pane = house.querySelector(".sh-window-pane");
    const names = [...house.querySelectorAll(".sh-name")];
    const descriptions = [...house.querySelectorAll(".sh-descriptions p")];
    const risen = (s, i) => (i <= 0 ? 1 : gentle(clamp((s - (i - 1) - 0.22) / 0.6)));

    const paintHouse = () => {
        const r = house.getBoundingClientRect();
        const high = window.innerHeight;
        const progress = clamp(-r.top / Math.max(1, r.height - high));
        const step = progress * (sheets.length - 1);
        sheets.forEach((sheet, i) => {
            const lastOne = i === sheets.length - 1;
            const up = risen(step, i);
            const next = lastOne ? 0 : risen(step, i + 1);
            const img = sheet.querySelector("img");
            const shade = sheet.querySelector(".sh-sheet-shadow");
            write(sheet, "transform", `translate3d(0, ${((1 - up) * 100 - next * 14).toFixed(3)}%, 0)`);
            write(sheet, "zIndex", String(i));
            if (img) {
                write(img, "transform", `translate3d(0, ${(-(1 - up) * 68).toFixed(3)}%, 0) scale(${(1.1 - 0.1 * up).toFixed(4)})`);
            }
            if (shade) write(shade, "opacity", (lastOne ? 0 : next * 0.55).toFixed(3));
        });
        const active = Math.min(sheets.length - 1, Math.max(0, Math.floor(step + 0.48)));
        names.forEach((el, i) => {
            if (el.dataset.on !== String(i === active)) el.dataset.on = String(i === active);
        });
        descriptions.forEach((el, i) => {
            if (el.dataset.on !== String(i === active)) el.dataset.on = String(i === active);
        });
        if (pane) {
            const r2 = house.getBoundingClientRect();
            const arrival = clamp((high - r2.top) / high);
            write(pane, "transform", `scale(${(0.94 + 0.06 * arrival).toFixed(4)})`);
        }
    };

    if (calm) {
        paintSegment(0.12);
        paintHouse();
        return;
    }

    let raf = 0;
    const paint = () => {
        raf = 0;
        const vh = frame.clientHeight || window.innerHeight;
        const sr = segment.getBoundingClientRect();
        if (sr.bottom >= -vh * 0.5 && sr.top <= window.innerHeight + vh * 0.5) {
            paintSegment(clamp(-sr.top / Math.max(1, sr.height - vh)));
        }
        const hr = house.getBoundingClientRect();
        if (hr.bottom >= -vh * 0.5 && hr.top <= window.innerHeight + vh * 0.5) {
            paintHouse();
        }
    };
    const schedule = () => {
        if (!raf) raf = requestAnimationFrame(paint);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    paint();
    schedule();
})();
