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

    /* The pinned About story segment (#about-journey-3d) is driven by about-3d.js.
       Keep the sticky project gallery (.sh-house) intact here. */
    const has3dSegment = Boolean(segment.id === "about-journey-3d");

    /* Grain tile for non-WebGL overlays only */
    if (!has3dSegment) {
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
    }

    /* Cached style writes: most frames nothing changes for a given element. */
    const last = new Map();
    const write = (target, property, value) => {
        let alt = last.get(target);
        if (!alt) last.set(target, (alt = {}));
        if (alt[property] === value) return;
        alt[property] = value;
        target.style.setProperty(property, value);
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
                .map((p, i) => `<div class="sh-sheet" data-project-id="${esc(p.id)}" role="button" tabindex="0" aria-label="Open ${esc(labelFor(p))} case study"><img src="${esc(p.image.src)}" alt="${esc(p.image.alt)}" loading="${i === 0 ? "eager" : "lazy"}" decoding="async"><span class="sh-sheet-shadow" aria-hidden="true"></span></div>`)
                .join("");
            paneEl.addEventListener("click", (e) => {
                const sheet = e.target.closest(".sh-sheet[data-project-id]");
                if (sheet && window.portfolioFlow) {
                    window.portfolioFlow.openProject(sheet.dataset.projectId);
                }
            });
        }
        if (namesEl) {
            namesEl.innerHTML = projectExhibition
                .map((p, i) => `<li class="sh-name" data-project-jump="${esc(p.id)}" role="button" tabindex="0"${i === 0 ? ' data-on="true"' : ""}><small>${esc(p.number)}</small>${esc(labelFor(p))}</li>`)
                .join("");
            const jumpProject = (el) => {
                if (el && window.portfolioFlow) window.portfolioFlow.focusProject(el.dataset.projectJump);
            };
            namesEl.addEventListener("click", (e) => jumpProject(e.target.closest(".sh-name[data-project-jump]")));
            namesEl.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    const item = e.target.closest(".sh-name[data-project-jump]");
                    if (item) { e.preventDefault(); jumpProject(item); }
                }
            });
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
        paintHouse();
        return;
    }

    let raf = 0;
    const paint = () => {
        raf = 0;
        const vh = frame.clientHeight || window.innerHeight;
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
