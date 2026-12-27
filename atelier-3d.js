/* Atelier 3D interactions: hero perspective tilt, 3D section portals,
   section hinge transitions, project card tilt, and gold scroll rail. */
(() => {
    const calm = /[?&]still/.test(location.search) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
    const gentle = (t) => t * t * (3 - 2 * t);

    /* ---------- hero pointer-driven 3D tilt ---------- */
    const hero = document.querySelector(".atelier-hero");
    const stage = document.querySelector(".ah-portrait-stage");
    if (hero && stage && !calm) {
        let targetX = 0, targetY = 0, curX = 0, curY = 0, raf = 0;
        const tick = () => {
            curX += (targetX - curX) * 0.08;
            curY += (targetY - curY) * 0.08;
            stage.style.setProperty("--ah-rx", curX.toFixed(2) + "deg");
            stage.style.setProperty("--ah-ry", curY.toFixed(2) + "deg");
            if (Math.abs(targetX - curX) > 0.02 || Math.abs(targetY - curY) > 0.02) {
                raf = requestAnimationFrame(tick);
            } else {
                raf = 0;
            }
        };
        hero.addEventListener("pointermove", (e) => {
            const r = hero.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            targetX = (-y * 9).toFixed(2) * 1;
            targetY = x * 12;
            if (!raf) raf = requestAnimationFrame(tick);
        }, { passive: true });
        hero.addEventListener("pointerleave", () => {
            targetX = 0;
            targetY = 0;
            if (!raf) raf = requestAnimationFrame(tick);
        });
    }

    /* ---------- gold scroll rail ---------- */
    const rail = document.querySelector(".atlas-rail");
    const railLinks = rail ? [...rail.querySelectorAll("a")] : [];
    const railSections = railLinks
        .map((a) => ({ link: a, el: document.querySelector(a.getAttribute("href")) }))
        .filter((s) => s.el);

    /* ---------- scroll-driven 3D section transitions ---------- */
    const doors = [...document.querySelectorAll(".atlas-door")];
    /* Exclude the pinned Projects orbit and Digital Archive from the 3D hinge:
       sticky children need an untransformed ancestor, and perspective
       foreshortening on a tall section leaves a phantom void before the next. */
    const steps = [...document.querySelectorAll(".section.atlas-step")]
        .filter((section) => !["projects", "education", "skills"].includes(section.id));
    ["projects", "education", "skills"].forEach((id) => {
        const el = document.getElementById(id);
        el?.style.removeProperty("--step-rx");
        el?.style.removeProperty("--step-z");
    });

    const cache = new WeakMap();
    const write = (el, prop, value) => {
        let alt = cache.get(el);
        if (!alt) cache.set(el, (alt = {}));
        if (alt[prop] === value) return;
        alt[prop] = value;
        el.style.setProperty(prop, value);
    };

    const paint = () => {
        const vh = window.innerHeight;

        doors.forEach((door) => {
            const r = door.getBoundingClientRect();
            if (r.bottom < -200 || r.top > vh + 200) return;
            // -1 below viewport, 0 centered, +1 above viewport.
            const t = clamp((vh / 2 - (r.top + r.height / 2)) / (vh * 0.55), -1, 1);
            const plane = door.querySelector(".atlas-door-plane");
            const crest = door.querySelector(".atlas-door-crest");
            if (plane) {
                write(plane, "--door-rx", (68 - (1 - Math.abs(t)) * 56).toFixed(2) + "deg");
                write(plane, "--door-z", (-50 + (1 - Math.abs(t)) * 90).toFixed(1) + "px");
            }
            if (crest) {
                write(crest, "--door-ry", (t * 180).toFixed(1) + "deg");
                write(crest, "--door-s", (0.72 + (1 - Math.abs(t)) * 0.48).toFixed(3));
            }
        });

        if (!calm) {
            steps.forEach((section) => {
                const r = section.getBoundingClientRect();
                if (r.bottom < -200 || r.top > vh + 200) return;
                // Sections hinge gently through 3D space as they arrive and leave.
                const t = clamp((vh - r.top) / (vh + r.height), 0, 1);
                const rx = (0.5 - t) * 7;
                const z = -90 * Math.abs(0.5 - t) * 2;
                write(section, "--step-rx", rx.toFixed(2) + "deg");
                write(section, "--step-z", z.toFixed(1) + "px");
            });
        }

        if (railSections.length) {
            let active = railSections[0];
            railSections.forEach((s) => {
                if (s.el.getBoundingClientRect().top <= vh * 0.42) active = s;
            });
            railSections.forEach((s) => {
                if (s.link.dataset.on !== String(s === active)) s.link.dataset.on = String(s === active);
            });
        }
    };

    let queued = 0;
    const schedule = () => {
        if (!queued) queued = requestAnimationFrame(() => { queued = 0; paint(); });
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
})();
