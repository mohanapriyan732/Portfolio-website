/* Atelier 3D orbital ring · @floodesign orbit-cards-hero (MIT), adapted
   to the white & gold portrait stage at the top of the hero. */
(() => {
    const root = document.querySelector(".atelier-hero");
    const spin = root?.querySelector(".ah-orbit .spin");
    if (!root || !spin) return;

    const RING_SECONDS = 46;

    const IMG = {
        m: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=600&q=80",
        n: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
        h: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80",
    };

    // [angle, arc, y, height, kind, extra] — labels taken from the portfolio's skills.
    const P = [
        [-18.1, 33.5, -22, 62, "card", ["ic-g", "Python", "Programming & AI."]],
        [-4.9, 29.2, 84, 54, "card", ["ic-p", "React", "Interactive interfaces."]],
        [47.3, 38.9, 34, 54, "card", ["ic-o", "LangChain", "LLM workflows."]],
        [-41.5, 29.6, 64, 66, "tile", "m"],
        [44.3, 29, 118, 56, "tile", "n"],
        [-103.8, 24, -22, 68, "card", ["ic-b", "RAG", "Retrieval augmented."]],
        [112.6, 20.8, -16, 66, "drk"],
        [-105.2, 21, 66, 54, "tile", "h"],
        [-127.3, 16, 52, 58, "glass"],
        [115.5, 25, 88, 52, "card", ["ic-k", "Gemini", "Generative AI."]],
        [150, 22, -22, 68, "card", ["ic-t", "Node.js", "Backend & APIs."]],
        [178, 26, 50, 62, "tile", "m"],
        [-150, 22, -18, 74, "glass"],
        [-175, 18, 110, 38, "glass"],
    ];

    const CHAT = '<svg viewBox="0 0 12 12"><path d="M6 1.3C3.2 1.3 1.2 3.1 1.2 5.4c0 1.2.6 2.3 1.6 3l-.4 2 2.1-1.1c.5.1 1 .2 1.5.2 2.8 0 4.8-1.8 4.8-4.1S8.8 1.3 6 1.3z" fill="#fff"/></svg>';

    function inner(k, x, W, H) {
        if (k === "card") {
            return (
                '<div class="pn glass" style="width:' + W + 'px;height:' + H + 'px;"><div class="ct"><i class="' +
                x[0] + '">' + CHAT + '</i><b style="top:' + (H / 2 - 18) + 'px">' + x[1] +
                '</b><small style="top:' + (H / 2 + 3) + 'px">' + x[2] + '</small></div></div>'
            );
        }
        if (k === "tile") {
            return (
                '<div class="pn tile" style="width:' + W + 'px;height:' + H + 'px;background-image:url(' +
                (IMG[x] || IMG.m) + ');background-position:' + (x === "n" ? "70% 100%" : "50% 40%") + '"></div>'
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

    const panels = P.map((p) => {
        const phi = p[0], arc = p[1], y = p[2], H = p[3], k = p[4],
            n = Math.ceil(arc / MAXSTEP), d = arc / n, rad = Math.PI / 180,
            W = R * arc * rad, slice = W / n, chord = 2 * R * Math.sin((d * rad) / 2) + 1.2,
            el = document.createElement("div");
        let html = "";
        el.className = "pnl";
        for (let i = 0; i < n; i++) {
            const a = phi - arc / 2 + d * (i + 0.5);
            html +=
                '<div class="st" style="width:' + chord.toFixed(2) + 'px;height:' + H + 'px;left:' +
                (-chord / 2).toFixed(2) + 'px;top:' + (y - H / 2) + 'px;transform:rotateY(' +
                a.toFixed(3) + 'deg) translateZ(' + (R * Math.cos((d * rad) / 2)).toFixed(2) +
                'px)"><div style="position:absolute;top:0;left:' +
                (-(i * slice) - (chord - slice) / 2).toFixed(2) + 'px">' +
                inner(k, p[5], W.toFixed(1), H) + "</div></div>";
        }
        el.innerHTML = html;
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

    const t0 = performance.now();
    const frame = (now) => {
        place(((now - t0) / 1000) * SPEED);
        requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
})();
