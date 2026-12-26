/* ==========================================================================
   Upgraded Journey Section — Interactive Editorial Chronicle Controller
   Preserves all verified stage-based content with zero invented dates.
   Links directly into the 3D DNA Double Helix and real Project Case Studies.
   ========================================================================== */
(() => {
    const root = document.getElementById('journey-chronicle');
    if (!root) return;

    const STAGES = [
        {
            num: '01',
            kicker: 'Stage 01',
            title: 'Programming foundations',
            sub: 'Core syntax & web basics',
            lead: 'Getting comfortable with core programming ideas and the fundamentals of building for the web.',
            points: [
                'Started learning Python',
                'Worked with HTML and CSS',
                'Developed programming fundamentals',
                'Practiced problem-solving and coding challenges'
            ],
            techLinks: [
                { id: 'python', label: 'Python' },
                { id: 'html', label: 'HTML' },
                { id: 'css', label: 'CSS' }
            ],
            projectLinks: []
        },
        {
            num: '02',
            kicker: 'Stage 02',
            title: 'Data structures & development',
            sub: 'Algorithms, data & UI',
            lead: 'Expanding programming fundamentals into data structures, databases, and application development.',
            points: [
                'Learned C++ and Data Structures and Algorithms',
                'Worked with JavaScript',
                'Explored SQL and MongoDB',
                'Started learning React and backend development'
            ],
            techLinks: [
                { id: 'cpp', label: 'C++' },
                { id: 'javascript', label: 'JavaScript' },
                { id: 'react', label: 'React' },
                { id: 'sql', label: 'SQL' },
                { id: 'mongodb', label: 'MongoDB' }
            ],
            projectLinks: []
        },
        {
            num: '03',
            kicker: 'Stage 03',
            title: 'AI & Generative AI',
            sub: 'Models, retrieval & APIs',
            lead: 'Exploring ways to connect language models, retrieval, and software into practical AI applications.',
            points: [
                'Explored Generative AI',
                'Learned LangChain and Retrieval-Augmented Generation',
                'Worked with LLM applications',
                'Explored Flask, LangGraph, and AI integrations'
            ],
            techLinks: [
                { id: 'langchain', label: 'LangChain' },
                { id: 'rag', label: 'RAG' },
                { id: 'langgraph', label: 'LangGraph' },
                { id: 'gemini', label: 'Gemini API' },
                { id: 'flask', label: 'Flask' }
            ],
            projectLinks: []
        },
        {
            num: '04',
            kicker: 'Stage 04',
            title: 'Building real projects',
            sub: 'Six working case studies',
            lead: 'Applying what I’m learning to projects that make ideas usable.',
            points: [
                'Turned AI & full-stack concepts into deployed applications',
                'Built interfaces, backends, and data workflows end to end',
                'Documented architecture, features, and trade-offs honestly',
                'Shipped six portfolio builds across web, safety, voice, and learning'
            ],
            techLinks: [],
            projectLinks: [
                { id: 'pdf', label: 'AI PDF Learner' },
                { id: 'nancy', label: 'Nancy AI' },
                { id: 'fraudshield', label: 'FraudShield AI' },
                { id: 'noevanta', label: 'Noevanta' },
                { id: 'lifeos', label: 'LifeOS' },
                { id: 'playverse', label: 'PLAYVERSE' }
            ]
        },
        {
            num: '05',
            kicker: 'Stage 05 · Current',
            title: 'Continuous growth',
            sub: 'Focused engineering path',
            lead: 'Continuing to learn, experiment, and build useful software.',
            points: [
                'AI engineering',
                'Full-stack development',
                'LLM applications',
                'Practical AI-powered products',
                'Useful software solutions'
            ],
            techLinks: [
                { id: 'llm-apps', label: 'LLM Applications' },
                { id: 'react', label: 'React' },
                { id: 'nodejs', label: 'Node.js' },
                { id: 'vercel', label: 'Vercel' },
                { id: 'render', label: 'Render' }
            ],
            projectLinks: []
        }
    ];

    const rail = document.createElement('div');
    rail.className = 'jc-rail';
    rail.setAttribute('role', 'tablist');
    rail.setAttribute('aria-label', 'Learning and building stages');

    const line = document.createElement('span');
    line.className = 'jc-rail-line';
    line.setAttribute('aria-hidden', 'true');

    const progress = document.createElement('span');
    progress.className = 'jc-rail-progress';
    progress.setAttribute('aria-hidden', 'true');

    rail.append(line, progress);

    const stepButtons = STAGES.map((st, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jc-step';
        btn.id = `jc-tab-${idx}`;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(idx === 0));
        btn.setAttribute('aria-controls', 'jc-folio-panel');

        const num = document.createElement('span');
        num.className = 'jc-step-num';
        num.textContent = st.num;

        const title = document.createElement('span');
        title.className = 'jc-step-title';
        title.textContent = st.title;

        const sub = document.createElement('span');
        sub.className = 'jc-step-sub';
        sub.textContent = st.sub;

        btn.append(num, title, sub);
        btn.addEventListener('click', () => setStage(idx));
        rail.append(btn);
        return btn;
    });

    const stageEl = document.createElement('div');
    stageEl.className = 'jc-stage';

    const watermark = document.createElement('span');
    watermark.className = 'jc-watermark';
    watermark.setAttribute('aria-hidden', 'true');

    const panelHost = document.createElement('div');
    panelHost.id = 'jc-folio-panel';
    panelHost.setAttribute('role', 'tabpanel');
    panelHost.setAttribute('aria-live', 'polite');

    const footer = document.createElement('div');
    footer.className = 'jc-footer';

    const countEl = document.createElement('span');
    countEl.className = 'jc-count';

    const navBtns = document.createElement('div');
    navBtns.className = 'jc-nav-btns';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'jc-nav-btn';
    prevBtn.textContent = '← Previous';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'jc-nav-btn';
    nextBtn.textContent = 'Next stage →';

    navBtns.append(prevBtn, nextBtn);
    footer.append(countEl, navBtns);
    stageEl.append(watermark, panelHost, footer);

    root.replaceChildren(rail, stageEl);

    let activeIdx = 0;

    function setStage(idx) {
        activeIdx = Math.max(0, Math.min(STAGES.length - 1, idx));
        const st = STAGES[activeIdx];

        stepButtons.forEach((btn, i) => {
            const on = i === activeIdx;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-selected', String(on));
        });

        const frac = (activeIdx + 1) / STAGES.length;
        progress.style.transform = `scaleY(${frac.toFixed(3)})`;
        watermark.textContent = st.num;
        countEl.textContent = `Stage ${st.num} / 0${STAGES.length}`;
        prevBtn.disabled = activeIdx === 0;
        nextBtn.disabled = activeIdx === STAGES.length - 1;
        panelHost.setAttribute('aria-labelledby', `jc-tab-${activeIdx}`);

        const panel = document.createElement('div');
        panel.className = 'jc-panel';

        const kicker = document.createElement('p');
        kicker.className = 'jc-kicker';
        kicker.textContent = st.kicker;

        const h3 = document.createElement('h3');
        h3.className = 'jc-heading';
        h3.textContent = st.title;

        const lead = document.createElement('p');
        lead.className = 'jc-lead';
        lead.textContent = st.lead;

        const ul = document.createElement('ul');
        ul.className = 'jc-points';
        st.points.forEach((pt, pIdx) => {
            const li = document.createElement('li');
            const pNum = document.createElement('span');
            pNum.className = 'jc-point-idx';
            pNum.textContent = String(pIdx + 1).padStart(2, '0');
            const txt = document.createElement('span');
            txt.textContent = pt;
            li.append(pNum, txt);
            ul.append(li);
        });

        panel.append(kicker, h3, lead, ul);

        if (st.techLinks.length) {
            const grp = document.createElement('div');
            grp.className = 'jc-links-group';
            const lbl = document.createElement('p');
            lbl.className = 'jc-links-label';
            lbl.textContent = 'Explore in 3D DNA Universe';
            const row = document.createElement('div');
            row.className = 'jc-chip-row';
            st.techLinks.forEach((tl) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'jc-chip';
                b.textContent = `${tl.label} ↗`;
                b.addEventListener('click', () => window.portfolioFlow?.focusTech(tl.id));
                row.append(b);
            });
            grp.append(lbl, row);
            panel.append(grp);
        }

        if (st.projectLinks.length) {
            const grp = document.createElement('div');
            grp.className = 'jc-links-group';
            const lbl = document.createElement('p');
            lbl.className = 'jc-links-label';
            lbl.textContent = 'Open project case studies';
            const row = document.createElement('div');
            row.className = 'jc-chip-row';
            st.projectLinks.forEach((pl) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'jc-chip is-project';
                b.textContent = `${pl.label} · Case study ↗`;
                b.addEventListener('click', () => {
                    if (typeof window.openProjectCaseStudy === 'function') window.openProjectCaseStudy(pl.id);
                    else window.portfolioFlow?.focusProject(pl.id);
                });
                row.append(b);
            });
            grp.append(lbl, row);
            panel.append(grp);
        }

        panelHost.replaceChildren(panel);
    }

    prevBtn.addEventListener('click', () => setStage(activeIdx - 1));
    nextBtn.addEventListener('click', () => setStage(activeIdx + 1));

    rail.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            const n = (activeIdx + 1) % STAGES.length;
            setStage(n);
            stepButtons[n].focus();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const p = (activeIdx - 1 + STAGES.length) % STAGES.length;
            setStage(p);
            stepButtons[p].focus();
        }
    });

    setStage(0);
})();
