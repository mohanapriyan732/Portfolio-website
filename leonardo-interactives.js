/* Interactive micro-enhancements adapted to Mohanapriyan's portfolio
   - Cursor-tracking champagne-gold spotlight glow on cards
   - Subtle magnetic pull on primary CTAs
   - Infinite dual-direction project & technology marquee */
(() => {
    const prefersCalm = /[?&]still/.test(location.search) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersCalm) document.body.classList.add('leo-motion-reduced');

    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    /* ---------- 1. Cursor-tracking Spotlight Glow across portfolio cards ---------- */
    const attachSpotlight = (root = document) => {
        const selectors = '.timeline-item, .contact-panel, .jc-stage';
        root.querySelectorAll(selectors).forEach((el) => {
            if (el.dataset.leoSpotBound) return;
            el.dataset.leoSpotBound = '1';
            el.classList.add('leo-spotlight');
            el.addEventListener('pointermove', (e) => {
                if (prefersCalm || e.pointerType === 'touch') return;
                const r = el.getBoundingClientRect();
                el.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
                el.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
            }, { passive: true });
        });
    };
    attachSpotlight();

    /* ---------- 2. Subtle Magnetic Cursor Pull on Primary CTAs ---------- */
    document.querySelectorAll('.hero-actions .button-primary, .chapter-bridge-btn').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
            if (prefersCalm || e.pointerType === 'touch') return;
            const r = btn.getBoundingClientRect();
            const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
            const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
            btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        }, { passive: true });
        btn.addEventListener('pointerleave', () => {
            btn.style.transform = '';
        });
    });

    /* ---------- 3. Infinite Dual-Direction Project & Tech Marquee ---------- */
    const projTrack = document.getElementById('leo-mq-projects');
    const techTrack = document.getElementById('leo-mq-tech');

    if (projTrack && typeof projectExhibition !== 'undefined') {
        const makeProjCard = (p) =>
            `<button type="button" class="leo-mq-project" data-mq-project="${esc(p.id)}">` +
            `<img src="${esc(p.image.src)}" alt="${esc(p.image.alt)}" loading="lazy" decoding="async">` +
            `<div><strong>${esc(p.id === 'nancy' ? 'Nancy AI' : p.fullTitle)}</strong><span>${esc(p.category)}</span></div>` +
            `</button>`;
        const group = projectExhibition.map(makeProjCard).join('');
        projTrack.innerHTML = group + group;
        projTrack.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-mq-project]');
            if (btn) window.portfolioFlow?.focusProject(btn.dataset.mqProject);
        });
    }

    if (techTrack && typeof technologyData !== 'undefined') {
        const makeTechBtn = (t) =>
            `<button type="button" class="leo-mq-tech" data-mq-tech="${esc(t.id)}">${esc(t.label)}</button>`;
        const group = technologyData.map(makeTechBtn).join('');
        techTrack.innerHTML = group + group;
        techTrack.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-mq-tech]');
            if (btn) window.portfolioFlow?.focusTech(btn.dataset.mqTech);
        });
    }
})();
