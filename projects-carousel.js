/* Scroll-driven 3D orbit showcase for 06 / Selected Work.
   Adapted from 21st.dev "DishOrbitCarousel": wide orbital plate swing, two-weight
   title wipe, accent arc, detail card + pager + thumbnail strip, scroll-driven
   pinning. Progressive enhancement over the six editorial .case-entry articles
   in index.html — keeps all project data, links and skills cross-links intact. */
(() => {
    const stream = document.querySelector('#projects .case-stream');
    if (!stream) return;

    const entries = [...stream.querySelectorAll('.case-entry[data-project-id]')];
    if (entries.length < 2) return;

    const calm = /[?&]still/.test(location.search) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Editorial mapping from dish fields to portfolio projects. */
    const META = {
        pdf:         { t1: 'AI PDF',          t2: 'Learner',    accent: '#e8c9a0' },
        nancy:       { t1: 'Language Coach',  t2: 'Nancy AI',   accent: '#d8c3e6' },
        fraudshield: { t1: 'Digital Safety',  t2: 'FraudShield',accent: '#f0b8a8' },
        noevanta:    { t1: 'Evidence-Backed', t2: 'Noevanta',   accent: '#cdd9a8' },
        lifeos:      { t1: 'Personal',        t2: 'LifeOS',     accent: '#a9cfe0' },
        playverse:   { t1: 'Entertainment',   t2: 'PLAYVERSE',  accent: '#e6bdd0' }
    };

    const techMap = new Map();
    entries.forEach((entry) => {
        const projectId = entry.dataset.projectId;
        entry.querySelectorAll('.proj-tech-item[data-flow-tech]').forEach((el) => {
            const techId = el.dataset.flowTech;
            if (!techMap.has(techId)) techMap.set(techId, new Set());
            techMap.get(techId).add(projectId);
        });
    });

    /* Below this width the pinned orbit stage is cramped (phones, small tablets).
       Keep the authored editorial case-study stream instead and still expose the
       tech map so Skills evidence links and the project filters keep working. */
    if (stream.clientWidth <= 780) {
        window.projectsCarousel = { techMap };
        return;
    }

    const slides = entries.map((entry, index) => {
        const id = entry.dataset.projectId;
        const meta = META[id] || { t1: '', t2: '', accent: '#e8c9a0' };
        const actions = entry.querySelector('.case-actions');
        return {
            id,
            number: entry.querySelector('.case-num')?.textContent.trim() || String(index + 1).padStart(2, '0'),
            category: entry.querySelector('.case-category')?.textContent.trim() || '',
            title: entry.querySelector('.case-title')?.textContent.trim() || '',
            summary: entry.querySelector('.case-summary')?.textContent.trim() || '',
            featured: entry.classList.contains('is-featured'),
            image: entry.querySelector('.case-media img')?.cloneNode(true) || null,
            stackHTML: entry.querySelector('.case-stack')?.innerHTML || '',
            live: actions?.querySelector('.case-link-action[href^="http"]')?.getAttribute('href') || '',
            github: [...(actions?.querySelectorAll('.case-link-action[href^="http"]') || [])]
                .map((a) => a.getAttribute('href'))
                .find((href) => href.includes('github.com')) || '',
            ...meta
        };
    });

    /* Pure helpers ported from DishOrbitCarousel. */
    const wrapIndex = (i, n) => (n <= 0 ? 0 : ((Math.round(i) % n) + n) % n);
    const stepDirection = (from, to, n) =>
        n <= 0 ? 1 : ((((to - from) % n) + n) % n) <= n - (((to - from) % n) + n) % n ? 1 : -1;
    const scrollSteps = (n, loop) => Math.max(0, loop ? n : n - 1);
    const stripStart = (index, n, visible) =>
        n <= visible ? 0 : Math.max(0, Math.min(index - 1, n - visible));

    const ORBIT_X = 299;
    const ORBIT_Y = -450;
    const ORBIT_R = 650;
    const ARC_WIDTH = 118;
    const ARC_REST = [[50, 98], [46, 124], [60, 126], [40, 100]];
    const ARC_SWEEP = [38, 146];
    const SWING = 50;
    const VISIBLE = 4;
    const SCROLL_PER_DISH = 0.65;

    function arcRest(index) {
        return ARC_REST[((index % ARC_REST.length) + ARC_REST.length) % ARC_REST.length];
    }

    function arcPath(a0, a1, cx, cy, r, w, steps = 48) {
        const outer = [];
        const inner = [];
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
            const h = (w / 2) * Math.pow(Math.sin(Math.PI * t), 0.45);
            const c = Math.cos(a);
            const s = Math.sin(a);
            outer.push((cx + c * (r + h)).toFixed(1) + ' ' + (cy + s * (r + h)).toFixed(1));
            inner.push((cx + c * (r - h)).toFixed(1) + ' ' + (cy + s * (r - h)).toFixed(1));
        }
        return 'M' + outer.join('L') + 'L' + inner.reverse().join('L') + 'Z';
    }

    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    const track = document.createElement('div');
    track.className = 'dsh-trk';
    track.id = 'dish-orbit-track';
    track.innerHTML = `
        <div class="dsh-root" id="dish-orbit-stage" role="region"
             aria-roledescription="carousel" aria-label="Selected work 3D orbit" tabindex="0">
            <div class="dsh-canvas">
                <svg class="dsh-arc" viewBox="0 0 960 520" aria-hidden="true">
                    <path class="dsh-arc-path" id="dsh-arc-path" />
                </svg>
                <div class="dsh-top">
                    <span>06 / Selected Work</span>
                    <span class="dsh-top-hint">Scroll · Drag to orbit</span>
                </div>
                <div class="dsh-pager" role="tablist" aria-label="Choose a project"></div>
                <div class="dsh-plates" id="dsh-plates"></div>
                <div class="dsh-head" id="dsh-head" aria-live="polite"></div>
                <div class="dsh-acts" id="dsh-acts"></div>
                <div class="dsh-card">
                    <div class="dsh-tabs" role="tablist" aria-label="Project details">
                        <button type="button" class="dsh-btn dsh-tab" role="tab" data-dsh-tab="overview" aria-selected="true">Overview</button>
                        <button type="button" class="dsh-btn dsh-tab" role="tab" data-dsh-tab="stack" aria-selected="false">Stack</button>
                    </div>
                    <div class="dsh-bodies" id="dsh-bodies"></div>
                </div>
                <div class="dsh-strip">
                    <button type="button" class="dsh-btn dsh-arrow" id="dsh-prev" aria-label="Previous project">←</button>
                    <div class="dsh-win">
                        <div class="dsh-track" id="dsh-thumbs"></div>
                    </div>
                    <button type="button" class="dsh-btn dsh-arrow" id="dsh-next" aria-label="Next project">→</button>
                </div>
            </div>
            <p class="dsh-sr" id="dsh-sr" aria-live="polite"></p>
        </div>
    `;
    stream.replaceWith(track);

    const root = document.getElementById('dish-orbit-stage');
    const canvas = root.querySelector('.dsh-canvas');
    const arcPathEl = document.getElementById('dsh-arc-path');
    const pager = root.querySelector('.dsh-pager');
    const platesHost = document.getElementById('dsh-plates');
    const headHost = document.getElementById('dsh-head');
    const actsHost = document.getElementById('dsh-acts');
    const bodiesHost = document.getElementById('dsh-bodies');
    const thumbsHost = document.getElementById('dsh-thumbs');
    const srEl = document.getElementById('dsh-sr');
    const prevBtn = document.getElementById('dsh-prev');
    const nextBtn = document.getElementById('dsh-next');
    const indexBar = document.getElementById('projects-index-bar');

    if (calm) root.classList.add('is-calm');

    const cards = slides.map((slide, i) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'pc-card dsh-orbit';
        card.id = `project-${slide.id}`;
        card.dataset.projectId = slide.id;
        card.dataset.index = String(i);
        card.setAttribute('role', 'option');
        card.setAttribute('aria-label', `${slide.number} ${slide.title}`);
        const media = document.createElement('div');
        media.className = 'pc-card-media';
        if (slide.image) {
            slide.image.loading = i === 0 ? 'eager' : 'lazy';
            slide.image.decoding = 'async';
            media.appendChild(slide.image);
        }
        const shade = document.createElement('span');
        shade.className = 'pc-card-shade';
        shade.setAttribute('aria-hidden', 'true');
        media.appendChild(shade);
        const overview = document.createElement('span');
        overview.className = 'pc-card-overview';
        overview.textContent = 'View overview ↗';
        media.appendChild(overview);
        const num = document.createElement('span');
        num.className = 'pc-card-num';
        num.textContent = `FIG. ${slide.number}`;
        media.appendChild(num);
        card.appendChild(media);
        platesHost.appendChild(card);
        return card;
    });

    const heads = slides.map((slide) => {
        const head = document.createElement('div');
        head.className = 'dsh-hd';
        const eyebrow = document.createElement('p');
        eyebrow.className = 'dsh-eye';
        eyebrow.textContent = `#${slide.number} · ${slide.category}`;
        const title = document.createElement('h3');
        title.style.cssText = 'margin:0;font:inherit';
        const t1 = document.createElement('span');
        t1.className = 'dsh-t1';
        t1.textContent = slide.t1;
        const t2 = document.createElement('span');
        t2.className = 'dsh-t2';
        t2.textContent = slide.t2;
        title.append(t1, t2);
        head.append(eyebrow, title);
        headHost.appendChild(head);
        return head;
    });

    /* Fit each title to the actual column width using real font metrics, so
       long single words never run into the detail card or clip on resize. */
    function fitTitles() {
        const headRect = headHost.getBoundingClientRect();
        if (!headRect.width || !heads.length) return;
        const narrow = root.clientWidth <= 780;
        const maxSizes = narrow ? [32, 38] : [40, 48];
        heads.forEach((head) => {
            [head.querySelector('.dsh-t1'), head.querySelector('.dsh-t2')].forEach((el, k) => {
                if (!el) return;
                const max = maxSizes[k];
                el.style.fontSize = '100px';
                const range = document.createRange();
                range.selectNodeContents(el);
                const widthAt100 = range.getBoundingClientRect().width;
                const size = widthAt100
                    ? Math.min(max, (headRect.width / (widthAt100 / 100)) * 0.99)
                    : max;
                el.style.fontSize = `${Math.max(16, Math.floor(size * 10) / 10)}px`;
            });
        });
    }

    const bodies = slides.map((slide) => {
        const body = document.createElement('div');
        body.className = 'dsh-body';
        body.innerHTML = `
            <div class="dsh-pane dsh-pane-overview is-active">
                <div class="dsh-rate">
                    <span class="dsh-badge" style="background:${esc(slide.accent)}">${esc(slide.number)}</span>
                    <span class="dsh-num-label">${slide.featured ? 'Featured build' : 'Selected work'}</span>
                </div>
                <p class="dsh-kit">${esc(slide.category)}</p>
                <p class="dsh-desc">${esc(slide.summary)}</p>
                ${slide.featured ? '<span class="dsh-featured">Featured</span>' : ''}
            </div>
            <div class="dsh-pane dsh-pane-stack">
                <p class="dsh-kit">${esc(slide.category)}</p>
                <div class="dsh-stack">${slide.stackHTML}</div>
                ${slide.featured ? '<span class="dsh-featured">Featured</span>' : ''}
            </div>
        `;
        bodiesHost.appendChild(body);
        return body;
    });

    const thumbs = slides.map((slide, i) => {
        const item = document.createElement('div');
        item.className = 'dsh-th';
        const img = slide.image ? slide.image.cloneNode(true) : null;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dsh-btn';
        btn.setAttribute('aria-label', `Show project ${slide.number}: ${slide.title}`);
        if (img) {
            img.loading = 'lazy';
            img.decoding = 'async';
            img.removeAttribute('id');
            btn.appendChild(img);
        }
        const label = document.createElement('span');
        label.textContent = slide.t2;
        btn.appendChild(label);
        btn.addEventListener('click', () => goToSlide(i));
        item.appendChild(btn);
        thumbsHost.appendChild(item);
        return item;
    });

    const dots = slides.map((slide, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'dsh-btn dsh-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `${slide.number} ${slide.title}`);
        dot.innerHTML = '<i></i>';
        dot.addEventListener('click', () => goToSlide(i));
        pager.appendChild(dot);
        return dot;
    });

    let visibleIds = slides.map((slide) => slide.id);
    const visibleSlides = () => slides.map((slide, i) => ({ slide, i }))
        .filter(({ slide }) => visibleIds.includes(slide.id));
    let activeIndex = 0;
    let activeTab = 'overview';
    let lastSeg = 0;
    let scrollRaf = 0;
    let swapTimers = [];
    let swapRafs = [];
    let swapGen = 0;
    let arcAnim = 0;
    let arcState = { a0: ARC_REST[0][0], a1: ARC_REST[0][1] };
    let swipe = null;
    let suppressClick = false;

    function drawArc(a0, a1) {
        arcPathEl.setAttribute('d', arcPath(a0, a1, ORBIT_X, ORBIT_Y, ORBIT_R, ARC_WIDTH));
    }

    function animateArc(rest) {
        window.cancelAnimationFrame(arcAnim);
        if (calm) {
            arcState = { a0: rest[0], a1: rest[1] };
            drawArc(rest[0], rest[1]);
            return;
        }
        const from = { ...arcState };
        const start = performance.now();
        const tick = (now) => {
            const t = Math.min(1, (now - start) / 1100);
            const first = t < 0.55;
            const p = first ? t / 0.55 : (t - 0.55) / 0.45;
            const ease = first ? (p * p * (3 - 2 * p)) : (1 - Math.pow(1 - p, 3));
            const target = first
                ? { a0: ARC_SWEEP[0], a1: ARC_SWEEP[1] }
                : { a0: rest[0], a1: rest[1] };
            arcState = {
                a0: from.a0 + (target.a0 - from.a0) * ease,
                a1: from.a1 + (target.a1 - from.a1) * ease
            };
            drawArc(arcState.a0, arcState.a1);
            if (t < 1) arcAnim = requestAnimationFrame(tick);
        };
        arcAnim = requestAnimationFrame(tick);
    }

    function renderActions(slide) {
        actsHost.innerHTML = `
            ${slide.live ? `<a class="dsh-btn" href="${esc(slide.live)}" target="_blank" rel="noopener noreferrer">Live demo ↗</a>` : ''}
            ${slide.github ? `<a class="dsh-btn" href="${esc(slide.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : ''}
        `;
    }

    /* The orbital swap from DishOrbitCarousel. */
    function swapTo(next, dir) {
        const from = activeIndex;
        activeIndex = next;
        const outgoing = from !== next ? slides[from] : null;
        const incoming = slides[next];
        const gen = ++swapGen;

        swapTimers.forEach(window.clearTimeout);
        swapRafs.forEach(window.cancelAnimationFrame);
        swapTimers = [];
        swapRafs = [];

        cards.forEach((card, i) => {
            card.classList.remove('is-outgoing', 'is-incoming');
            card.classList.toggle('is-active', i === next);
            card.style.transform = '';
            card.style.opacity = i === next ? '1' : '0';
            card.setAttribute('aria-selected', String(i === next));
            card.setAttribute('aria-hidden', String(i !== next));
            card.setAttribute('aria-label', i === next
                ? `Open project overview: ${slides[i].number} ${slides[i].title}`
                : `Select project ${slides[i].number} ${slides[i].title}`);
        });

        if (outgoing && !calm) {
            const outCard = cards[from];
            outCard.classList.add('is-outgoing');
            outCard.style.opacity = '0';
            void outCard.offsetWidth;
            outCard.style.transform = `rotate(${SWING * dir}deg)`;
            swapTimers.push(window.setTimeout(() => {
                if (gen !== swapGen) return;
                outCard.classList.remove('is-outgoing');
                outCard.style.transform = '';
            }, 640));
        }

        const inCard = cards[next];
        if (!calm && outgoing) {
            inCard.classList.add('is-incoming');
            inCard.style.transform = `rotate(${-SWING * dir}deg)`;
            inCard.style.opacity = '1';
            void inCard.offsetWidth;
            swapRafs.push(requestAnimationFrame(() => {
                if (gen === swapGen) inCard.style.transform = 'rotate(0deg)';
            }));
            swapTimers.push(window.setTimeout(() => {
                if (gen === swapGen) inCard.classList.remove('is-incoming');
            }, 970));
        }

        heads.forEach((head, i) => {
            head.classList.remove('is-hidden', 'is-entering');
            head.classList.toggle('is-active', i === next);
            head.setAttribute('aria-hidden', String(i !== next));
        });
        if (outgoing && !calm) {
            heads[from].classList.add('is-hidden');
            heads[next].classList.add('is-entering');
            void heads[next].offsetWidth;
            swapTimers.push(window.setTimeout(() => {
                if (gen !== swapGen) return;
                heads[next].classList.remove('is-entering');
                const eye = heads[next].querySelector('.dsh-eye');
                const t1 = heads[next].querySelector('.dsh-t1');
                const t2 = heads[next].querySelector('.dsh-t2');
                if (eye) eye.style.transitionDelay = '60ms';
                if (t1) t1.style.transitionDelay = '60ms';
                if (t2) t2.style.transitionDelay = '130ms';
                swapTimers.push(window.setTimeout(() => {
                    if (gen !== swapGen) return;
                    if (eye) eye.style.transitionDelay = '';
                    if (t1) t1.style.transitionDelay = '';
                    if (t2) t2.style.transitionDelay = '';
                }, 850));
            }, 30));
        }

        bodies.forEach((body, i) => body.classList.toggle('is-active', i === next));
        dots.forEach((dot, i) => {
            if (i === next) dot.setAttribute('aria-current', 'true');
            else dot.removeAttribute('aria-current');
            dot.style.opacity = visibleIds.includes(slides[i].id) ? '1' : '0.25';
        });
        thumbs.forEach((thumb, i) => {
            thumb.classList.toggle('is-filtered-out', !visibleIds.includes(slides[i].id));
            thumb.querySelector('.dsh-btn')?.setAttribute('aria-current', i === next ? 'true' : 'false');
        });
        thumbsHost.style.transform = `translateX(${-stripStart(visibleSlides().findIndex(({ i }) => i === next), visibleSlides().length, VISIBLE) * 118}px)`;

        renderActions(incoming);
        arcPathEl.style.fill = incoming.accent;
        animateArc(arcRest(next));
        srEl.textContent = `Project ${incoming.number} of ${slides.length}: ${incoming.title} — ${incoming.category}`;

        /* Keep tech chips linked back to Skills & Tools. */
        bodies[next].querySelectorAll('[data-flow-tech]').forEach((el) => {
            el.addEventListener('click', () => window.portfolioFlow?.focusTech(el.dataset.flowTech));
        });
    }

    /* Scroll-driven pinning — one stretch per project, endless both ways. */
    const stickyOffset = () => {
        const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 72;
        const barH = indexBar ? indexBar.offsetHeight : 60;
        return headerH + barH;
    };
    const trackTop = () => track.getBoundingClientRect().top + window.scrollY;
    const scrollSpan = () => Math.max(1, track.offsetHeight - root.offsetHeight - stickyOffset());
    /* Scroll stops on the last project so the page can continue into Education;
       arrows, dots and thumbnails still wrap cyclically. */
    const steps = () => scrollSteps(visibleIds.length, false);

    function sizeTrack() {
        const barH = indexBar ? indexBar.offsetHeight : 60;
        root.style.setProperty('--bar-h', `${barH}px`);
        const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 72;
        /* Reserve the sticky top offset so the full travel distance stays pinned,
           including the first and last project segments. */
        const rootH = root.offsetHeight;
        const travel = rootH * Math.max(1, steps()) * SCROLL_PER_DISH;
        track.style.height = `${headerH + barH + rootH + travel}px`;
        const w = root.clientWidth;
        const h = root.clientHeight;
        canvas.style.setProperty('--dsh-s', String(Math.min(w / 960, h / 520, 1.35)));
        fitTitles();
    }

    function selectBySegment(seg, dir) {
        const shown = visibleSlides();
        if (!shown.length) return;
        const pos = Math.max(0, Math.min(seg, shown.length - 1));
        swapTo(shown[pos].i, dir);
    }

    function onScroll() {
        if (scrollRaf) return;
        scrollRaf = requestAnimationFrame(() => {
            scrollRaf = 0;
            const top = trackTop();
            const y = window.scrollY;
            if (y < top - 40 || y > top + track.offsetHeight + 40) return;
            const progress = Math.max(0, Math.min(1, (y - top) / scrollSpan()));
            const seg = Math.round(progress * steps());
            if (seg === lastSeg) return;
            const dir = seg > lastSeg ? 1 : -1;
            lastSeg = seg;
            selectBySegment(seg, dir);
        });
    }

    function goToSlide(index) {
        if (!visibleIds.includes(slides[index].id)) return;
        const shown = visibleSlides();
        const pos = Math.max(0, shown.findIndex(({ i }) => i === index));
        const dir = stepDirection(shown.findIndex(({ i }) => i === activeIndex), pos, shown.length);
        const y = trackTop() + (scrollSpan() * pos) / Math.max(1, steps());
        lastSeg = pos;
        window.scrollTo({ top: Math.round(y), behavior: calm ? 'auto' : 'smooth' });
        swapTo(index, dir);
    }

    function step(delta) {
        const shown = visibleSlides();
        if (shown.length < 2) return;
        const pos = shown.findIndex(({ i }) => i === activeIndex);
        goToSlide(shown[wrapIndex(pos + delta, shown.length)].i);
    }

    document.querySelectorAll('[data-dsh-tab]').forEach((tab) => {
        tab.addEventListener('click', () => {
            activeTab = tab.dataset.dshTab;
            document.querySelectorAll('[data-dsh-tab]').forEach((t) => {
                t.setAttribute('aria-selected', String(t === tab));
            });
            bodies.forEach((body) => {
                body.querySelectorAll('.dsh-pane').forEach((pane) => {
                    pane.classList.toggle('is-active', pane.classList.contains(`dsh-pane-${activeTab}`));
                });
            });
        });
    });

    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));

    root.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });

    platesHost.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        swipe = { x: e.clientX, y: e.clientY };
    });
    root.addEventListener('pointerup', (e) => {
        if (!swipe) return;
        const dx = e.clientX - swipe.x;
        const dy = e.clientY - swipe.y;
        swipe = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            suppressClick = true;
            step(dx < 0 ? 1 : -1);
            window.setTimeout(() => { suppressClick = false; }, 80);
        }
    });
    root.addEventListener('pointercancel', () => { swipe = null; });

    cards.forEach((card, i) => {
        card.addEventListener('click', () => {
            if (suppressClick) return;
            if (i === activeIndex) {
                if (typeof window.openProjectCaseStudy === 'function') window.openProjectCaseStudy(slides[i].id);
            } else {
                goToSlide(i);
            }
        });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', sizeTrack, { passive: true });
    if (indexBar && 'ResizeObserver' in window) {
        new ResizeObserver(sizeTrack).observe(indexBar);
    }

    /* Filter + cross-section API used by portfolio-flow.js and Skills & Tools. */
    function setFilter(ids) {
        const nextIds = Array.isArray(ids) && ids.length ? ids : slides.map((slide) => slide.id);
        visibleIds = slides.map((slide) => slide.id).filter((id) => nextIds.includes(id));
        cards.forEach((card, i) => card.classList.toggle('is-filtered-out', !visibleIds.includes(slides[i].id)));
        thumbs.forEach((thumb, i) => thumb.classList.toggle('is-filtered-out', !visibleIds.includes(slides[i].id)));
        dots.forEach((dot, i) => { dot.style.opacity = visibleIds.includes(slides[i].id) ? '1' : '0.25'; });
        if (!visibleIds.includes(slides[activeIndex].id)) activeIndex = slides.findIndex((s) => s.id === visibleIds[0]);
        sizeTrack();
        lastSeg = 0;
        window.scrollTo({ top: trackTop() + 1, behavior: 'auto' });
        swapTo(activeIndex, 1);
    }

    function selectProject(projectId) {
        const i = slides.findIndex((slide) => slide.id === projectId);
        if (i === -1) return;
        if (!visibleIds.includes(projectId)) setFilter(null);
        goToSlide(i);
    }

    window.projectsCarousel = { setFilter, selectProject, step, techMap };
    document.addEventListener('projects-filter-changed', (event) => setFilter(event.detail?.ids));

    sizeTrack();
    if (document.fonts?.ready) document.fonts.ready.then(fitTitles);
    window.addEventListener('load', fitTitles);
    const rest = arcRest(0);
    arcState = { a0: rest[0], a1: rest[1] };
    drawArc(rest[0], rest[1]);
    swapTo(0, 1);

    const hashId = location.hash.replace('#project-', '');
    if (slides.some((s) => s.id === hashId)) {
        window.requestAnimationFrame(() => selectProject(hashId));
    }
})();
