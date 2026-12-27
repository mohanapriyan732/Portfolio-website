/* 04 / Skills & Tools — "The Digital Archive"
   Lightweight scroll-driven 3D depth stage: five floating archival panels,
   one brought forward at a time by natural vertical scroll. */
(() => {
    const track = document.getElementById('digital-archive-track');
    const stage = document.getElementById('digital-archive-stage');
    const deck = document.getElementById('digital-archive-deck');
    if (!track || !stage || !deck) return;

    const panels = [...deck.querySelectorAll('.da-panel[data-da-panel]')];
    const indexButtons = [...document.querySelectorAll('[data-da-go]')];
    const progressLabel = document.getElementById('da-progress-label');
    const progressFill = document.getElementById('da-progress-fill');
    const n = panels.length;
    if (!n) return;

    const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
    const calm = /[?&]still/.test(location.search) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCompact = () => window.innerWidth <= 640;
    const stackedMode = () => calm || isCompact();
    const STEP = 0.95; // stage heights of scroll per panel transition

    const projectLabels = {
        pdf: 'AI PDF Learner',
        nancy: 'Nancy AI',
        fraudshield: 'FraudShield AI',
        noevanta: 'Noevanta',
        lifeos: 'LifeOS',
        playverse: 'PLAYVERSE'
    };

    let activeIndex = 0;
    let scrollRaf = 0;

    const trackTop = () => track.getBoundingClientRect().top + window.scrollY;
    const scrollSpan = () => Math.max(1, track.offsetHeight - stage.offsetHeight);

    function sizeTrack() {
        if (stackedMode()) {
            track.style.height = '';
            panels.forEach((panel) => {
                panel.classList.add('is-active');
                panel.classList.remove('is-past', 'is-next', 'is-far-past', 'is-far-next');
                panel.removeAttribute('aria-hidden');
            });
            return;
        }
        const stageH = stage.offsetHeight || 520;
        track.style.height = `${Math.round(stageH * (1 + (n - 1) * STEP))}px`;
        setActive(activeIndex, true);
    }

    function setActive(index, force = false) {
        const next = clamp(index, 0, n - 1);
        if (!force && next === activeIndex) return;
        activeIndex = next;

        panels.forEach((panel, i) => {
            panel.classList.remove('is-active', 'is-past', 'is-next', 'is-far-past', 'is-far-next');
            if (!stackedMode()) {
                if (i === next) panel.classList.add('is-active');
                else if (i === next - 1) panel.classList.add('is-past');
                else if (i === next + 1) panel.classList.add('is-next');
                else if (i < next) panel.classList.add('is-far-past');
                else panel.classList.add('is-far-next');
                panel.setAttribute('aria-hidden', String(i !== next));
            }
        });

        indexButtons.forEach((btn, i) => {
            if (i === next) btn.setAttribute('aria-current', 'true');
            else btn.removeAttribute('aria-current');
        });

        if (progressLabel) progressLabel.textContent = `${String(next + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
        if (progressFill) progressFill.style.transform = `scaleX(${((next + 1) / n).toFixed(3)})`;
    }

    function onScroll() {
        if (stackedMode() || scrollRaf) return;
        scrollRaf = requestAnimationFrame(() => {
            scrollRaf = 0;
            const top = trackTop();
            const y = window.scrollY;
            if (y < top - 80 || y > top + track.offsetHeight + 80) return;
            const progress = clamp((y - top) / scrollSpan(), 0, 1);
            setActive(Math.round(progress * (n - 1)));
        });
    }

    function goTo(index, behavior) {
        if (stackedMode()) {
            panels[index]?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
            return;
        }
        const y = trackTop() + (scrollSpan() * index) / (n - 1);
        setActive(index);
        window.scrollTo({ top: Math.round(y), behavior: behavior || (calm ? 'auto' : 'smooth') });
    }

    /* "Applied in →" evidence per panel, derived from the live project tech map. */
    const techMap = window.projectsCarousel?.techMap || new Map();
    panels.forEach((panel) => {
        const evidence = panel.querySelector('.da-evidence');
        if (!evidence) return;
        const ids = [...panel.querySelectorAll('[data-skill-id]')]
            .flatMap((el) => [...(techMap.get(el.dataset.skillId) || [])]);
        const unique = [...new Set(ids)].filter((id) => projectLabels[id]);
        if (!unique.length) {
            evidence.remove();
            return;
        }
        const label = document.createElement('span');
        label.className = 'da-evidence-label';
        label.textContent = 'Applied in';
        const link = document.createElement('button');
        link.type = 'button';
        link.className = 'da-evidence-link';
        const names = unique.map((id) => projectLabels[id]);
        link.textContent = `${names.slice(0, 3).join(' · ')}${names.length > 3 ? ` · +${names.length - 3} more` : ''} →`;
        link.setAttribute('aria-label', `Show ${names.length} projects using these skills`);
        link.addEventListener('click', () => {
            document.dispatchEvent(new CustomEvent('projects-filter-changed', {
                detail: { ids: unique, label: 'From Skills & Tools' }
            }));
            document.getElementById('projects')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
        });
        evidence.append(label, link);
        evidence.removeAttribute('aria-hidden');
    });

    /* Every skill entry keeps the Skills → Projects evidence flow. */
    deck.querySelectorAll('[data-skill-id]').forEach((el) => {
        el.setAttribute('aria-label', `${el.textContent.trim()} — show projects using this`);
        const activate = () => {
            const ids = [...(techMap.get(el.dataset.skillId) || [])];
            document.dispatchEvent(new CustomEvent('projects-filter-changed', {
                detail: { ids, label: ids.length ? el.textContent.trim() : null }
            }));
            document.getElementById('projects')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
        };
        el.addEventListener('click', activate);
    });

    indexButtons.forEach((btn) => {
        btn.addEventListener('click', () => goTo(Number(btn.dataset.daGo)));
    });

    stage.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            goTo(activeIndex + 1);
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            goTo(activeIndex - 1);
        }
    });

    function focusTech(techId) {
        const target = deck.querySelector(`[data-skill-id="${CSS.escape(techId)}"]`);
        if (!target) return false;
        const panel = target.closest('.da-panel');
        const index = Number(panel?.dataset.daPanel || 0);
        goTo(index, 'auto');
        if (!calm) {
            window.setTimeout(() => {
                target.classList.remove('flow-highlight-arrival');
                void target.offsetWidth;
                target.classList.add('flow-highlight-arrival');
                window.setTimeout(() => target.classList.remove('flow-highlight-arrival'), 1100);
            }, 320);
        }
        return true;
    }

    window.digitalArchive = { focusTech, goTo, setActive };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', sizeTrack, { passive: true });
    sizeTrack();
    onScroll();
})();
