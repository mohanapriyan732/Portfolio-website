/* Six-project scroll-driven 3D horizontal exhibition · data-driven from projectCaseStudies in script.js */
(() => {
    const scrollRunway = document.getElementById('exhibition-scroll');
    const stickyFrame = document.getElementById('exhibition-sticky');
    const stage = document.getElementById('exhibition-stage');
    const root = document.getElementById('project-exhibition');
    const fallback = document.getElementById('exhibition-fallback');
    const indicators = document.getElementById('exhibition-indicators');
    const counter = document.getElementById('exhibition-counter');
    if (!stage || !root || typeof projectExhibition === 'undefined') return;

    const projects = projectExhibition;
    const total = projects.length;
    if (scrollRunway) scrollRunway.style.setProperty('--exhibit-count', String(total));

    const calm = /[?&]still/.test(location.search) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const has3D = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('transform-style', 'preserve-3d');
    const useFallback = calm || !has3D;
    const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    const cardHTML = (p, i) => {
        const tags = p.technologies.map((t) => `<span>${esc(t)}</span>`).join('');
        const extra = p.extraTech > 0 ? `<span>+${p.extraTech}</span>` : '';
        return `
        <article class="exhibit-card" data-index="${i}" data-project-id="${esc(p.id)}" data-offset="0">
            <div class="exhibit-card-inner">
                <div class="exhibit-media">
                    <img src="${esc(p.image.src)}" alt="${esc(p.image.alt)}" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async">
                </div>
                <div class="exhibit-body">
                    <div class="exhibit-meta">
                        <span class="exhibit-count">${p.number} / 0${total}</span>
                        <span class="exhibit-category">${esc(p.category)}</span>
                    </div>
                    <h3>${esc(p.title)}</h3>
                    <p class="exhibit-full-title">${esc(p.fullTitle)}</p>
                    <p class="exhibit-desc">${esc(p.short)}</p>
                    <div class="exhibit-tech">${tags}${extra}</div>
                    <div class="exhibit-links">
                        <button type="button" class="text-link project-detail-trigger" data-project-open="${esc(p.id)}">View details <span aria-hidden="true">↗</span></button>
                        <a class="text-link" href="${esc(p.live)}" target="_blank" rel="noopener noreferrer">Live demo <span aria-hidden="true">↗</span></a>
                        <a class="text-link" href="${esc(p.github)}" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
                    </div>
                </div>
            </div>
        </article>`;
    };

    if (useFallback) {
        if (scrollRunway) scrollRunway.classList.add('is-fallback');
        root.hidden = true;
        fallback.hidden = false;
        fallback.innerHTML = projects.map(cardHTML).join('');
        fallback.addEventListener('click', (e) => {
            const trigger = e.target.closest('[data-project-open]');
            if (trigger && typeof window.openProjectCaseStudy === 'function') {
                e.preventDefault();
                window.openProjectCaseStudy(trigger.dataset.projectOpen);
            }
        });
        return;
    }

    stage.innerHTML = projects.map(cardHTML).join('');
    indicators.innerHTML = projects.map((p, i) =>
        `<button type="button" class="exhibit-indicator" role="tab" data-index="${i}" aria-selected="${i === 0}" aria-label="Show project ${p.number}: ${esc(p.fullTitle)}">${p.number}</button>`
    ).join('');

    const cards = [...stage.querySelectorAll('.exhibit-card')];
    const dots = [...indicators.querySelectorAll('.exhibit-indicator')];
    let active = 0;
    let progress = 0;
    let lastActive = -1;
    let visible = false;

    const getMetrics = () => {
        if (!scrollRunway || !stickyFrame) return null;
        const headerOffset = parseFloat(getComputedStyle(stickyFrame).top) || 0;
        const runwayRect = scrollRunway.getBoundingClientRect();
        const runwayTopDoc = runwayRect.top + window.scrollY;
        const stickyH = stickyFrame.offsetHeight || (window.innerHeight - headerOffset);
        const range = Math.max(1, scrollRunway.offsetHeight - stickyH);
        return { headerOffset, runwayRect, runwayTopDoc, stickyH, range };
    };

    const renderAt = (p) => {
        progress = clamp(p, 0, total - 1);
        const narrow = window.innerWidth <= 900;
        const xSpread = narrow ? 104 : 84;

        cards.forEach((card, i) => {
            const d = i - progress;
            const ad = Math.abs(d);
            const roundedOffset = Math.round(d);

            // Continuous horizontal 3D arc: right (+d) -> center (0) -> left (-d).
            const x = d * xSpread + Math.sign(d) * Math.max(0, ad - 1) * (narrow ? 8 : -22);
            const y = Math.min(64, ad * 22);
            const z = 90 - Math.min(ad, 3) * 245;
            const ry = clamp(-d * (narrow ? 14 : 22), -36, 36);
            const scale = Math.max(0.56, 1 - Math.min(ad, 3) * 0.16);
            const opacity = ad <= 1.2
                ? 1 - ad * 0.14
                : ad <= 2.4
                    ? Math.max(0, 0.83 - (ad - 1.2) * 0.62)
                    : 0;
            const sat = Math.max(0.68, 1 - ad * 0.14);

            card.style.setProperty('--ex-x', `${x.toFixed(2)}%`);
            card.style.setProperty('--ex-y', `${y.toFixed(1)}px`);
            card.style.setProperty('--ex-z', `${z.toFixed(1)}px`);
            card.style.setProperty('--ex-ry', `${ry.toFixed(2)}deg`);
            card.style.setProperty('--ex-s', scale.toFixed(3));
            card.style.setProperty('--ex-o', opacity.toFixed(3));
            card.style.setProperty('--ex-sat', sat.toFixed(3));
            card.style.zIndex = String(Math.round(20 - ad * 5));
            card.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none';
            card.dataset.offset = String(roundedOffset);
            card.setAttribute('aria-hidden', String(ad > 1.5));

            const img = card.querySelector('img');
            if (img && ad <= 1.5) img.loading = 'eager';
        });

        active = clamp(Math.round(progress), 0, total - 1);
        if (active !== lastActive) {
            lastActive = active;
            dots.forEach((dot, i) => dot.setAttribute('aria-selected', String(i === active)));
            if (counter) counter.textContent = `${projects[active].number} / 0${total}`;
        }
    };

    const paintFromScroll = () => {
        const m = getMetrics();
        if (!m) return;
        const scrolled = m.headerOffset - m.runwayRect.top;
        const frac = clamp(scrolled / m.range, 0, 1);
        visible = m.runwayRect.bottom > -200 && m.runwayRect.top < window.innerHeight + 200;
        renderAt(frac * (total - 1));
    };

    let scrollRaf = 0;
    const scheduleScroll = () => {
        if (!scrollRaf) {
            scrollRaf = requestAnimationFrame(() => {
                scrollRaf = 0;
                paintFromScroll();
            });
        }
    };

    const go = (next) => {
        const target = clamp(next, 0, total - 1);
        const m = getMetrics();
        if (!m) {
            renderAt(target);
            return;
        }
        const targetY = m.runwayTopDoc - m.headerOffset + (target / (total - 1)) * m.range;
        window.scrollTo({ top: Math.round(targetY), behavior: 'smooth' });
    };

    window.addEventListener('scroll', scheduleScroll, { passive: true });
    window.addEventListener('resize', scheduleScroll, { passive: true });

    document.getElementById('exhibit-prev')?.addEventListener('click', () => go(active - 1));
    document.getElementById('exhibit-next')?.addEventListener('click', () => go(active + 1));
    indicators.addEventListener('click', (e) => {
        const dot = e.target.closest('.exhibit-indicator');
        if (dot) go(Number(dot.dataset.index));
    });

    // Click a side card to scroll to it; click the active card or its detail button for the case study.
    stage.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-project-open]');
        if (trigger) {
            e.preventDefault();
            if (typeof window.openProjectCaseStudy === 'function') {
                window.openProjectCaseStudy(trigger.dataset.projectOpen);
            }
            return;
        }
        if (e.target.closest('a, button')) return;
        const card = e.target.closest('.exhibit-card');
        if (!card) return;
        const i = Number(card.dataset.index);
        if (i !== active) go(i);
        else if (typeof window.openProjectCaseStudy === 'function') {
            window.openProjectCaseStudy(projects[i].id);
        }
    });

    // Keyboard arrow navigation when the exhibition is visible.
    document.addEventListener('keydown', (e) => {
        if (!visible) return;
        if (e.target.closest('input, textarea, select, dialog[open]')) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
    });

    // Horizontal drag & touch swipe.
    let startX = 0, startY = 0, dragging = false, horizontal = false;
    root.addEventListener('pointerdown', (e) => {
        if (e.target.closest('a, button')) return;
        dragging = true;
        horizontal = false;
        startX = e.clientX;
        startY = e.clientY;
    });
    root.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) horizontal = true;
    });
    const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        if (!horizontal) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 55) go(active + (dx < 0 ? 1 : -1));
    };
    root.addEventListener('pointerup', endDrag);
    root.addEventListener('pointercancel', () => { dragging = false; });

    // Subtle mouse-responsive 3D tilt + gold sheen on the active card.
    let tiltFrame = 0, tx = 0, ty = 0, cx = 0, cy = 0;
    const activeInner = () => cards[active]?.querySelector('.exhibit-card-inner');
    const tickTilt = () => {
        cx += (tx - cx) * 0.14;
        cy += (ty - cy) * 0.14;
        const inner = activeInner();
        if (inner) {
            inner.style.setProperty('--tx', cx.toFixed(2) + 'deg');
            inner.style.setProperty('--ty', cy.toFixed(2) + 'deg');
        }
        if (visible && (Math.abs(tx - cx) > 0.02 || Math.abs(ty - cy) > 0.02)) {
            tiltFrame = requestAnimationFrame(tickTilt);
        } else {
            tiltFrame = 0;
        }
    };
    root.addEventListener('pointermove', (e) => {
        if (!visible || e.pointerType === 'touch') return;
        const inner = activeInner();
        if (inner) {
            const cr = inner.getBoundingClientRect();
            const gx = clamp((e.clientX - cr.left) / Math.max(1, cr.width), 0, 1);
            const gy = clamp((e.clientY - cr.top) / Math.max(1, cr.height), 0, 1);
            inner.style.setProperty('--gx', (gx * 100).toFixed(1) + '%');
            inner.style.setProperty('--gy', (gy * 100).toFixed(1) + '%');
        }
        const r = root.getBoundingClientRect();
        tx = (0.5 - (e.clientY - r.top) / r.height) * 5;
        ty = ((e.clientX - r.left) / r.width - 0.5) * 7;
        if (!tiltFrame) tiltFrame = requestAnimationFrame(tickTilt);
    });
    root.addEventListener('pointerleave', () => {
        tx = 0; ty = 0;
        if (!tiltFrame) tiltFrame = requestAnimationFrame(tickTilt);
    });

    // Magnetic hover on arrows (desktop only).
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        document.querySelectorAll('.exhibit-arrow').forEach((btn) => {
            btn.addEventListener('pointermove', (e) => {
                const r = btn.getBoundingClientRect();
                btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.22 - 2}px)`;
            });
            btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
        });
    }

    paintFromScroll();
})();
