const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const header = document.querySelector('.site-header');
const navItems = [...document.querySelectorAll('.nav-links a')];
const sections = [...document.querySelectorAll('main > section[id]')];

function closeMenu() {
    menuToggle.classList.remove('open');
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
}

menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.classList.toggle('open');
    navLinks.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});

navItems.forEach((link) => link.addEventListener('click', closeMenu));

document.addEventListener('click', (event) => {
    if (!event.target.closest('.nav-shell')) {
        closeMenu();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        if (projectDialog?.open) {
            event.preventDefault();
            closeProjectCaseStudy();
            return;
        }
        const menuWasOpen = navLinks.classList.contains('open');
        closeMenu();
        if (menuWasOpen) {
            menuToggle.focus();
        }
    }
});

window.addEventListener('resize', () => {
    if (window.innerWidth > 720) {
        closeMenu();
    }
});

function updateHeader() {
    header.classList.toggle('scrolled', window.scrollY > 24);
}

window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

document.querySelectorAll('.skill-card').forEach((card, index) => {
    card.classList.add('reveal');
    card.style.setProperty('--reveal-delay', `${index * 80}ms`);
});

document.querySelectorAll('.project-card').forEach((card, index) => {
    card.style.setProperty('--reveal-delay', `${index * 90}ms`);
});

const revealElements = document.querySelectorAll('.reveal');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window) {
    if (prefersReducedMotion) {
        revealElements.forEach((element) => element.classList.add('visible'));
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealElements.forEach((element) => revealObserver.observe(element));
    }

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            navItems.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
            });
        });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

    sections.forEach((section) => sectionObserver.observe(section));
} else {
    revealElements.forEach((element) => element.classList.add('visible'));
}

document.getElementById('copyright-year').textContent = new Date().getFullYear();

const contactEmailLink = document.getElementById('contact-email-link');
const copyEmailButton = document.getElementById('copy-email-button');
const copyEmailStatus = document.getElementById('copy-email-status');
let copyEmailStatusTimer = 0;

copyEmailButton.addEventListener('click', async () => {
    const email = contactEmailLink.getAttribute('href').replace(/^mailto:/i, '');

    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(email);
        } else {
            const emailInput = document.createElement('textarea');
            emailInput.value = email;
            emailInput.setAttribute('readonly', '');
            emailInput.style.position = 'fixed';
            emailInput.style.opacity = '0';
            document.body.append(emailInput);
            let copied = false;
            try {
                emailInput.select();
                copied = document.execCommand('copy');
            } finally {
                emailInput.remove();
            }
            if (!copied) throw new Error('Clipboard copy was rejected by the browser.');
        }

        copyEmailStatus.textContent = 'Email copied!';
    } catch (error) {
        console.error('Unable to copy email address to the clipboard.', error);
        copyEmailStatus.textContent = 'Could not copy email. Please use Email Me.';
    }

    copyEmailStatus.hidden = false;
    window.clearTimeout(copyEmailStatusTimer);
    copyEmailStatusTimer = window.setTimeout(() => {
        copyEmailStatus.hidden = true;
    }, 2400);
});

const technologyData = [
    { id: 'python', label: 'Python', category: 'Programming', description: 'A programming language used across the portfolio’s AI, backend, and data projects.', related: ['flask', 'langchain', 'gemini', 'colab', 'huggingface'] },
    { id: 'cpp', label: 'C++', category: 'Programming', description: 'A programming language studied alongside data structures and problem-solving.', related: ['javascript', 'python'] },
    { id: 'javascript', label: 'JavaScript', category: 'Programming', description: 'A language for adding behavior to web applications and building interactive interfaces.', related: ['html', 'css', 'react', 'nodejs'] },
    { id: 'html', label: 'HTML', category: 'Frontend', description: 'The markup foundation for structuring accessible web pages.', related: ['css', 'javascript', 'react'] },
    { id: 'css', label: 'CSS', category: 'Frontend', description: 'Styles and responsive layouts for web interfaces.', related: ['html', 'javascript', 'react'] },
    { id: 'react', label: 'React', category: 'Frontend', description: 'A component-based library for building user interfaces.', related: ['javascript', 'html', 'css', 'nodejs'] },
    { id: 'flask', label: 'Flask', category: 'Backend', description: 'A Python web framework used in the Nancy AI project.', related: ['python', 'langgraph', 'gemini'] },
    { id: 'nodejs', label: 'Node.js', category: 'Backend', description: 'A JavaScript runtime used for server-side application development.', related: ['javascript', 'express', 'mongodb'] },
    { id: 'express', label: 'Express.js', category: 'Backend', description: 'A Node.js web framework for creating application APIs and routes.', related: ['nodejs', 'mongodb', 'postman'] },
    { id: 'langchain', label: 'LangChain', category: 'AI & Generative AI', description: 'A framework used in the AI PDF Learner technology stack.', related: ['python', 'rag', 'chromadb', 'gemini', 'llm-apps'] },
    { id: 'langgraph', label: 'LangGraph', category: 'AI & Generative AI', description: 'A framework used in the Nancy AI project to build language-model workflows.', related: ['python', 'flask', 'gemini', 'llm-apps'] },
    { id: 'rag', label: 'RAG', category: 'AI & Generative AI', description: 'Retrieval-Augmented Generation connects a language-model response to relevant source information.', related: ['langchain', 'chromadb', 'gemini', 'llm-apps'] },
    { id: 'llm-apps', label: 'LLM Applications', category: 'AI & Generative AI', description: 'Applications that use large language models as part of a practical user workflow.', related: ['langchain', 'langgraph', 'rag', 'gemini'] },
    { id: 'gemini', label: 'Gemini API', category: 'AI & Generative AI', description: 'A generative AI API included in the AI PDF Learner and Nancy AI stacks.', related: ['python', 'langchain', 'langgraph', 'rag', 'llm-apps'] },
    { id: 'mongodb', label: 'MongoDB', category: 'Databases', description: 'A document-oriented database explored for application data.', related: ['nodejs', 'express', 'sql'] },
    { id: 'sql', label: 'SQL', category: 'Databases', description: 'A language used to query and work with relational databases.', related: ['mongodb', 'python'] },
    { id: 'chromadb', label: 'ChromaDB', category: 'Databases', description: 'A vector database included in the AI PDF Learner technology stack.', related: ['python', 'langchain', 'rag'] },
    { id: 'git', label: 'Git', category: 'Developer tools', description: 'A version control system for tracking changes while developing software.', related: ['github', 'postman'] },
    { id: 'github', label: 'GitHub', category: 'Developer tools', description: 'A platform for hosting and collaborating on Git repositories.', related: ['git'] },
    { id: 'postman', label: 'Postman', category: 'Developer tools', description: 'A tool for sending requests to and testing APIs.', related: ['git', 'express', 'flask'] },
    { id: 'colab', label: 'Google Colab', category: 'Developer tools', description: 'A hosted notebook environment for writing and running Python code.', related: ['python', 'gemini'] },
    { id: 'huggingface', label: 'Hugging Face', category: 'Developer tools', description: 'A platform and toolset for exploring machine-learning models and resources.', related: ['python', 'llm-apps'] },
    { id: 'n8n', label: 'n8n', category: 'Developer tools', description: 'A workflow automation tool for connecting services and application steps.', related: ['gemini', 'llm-apps'] }
];

const technologyById = new Map(technologyData.map((technology) => [technology.id, technology]));
const technologySection = document.getElementById('tech-universe');
const orbitStage = document.getElementById('tech-orbit-stage');
const techWorld = document.getElementById('tech-world');
const techNodesContainer = document.getElementById('tech-nodes');
const connectionsSvg = document.getElementById('tech-connections');
const techDirectory = document.getElementById('tech-directory');
const techRelated = document.getElementById('tech-related');
const techNodes = new Map();
let activeTechnology = null;
let projectTechnologyIds = [];
let techSceneInitialized = false;
let rotationX = -9;
let rotationY = 13;
let dragState = null;
let suppressSceneClick = false;
let lastPointerDelta = { x: 0, y: 0 };
let inertiaFrame = 0;

function setSceneRotation(x, y) {
    if (!techWorld) return;
    rotationX = Math.max(-48, Math.min(48, x));
    rotationY = ((y + 180) % 360 + 360) % 360 - 180;
    techWorld.style.setProperty('--rotation-x', `${rotationX}deg`);
    techWorld.style.setProperty('--rotation-y', `${rotationY}deg`);
}

function selectTechnology(id) {
    const technology = technologyById.get(id);
    if (!technology || !techWorld || !techDirectory || !connectionsSvg || !techRelated) return;

    activeTechnology = technology;
    document.getElementById('tech-inspector-title').textContent = technology.label;
    document.getElementById('tech-inspector-description').textContent = technology.description;
    document.querySelector('.tech-inspector-category').textContent = technology.category;

    techNodes.forEach((node, nodeId) => {
        const related = technology.related.includes(nodeId);
        node.classList.toggle('is-selected', nodeId === id);
        node.classList.toggle('is-related', related);
        node.classList.toggle('is-muted', nodeId !== id && !related);
        node.setAttribute('aria-pressed', String(nodeId === id));
    });

    techDirectory.querySelectorAll('[data-tech]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.tech === id));
    });

    connectionsSvg.querySelectorAll('line').forEach((line) => {
        const [from, to] = line.dataset.edge.split('|');
        line.classList.toggle('is-active', from === id || to === id);
    });

    techRelated.replaceChildren();
    technology.related.forEach((relatedId) => {
        const relatedTechnology = technologyById.get(relatedId);
        if (!relatedTechnology) return;
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.tech = relatedId;
        button.textContent = relatedTechnology.label;
        techRelated.append(button);
    });

    // Connected "Used in projects" live links driven from real projectCaseStudies data
    const inspector = document.getElementById('tech-inspector');
    if (inspector && typeof projectCaseStudies === 'object') {
        inspector.querySelector('.tech-projects')?.remove();
        const matches = Object.entries(projectCaseStudies).filter(([, p]) =>
            (p.technologies || []).some((t) => {
                if (t.id === id) return true;
                const mapped = window.portfolioFlow?.normalizeTechId?.(t.label);
                return mapped === id;
            })
        );
        if (matches.length) {
            const box = document.createElement('div');
            box.className = 'tech-projects';
            const lbl = document.createElement('p');
            lbl.className = 'tech-projects-label';
            lbl.textContent = 'Used in projects';
            const list = document.createElement('div');
            list.className = 'tech-projects-list';
            matches.forEach(([projId, proj]) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'tech-project-chip';
                btn.textContent = `${projId === 'nancy' ? 'Nancy AI' : proj.title} ↗`;
                btn.addEventListener('click', () => {
                    if (window.portfolioFlow) window.portfolioFlow.focusProject(projId);
                    else if (typeof window.openProjectCaseStudy === 'function') window.openProjectCaseStudy(projId);
                });
                list.append(btn);
            });
            box.append(lbl, list);
            inspector.append(box);
        }
    }
}
window.selectPortfolioTech = selectTechnology;

function layoutTechnologyScene() {
    if (!techSceneInitialized || !orbitStage || !connectionsSvg) return;
    const width = orbitStage.clientWidth;
    const height = orbitStage.clientHeight;
    if (!width || !height) return;

    const grouped = new Map();
    technologyData.forEach((technology) => {
        if (!grouped.has(technology.category)) grouped.set(technology.category, []);
        grouped.get(technology.category).push(technology);
    });

    const orbitScale = {
        Programming: 0.56,
        Frontend: 0.71,
        Backend: 0.86,
        'AI & Generative AI': 0.98,
        Databases: 0.63,
        'Developer tools': 0.8
    };
    const maxX = Math.min(width * 0.43, height * 0.46, 310);
    const maxY = Math.min(height * 0.39, width * 0.43, 235);
    const positions = new Map();
    let categoryIndex = 0;

    grouped.forEach((items, category) => {
        const phase = categoryIndex * 0.47;
        const scale = orbitScale[category];
        items.forEach((technology, index) => {
            const angle = (Math.PI * 2 * index / items.length) + phase;
            const x = Math.cos(angle) * maxX * scale;
            const y = Math.sin(angle) * maxY * scale;
            const z = Math.sin(angle * 2 + categoryIndex) * 42;
            positions.set(technology.id, { x, y, z });
            const node = techNodes.get(technology.id);
            node.style.setProperty('--node-x', `${x}px`);
            node.style.setProperty('--node-y', `${y}px`);
            node.style.setProperty('--node-z', `${z}px`);
        });
        categoryIndex += 1;
    });

    connectionsSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    connectionsSvg.replaceChildren();
    const drawnEdges = new Set();
    technologyData.forEach((technology) => {
        technology.related.forEach((relatedId) => {
            const start = positions.get(technology.id);
            const end = positions.get(relatedId);
            const edgeKey = [technology.id, relatedId].sort().join('|');
            if (!start || !end || drawnEdges.has(edgeKey)) return;
            drawnEdges.add(edgeKey);
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', String(width / 2 + start.x));
            line.setAttribute('y1', String(height / 2 + start.y));
            line.setAttribute('x2', String(width / 2 + end.x));
            line.setAttribute('y2', String(height / 2 + end.y));
            line.dataset.edge = edgeKey;
            connectionsSvg.append(line);
        });
    });

    if (activeTechnology) selectTechnology(activeTechnology.id);
    projectTechnologyIds.forEach((id) => techNodes.get(id)?.classList.add('is-project-tech'));
}

function initializeTechnologyScene() {
    if (techSceneInitialized) return;
    techSceneInitialized = true;

    if (!window.CSS || !window.CSS.supports || !window.CSS.supports('transform-style', 'preserve-3d')) {
        technologySection.classList.add('tech-static-fallback');
        return;
    }

    technologyData.forEach((technology) => {
        const node = document.createElement('button');
        node.type = 'button';
        node.className = 'tech-node';
        node.dataset.tech = technology.id;
        node.textContent = technology.label;
        node.setAttribute('aria-label', `${technology.label}, ${technology.category}. Select to inspect.`);
        node.setAttribute('aria-pressed', 'false');
        techNodesContainer.append(node);
        techNodes.set(technology.id, node);
    });

    if ('ResizeObserver' in window) {
        const sceneResizeObserver = new ResizeObserver(layoutTechnologyScene);
        sceneResizeObserver.observe(orbitStage);
    } else {
        window.addEventListener('resize', layoutTechnologyScene, { passive: true });
    }
    layoutTechnologyScene();
    if (activeTechnology) selectTechnology(activeTechnology.id);
}

const hasLegacyTechUniverse = Boolean(
    technologySection && orbitStage && techWorld && techNodesContainer && connectionsSvg && techDirectory && techRelated
);

if (hasLegacyTechUniverse) {
    if ('IntersectionObserver' in window) {
        const techSceneObserver = new IntersectionObserver((entries, observer) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                initializeTechnologyScene();
                observer.disconnect();
            }
        }, { rootMargin: '120px 0px', threshold: 0 });
        techSceneObserver.observe(technologySection);
    } else {
        initializeTechnologyScene();
    }

    techDirectory.addEventListener('click', (event) => {
        const button = event.target.closest('[data-tech]');
        if (button) selectTechnology(button.dataset.tech);
    });

    techRelated.addEventListener('click', (event) => {
        const button = event.target.closest('[data-tech]');
        if (button) selectTechnology(button.dataset.tech);
    });

    techNodesContainer.addEventListener('click', (event) => {
        const node = event.target.closest('.tech-node');
        if (node) selectTechnology(node.dataset.tech);
    });

    document.getElementById('tech-reset')?.addEventListener('click', () => {
        setSceneRotation(-9, 13);
    });

    orbitStage.addEventListener('keydown', (event) => {
        const keyRotations = {
            ArrowLeft: [0, -8],
            ArrowRight: [0, 8],
            ArrowUp: [-8, 0],
            ArrowDown: [8, 0]
        };
        const rotation = keyRotations[event.key];
        if (!rotation) return;
        event.preventDefault();
        setSceneRotation(rotationX + rotation[0], rotationY + rotation[1]);
    });

    orbitStage.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        cancelAnimationFrame(inertiaFrame);
        dragState = {
            pointerId: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            previousX: event.clientX,
            previousY: event.clientY,
            rotationX,
            rotationY,
            moved: false
        };
        lastPointerDelta = { x: 0, y: 0 };
        orbitStage.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (event) => {
        if (!dragState || event.pointerId !== dragState.pointerId) return;
        const deltaX = event.clientX - dragState.x;
        const deltaY = event.clientY - dragState.y;
        if (Math.abs(deltaX) + Math.abs(deltaY) > 4) dragState.moved = true;
        lastPointerDelta = { x: event.clientX - dragState.previousX, y: event.clientY - dragState.previousY };
        dragState.previousX = event.clientX;
        dragState.previousY = event.clientY;
        setSceneRotation(dragState.rotationX - deltaY * 0.34, dragState.rotationY + deltaX * 0.34);
    });

    window.addEventListener('pointerup', (event) => {
        if (!dragState || event.pointerId !== dragState.pointerId) return;
        const didMove = dragState.moved;
        dragState = null;
        orbitStage.classList.remove('is-dragging');
        if (didMove) {
            suppressSceneClick = true;
            window.setTimeout(() => { suppressSceneClick = false; }, 0);
        }
        if (!didMove || prefersReducedMotion) return;

        let momentumX = lastPointerDelta.x * 0.16;
        let momentumY = lastPointerDelta.y * 0.16;
        const coast = () => {
            momentumX *= 0.91;
            momentumY *= 0.91;
            if (Math.abs(momentumX) + Math.abs(momentumY) < 0.12) return;
            setSceneRotation(rotationX - momentumY, rotationY + momentumX);
            inertiaFrame = requestAnimationFrame(coast);
        };
        inertiaFrame = requestAnimationFrame(coast);
    });

    window.addEventListener('pointercancel', (event) => {
        if (!dragState || event.pointerId !== dragState.pointerId) return;
        dragState = null;
        orbitStage.classList.remove('is-dragging');
    });

    orbitStage.addEventListener('click', (event) => {
        if (suppressSceneClick) {
            event.preventDefault();
            event.stopPropagation();
            suppressSceneClick = false;
        }
    });
}

const journeyItems = [...document.querySelectorAll('.journey-item')];
journeyItems.forEach((item) => {
    const details = item.querySelector('details');
    details.addEventListener('toggle', () => {
        if (!details.open) return;
        journeyItems.forEach((otherItem) => {
            const otherDetails = otherItem.querySelector('details');
            if (otherDetails !== details) otherDetails.open = false;
        });
    });
});

if ('IntersectionObserver' in window) {
    if (prefersReducedMotion) {
        journeyItems.forEach((item) => item.classList.add('is-visible'));
    }
    const journeyObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible', 'is-active');
            journeyItems.forEach((item) => {
                if (item !== entry.target) item.classList.remove('is-active');
            });
        });
    }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
    journeyItems.forEach((item) => journeyObserver.observe(item));
} else {
    journeyItems.forEach((item) => item.classList.add('is-visible'));
}

const projectCaseStudies = {
    pdf: {
        title: 'AI PDF Learner',
        category: 'AI application',
        overview: 'An AI-powered PDF learning platform that transforms static documents into interactive learning experiences. Users can upload PDFs, ask questions in natural language, receive contextual answers, and generate useful study materials.',
        problem: 'Useful information inside a long PDF can take time to find and turn into notes. The project makes a document easier to explore through questions and generated study material.',
        solution: 'Users upload a PDF and interact with its contents through natural-language questions. The application returns contextual answers and can generate summaries and study notes.',
        workflow: 'The document is uploaded, a learner asks a question about its contents, and the application provides an answer grounded in the document context. Summaries and notes support further study.',
        features: ['PDF document upload', 'Context-aware question answering', 'AI-generated summaries', 'Study notes', 'Interactive document exploration'],
        technologies: [
            { label: 'Python', id: 'python' },
            { label: 'LangChain', id: 'langchain' },
            { label: 'ChromaDB', id: 'chromadb' },
            { label: 'Gemini API', id: 'gemini' }
        ],
        images: [{ src: 'Screenshot 2026-06-30 144051.png', alt: 'AI PDF Learner application screenshot' }],
        live: 'https://pdf-ai-learner.onrender.com',
        github: 'https://github.com/mohanapriyan732/PDF_AI_Learner.git',
        contribution: 'Designed, built and deployed independently as a personal project.'
    },
    nancy: {
        title: 'AI Language Conversation Coach — Nancy AI',
        category: 'AI voice application',
        overview: 'An AI-powered language conversation coach that helps users improve speaking and communication skills through interactive voice conversations.',
        problem: 'Language learners benefit from opportunities to practice speaking and receive responses in a conversational format.',
        solution: 'Nancy AI combines voice-based practice, speech recognition, AI-generated replies, and voice synthesis to create an interactive conversation loop.',
        workflow: 'A learner speaks, speech recognition converts the input, the application generates a conversational response, and text-to-speech returns it as audio.',
        features: ['Interactive AI conversations', 'Voice-based language practice', 'Speech recognition', 'AI-generated responses', 'Text-to-speech'],
        technologies: [
            { label: 'Python', id: 'python' },
            { label: 'Flask', id: 'flask' },
            { label: 'LangGraph', id: 'langgraph' },
            { label: 'Gemini API', id: 'gemini' },
            { label: 'AssemblyAI' },
            { label: 'Murf AI' }
        ],
        images: [{ src: 'Screenshot 2026-06-30 144135.png', alt: 'AI Language Conversation Coach application screenshot' }],
        live: 'https://ai-language-conversation-coach-3.onrender.com',
        github: 'https://github.com/mohanapriyan732/AI-Language-Conversation-Coach.git',
        contribution: 'Designed, built and deployed independently as a personal project.'
    },
    fraudshield: {
        title: 'FraudShield AI',
        category: 'Digital safety',
        overview: 'A responsive digital-safety companion for reviewing suspicious messages and links. Its checks explain detected warning signs and suggest safer next steps.',
        problem: 'It can be difficult to judge suspicious digital messages and links. FraudShield presents warning signs in a simple interface to help users review them.',
        solution: 'The frontend submits supported text and links for validated deterministic checks in a FastAPI backend. Screenshot OCR runs in the browser, and users review and consent before extracted text is sent for analysis.',
        workflow: 'Users submit a message or URL, or choose a screenshot for browser-based OCR. The API checks supported inputs using local rules and returns explanations. It does not open submitted URLs or verify sender identities.',
        features: ['Message, job-offer, payment-request, and URL checks', 'Browser-based screenshot OCR', 'English, Hindi, and Tamil rule sets', 'Safety Hub reminders and awareness quiz', 'India cyber-fraud guidance including 1930', 'Browser-local history stores scan type, result, and time'],
        limitations: 'This is a local-rule demo, not an AI model or threat-intelligence service. Hindi and Tamil coverage is limited and unbenchmarked. Submitted content is not persisted by the API.',
        technologies: [
            { label: 'Python', id: 'python' },
            { label: 'FastAPI' },
            { label: 'React', id: 'react' },
            { label: 'TypeScript' },
            { label: 'Tesseract.js' }
        ],
        images: [{ src: 'fraudshield.png', alt: 'FraudShield AI application screenshot' }],
        live: 'https://fraudshield-ai-omega.vercel.app/',
        github: 'https://github.com/mohanapriyan732/Fraudshield-AI.git',
        contribution: 'Designed, built and deployed independently as a personal project.'
    },
    noevanta: {
        title: 'Noevanta',
        category: 'AI-Powered Learning Platform',
        cardTitle: 'Beyond information.',
        short: 'An AI-powered learning platform that turns study materials into evidence-backed understanding through Socratic learning, programming viva and adaptive revision.',
        overview: 'Noevanta is an AI-powered learning platform designed to transform traditional study materials into interactive, evidence-backed learning experiences. Instead of simply giving students answers, it helps them understand concepts through Socratic questioning, reasoning-based evaluation and targeted practice.',
        problem: 'Traditional study workflows often surface answers without checking whether the learner actually understands the underlying concept or whether the answer is grounded in their own material.',
        solution: 'Noevanta builds topic maps from uploaded PDFs or pasted text, asks Socratic questions, verifies source evidence behind its material-grounded claims, evaluates answers on reasoning, and repairs misconceptions with targeted practice and spaced revision.',
        workflow: 'A learner uploads study material or pastes text, reviews the extracted topic map, practises source-grounded Socratic questions, and tracks demonstrated understanding through an Understanding Receipt. Programming Viva adds line-specific code questions and Execution Replay.',
        differentiator: 'Noevanta verifies the source evidence behind its material-grounded claims. It does not simply generate arbitrary answers and pretend they came from uploaded documents.',
        features: [
            'Upload PDF study materials or paste text',
            'Extract and organize topics from learning materials',
            'Generate questions based on the learner’s own study material',
            'Source-grounded answers with verified citations',
            'Evaluate answers on reasoning and understanding',
            'Identify weak concepts and misconceptions with targeted repair',
            'Spaced repetition and revision',
            'Programming Viva with line-specific code questions',
            'Execution Replay for understanding program execution',
            'Spoken answers with English and Tamil language support',
            'Understanding Receipt showing demonstrated knowledge and areas needing improvement'
        ],
        technologies: [
            { label: 'React', id: 'react' }, { label: 'Vite' }, { label: 'Tailwind CSS' },
            { label: 'Python', id: 'python' }, { label: 'FastAPI' }, { label: 'Monaco Editor' },
            { label: 'Google Gemini', id: 'gemini' }, { label: 'Groq' }, { label: 'OpenRouter' },
            { label: 'NumPy' }, { label: 'PyMuPDF' }, { label: 'SQLite / PostgreSQL', id: 'sql' }
        ],
        images: [{ src: 'Screenshot 2026-12-26 140711.png', alt: 'Noevanta learning platform interface' }],
        live: 'https://noevanta-frontend-2.vercel.app/',
        github: 'https://github.com/mohanapriyan732/Noevanta',
        contribution: 'Designed, built and deployed independently — frontend, backend and AI learning workflows.'
    },
    lifeos: {
        title: 'LifeOS',
        category: 'Personal Productivity & Management Platform',
        cardTitle: 'Your life. One command centre.',
        short: 'A personal productivity workspace combining tasks, habits, studies, goals, projects, finance and planning in one place.',
        overview: 'LifeOS is a modern personal command centre designed to bring everyday productivity into one organized workspace. It combines personal planning, study management, task tracking, goal management and financial awareness in a unified application.',
        problem: 'Personal planning, study tracking, habits and finances are usually scattered across separate tools, making it difficult to see everyday life in one place.',
        solution: 'LifeOS brings eight connected modules together in a single workspace, with a personalized dashboard that summarizes daily tasks, deadlines, habits, study sessions, project and goal progress, and a finance snapshot.',
        workflow: 'Tasks, projects, goals, study sessions, habits and transactions are recorded in their own modules and surfaced together on the dashboard for daily and weekly review.',
        features: [
            'Dashboard: personalized overview, daily tasks, deadlines, habit and study summaries, project and goal progress, finance snapshot',
            'Tasks: create, edit and complete tasks with priority, category, due dates and project associations',
            'Projects: organize projects, progress, milestones, deadlines and linked tasks',
            'Goals: target dates, progress and milestone tracking',
            'Study: subjects, topics, study sessions and weekly statistics',
            'Finance: income and expense tracking, monthly summaries, spending categories and savings goals',
            'Habits: daily check-ins, weekly targets, current and best streaks',
            'Calendar and Notes: unified agenda and categorized, searchable personal notes'
        ],
        technologies: [
            { label: 'React 19', id: 'react' }, { label: 'Vite' }, { label: 'Tailwind CSS' },
            { label: 'Node.js', id: 'nodejs' }, { label: 'Express 5', id: 'express' }, { label: 'Prisma' },
            { label: 'SQLite', id: 'sql' }, { label: 'PostgreSQL', id: 'sql' }, { label: 'Zod' }, { label: 'Recharts' }
        ],
        images: [{ src: 'Screenshot 2026-12-26 141120.png', alt: 'LifeOS personal workspace dashboard' }],
        live: 'https://lifeos-1-5yua.onrender.com/',
        github: 'https://github.com/mohanapriyan732/LifeOS',
        contribution: 'Designed, built and deployed independently as a full-stack personal productivity application.'
    },
    playverse: {
        title: 'PLAYVERSE',
        category: 'Personal Entertainment & Gaming Command Centre',
        cardTitle: 'Your games. Your universe.',
        short: 'A personal entertainment command centre combining gaming, anime and manga collections with immersive interactive 3D galaxies.',
        overview: 'PLAYVERSE is a personal entertainment dashboard that brings gaming, anime and manga collections into one interactive digital universe. It goes beyond ordinary collection tracking by presenting entertainment libraries through immersive 3D galaxy experiences.',
        problem: 'Games, anime and manga collections, personal ratings, progress and related news typically live in disconnected places.',
        solution: 'PLAYVERSE unifies collection management with interactive 3D visualizations: games and anime become planets arranged in genre-based orbital systems, with status shown through distinct orbit systems and detailed archive panels.',
        workflow: 'Entries are added and managed in the game, anime and manga collections, then explored through the 3D game and anime universes, while the news feed surfaces updates related to the library with source attribution.',
        features: [
            'Home Dashboard: combined games and anime overview, collection statistics, recent activity and personalized entertainment information',
            'Game Collection: manage games, completion status, ratings, notes, metadata and artwork',
            'Anime and Manga Collection: separate tracking, watch and reading progress, ratings, notes and statistics',
            'Interactive 3D Universe: games as planets, genre-based orbital systems, interactive camera and selection, status-based orbits and detail panels',
            'Anime Universe: separate interactive anime galaxy with genre-based solar systems and status-based orbital visualization',
            'Gaming News: aggregated updates related to the library, search, filtering, source attribution and original article links',
            'Detailed Archives: artwork, descriptions, developer and publisher information, screenshots and trailers where available, and personal progress records'
        ],
        technologies: [
            { label: 'React 19', id: 'react' }, { label: 'TypeScript' }, { label: 'Vite' },
            { label: 'React Router' }, { label: 'TanStack Query' }, { label: 'Tailwind CSS' },
            { label: 'Three.js' }, { label: 'React Three Fiber' }, { label: 'Drei' },
            { label: 'Fastify' }, { label: 'PostgreSQL / PGlite', id: 'sql' }, { label: 'Drizzle ORM' },
            { label: 'Steam Store API' }, { label: 'RSS news aggregation' }
        ],
        images: [{ src: 'Screenshot 2026-12-26 140803.png', alt: 'PLAYVERSE entertainment command centre interface' }],
        live: 'https://playverse-eosin.vercel.app/',
        github: 'https://github.com/mohanapriyan732/Playverse',
        contribution: 'Designed, built and deployed independently — 3D universes, collections, backend and news aggregation.'
    }
};

/* Ordered showcase data for the six-project 3D exhibition. */
const projectOrder = ['pdf', 'nancy', 'fraudshield', 'noevanta', 'lifeos', 'playverse'];
const projectExhibition = projectOrder.map((id, index) => {
    const p = projectCaseStudies[id];
    return {
        id,
        number: String(index + 1).padStart(2, '0'),
        category: p.category,
        title: p.cardTitle || p.title,
        fullTitle: p.title,
        short: p.short || p.overview.split('. ')[0] + '.',
        image: p.images[0],
        technologies: p.technologies.slice(0, 5).map((t) => t.label),
        extraTech: Math.max(0, p.technologies.length - 5),
        live: p.live,
        github: p.github
    };
});

const projectDialog = document.getElementById('project-dialog');
const projectDialogBody = document.querySelector('.project-dialog-body');
const dialogImage = document.getElementById('dialog-image');
const dialogTechnologies = document.getElementById('dialog-technologies');
const dialogSections = document.getElementById('dialog-sections');
let currentProject = null;
let currentImageIndex = 0;
let dialogCloseTimer = 0;
let pendingTechnologyId = null;

function lockProjectPageScroll() {
    const root = document.documentElement;
    const scrollbarWidth = window.innerWidth - root.clientWidth;
    root.style.setProperty('--project-dialog-scrollbar-width', `${scrollbarWidth}px`);
    root.classList.add('project-dialog-open');
}

function unlockProjectPageScroll() {
    const root = document.documentElement;
    root.classList.remove('project-dialog-open');
    root.style.removeProperty('--project-dialog-scrollbar-width');
}

function renderProjectImage() {
    const images = currentProject.images;
    const image = images[currentImageIndex];
    dialogImage.src = image.src;
    dialogImage.alt = image.alt;
    dialogImage.hidden = false;
    document.getElementById('gallery-count').textContent = `${String(currentImageIndex + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}`;
    document.getElementById('gallery-previous').disabled = images.length < 2;
    document.getElementById('gallery-next').disabled = images.length < 2;
}

function openProjectCaseStudy(id) {
    const project = projectCaseStudies[id];
    if (!project) throw new Error(`Unknown project case study: ${id}`);
    currentProject = project;
    currentImageIndex = 0;

    document.getElementById('dialog-title').textContent = project.title;
    document.getElementById('dialog-category').textContent = project.category;
    document.getElementById('dialog-overview').textContent = project.overview;
    renderProjectImage();

    dialogSections.replaceChildren();
    [
        { title: 'The problem', body: project.problem },
        { title: 'The solution', body: project.solution },
        { title: 'How it works', body: project.workflow },
        { title: 'Key features', items: project.features },
        ...(project.limitations ? [{ title: 'Scope and limitations', body: project.limitations }] : []),
        ...(project.differentiator ? [{ title: 'Important differentiator', body: project.differentiator }] : []),
        ...(project.contribution ? [{ title: 'My contribution', body: project.contribution }] : [])
    ].forEach((sectionData) => {
        const section = document.createElement('section');
        const heading = document.createElement('h3');
        heading.textContent = sectionData.title;
        section.append(heading);
        if (sectionData.items) {
            const list = document.createElement('ul');
            sectionData.items.forEach((item) => {
                const listItem = document.createElement('li');
                listItem.textContent = item;
                list.append(listItem);
            });
            section.append(list);
        } else {
            const paragraph = document.createElement('p');
            paragraph.textContent = sectionData.body;
            section.append(paragraph);
        }
        dialogSections.append(section);
    });

    dialogTechnologies.replaceChildren();
    projectTechnologyIds = project.technologies.filter((technology) => technology.id).map((technology) => technology.id);
    project.technologies.forEach((technology) => {
        if (technology.id) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'case-tech-button';
            button.dataset.techOpen = technology.id;
            button.textContent = technology.label;
            dialogTechnologies.append(button);
        } else {
            const tag = document.createElement('span');
            tag.className = 'tech-tags';
            tag.textContent = technology.label;
            dialogTechnologies.append(tag);
        }
    });

    document.getElementById('dialog-live').href = project.live;
    document.getElementById('dialog-github').href = project.github;
    if (techSceneInitialized) layoutTechnologyScene();
    lockProjectPageScroll();
    if (typeof projectDialog.showModal === 'function') {
        projectDialog.showModal();
    } else {
        projectDialog.setAttribute('open', '');
    }
    projectDialogBody.scrollTop = 0;
    document.getElementById('dialog-close').focus();
}

function closeProjectCaseStudy() {
    if (!projectDialog.open || projectDialog.classList.contains('is-closing')) return;
    if (prefersReducedMotion) {
        projectDialog.close();
        return;
    }
    projectDialog.classList.add('is-closing');
    dialogCloseTimer = window.setTimeout(() => {
        if (projectDialog.open) projectDialog.close();
    }, 190);
}

document.querySelectorAll('[data-project-open]').forEach((button) => {
    button.addEventListener('click', () => openProjectCaseStudy(button.dataset.projectOpen));
});

document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('click', (event) => {
        if (event.target.closest('a, button')) return;
        openProjectCaseStudy(card.dataset.projectId);
    });
});

document.getElementById('dialog-close').addEventListener('click', closeProjectCaseStudy);
projectDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeProjectCaseStudy();
});
projectDialog.addEventListener('close', () => {
    clearTimeout(dialogCloseTimer);
    projectDialog.classList.remove('is-closing');
    unlockProjectPageScroll();
    projectTechnologyIds = [];
    if (techSceneInitialized) layoutTechnologyScene();
    if (pendingTechnologyId) {
        const technologyId = pendingTechnologyId;
        pendingTechnologyId = null;
        if (window.portfolioFlow?.focusTech) {
            window.portfolioFlow.focusTech(technologyId);
        } else {
            document.getElementById('skills')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            window.selectPortfolioTech?.(technologyId);
        }
    }
});

document.getElementById('gallery-previous').addEventListener('click', () => {
    if (!currentProject || currentProject.images.length < 2) return;
    currentImageIndex = (currentImageIndex - 1 + currentProject.images.length) % currentProject.images.length;
    renderProjectImage();
});

document.getElementById('gallery-next').addEventListener('click', () => {
    if (!currentProject || currentProject.images.length < 2) return;
    currentImageIndex = (currentImageIndex + 1) % currentProject.images.length;
    renderProjectImage();
});

dialogTechnologies.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tech-open]');
    if (!button) return;
    pendingTechnologyId = button.dataset.techOpen;
    closeProjectCaseStudy();
});
