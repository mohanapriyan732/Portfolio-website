/* Connected interactive portfolio controller
   Unifies Hero → About 3D → Work Reel → Skills → Journey → Projects → Education → Contact */
(() => {
    const calm = /[?&]still/.test(location.search) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const TECH_LABEL_MAP = new Map([
        ['python', 'python'],
        ['python programming', 'python'],
        ['c++', 'cpp'],
        ['c++ programming', 'cpp'],
        ['data structures & algorithms', 'cpp'],
        ['javascript', 'javascript'],
        ['html', 'html'],
        ['css', 'css'],
        ['html & css', 'html'],
        ['react', 'react'],
        ['react 19', 'react'],
        ['flask', 'flask'],
        ['node.js', 'nodejs'],
        ['node.js & express', 'nodejs'],
        ['express.js', 'express'],
        ['express 5', 'express'],
        ['langchain', 'langchain'],
        ['langgraph', 'langgraph'],
        ['rag', 'rag'],
        ['artificial intelligence', 'llm-apps'],
        ['generative ai', 'llm-apps'],
        ['llm applications', 'llm-apps'],
        ['gemini api', 'gemini'],
        ['google gemini', 'gemini'],
        ['mongodb', 'mongodb'],
        ['sql', 'sql'],
        ['sqlite', 'sqlite'],
        ['sqlite / postgresql', 'postgresql'],
        ['postgresql', 'postgresql'],
        ['chromadb', 'chromadb'],
        ['git', 'git'],
        ['github', 'github'],
        ['postman', 'postman'],
        ['google colab', 'colab'],
        ['hugging face', 'huggingface'],
        ['n8n', 'n8n'],
        ['typescript', 'typescript'],
        ['vite', 'vite'],
        ['tailwind css', 'tailwind'],
        ['react router', 'react-router'],
        ['tanstack query', 'tanstack-query'],
        ['three.js', 'threejs'],
        ['react three fiber', 'r3f'],
        ['drei', 'drei'],
        ['recharts', 'recharts'],
        ['fastapi', 'fastapi'],
        ['fastify', 'fastify'],
        ['zod', 'zod'],
        ['tesseract.js', 'tesseract'],
        ['pymupdf', 'pymupdf'],
        ['numpy', 'numpy'],
        ['steam store api', 'steam-api'],
        ['groq', 'groq'],
        ['openrouter', 'openrouter'],
        ['assemblyai', 'assemblyai'],
        ['murf ai', 'murf'],
        ['monaco editor', 'monaco'],
        ['prisma', 'prisma'],
        ['drizzle orm', 'drizzle'],
        ['vercel', 'vercel'],
        ['render', 'render'],
        ['postgresql / pglite', 'postgresql'],
    ]);

    const normalizeTechId = (label) =>
        TECH_LABEL_MAP.get(String(label || '').trim().toLowerCase()) || null;

    const pulseElement = (el) => {
        if (!el || calm) return;
        el.classList.remove('flow-highlight-arrival');
        void el.offsetWidth;
        el.classList.add('flow-highlight-arrival');
        window.setTimeout(() => el.classList.remove('flow-highlight-arrival'), 1000);
    };

    const smoothScrollTo = (el, offset = 0) => {
        if (!el) return;
        const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
        window.scrollTo({ top: Math.round(y), behavior: calm ? 'auto' : 'smooth' });
    };

    /* ---------- Global cross-section navigation API ---------- */
    const portfolioFlow = {
        goToSection(sectionId) {
            const el = document.getElementById(sectionId);
            if (!el) return;
            smoothScrollTo(el, sectionId === 'about-journey-3d' ? 0 : 72);
        },

        focusAboutScene(sceneIdx = 0) {
            const seg = document.getElementById('about-journey-3d');
            if (!seg) return;
            const btns = seg.querySelectorAll('.ab3d-dock-tab');
            const clamped = Math.max(0, Math.min(3, Number(sceneIdx) || 0));
            if (btns[clamped]) {
                btns[clamped].click();
            } else {
                smoothScrollTo(seg, 0);
            }
        },

        focusTech(techId) {
            const target = techId
                ? document.querySelector(`#skills [data-skill-id="${CSS.escape(techId)}"]`)
                : null;
            const destination = target || document.getElementById('skills');
            if (!destination) return;
            smoothScrollTo(destination, target ? Math.round(window.innerHeight * 0.36) : 72);
            if (target) {
                window.setTimeout(() => pulseElement(target), calm ? 0 : 420);
            }
        },

        focusProject(projectId) {
            if (projectId) window.projectsCarousel?.selectProject(projectId);
            const entry = projectId
                ? document.querySelector(`#projects .pc-card[data-project-id="${CSS.escape(projectId)}"], #projects .case-entry[data-project-id="${CSS.escape(projectId)}"]`)
                : null;
            const destination = entry || document.getElementById('projects');
            if (!destination) return;
            smoothScrollTo(destination, 88);
            if (entry) {
                window.setTimeout(() => pulseElement(entry), calm ? 0 : 420);
            }
        },

        openProject(projectId) {
            if (typeof window.openProjectCaseStudy === 'function') {
                window.openProjectCaseStudy(projectId);
            }
        },

        normalizeTechId,
    };
    window.portfolioFlow = portfolioFlow;

    /* ---------- Top champagne-gold reading progress thread ---------- */
    const progressBar = document.createElement('div');
    progressBar.className = 'flow-top-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    const progressSpan = document.createElement('span');
    progressBar.appendChild(progressSpan);
    document.body.prepend(progressBar);

    let pRaf = 0;
    const paintProgress = () => {
        pRaf = 0;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const frac = Math.max(0, Math.min(1, window.scrollY / max));
        progressSpan.style.transform = `scaleX(${frac.toFixed(4)})`;
    };
    window.addEventListener('scroll', () => {
        if (!pRaf) pRaf = requestAnimationFrame(paintProgress);
    }, { passive: true });
    paintProgress();

    /* ---------- Upgrade Hero floating cards to jump straight into the story ---------- */
    const floatLeft = document.querySelector('.ah-float-left');
    const floatRight = document.querySelector('.ah-float-right');
    if (floatLeft) {
        floatLeft.dataset.flowGo = 'about';
        floatLeft.setAttribute('role', 'button');
        floatLeft.setAttribute('tabindex', '0');
        floatLeft.addEventListener('click', () => portfolioFlow.focusAboutScene(2));
        floatLeft.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); portfolioFlow.focusAboutScene(2); }
        });
    }
    if (floatRight) {
        floatRight.dataset.flowGo = 'projects';
        floatRight.setAttribute('role', 'button');
        floatRight.setAttribute('tabindex', '0');
        floatRight.addEventListener('click', () => portfolioFlow.goToSection('projects'));
        floatRight.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); portfolioFlow.goToSection('projects'); }
        });
    }

    /* ---------- Make every Education coursework tag clickable → Skills & Tools ---------- */
    document.querySelectorAll('#education .learning-grid span').forEach((chip) => {
        const techId = normalizeTechId(chip.textContent);
        if (!techId) return;
        chip.dataset.flowTech = techId;
        chip.setAttribute('role', 'button');
        chip.setAttribute('tabindex', '0');
        const activate = () => portfolioFlow.focusTech(techId);
        chip.addEventListener('click', activate);
        chip.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
        });
    });

    /* ---------- Make Project case-study tech items jump smoothly back to Skills ---------- */
    document.querySelectorAll('.proj-tech-item[data-flow-tech]').forEach((el) => {
        const techId = el.dataset.flowTech;
        if (!techId) return;
        el.setAttribute('role', 'button');
        el.setAttribute('tabindex', '0');
        el.setAttribute('title', `View ${el.textContent.trim()} in Skills & Tools`);
        const activate = () => portfolioFlow.focusTech(techId);
        el.addEventListener('click', activate);
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
        });
    });

    /* ---------- Wire Next-Chapter Bridge buttons ---------- */
    document.querySelectorAll('[data-chapter-go]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            portfolioFlow.goToSection(btn.dataset.chapterGo);
        });
    });

    /* ---------- Skill evidence lines + sticky project index & filters ---------- */
    const caseEntries = [...document.querySelectorAll('#projects .pc-card[data-project-id], #projects .case-entry[data-project-id]')];
    const projectsSection = document.getElementById('projects');
    const indexBar = document.getElementById('projects-index-bar');
    const filterButtons = [...document.querySelectorAll('[data-project-filter]')];
    const indexLinks = [...document.querySelectorAll('.projects-index-nav a')];
    const statusBar = document.getElementById('projects-index-status');
    const statusText = document.getElementById('projects-index-status-text');
    const clearFilterBtn = document.getElementById('projects-filter-clear');

    if (caseEntries.length && indexBar) {
        const projectLabels = {
            pdf: 'AI PDF Learner',
            nancy: 'Nancy AI',
            fraudshield: 'FraudShield AI',
            noevanta: 'Noevanta',
            lifeos: 'LifeOS',
            playverse: 'PLAYVERSE'
        };
        const filterGroups = {
            all: caseEntries.map((entry) => entry.dataset.projectId),
            ai: ['pdf', 'nancy', 'noevanta'],
            product: ['fraudshield', 'lifeos', 'playverse']
        };
        const filterLabels = {
            all: null,
            ai: 'AI & GenAI',
            product: 'Software & Platforms'
        };

        /* Map each normalized tech id to the projects that actually tag it. */
        const techToProjects = new Map();
        const addTechLink = (techId, projectId) => {
            if (!techToProjects.has(techId)) techToProjects.set(techId, new Set());
            techToProjects.get(techId).add(projectId);
        };
        if (window.projectsCarousel?.techMap) {
            window.projectsCarousel.techMap.forEach((set, techId) => {
                set.forEach((projectId) => addTechLink(techId, projectId));
            });
        } else {
            caseEntries.forEach((entry) => {
                const projectId = entry.dataset.projectId;
                entry.querySelectorAll('.proj-tech-item[data-flow-tech]').forEach((el) => {
                    addTechLink(el.dataset.flowTech, projectId);
                });
            });
        }
        /* Every build is version-controlled on GitHub. */
        ['git', 'github'].forEach((techId) => {
            caseEntries.forEach((entry) => addTechLink(techId, entry.dataset.projectId));
        });
        /* Deployment evidence comes from the live URLs in projectCaseStudies. */
        const deploymentHosts = {
            vercel: 'vercel.app',
            render: 'onrender.com',
            'github-repo': 'github.com'
        };
        if (typeof projectCaseStudies !== 'undefined') {
            Object.entries(deploymentHosts).forEach(([techId, host]) => {
                caseEntries.forEach((entry) => {
                    const study = projectCaseStudies[entry.dataset.projectId];
                    if (!study) return;
                    const live = String(study.live || '');
                    const github = String(study.github || '');
                    if (live.includes(host) || (techId === 'github-repo' && github.includes(host))) {
                        addTechLink(techId, entry.dataset.projectId);
                    }
                });
            });
        }

        const orderedIds = (set) => caseEntries
            .map((entry) => entry.dataset.projectId)
            .filter((id) => set.has(id));

        const buildEvidenceLine = (label, projectIds) => {
            const line = document.createElement('p');
            line.className = 'skills-evidence';
            const labelEl = document.createElement('span');
            labelEl.className = 'skills-evidence-label';
            labelEl.textContent = label;
            const link = document.createElement('button');
            link.type = 'button';
            link.className = 'skills-evidence-link';
            link.dataset.evidenceProjects = projectIds.join(',');
            const names = projectIds.map((id) => projectLabels[id] || id);
            link.textContent = `${names.slice(0, 3).join(' · ')}${names.length > 3 ? ` · +${names.length - 3} more` : ''} →`;
            link.setAttribute('aria-label', `Show projects: ${names.join(', ')}`);
            line.append(labelEl, link);
            return line;
        };

        /* Append "Used in →" proof to each of the 7 skill disciplines. */
        document.querySelectorAll('#skills .skills-discipline').forEach((block) => {
            const set = new Set();
            block.querySelectorAll('[data-skill-id]').forEach((el) => {
                (techToProjects.get(el.dataset.skillId) || []).forEach((id) => set.add(id));
            });
            if (set.size) block.appendChild(buildEvidenceLine('Used in', orderedIds(set)));
        });

        const deploymentBand = document.getElementById('skill-cat-deployment');
        const deploymentTarget = deploymentBand?.querySelector('.skills-deployment-content');
        if (deploymentTarget) {
            Object.keys(deploymentHosts).forEach((techId) => {
                const set = techToProjects.get(techId);
                if (!set || !set.size) return;
                const label = document.querySelector(`#skills [data-skill-id="${CSS.escape(techId)}"]`);
                deploymentTarget.appendChild(
                    buildEvidenceLine(label ? label.textContent.trim() : techId, orderedIds(set))
                );
            });
        }

        const sameIds = (a, b) => a.length === b.length && a.every((id, i) => id === b[i]);
        let activeFilterIds = null;

        const setProjectFilter = (ids, label, scroll = false) => {
            const showAll = !ids || !ids.length || ids.length === caseEntries.length;
            const visibleIds = showAll ? filterGroups.all : ids;
            activeFilterIds = showAll && !label ? null : visibleIds;

            caseEntries.forEach((entry) => {
                const visible = visibleIds.includes(entry.dataset.projectId);
                entry.classList.toggle('is-filtered-out', !visible);
                entry.classList.toggle('is-filter-match', Boolean(activeFilterIds) && visible);
                if (visible) entry.classList.add('visible');
            });

            filterButtons.forEach((btn) => {
                const key = btn.dataset.projectFilter;
                const active = sameIds(filterGroups[key], visibleIds) &&
                    (!activeFilterIds || filterLabels[key] === label || key === 'all');
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-pressed', String(active));
            });

            indexLinks.forEach((link) => {
                const id = link.getAttribute('href').replace('#project-', '');
                link.classList.toggle('is-muted', Boolean(activeFilterIds) && !visibleIds.includes(id));
                link.classList.toggle('is-available', Boolean(activeFilterIds) && visibleIds.includes(id));
            });

            if (statusBar && statusText) {
                const filtered = Boolean(activeFilterIds);
                statusBar.hidden = !filtered;
                statusText.textContent = filtered
                    ? `Showing ${visibleIds.length} of ${caseEntries.length}${label ? ` · ${label}` : ''}`
                    : '';
            }

            document.dispatchEvent(new CustomEvent('projects-filter-changed', { detail: { ids: visibleIds, label } }));

            if (scroll && projectsSection) {
                smoothScrollTo(projectsSection, 72);
                if (!calm && activeFilterIds) {
                    const first = caseEntries.find((entry) => entry.dataset.projectId === visibleIds[0]);
                    if (first) window.setTimeout(() => pulseElement(first), 420);
                }
            }
        };

        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const key = btn.dataset.projectFilter;
                setProjectFilter(filterGroups[key], filterLabels[key], false);
            });
        });

        clearFilterBtn?.addEventListener('click', () => setProjectFilter(null, null, false));

        indexLinks.forEach((link) => {
            link.addEventListener('click', (e) => {
                const entry = document.querySelector(link.getAttribute('href'));
                if (!entry) return;
                const id = entry.dataset.projectId;
                if (activeFilterIds && entry.classList.contains('is-filtered-out')) {
                    e.preventDefault();
                    setProjectFilter(null, null, false);
                    smoothScrollTo(entry, 96);
                    pulseElement(entry);
                }
                window.projectsCarousel?.selectProject(id);
            });
        });

        /* Skills → Projects: click any skill entry or "Used in" proof line. */
        document.querySelectorAll('#skills [data-skill-id]').forEach((el) => {
            const techId = el.dataset.skillId;
            const name = el.textContent.trim();
            el.setAttribute('role', 'button');
            el.setAttribute('tabindex', '0');
            el.setAttribute('title', `View projects using ${name}`);
            const activate = () => {
                const set = techToProjects.get(techId);
                const ids = set ? orderedIds(set) : [];
                setProjectFilter(ids, ids.length ? name : null, true);
            };
            el.addEventListener('click', activate);
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    activate();
                }
            });
        });

        const skillsAtlas = document.querySelector('.skills-atlas');
        skillsAtlas?.addEventListener('click', (e) => {
            const evidenceBtn = e.target.closest('.skills-evidence-link');
            if (!evidenceBtn) return;
            const ids = evidenceBtn.dataset.evidenceProjects.split(',').filter(Boolean);
            setProjectFilter(ids, 'From Skills & Tools', true);
        });
    }
})();
