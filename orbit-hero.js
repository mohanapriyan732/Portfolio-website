/* Atelier 3D orbital ring — connected to portfolio skills & real projects */
(() => {
    const root = document.querySelector(".atelier-hero");
    const spin = root?.querySelector(".ah-orbit .spin");
    if (!root || !spin) return;

    const RING_SECONDS = 48;

    // Real project screenshots from the repository (zero stock villa photos)
    const PROJECT_IMG = {
        pdf: { src: "Screenshot 2026-06-30 144051.png", title: "AI PDF Learner", id: "pdf" },
        nancy: { src: "Screenshot 2026-06-30 144135.png", title: "Nancy AI", id: "nancy" },
        fraud: { src: "fraudshield.png", title: "FraudShield AI", id: "fraudshield" },
        noevanta: { src: "Screenshot 2026-12-26 140711.png", title: "Noevanta", id: "noevanta" },
        lifeos: { src: "Screenshot 2026-12-26 141120.png", title: "LifeOS", id: "lifeos" },
        playverse: { src: "Screenshot 2026-12-26 140803.png", title: "PLAYVERSE", id: "playverse" },
    };

    // [angle, arc, y, height, kind, extra, linkType, linkTarget]
    const P = [
        [-18.1, 33.5, -22, 62, "card", ["ic-g", "Python", "Programming & AI."], "tech", "python"],
        [-4.9, 29.2, 84, 54, "card", ["ic-p", "React", "Interactive interfaces."], "tech", "react"],
        [47.3, 38.9, 34, 54, "card", ["ic-o", "LangChain", "LLM workflows."], "tech", "langchain"],
        [-41.5, 29.6, 64, 66, "tile", "pdf", "project", "pdf"],
        [44.3, 29, 118, 56, "tile", "noevanta", "project", "noevanta"],
        [-103.8, 24, -22, 68, "card", ["ic-b", "RAG", "Retrieval augmented."], "tech", "rag"],
        [112.6, 20.8, -16, 66, "drk", null, null, null],
        [-105.2, 21, 66, 54, "tile", "nancy", "project", "nancy"],
        [-127.3, 16, 52, 58, "glass", null, null, null],
        [115.5, 25, 88, 52, "card", ["ic-k", "Gemini", "Generative AI."], "tech", "gemini"],
        [150, 22, -22, 68, "card", ["ic-t", "Node.js", "Backend & APIs."], "tech", "nodejs"],
        [178, 26, 50, 62, "tile", "playverse", "project", "playverse"],
        [-150, 22, -18, 74, "tile", "fraud", "project", "fraudshield"],
        [-175, 18, 110, 38, "tile", "lifeos", "project", "lifeos"],
    ];

    const ICON_DOT = '<svg viewBox="0 0 12 12"><path d="M6 1.5l1.3 3.2L10.5 6 7.3 7.3 6 10.5 4.7 7.3 1.5 6l3.2-1.3z" fill="#fff"/></svg>';

    function inner(k, x, W, H) {
        if (k === "card") {
            return (
                '<div class="pn glass" style="width:' + W + 'px;height:' + H + 'px;"><div class="ct"><i class="' +
                x[0] + '">' + ICON_DOT + '</i><b style="top:' + (H / 2 - 18) + 'px">' + x[1] +
                '</b><small style="top:' + (H / 2 + 3) + 'px">' + x[2] + '</small></div></div>'
            );
        }
        if (k === "tile") {
            const proj = PROJECT_IMG[x] || PROJECT_IMG.pdf;
            return (
                '<div class="pn tile" style="width:' + W + 'px;height:' + H + 'px;background-image:url(\'' +
                encodeURI(proj.src) + '\');background-position:center top">' +
                '<span class="tile-caption">' + proj.title + '</span></div>'
            );
        }
        return '<div class="pn ' + k + '" style="width:' + W + 'px;height:' + H + 'px"></div>';
    }

    const still = /[?&]still/.test(location.search) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) root.classList.add("still");

    const R = 245, MAXSTEP = 3.4, SPEED = 360 / RING_SECONDS;
    spin.innerHTML = "";
    spin.parentNode.querySelector(".path")?.remove();
    const path = document.createElement("div");
    path.className = "path";
    path.style.cssText =
        "width:" + 2 * (R + 3) + "px;height:" + 2 * (R + 3) + "px;left:" + -(R + 3) +
        "px;top:" + -(R + 3) + "px;transform:translateY(-34px) rotateX(90deg)";
    spin.parentNode.insertBefore(path, spin);

    let paused = false;

    const panels = P.map((p) => {
        const phi = p[0], arc = p[1], y = p[2], H = p[3], k = p[4], extra = p[5],
            linkType = p[6], linkTarget = p[7],
            n = Math.ceil(arc / MAXSTEP), d = arc / n, rad = Math.PI / 180,
            W = R * arc * rad, slice = W / n, chord = 2 * R * Math.sin((d * rad) / 2) + 1.2,
            el = document.createElement("div");
        let html = "";
        el.className = "pnl";
        if (linkType && linkTarget) {
            el.dataset.interactive = "true";
            el.dataset.linkType = linkType;
            el.dataset.linkTarget = linkTarget;
            el.setAttribute("role", "button");
            el.setAttribute("tabindex", "0");
            el.setAttribute(
                "aria-label",
                linkType === "tech"
                    ? `Explore ${extra[1]} in Skills`
                    : `Jump to ${(PROJECT_IMG[extra]?.title || linkTarget)} in Projects`
            );
        }
        for (let i = 0; i < n; i++) {
            const a = phi - arc / 2 + d * (i + 0.5);
            html +=
                '<div class="st" style="width:' + chord.toFixed(2) + 'px;height:' + H + 'px;left:' +
                (-chord / 2).toFixed(2) + 'px;top:' + (y - H / 2) + 'px;transform:rotateY(' +
                a.toFixed(3) + 'deg) translateZ(' + (R * Math.cos((d * rad) / 2)).toFixed(2) +
                'px)"><div style="position:absolute;top:0;left:' +
                (-(i * slice) - (chord - slice) / 2).toFixed(2) + 'px">' +
                inner(k, extra, W.toFixed(1), H) + "</div></div>";
        }
        el.innerHTML = html;

        if (linkType && linkTarget) {
            const activate = () => {
                if (!window.portfolioFlow) return;
                if (linkType === "tech") window.portfolioFlow.focusTech(linkTarget);
                else if (linkType === "project") window.portfolioFlow.focusProject(linkTarget);
            };
            el.addEventListener("click", activate);
            el.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    activate();
                }
            });
            el.addEventListener("pointerenter", () => { paused = true; });
            el.addEventListener("pointerleave", () => { paused = false; });
        }

        spin.appendChild(el);
        return { el, phi, back: null };
    });

    const place = (a) => {
        spin.style.transform = "rotateY(" + a.toFixed(2) + "deg)";
        panels.forEach((p) => {
            const b = Math.cos(((p.phi + a) * Math.PI) / 180) < 0.02;
            if (b !== p.back) {
                p.back = b;
                p.el.classList.toggle("bk", b);
            }
        });
    };
    place(0);
    if (still) return;

    let angle = 0;
    let lastNow = performance.now();
    let heroVisible = true;

    const frame = (now) => {
        const dt = Math.min(0.06, (now - lastNow) / 1000);
        lastNow = now;
        if (heroVisible && !paused) {
            angle += dt * SPEED;
            place(angle);
        }
        requestAnimationFrame(frame);
    };

    if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((entries) => {
            heroVisible = Boolean(entries[0]?.isIntersecting);
        }, { threshold: 0.01 });
        io.observe(root);
    }

    requestAnimationFrame(frame);
})();
