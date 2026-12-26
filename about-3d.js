import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

(() => {
    const segment = document.querySelector('#about-journey-3d');
    const frame = segment?.querySelector('.sh-frame');
    const canvasHost = segment?.querySelector('.ab3d-canvas-host');
    if (!segment || !frame || !canvasHost) return;

    const calm = /[?&]still/.test(location.search) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) {
        segment.closest('.stone-house')?.classList.add('sh-calm-about');
    }

    /* ---------- Detect software WebGL (cost scaling only — identical scene) ---------- */
    const isSoftwareGl = (() => {
        try {
            const probe = document.createElement('canvas');
            const gl = probe.getContext('webgl2') || probe.getContext('webgl');
            if (!gl) return true;
            const ext = gl.getExtension('WEBGL_debug_renderer_info');
            const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
            const gpu = String(gl.getParameter(param) || '');
            gl.getExtension('WEBGL_lose_context')?.loseContext();
            return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
            return true;
        }
    })();

    const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
    const smoothstep = (t) => {
        const c = clamp(t, 0, 1);
        return c * c * (3 - 2 * c);
    };

    /* ---------- Portfolio-grounded scene metadata (no invented claims) ---------- */
    const SCENES = [
        {
            id: 'identity',
            label: '01 Identity',
            center: 0.125,
            window: { enter: [0.0, 0.055], exit: [0.205, 0.255] },
            defaultInfo: {
                tag: 'Scene 01 · Interactive Astrolabe',
                title: 'Mohanapriyan — CSE (AI & Data Science)',
                body: 'Drag to rotate the portrait armillary or click any orbiting beacon to inspect focus areas.',
                action: { label: 'About summary →', section: 'about' },
            },
        },
        {
            id: 'academic',
            label: '02 Academic',
            center: 0.375,
            window: { enter: [0.255, 0.315], exit: [0.455, 0.505] },
            defaultInfo: {
                tag: 'Scene 02 · Knowledge Helix',
                title: 'NIAT / Takshasila Foundations',
                body: 'Scroll raises the spiral strata. Click any gold node to inspect core coursework topics.',
                action: { label: 'View Education →', section: 'education' },
            },
        },
        {
            id: 'interests',
            label: '03 Interests',
            center: 0.625,
            window: { enter: [0.505, 0.565], exit: [0.705, 0.755] },
            defaultInfo: {
                tag: 'Scene 03 · Triad Constellation',
                title: 'AI, Programming & Full-Stack Systems',
                body: 'Click any of the three 3D clusters—AI & RAG, Full-Stack, or Programming—to explore.',
                action: { label: 'Open Tech Universe →', tech: 'rag' },
            },
        },
        {
            id: 'approach',
            label: '04 Approach',
            center: 0.875,
            window: { enter: [0.755, 0.815] },
            defaultInfo: {
                tag: 'Scene 04 · Modular Blueprint Engine',
                title: 'Understand → Prototype → Ship',
                body: 'Scroll assembles the four layers into working software. Use Explode / Assemble to inspect.',
                action: { label: 'Explore Projects →', section: 'projects' },
            },
        },
    ];

    /* ---------- DOM References ---------- */
    const beats = [...frame.querySelectorAll('.sh-beat')];
    const beatRows = beats.map((b) => [...b.querySelectorAll('.sh-zi')]);
    const indexButtons = [...frame.querySelectorAll('.ab3d-dock-tab')];
    const progressFill = frame.querySelector('.ab3d-progress-fill');
    const cue = frame.querySelector('.sh-scroll-cue');
    const handover = frame.querySelector('.sh-handover');
    const inspectorTag = frame.querySelector('.ab3d-info-tag');
    const inspectorTitle = frame.querySelector('.ab3d-info-title');
    const inspectorBody = frame.querySelector('.ab3d-info-body');
    const inspectorLink = frame.querySelector('.ab3d-info-link');
    const dockEl = frame.querySelector('.ab3d-dock');
    const dockToggleBtn = frame.querySelector('.ab3d-dock-toggle');
    const explodeBtn = frame.querySelector('.ab3d-explode-btn');
    const resetBtn = frame.querySelector('.ab3d-reset-btn');
    const fallbackEl = frame.querySelector('.ab3d-fallback');

    let currentInspectorAction = null;
    if (inspectorLink) {
        inspectorLink.addEventListener('click', () => {
            const act = currentInspectorAction;
            if (!act || !window.portfolioFlow) return;
            if (act.tech) window.portfolioFlow.focusTech(act.tech);
            else if (act.project) window.portfolioFlow.focusProject(act.project);
            else if (act.section) window.portfolioFlow.goToSection(act.section);
        });
    }

    /* ---------- Helper to update DOM only on value change ---------- */
    const domCache = new WeakMap();
    const writeStyle = (el, prop, value) => {
        if (!el) return;
        let bag = domCache.get(el);
        if (!bag) domCache.set(el, (bag = {}));
        if (bag[prop] === value) return;
        bag[prop] = value;
        el.style.setProperty(prop, value);
    };

    const setInspector = (info) => {
        if (!info) return;
        if (inspectorTag) inspectorTag.textContent = info.tag;
        if (inspectorTitle) inspectorTitle.textContent = info.title;
        if (inspectorBody) inspectorBody.textContent = info.body;
        if (inspectorLink) {
            currentInspectorAction = info.action || SCENES[activeSceneIdx]?.defaultInfo?.action || null;
            if (currentInspectorAction) {
                inspectorLink.textContent = currentInspectorAction.label;
                inspectorLink.hidden = false;
            } else {
                inspectorLink.hidden = true;
            }
        }
    };

    /* ---------- WebGL Initialization ---------- */
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            antialias: !isSoftwareGl,
            powerPreference: 'high-performance',
            alpha: false,
        });
    } catch {
        if (fallbackEl) fallbackEl.hidden = false;
        updateDOM(0.125, 0);
        return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'ab3d-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    canvasHost.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

    const scene = new THREE.Scene();
    const BG_HEX = 0xfaf8f3;
    const FOG_HEX = 0xf5efe3;
    scene.background = new THREE.Color(BG_HEX);
    scene.fog = new THREE.FogExp2(FOG_HEX, 0.026);

    const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 140);

    // Procedural Studio Environment Map (RoomEnvironment) on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    /* ---------- Warm/Cool Studio Lighting Rig ---------- */
    const hemiLight = new THREE.HemisphereLight(0xf2f4fa, 0xd8c8a9, 1.0);
    hemiLight.position.set(0, 22, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e2, 2.25);
    keyLight.position.set(11, 16, 12);
    if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 2;
        keyLight.shadow.camera.far = 70;
        keyLight.shadow.camera.left = -16;
        keyLight.shadow.camera.right = 16;
        keyLight.shadow.camera.top = 16;
        keyLight.shadow.camera.bottom = -16;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe5c47b, 1.05);
    rimLight.position.set(-14, 7, -10);
    scene.add(rimLight);

    /* ---------- Procedural Canvas Textures ---------- */
    const disposableTextures = [];
    const trackTex = (tex) => {
        disposableTextures.push(tex);
        return tex;
    };

    const createBrushedMetalMap = () => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#999999';
        g.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y++) {
            const lum = 135 + Math.floor(Math.sin(y * 0.7) * 14 + (Math.random() - 0.5) * 28);
            g.fillStyle = `rgb(${lum},${lum},${lum})`;
            g.fillRect(0, y, 256, 1);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 2);
        tex.anisotropy = maxAnisotropy;
        return trackTex(tex);
    };

    const createContactShadowTexture = () => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const g = c.getContext('2d');
        const grad = g.createRadialGradient(128, 128, 8, 128, 128, 124);
        grad.addColorStop(0, 'rgba(92, 70, 34, 0.34)');
        grad.addColorStop(0.42, 'rgba(112, 86, 46, 0.16)');
        grad.addColorStop(0.76, 'rgba(130, 106, 66, 0.05)');
        grad.addColorStop(1, 'rgba(250, 248, 243, 0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, 256, 256);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return trackTex(tex);
    };

    const createCompassDialTexture = () => {
        const size = 1024;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const g = c.getContext('2d');
        const cx = size / 2;
        const cy = size / 2;

        g.clearRect(0, 0, size, size);

        // Subtle outer tinted ring fill
        const bg = g.createRadialGradient(cx, cy, size * 0.08, cx, cy, size * 0.49);
        bg.addColorStop(0, 'rgba(241, 233, 217, 0.48)');
        bg.addColorStop(0.7, 'rgba(235, 224, 202, 0.18)');
        bg.addColorStop(1, 'rgba(250, 248, 243, 0)');
        g.fillStyle = bg;
        g.beginPath();
        g.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
        g.fill();

        // Concentric engraved brass rings
        [0.18, 0.28, 0.38, 0.45, 0.475].forEach((r, idx) => {
            g.strokeStyle = idx % 2 === 0 ? 'rgba(184, 146, 74, 0.52)' : 'rgba(141, 107, 45, 0.26)';
            g.lineWidth = idx === 4 ? 3 : 1.5;
            g.beginPath();
            g.arc(cx, cy, size * r, 0, Math.PI * 2);
            g.stroke();
        });

        // Degree ticks
        for (let i = 0; i < 72; i++) {
            const ang = (i / 72) * Math.PI * 2;
            const major = i % 6 === 0;
            const r0 = size * (major ? 0.415 : 0.435);
            const r1 = size * 0.45;
            g.strokeStyle = major ? 'rgba(141, 107, 45, 0.58)' : 'rgba(184, 146, 74, 0.34)';
            g.lineWidth = major ? 2.5 : 1.2;
            g.beginPath();
            g.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
            g.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
            g.stroke();
        }

        // Crosshair axes
        g.strokeStyle = 'rgba(184, 146, 74, 0.24)';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(cx - size * 0.45, cy);
        g.lineTo(cx + size * 0.45, cy);
        g.moveTo(cx, cy - size * 0.45);
        g.lineTo(cx, cy + size * 0.45);
        g.stroke();

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAnisotropy;
        return trackTex(tex);
    };

    const createMonogramTexture = () => {
        const size = 512;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const g = c.getContext('2d');
        const cx = size / 2;
        const cy = size / 2;

        const bg = g.createRadialGradient(cx, cy - 30, 30, cx, cy, size * 0.52);
        bg.addColorStop(0, '#fffdf9');
        bg.addColorStop(0.75, '#f4ecdc');
        bg.addColorStop(1, '#e6d5b2');
        g.fillStyle = bg;
        g.fillRect(0, 0, size, size);

        g.strokeStyle = '#b8924a';
        g.lineWidth = 6;
        g.beginPath();
        g.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
        g.stroke();

        g.strokeStyle = 'rgba(141, 107, 45, 0.45)';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(cx, cy, size * 0.37, 0, Math.PI * 2);
        g.stroke();

        g.fillStyle = '#8d6b2d';
        g.font = '600 220px "Cormorant Garamond", Georgia, serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('M', cx, cy + 12);

        g.fillStyle = '#5d5549';
        g.font = '600 20px Inter, sans-serif';
        g.fillText('AI & DATA SCIENCE', cx, cy + 124);

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAnisotropy;
        return trackTex(tex);
    };

    const createBlueprintTexture = (mode = 'grid') => {
        const size = 512;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const g = c.getContext('2d');

        g.fillStyle = mode === 'rag' ? '#f7f2e7' : '#fffdf8';
        g.fillRect(0, 0, size, size);

        const step = 32;
        g.strokeStyle = mode === 'rag' ? 'rgba(141, 107, 45, 0.22)' : 'rgba(184, 146, 74, 0.25)';
        g.lineWidth = 1;
        for (let i = 0; i <= size; i += step) {
            g.beginPath();
            g.moveTo(i, 0);
            g.lineTo(i, size);
            g.stroke();
            g.beginPath();
            g.moveTo(0, i);
            g.lineTo(size, i);
            g.stroke();
        }

        // Major border
        g.strokeStyle = 'rgba(141, 107, 45, 0.58)';
        g.lineWidth = 4;
        g.strokeRect(18, 18, size - 36, size - 36);

        if (mode === 'rag') {
            // Vector retrieval nodes & connections
            const pts = [
                [90, 120], [185, 88], [260, 165], [140, 240],
                [350, 120], [410, 210], [295, 290], [175, 360],
                [375, 365], [265, 420], [105, 415],
            ];
            g.strokeStyle = 'rgba(184, 146, 74, 0.5)';
            g.lineWidth = 2;
            for (let i = 0; i < pts.length - 1; i++) {
                g.beginPath();
                g.moveTo(pts[i][0], pts[i][1]);
                g.lineTo(pts[i + 1][0], pts[i + 1][1]);
                g.stroke();
            }
            pts.forEach(([x, y], idx) => {
                g.fillStyle = idx % 3 === 0 ? '#8d6b2d' : '#c9a45c';
                g.beginPath();
                g.arc(x, y, idx % 3 === 0 ? 10 : 6, 0, Math.PI * 2);
                g.fill();
            });
        } else {
            // Architectural crosshair & structural corners
            g.strokeStyle = 'rgba(141, 107, 45, 0.38)';
            g.lineWidth = 2;
            g.beginPath();
            g.arc(size / 2, size / 2, 120, 0, Math.PI * 2);
            g.stroke();
            g.beginPath();
            g.arc(size / 2, size / 2, 64, 0, Math.PI * 2);
            g.stroke();
            [[60, 60], [size - 60, 60], [60, size - 60], [size - 60, size - 60]].forEach(([x, y]) => {
                g.fillStyle = '#b8924a';
                g.beginPath();
                g.arc(x, y, 8, 0, Math.PI * 2);
                g.fill();
            });
        }

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAnisotropy;
        return trackTex(tex);
    };

    const brushedRoughTex = createBrushedMetalMap();
    const contactShadowTex = createContactShadowTexture();
    const compassTex = createCompassDialTexture();
    const monogramTex = createMonogramTexture();
    const blueprintGridTex = createBlueprintTexture('grid');
    const ragGridTex = createBlueprintTexture('rag');

    /* ---------- Shared PBR Material Library ---------- */
    const mats = {
        gold: new THREE.MeshPhysicalMaterial({
            color: 0xc8a359,
            metalness: 0.92,
            roughness: 0.22,
            roughnessMap: brushedRoughTex,
            clearcoat: 0.25,
            clearcoatRoughness: 0.2,
        }),
        antiqueGold: new THREE.MeshStandardMaterial({
            color: 0x9b7734,
            metalness: 0.86,
            roughness: 0.34,
            roughnessMap: brushedRoughTex,
        }),
        ivory: new THREE.MeshPhysicalMaterial({
            color: 0xf7f3eb,
            metalness: 0.04,
            roughness: 0.48,
            clearcoat: 0.35,
            clearcoatRoughness: 0.32,
        }),
        warmStone: new THREE.MeshStandardMaterial({
            color: 0xeae1d0,
            metalness: 0.02,
            roughness: 0.72,
        }),
        espresso: new THREE.MeshStandardMaterial({
            color: 0x26211b,
            metalness: 0.32,
            roughness: 0.44,
        }),
        crystal: new THREE.MeshPhysicalMaterial({
            color: 0xfffaf0,
            metalness: 0.05,
            roughness: 0.08,
            transmission: isSoftwareGl ? 0 : 0.78,
            thickness: 1.1,
            ior: 1.52,
            attenuationColor: new THREE.Color(0xead6aa),
            attenuationDistance: 4,
            transparent: true,
            opacity: isSoftwareGl ? 0.36 : 0.96,
            clearcoat: 1.0,
            clearcoatRoughness: 0.06,
            depthWrite: !isSoftwareGl,
        }),
        glassPlate: new THREE.MeshPhysicalMaterial({
            color: 0xfffdf8,
            metalness: 0.05,
            roughness: 0.14,
            transparent: true,
            opacity: 0.52,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            depthWrite: false,
        }),
        ragSlab: new THREE.MeshStandardMaterial({
            map: ragGridTex,
            metalness: 0.08,
            roughness: 0.38,
            transparent: true,
            opacity: 0.92,
        }),
        blueprintSlab: new THREE.MeshStandardMaterial({
            map: blueprintGridTex,
            metalness: 0.06,
            roughness: 0.46,
        }),
        floor: new THREE.MeshStandardMaterial({
            color: 0xf7f2e8,
            metalness: 0.02,
            roughness: 0.88,
        }),
        guideTrack: new THREE.MeshStandardMaterial({
            color: 0xb8924a,
            metalness: 0.85,
            roughness: 0.28,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
        }),
    };

    const createGlowMat = (baseHex = 0xc8a359) =>
        new THREE.MeshStandardMaterial({
            color: baseHex,
            metalness: 0.82,
            roughness: 0.22,
            emissive: new THREE.Color(0xb8924a),
            emissiveIntensity: 0.08,
        });

    /* ---------- Helper: Floor Compass & Contact Shadow ---------- */
    const FLOOR_Y = -2.35;
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), mats.floor);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, FLOOR_Y, -18);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const addStationBase = (group, radius = 3.1) => {
        const dial = new THREE.Mesh(
            new THREE.PlaneGeometry(radius * 2.2, radius * 2.2),
            new THREE.MeshBasicMaterial({
                map: compassTex,
                transparent: true,
                opacity: 0.88,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -1,
                polygonOffsetUnits: -1,
            })
        );
        dial.rotation.x = -Math.PI / 2;
        dial.position.y = FLOOR_Y + 0.015;
        group.add(dial);

        const shadow = new THREE.Mesh(
            new THREE.PlaneGeometry(radius * 1.65, radius * 1.65),
            new THREE.MeshBasicMaterial({
                map: contactShadowTex,
                transparent: true,
                opacity: 0.82,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -2,
                polygonOffsetUnits: -2,
            })
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = FLOOR_Y + 0.025;
        group.add(shadow);

        // Grounded stepped architectural plinth seated flush on floor
        const plinthLow = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.72, 0.2, 48), mats.warmStone);
        plinthLow.position.y = FLOOR_Y + 0.1;
        plinthLow.receiveShadow = true;
        plinthLow.castShadow = true;
        group.add(plinthLow);

        const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.028, 16, 72), mats.gold);
        plinthRing.rotation.x = Math.PI / 2;
        plinthRing.position.y = FLOOR_Y + 0.205;
        group.add(plinthRing);
    };

    /* ---------- Clickable Raycast Registry ---------- */
    const interactiveTargets = [];
    const registerInteractive = (mesh, info, sceneIdx, highlightMat) => {
        mesh.userData = { info, sceneIdx, highlightMat, baseEmissive: highlightMat?.emissiveIntensity ?? 0.08 };
        interactiveTargets.push(mesh);
    };

    /* ---------- Scene Station Coordinates (Offset right on desktop for typography) ---------- */
    const STATION_POS = [
        new THREE.Vector3(2.35, 0.0, 0),
        new THREE.Vector3(2.1, 0.0, -13.5),
        new THREE.Vector3(2.25, 0.0, -27.0),
        new THREE.Vector3(2.1, 0.0, -40.5),
    ];

    // Gold spline track linking all 4 stations along the gallery floor
    const trackCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(STATION_POS[0].x, FLOOR_Y + 0.04, STATION_POS[0].z + 1.8),
        new THREE.Vector3(STATION_POS[0].x + 0.6, FLOOR_Y + 0.04, -6.5),
        new THREE.Vector3(STATION_POS[1].x, FLOOR_Y + 0.04, STATION_POS[1].z),
        new THREE.Vector3(STATION_POS[1].x - 0.7, FLOOR_Y + 0.04, -20.2),
        new THREE.Vector3(STATION_POS[2].x, FLOOR_Y + 0.04, STATION_POS[2].z),
        new THREE.Vector3(STATION_POS[2].x + 0.5, FLOOR_Y + 0.04, -33.7),
        new THREE.Vector3(STATION_POS[3].x, FLOOR_Y + 0.04, STATION_POS[3].z),
    ]);
    const trackMesh = new THREE.Mesh(new THREE.TubeGeometry(trackCurve, 120, 0.025, 8, false), mats.guideTrack);
    scene.add(trackMesh);

    /* ========================================================================
       SCENE 1: IDENTITY ARMILLARY & PORTRAIT MEDALLION (z = 0)
       ======================================================================== */
    const s1Group = new THREE.Group();
    s1Group.position.copy(STATION_POS[0]);
    scene.add(s1Group);
    addStationBase(s1Group, 2.95);

    const s1Spin = new THREE.Group();
    s1Spin.position.y = 0.25;
    s1Group.add(s1Spin);

    // Pedestal stem connecting plinth top (FLOOR_Y + 0.2 = -2.15) cleanly up to the astrolabe cradle belly (-1.01)
    const s1Stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.26, 1.14, 32), mats.ivory);
    s1Stem.position.y = -1.58;
    s1Stem.castShadow = true;
    s1Group.add(s1Stem);

    const s1StemCollar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 12, 32), mats.gold);
    s1StemCollar.rotation.x = Math.PI / 2;
    s1StemCollar.position.y = -1.03;
    s1Group.add(s1StemCollar);

    const s1Cradle = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.042, 16, 64, Math.PI), mats.gold);
    s1Cradle.rotation.z = Math.PI;
    s1Cradle.position.y = 0.25;
    s1Cradle.castShadow = true;
    s1Group.add(s1Cradle);

    // Portrait Medallion Core (Lathe-profiled brass bezel)
    const bezelProfile = [
        new THREE.Vector2(0.95, -0.14),
        new THREE.Vector2(1.08, -0.1),
        new THREE.Vector2(1.13, 0),
        new THREE.Vector2(1.08, 0.1),
        new THREE.Vector2(0.95, 0.14),
        new THREE.Vector2(0.95, -0.14),
    ];
    const bezelGeo = new THREE.LatheGeometry(bezelProfile, 64);
    bezelGeo.rotateX(Math.PI / 2);
    const bezelMesh = new THREE.Mesh(bezelGeo, mats.gold);
    bezelMesh.castShadow = true;
    s1Spin.add(bezelMesh);

    const portraitMat = new THREE.MeshStandardMaterial({
        map: monogramTex,
        roughness: 0.36,
        metalness: 0.04,
    });
    const portraitFront = new THREE.Mesh(new THREE.CircleGeometry(0.97, 64), portraitMat);
    portraitFront.position.z = 0.075;
    s1Spin.add(portraitFront);

    // Load Mohanapriyan's real existing portrait gracefully
    const texLoader = new THREE.TextureLoader();
    texLoader.load('profilepic.jpeg', (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAnisotropy;
        // Center-crop square texture with slight upward framing for the portrait
        const img = tex.image;
        if (img && img.width && img.height) {
            const aspect = img.width / img.height;
            if (aspect > 1) {
                tex.repeat.set(1 / aspect, 1);
                tex.offset.set((1 - 1 / aspect) * 0.5, 0);
            } else {
                tex.repeat.set(1, aspect);
                tex.offset.set(0, Math.min(1 - aspect, (1 - aspect) * 0.65));
            }
        }
        portraitMat.map = tex;
        portraitMat.needsUpdate = true;
        requestRender();
    });

    const medallionBack = new THREE.Mesh(
        new THREE.CircleGeometry(0.97, 64),
        new THREE.MeshStandardMaterial({ map: monogramTex, roughness: 0.42, metalness: 0.08 })
    );
    medallionBack.rotation.y = Math.PI;
    medallionBack.position.z = -0.075;
    s1Spin.add(medallionBack);

    // Optical crystal protective glass dome layer
    const glassFace = new THREE.Mesh(new THREE.CircleGeometry(0.99, 64), mats.glassPlate);
    glassFace.position.z = 0.125;
    glassFace.renderOrder = 2;
    s1Spin.add(glassFace);

    // Three nested counter-rotating brushed-gold armillary rings
    const ring1 = new THREE.Group();
    const r1Mesh = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.032, 16, 96), mats.gold);
    r1Mesh.castShadow = true;
    ring1.add(r1Mesh);
    ring1.rotation.set(0.35, 0.25, 0);
    s1Spin.add(ring1);

    const ring2 = new THREE.Group();
    const r2Mesh = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.026, 16, 96), mats.antiqueGold);
    r2Mesh.castShadow = true;
    ring2.add(r2Mesh);
    ring2.rotation.set(-0.62, 0.48, 0.35);
    s1Spin.add(ring2);

    const ring3 = new THREE.Group();
    const r3Mesh = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.018, 12, 96), mats.gold);
    ring3.add(r3Mesh);
    ring3.rotation.set(Math.PI / 2 - 0.18, 0, 0.2);
    s1Spin.add(ring3);

    // Instanced tick markers on outer ring
    const tickGeo = new THREE.BoxGeometry(0.025, 0.11, 0.025);
    const tickInst = new THREE.InstancedMesh(tickGeo, mats.gold, 24);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * 2.26, Math.sin(a) * 2.26, 0);
        dummy.rotation.set(0, 0, a + Math.PI / 2);
        dummy.scale.setScalar(i % 6 === 0 ? 1.5 : 0.8);
        dummy.updateMatrix();
        tickInst.setMatrixAt(i, dummy.matrix);
    }
    tickInst.computeBoundingSphere();
    ring3.add(tickInst);

    // 4 interactive orbiting beacons representing Mohanapriyan's real identity facets
    const s1Beacons = [
        {
            ring: ring1, angle: 0.4, radius: 1.48,
            info: { tag: 'Identity · Focus', title: 'Generative AI & LLMs', body: 'Building practical AI-powered applications with LangChain, RAG, LangGraph, and Gemini API.' },
        },
        {
            ring: ring1, angle: 3.55, radius: 1.48,
            info: { tag: 'Identity · Engineering', title: 'Full-Stack Development', body: 'End-to-end web products combining React interfaces with Node.js, Express.js, Flask, and MongoDB.' },
        },
        {
            ring: ring2, angle: 1.6, radius: 1.88,
            info: { tag: 'Identity · Education', title: 'NIAT / Takshasila', body: 'Computer Science and Engineering student specializing in Artificial Intelligence and Data Science.' },
        },
        {
            ring: ring2, angle: 4.75, radius: 1.88,
            info: { tag: 'Identity · Approach', title: 'Learning by Building', body: 'Turning real ideas into working software products while staying curious about emerging tools.' },
        },
    ];
    s1Beacons.forEach((b) => {
        const nodeGroup = new THREE.Group();
        const glowMat = createGlowMat(0xd4b06a);
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), glowMat);
        core.castShadow = true;
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.018, 12, 24), mats.ivory);
        collar.rotation.x = Math.PI / 2;
        nodeGroup.add(core, collar);
        nodeGroup.position.set(Math.cos(b.angle) * b.radius, Math.sin(b.angle) * b.radius, 0);
        b.ring.add(nodeGroup);
        registerInteractive(core, b.info, 0, glowMat);
    });

    /* ========================================================================
       SCENE 2: ACADEMIC JOURNEY — KNOWLEDGE HELIX (z = -13.5)
       ======================================================================== */
    const s2Group = new THREE.Group();
    s2Group.position.copy(STATION_POS[1]);
    scene.add(s2Group);
    addStationBase(s2Group, 2.85);

    const s2Spin = new THREE.Group();
    s2Group.add(s2Spin);

    // Central crystal spine
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 4.15, 24), mats.crystal);
    spine.position.y = FLOOR_Y + 2.25;
    s2Spin.add(spine);

    const spineCap = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), mats.gold);
    spineCap.position.y = FLOOR_Y + 4.48;
    spineCap.castShadow = true;
    s2Spin.add(spineCap);

    // Twin rising champagne-gold helical ribbons
    const helixPtsA = [];
    const helixPtsB = [];
    for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        const ang = t * Math.PI * 3.6;
        const y = FLOOR_Y + 0.35 + t * 3.9;
        const r = 1.25 - 0.18 * Math.sin(t * Math.PI);
        helixPtsA.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
        helixPtsB.push(new THREE.Vector3(Math.cos(ang + Math.PI) * r, y, Math.sin(ang + Math.PI) * r));
    }
    const ribbonA = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPtsA), 96, 0.042, 10, false), mats.gold);
    const ribbonB = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPtsB), 96, 0.036, 10, false), mats.antiqueGold);
    ribbonA.castShadow = true;
    ribbonB.castShadow = true;
    s2Spin.add(ribbonA, ribbonB);

    // 14 spiralling ivory & brass architectural strata bars
    const s2Strata = [];
    const barGeo = new THREE.BoxGeometry(2.35, 0.11, 0.26);
    for (let i = 0; i < 14; i++) {
        const t = i / 13;
        const barGroup = new THREE.Group();
        const barMat = i % 3 === 0 ? mats.gold : i % 2 === 0 ? mats.ivory : mats.warmStone;
        const bar = new THREE.Mesh(barGeo, barMat);
        bar.castShadow = true;
        bar.receiveShadow = true;
        barGroup.add(bar);
        // End-cap brass beads
        const capL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), mats.gold);
        capL.position.x = -1.18;
        const capR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), mats.gold);
        capR.position.x = 1.18;
        barGroup.add(capL, capR);

        const baseY = FLOOR_Y + 0.45 + t * 3.7;
        const baseRotY = t * Math.PI * 3.6;
        barGroup.position.y = baseY;
        barGroup.rotation.y = baseRotY;
        s2Spin.add(barGroup);
        s2Strata.push({ group: barGroup, baseY, baseRotY, t });
    }

    // 5 interactive knowledge nodes around the helix
    const s2NodesData = [
        { t: 0.12, ang: 0.5, info: { tag: 'Coursework · Core', title: 'Python & C++ Programming', body: 'Strong programming fundamentals, problem-solving, and structured thinking.' } },
        { t: 0.32, ang: 2.1, info: { tag: 'Coursework · Logic', title: 'Data Structures & Algorithms', body: 'Building efficient solutions and algorithmic foundations in C++ and Python.' } },
        { t: 0.52, ang: 3.7, info: { tag: 'Coursework · Web', title: 'HTML, CSS, JavaScript & React', body: 'Interactive frontend engineering paired with Node.js, Express.js, and Flask backends.' } },
        { t: 0.72, ang: 5.0, info: { tag: 'Coursework · Data', title: 'SQL, MongoDB & ChromaDB', body: 'Relational databases, document stores, and vector retrieval foundations.' } },
        { t: 0.90, ang: 1.3, info: { tag: 'Specialization · AI', title: 'AI, Generative AI, LangChain & RAG', body: 'Applying language models and retrieval pipelines to build real, useful software.' } },
    ];
    s2NodesData.forEach((n) => {
        const y = FLOOR_Y + 0.5 + n.t * 3.6;
        const r = 1.72;
        const glowMat = createGlowMat(0xcfa95e);
        const orb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), glowMat);
        orb.position.set(Math.cos(n.ang) * r, y, Math.sin(n.ang) * r);
        orb.castShadow = true;
        s2Spin.add(orb);

        const strutCurve = new THREE.LineCurve3(
            new THREE.Vector3(0, y, 0),
            orb.position.clone()
        );
        const strut = new THREE.Mesh(new THREE.TubeGeometry(strutCurve, 2, 0.015, 6, false), mats.antiqueGold);
        s2Spin.add(strut);
        registerInteractive(orb, n.info, 1, glowMat);
    });

    /* ========================================================================
       SCENE 3: INTERESTS — TRIAD CONSTELLATION (z = -27.0)
       ======================================================================== */
    const s3Group = new THREE.Group();
    s3Group.position.copy(STATION_POS[2]);
    scene.add(s3Group);
    addStationBase(s3Group, 3.15);

    const s3Spin = new THREE.Group();
    s3Spin.position.y = 0.28;
    s3Group.add(s3Spin);

    // Tapered brass support column grounding the kinetic gimbal on the plinth
    const s3Stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 1.48, 24), mats.antiqueGold);
    s3Stem.position.y = -1.41;
    s3Stem.castShadow = true;
    s3Group.add(s3Stem);

    const s3Cup = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.08, 0.14, 24), mats.gold);
    s3Cup.position.y = -0.68;
    s3Group.add(s3Cup);

    // Central luminous core crystal + gimbal cage
    const s3Core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 0), mats.crystal);
    s3Spin.add(s3Core);

    const s3Cage = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.95, 0),
        new THREE.MeshStandardMaterial({ color: 0xb8924a, metalness: 0.9, roughness: 0.25, wireframe: true })
    );
    s3Spin.add(s3Cage);

    const s3OrbitRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.022, 12, 96), mats.gold);
    s3OrbitRing.rotation.x = Math.PI / 2 - 0.14;
    s3Spin.add(s3OrbitRing);

    // Cluster A — AI & Generative AI (Layered Retrieval Slabs)
    const clusterAI = new THREE.Group();
    clusterAI.position.set(2.15, 0.45, 0.25);
    const aiGlow = createGlowMat(0xd1ab61);
    for (let i = 0; i < 3; i++) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.055, 0.86), i === 1 ? mats.ragSlab : mats.glassPlate);
        slab.position.y = (i - 1) * 0.34;
        slab.rotation.y = (i - 1) * 0.08;
        slab.castShadow = true;
        clusterAI.add(slab);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.02, 0.9), i === 1 ? aiGlow : mats.gold);
        trim.position.y = slab.position.y - 0.032;
        clusterAI.add(trim);
    }
    const aiHit = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.15, 1.15), new THREE.MeshBasicMaterial({ visible: false }));
    clusterAI.add(aiHit);
    s3Spin.add(clusterAI);
    registerInteractive(
        aiHit,
        {
            tag: 'Interest · AI & GenAI',
            title: 'LLMs, RAG, LangChain & LangGraph',
            body: 'Designing retrieval-augmented applications, Gemini API integrations, and practical AI workflows.',
        },
        2,
        aiGlow
    );

    // Cluster B — Full-Stack Development (Cantilevered Architectural Frames)
    const clusterFS = new THREE.Group();
    clusterFS.position.set(-1.35, -0.15, 1.72);
    const fsGlow = createGlowMat(0xc59f55);
    for (let i = 0; i < 3; i++) {
        const w = 1.05 - i * 0.14;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, 0.82), i === 1 ? mats.ivory : mats.warmStone);
        deck.position.set(i * 0.12, (i - 1) * 0.36, 0);
        deck.castShadow = true;
        clusterFS.add(deck);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.03, 0.04), i === 2 ? fsGlow : mats.gold);
        rail.position.set(i * 0.12, deck.position.y + 0.085, 0.42);
        clusterFS.add(rail);
    }
    const fsHit = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.25, 1.1), new THREE.MeshBasicMaterial({ visible: false }));
    clusterFS.add(fsHit);
    s3Spin.add(clusterFS);
    registerInteractive(
        fsHit,
        {
            tag: 'Interest · Full-Stack',
            title: 'React, Node.js, Express, Flask & DBs',
            body: 'Connecting clean, responsive interfaces with reliable APIs, SQL, MongoDB, and ChromaDB.',
        },
        2,
        fsGlow
    );

    // Cluster C — Programming Foundations (Extruded Beveled Monolith Brackets)
    const clusterCode = new THREE.Group();
    clusterCode.position.set(-1.05, 0.52, -1.78);
    const codeGlow = createGlowMat(0xb8924a);
    const bracketShape = new THREE.Shape();
    bracketShape.moveTo(-0.35, -0.45);
    bracketShape.lineTo(0.25, -0.45);
    bracketShape.lineTo(0.25, -0.25);
    bracketShape.lineTo(-0.12, -0.25);
    bracketShape.lineTo(-0.12, 0.25);
    bracketShape.lineTo(0.25, 0.25);
    bracketShape.lineTo(0.25, 0.45);
    bracketShape.lineTo(-0.35, 0.45);
    bracketShape.closePath();
    const bracketGeo = new THREE.ExtrudeGeometry(bracketShape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 2,
    });
    bracketGeo.center();
    const bracketL = new THREE.Mesh(bracketGeo, codeGlow);
    bracketL.position.x = -0.32;
    bracketL.castShadow = true;
    const bracketR = new THREE.Mesh(bracketGeo, mats.ivory);
    bracketR.rotation.y = Math.PI;
    bracketR.position.x = 0.32;
    bracketR.castShadow = true;
    clusterCode.add(bracketL, bracketR);
    const codeHit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
    clusterCode.add(codeHit);
    s3Spin.add(clusterCode);
    registerInteractive(
        codeHit,
        {
            tag: 'Interest · Programming',
            title: 'Python, C++ & JavaScript',
            body: 'Clean structure, data structures, problem-solving, and rapid prototyping across languages.',
        },
        2,
        codeGlow
    );

    // Signal arcs connecting central core to each of the 3 clusters + moving gold pulses
    const signalPulses = [];
    [clusterAI, clusterFS, clusterCode].forEach((cl, idx) => {
        const start = new THREE.Vector3(0, 0, 0);
        const mid = cl.position.clone().multiplyScalar(0.55).add(new THREE.Vector3(0, 0.55, 0));
        const end = cl.position.clone();
        const curve = new THREE.CatmullRomCurve3([start, mid, end]);
        const arc = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.016, 8, false), mats.antiqueGold);
        s3Spin.add(arc);
        const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), mats.gold);
        s3Spin.add(pulse);
        signalPulses.push({ curve, mesh: pulse, offset: idx * 0.33 });
    });

    /* ========================================================================
       SCENE 4: APPROACH — ASSEMBLING MODULAR BLUEPRINT ENGINE (z = -40.5)
       ======================================================================== */
    const s4Group = new THREE.Group();
    s4Group.position.copy(STATION_POS[3]);
    scene.add(s4Group);
    addStationBase(s4Group, 3.05);

    const s4Spin = new THREE.Group();
    s4Spin.position.y = -0.35;
    s4Group.add(s4Spin);

    const s4Layers = [];

    // Layer 0: Foundation Blueprint Slab (Understand the Problem)
    const l0 = new THREE.Group();
    const l0Slab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 2.6), mats.blueprintSlab);
    l0Slab.castShadow = true;
    l0Slab.receiveShadow = true;
    const l0Trim = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.06, 2.68), mats.gold);
    l0Trim.position.y = -0.1;
    l0.add(l0Slab, l0Trim);
    s4Spin.add(l0);
    const l0Glow = createGlowMat(0xc5a055);
    registerInteractive(
        l0Slab,
        { tag: 'Step 01 · Foundation', title: 'Understand the Problem', body: 'Start with a real user need, break it down clearly, and map what actually helps.' },
        3,
        l0Glow
    );
    s4Layers.push({ group: l0, assembledY: -1.67, explodeOffset: 0 });

    // Layer 1: Corner Columns & Logic Core (Choose Useful Tools)
    const l1 = new THREE.Group();
    [[-0.98, -0.98], [0.98, -0.98], [-0.98, 0.98], [0.98, 0.98]].forEach(([x, z]) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.35, 20), mats.ivory);
        col.position.set(x, 0, z);
        col.castShadow = true;
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 20), mats.gold);
        cap.position.set(x, 0.68, z);
        l1.add(col, cap);
    });
    const l1Core = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.86, 1.15), l0Glow);
    l1Core.castShadow = true;
    const l1CoreBand = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 1.22), mats.espresso);
    l1.add(l1Core, l1CoreBand);
    s4Spin.add(l1);
    registerInteractive(
        l1Core,
        { tag: 'Step 02 · Architecture', title: 'Choose Useful Tools', body: 'Combine Python, React, APIs, LLMs, and databases purposefully without bloat.' },
        3,
        l0Glow
    );
    s4Layers.push({ group: l1, assembledY: -0.875, explodeOffset: 0.92 });

    // Layer 2: Floating Glass Interface Deck (Prototype & Refine)
    const l2 = new THREE.Group();
    const l2Deck = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.14, 2.38), mats.glassPlate);
    l2Deck.renderOrder = 2;
    const l2FrameN = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.09, 0.09), mats.gold);
    l2FrameN.position.z = -1.2;
    const l2FrameS = l2FrameN.clone();
    l2FrameS.position.z = 1.2;
    const l2FrameE = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 2.46), mats.gold);
    l2FrameE.position.x = 1.2;
    const l2FrameW = l2FrameE.clone();
    l2FrameW.position.x = -1.2;
    l2.add(l2Deck, l2FrameN, l2FrameS, l2FrameE, l2FrameW);
    s4Spin.add(l2);
    s4Layers.push({ group: l2, assembledY: -0.085, explodeOffset: 1.95 });

    // Layer 3: Crown Prism & Golden Orbital Halo (Working Software)
    const l3 = new THREE.Group();
    const crownGlow = createGlowMat(0xd6b46f);
    const l3Prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), crownGlow);
    l3Prism.castShadow = true;
    const l3Halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.032, 16, 64), mats.gold);
    l3Halo.rotation.x = Math.PI / 2;
    const l3Base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 0.24, 4), mats.ivory);
    l3Base.rotation.y = Math.PI / 4;
    l3Base.position.y = -0.62;
    l3.add(l3Prism, l3Halo, l3Base);
    s4Spin.add(l3);
    registerInteractive(
        l3Prism,
        { tag: 'Step 03 · Outcome', title: 'Working, Accessible Software', body: 'Turning creative ideas into practical products that people can actually use and learn from.' },
        3,
        crownGlow
    );
    s4Layers.push({ group: l3, assembledY: 0.725, explodeOffset: 2.95 });

    /* ---------- Volumetric Ambient Champagne-Gold Dust Field (InstancedMesh) ---------- */
    const dustCount = 110;
    const dustInst = new THREE.InstancedMesh(
        new THREE.OctahedronGeometry(0.055, 0),
        new THREE.MeshStandardMaterial({ color: 0xd4b26a, metalness: 0.75, roughness: 0.35 }),
        dustCount
    );
    const dustSeeds = [];
    for (let i = 0; i < dustCount; i++) {
        dustSeeds.push({
            x: (Math.random() - 0.5) * 20 + 1.2,
            y: Math.random() * 7.5 - 1.8,
            z: 6 - Math.random() * 54,
            speed: 0.25 + Math.random() * 0.45,
            phase: Math.random() * Math.PI * 2,
            scale: 0.45 + Math.random() * 1.15,
        });
    }
    dustInst.frustumCulled = false;
    scene.add(dustInst);

    /* ---------- Cinematic Camera Flight Splines ---------- */
    const camPosCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.9, 1.35, 8.2),
        new THREE.Vector3(-0.6, 1.05, 6.2),   // Scene 1 focus
        new THREE.Vector3(-2.6, 2.1, -4.5),   // Sweeping transition 1→2
        new THREE.Vector3(-1.1, 0.95, -6.2),  // Scene 2 focus
        new THREE.Vector3(0.4, 2.35, -18.5),  // Arcing transition 2→3
        new THREE.Vector3(-1.3, 1.25, -19.2), // Scene 3 focus
        new THREE.Vector3(-2.5, 2.3, -32.2),  // Diving transition 3→4
        new THREE.Vector3(-1.05, 1.3, -32.6), // Scene 4 focus
        new THREE.Vector3(-0.9, 1.1, -33.2),
    ]);

    const camLookCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.45, 0.2, 0),
        new THREE.Vector3(0.65, 0.15, 0),
        new THREE.Vector3(0.85, 0.0, -7.2),
        new THREE.Vector3(0.55, 0.0, -13.5),
        new THREE.Vector3(0.9, 0.15, -20.5),
        new THREE.Vector3(0.7, 0.18, -27.0),
        new THREE.Vector3(0.9, 0.1, -33.8),
        new THREE.Vector3(0.6, -0.05, -40.5),
        new THREE.Vector3(0.6, -0.05, -40.5),
    ]);

    /* ---------- Runtime State ---------- */
    const stationSpinGroups = [s1Spin, s2Spin, s3Spin, s4Spin];
    const userRotY = [0, 0, 0, 0];
    const userRotX = [0, 0, 0, 0];
    const targetRotY = [0, 0, 0, 0];
    const targetRotX = [0, 0, 0, 0];

    let targetProgress = 0;
    let currentProgress = 0;
    let activeSceneIdx = 0;
    let manualExplode = null; // null = scroll-driven, 0 = assembled, 1 = exploded
    let explodeCur = 0.72;
    let pointerX = 0;
    let pointerY = 0;
    let pointerDampX = 0;
    let pointerDampY = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragMoved = false;
    let hoveredTarget = null;
    let isVisible = true;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let renderBusy = false;
    let renderDirty = false;
    let resizeWidth = 0;
    let resizeHeight = 0;
    let isMobileLayout = false;

    const _camPos = new THREE.Vector3();
    const _lookPos = new THREE.Vector3();
    const _pulsePos = new THREE.Vector3();
    const _mouseNdc = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();

    /* ---------- Responsive Sizing & Camera Offset ---------- */
    const handleResize = () => {
        const w = Math.max(1, frame.clientWidth || window.innerWidth);
        const h = Math.max(1, frame.clientHeight || window.innerHeight);
        if (w === resizeWidth && h === resizeHeight) return;
        resizeWidth = w;
        resizeHeight = h;
        isMobileLayout = w <= 900;
        camera.aspect = w / h;
        camera.fov = isMobileLayout ? 54 : 42;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
    };

    const getScrollProgress = () => {
        if (calm) return SCENES[activeSceneIdx].center;
        const high = frame.clientHeight || window.innerHeight;
        const r = segment.getBoundingClientRect();
        const range = Math.max(1, r.height - high);
        return clamp(-r.top / range, 0, 1);
    };

    /* ---------- Sync Editorial Text Beats & Dock State ---------- */
    const updateDOM = (p, activeIdx) => {
        if (progressFill) {
            writeStyle(progressFill, 'transform', `scaleX(${p.toFixed(4)})`);
        }
        if (cue) {
            writeStyle(cue, 'opacity', smoothstep(1 - p / 0.08).toFixed(3));
        }
        if (handover) {
            const hFade = smoothstep((p - 0.91) / 0.09);
            writeStyle(handover, 'opacity', hFade.toFixed(3));
        }

        beats.forEach((el, i) => {
            const w = SCENES[i].window;
            let visible;
            let enter;
            let exit = 0;
            if (calm) {
                visible = i === activeIdx ? 1 : 0;
                enter = visible;
            } else {
                enter = smoothstep((p - w.enter[0]) / Math.max(0.001, w.enter[1] - w.enter[0]));
                exit = w.exit ? smoothstep((p - w.exit[0]) / Math.max(0.001, w.exit[1] - w.exit[0])) : 0;
                visible = enter * (1 - exit);
            }
            beatRows[i]?.forEach((row, j) => {
                const e = calm ? (i === activeIdx ? 1 : 0) : smoothstep((p - w.enter[0] - j * 0.014) / Math.max(0.001, w.enter[1] - w.enter[0]));
                writeStyle(row, 'transform', `translate3d(0, ${((1 - e) * 108).toFixed(2)}%, 0)`);
            });
            writeStyle(el, 'opacity', visible.toFixed(3));
            writeStyle(el, 'transform', `translate3d(0, ${(-exit * 14).toFixed(2)}px, 0)`);
            el.setAttribute('aria-hidden', visible < 0.1 ? 'true' : 'false');
        });

        indexButtons.forEach((btn, i) => {
            const on = i === activeIdx;
            if (btn.dataset.on !== String(on)) {
                btn.dataset.on = String(on);
                btn.setAttribute('aria-pressed', String(on));
            }
        });

        if (explodeBtn) {
            const showExplode = activeIdx === 3;
            explodeBtn.hidden = !showExplode;
            if (showExplode) {
                const isExp = manualExplode === null ? explodeCur > 0.4 : manualExplode > 0.5;
                explodeBtn.textContent = isExp ? 'Assemble' : 'Explode';
                explodeBtn.setAttribute('aria-pressed', String(isExp));
            }
        }
        if (resetBtn) {
            const hasDrag = Math.abs(targetRotY[activeIdx]) > 0.04 || Math.abs(targetRotX[activeIdx]) > 0.04;
            resetBtn.hidden = !hasDrag;
        }
    };

    /* ---------- Single Frame Simulation & Draw ---------- */
    const stepScene = (dt) => {
        elapsed += dt;
        const dampLambda = calm ? 40 : 6.2;

        if (!calm) {
            targetProgress = getScrollProgress();
            currentProgress = THREE.MathUtils.damp(currentProgress, targetProgress, dampLambda, dt);
        } else {
            currentProgress = THREE.MathUtils.damp(currentProgress, SCENES[activeSceneIdx].center, 14, dt);
        }

        const p = currentProgress;

        // Detect active scene from scroll progress
        let newActive = 0;
        if (p >= 0.75) newActive = 3;
        else if (p >= 0.5) newActive = 2;
        else if (p >= 0.25) newActive = 1;
        if (!calm && newActive !== activeSceneIdx) {
            activeSceneIdx = newActive;
            setInspector(SCENES[activeSceneIdx].defaultInfo);
        }

        // Camera along spline + gentle pointer parallax
        pointerDampX = THREE.MathUtils.damp(pointerDampX, pointerX, 4.5, dt);
        pointerDampY = THREE.MathUtils.damp(pointerDampY, pointerY, 4.5, dt);

        camPosCurve.getPointAt(clamp(p, 0, 1), _camPos);
        camLookCurve.getPointAt(clamp(p, 0, 1), _lookPos);

        if (isMobileLayout) {
            // Center objects horizontally & shift camera slightly higher/back on mobile
            _camPos.x += 2.65;
            _camPos.y += 1.05;
            _camPos.z += 2.8;
            _lookPos.x += 1.5;
            _lookPos.y -= 0.75;
        }

        camera.position.set(
            _camPos.x + pointerDampX * 0.65,
            _camPos.y + pointerDampY * 0.38,
            _camPos.z
        );
        camera.lookAt(_lookPos.x + pointerDampX * 0.2, _lookPos.y + pointerDampY * 0.14, _lookPos.z);

        // User-dragged 3D sculpture rotations
        for (let i = 0; i < 4; i++) {
            userRotY[i] = THREE.MathUtils.damp(userRotY[i], targetRotY[i], 7.5, dt);
            userRotX[i] = THREE.MathUtils.damp(userRotX[i], targetRotX[i], 7.5, dt);
        }

        // Scene 1: Identity Armillary motion
        const idle = calm ? 0 : elapsed;
        s1Spin.rotation.y = userRotY[0] + Math.sin(idle * 0.32) * 0.16;
        s1Spin.rotation.x = userRotX[0] + Math.sin(idle * 0.24) * 0.04;
        ring1.rotation.z = idle * 0.28 + p * Math.PI * 1.4;
        ring2.rotation.y = 0.48 - idle * 0.22 + p * Math.PI;
        ring3.rotation.z = 0.2 + idle * 0.12;

        // Scene 2: Academic Knowledge Helix evolution
        const s2Local = clamp((p - 0.18) / 0.38, 0, 1);
        s2Spin.rotation.y = userRotY[1] + idle * 0.18 + s2Local * Math.PI * 1.2;
        s2Spin.rotation.x = userRotX[1];
        s2Strata.forEach((st) => {
            const lift = Math.sin(s2Local * Math.PI + st.t * 2.2) * 0.16;
            st.group.position.y = st.baseY + lift;
            st.group.rotation.y = st.baseRotY + (1 - s2Local) * 0.55;
        });

        // Scene 3: Interests Triad Constellation
        const s3Local = clamp((p - 0.44) / 0.36, 0, 1);
        s3Spin.rotation.y = userRotY[2] + idle * 0.16 + s3Local * Math.PI * 0.85;
        s3Spin.rotation.x = userRotX[2] + Math.sin(idle * 0.28) * 0.03;
        s3Core.rotation.x = idle * 0.42;
        s3Core.rotation.y = -idle * 0.36;
        s3Cage.rotation.y = -idle * 0.25;
        s3Cage.rotation.z = idle * 0.18;
        clusterAI.position.y = 0.45 + Math.sin(idle * 0.9) * 0.14;
        clusterFS.position.y = -0.15 + Math.sin(idle * 0.85 + 2.1) * 0.14;
        clusterCode.position.y = 0.52 + Math.sin(idle * 0.95 + 4.2) * 0.14;
        signalPulses.forEach((sp) => {
            const u = (idle * 0.32 + sp.offset) % 1;
            sp.curve.getPointAt(u, _pulsePos);
            sp.mesh.position.copy(_pulsePos);
        });

        // Scene 4: Modular Blueprint Engine (scroll-scrubbed or manual explode/assemble)
        const s4Local = clamp((p - 0.72) / 0.24, 0, 1);
        const targetExplode = manualExplode !== null ? manualExplode : 1 - smoothstep(s4Local);
        explodeCur = THREE.MathUtils.damp(explodeCur, targetExplode, 5.8, dt);
        s4Spin.rotation.y = userRotY[3] + 0.52 + idle * 0.15;
        s4Spin.rotation.x = userRotX[3];
        s4Layers.forEach((layer) => {
            layer.group.position.y = layer.assembledY + layer.explodeOffset * explodeCur;
        });
        l3Prism.rotation.y = idle * 0.7;
        l3Halo.rotation.z = idle * 0.45;

        // Ambient dust field subtle drift
        for (let i = 0; i < dustCount; i++) {
            const s = dustSeeds[i];
            dummy.position.set(
                s.x + Math.sin(idle * s.speed * 0.4 + s.phase) * 0.28,
                s.y + Math.sin(idle * s.speed + s.phase) * 0.24,
                s.z
            );
            dummy.rotation.set(idle * 0.3 + s.phase, idle * 0.25, 0);
            dummy.scale.setScalar(s.scale);
            dummy.updateMatrix();
            dustInst.setMatrixAt(i, dummy.matrix);
        }
        dustInst.instanceMatrix.needsUpdate = true;

        updateDOM(p, activeSceneIdx);
    };

    /* ---------- Render Pacing (Software WebGL Safe) ---------- */
    function afterDraw(cb) {
        const gl = renderer.getContext();
        if (gl && typeof gl.fenceSync === 'function') {
            const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
            gl.flush();
            const poll = () => {
                const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
                if (state === gl.UNSIGNALED) {
                    frameId = window.setTimeout(poll, 6);
                } else {
                    if (sync) gl.deleteSync(sync);
                    frameId = window.setTimeout(cb, 85);
                }
            };
            frameId = window.setTimeout(poll, 6);
        } else {
            frameId = window.setTimeout(cb, 90);
        }
    }

    function requestRender() {
        if (!calm && !isSoftwareGl) return; // continuous GPU rAF handles normal motion
        if (renderBusy) {
            renderDirty = true;
            return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame(() => {
            renderDirty = false;
            const now = performance.now();
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            stepScene(dt);
            renderer.render(scene, camera);
            const done = () => {
                renderBusy = false;
                if (renderDirty) requestRender();
            };
            if (isSoftwareGl) afterDraw(done);
            else done();
        });
    }

    const tick = () => {
        if (!isVisible || calm) {
            frameId = 0;
            return;
        }
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        stepScene(dt);
        renderer.render(scene, camera);
        if (isSoftwareGl) {
            afterDraw(tick);
        } else {
            frameId = requestAnimationFrame(tick);
        }
    };

    const startLoop = () => {
        if (frameId) return;
        lastTime = performance.now();
        if (calm) requestRender();
        else tick();
    };

    const stopLoop = () => {
        if (!frameId) return;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        frameId = 0;
    };

    /* ---------- Pointer Drag Rotation & Raycast Inspection ---------- */
    let lastRaycastAt = 0;
    const updateRaycast = (clientX, clientY, commitClick = false) => {
        const rect = frame.getBoundingClientRect();
        _mouseNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        _mouseNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(_mouseNdc, camera);
        const hits = raycaster.intersectObjects(interactiveTargets, false);
        const nextHit = hits.length > 0 ? hits[0].object : null;

        if (nextHit !== hoveredTarget) {
            if (hoveredTarget?.userData?.highlightMat) {
                hoveredTarget.userData.highlightMat.emissiveIntensity = hoveredTarget.userData.baseEmissive;
            }
            hoveredTarget = nextHit;
            if (hoveredTarget?.userData?.highlightMat) {
                hoveredTarget.userData.highlightMat.emissiveIntensity = 0.48;
            }
            canvasHost.style.cursor = hoveredTarget ? 'pointer' : isDragging ? 'grabbing' : 'grab';
            if (calm) requestRender();
        }

        if (commitClick && hoveredTarget?.userData?.info) {
            setInspector(hoveredTarget.userData.info);
            targetRotY[activeSceneIdx] += 0.25;
            if (calm) requestRender();
        }
    };

    canvasHost.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        isDragging = true;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        canvasHost.style.cursor = 'grabbing';
    });

    window.addEventListener('pointermove', (e) => {
        const rect = frame.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        pointerX = clamp(((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1, -1, 1);
        pointerY = clamp(-(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1), -1, 1);

        if (isDragging) {
            const dx = e.clientX - dragStartX;
            const dy = e.clientY - dragStartY;
            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMoved = true;
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            targetRotY[activeSceneIdx] += dx * 0.0085;
            targetRotX[activeSceneIdx] = clamp(targetRotX[activeSceneIdx] + dy * 0.0055, -0.55, 0.55);
            if (calm) requestRender();
        } else {
            const now = performance.now();
            if (now - lastRaycastAt > 55) {
                lastRaycastAt = now;
                updateRaycast(e.clientX, e.clientY, false);
            }
        }
    }, { passive: true });

    window.addEventListener('pointerup', (e) => {
        if (!isDragging) return;
        const wasClick = !dragMoved;
        isDragging = false;
        canvasHost.style.cursor = hoveredTarget ? 'pointer' : 'grab';
        if (wasClick) {
            updateRaycast(e.clientX, e.clientY, true);
        }
    });

    /* ---------- Bottom Control Dock Actions ---------- */
    indexButtons.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
            if (calm) {
                activeSceneIdx = idx;
                setInspector(SCENES[idx].defaultInfo);
                updateDOM(SCENES[idx].center, idx);
                requestRender();
                return;
            }
            const high = frame.clientHeight || window.innerHeight;
            const segTop = segment.getBoundingClientRect().top + window.scrollY;
            const range = Math.max(1, segment.offsetHeight - high);
            const targetY = segTop + SCENES[idx].center * range;
            window.scrollTo({ top: targetY, behavior: 'smooth' });
        });
    });

    if (explodeBtn) {
        explodeBtn.addEventListener('click', () => {
            const currentIsExploded = manualExplode === null ? explodeCur > 0.4 : manualExplode > 0.5;
            manualExplode = currentIsExploded ? 0 : 1;
            setInspector(
                manualExplode === 1
                    ? { tag: 'Blueprint · Exploded', title: 'Inspect Every Architectural Layer', body: 'Foundation slab, logic core, glass interface deck, and crown prism separated in depth.' }
                    : { tag: 'Blueprint · Assembled', title: 'Working Software System', body: 'All layers locked together into one cohesive product. Click Explode to separate.' }
            );
            updateDOM(currentProgress, activeSceneIdx);
            if (calm) requestRender();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            targetRotY[activeSceneIdx] = 0;
            targetRotX[activeSceneIdx] = 0;
            manualExplode = null;
            setInspector(SCENES[activeSceneIdx].defaultInfo);
            if (calm) requestRender();
        });
    }

    if (dockToggleBtn && dockEl) {
        dockToggleBtn.addEventListener('click', () => {
            const collapsed = dockEl.classList.toggle('is-collapsed');
            dockToggleBtn.setAttribute('aria-expanded', String(!collapsed));
            dockToggleBtn.querySelector('.ab3d-dock-toggle-label').textContent = collapsed ? 'Show Controls' : 'Hide Controls';
        });
    }

    /* ---------- Scroll & Resize Listeners + Offscreen Pause ---------- */
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('scroll', () => {
        if (!isVisible) return;
        // Reset manual explode override only when leaving scene 4
        if (getScrollProgress() < 0.65 && manualExplode !== null) {
            manualExplode = null;
        }
        if (calm) requestRender();
    }, { passive: true });

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                isVisible = Boolean(entries[0]?.isIntersecting);
                if (isVisible) startLoop();
                else stopLoop();
            },
            { threshold: 0.01 }
        );
        observer.observe(segment);
    }

    /* ---------- Initial Mount ---------- */
    let mounted = false;
    handleResize();
    currentProgress = getScrollProgress();
    targetProgress = currentProgress;
    setInspector(SCENES[0].defaultInfo);
    updateDOM(currentProgress, activeSceneIdx);
    stepScene(0.016);
    renderer.render(scene, camera);
    mounted = true;
    if (isVisible && !calm && mounted) startLoop();
})();
