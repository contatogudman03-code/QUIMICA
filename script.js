import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// Configuration and Constants - V1.1 (Neural Link Stability Patch)
const NEON_COLORS = {
    C: 0xF3E600, // David Yellow
    O: 0xFF007F, // Lucy Pink
    N: 0x00FF9F, // Rebecca Green
    H: 0x00FFFF, // Cyan
    BOND: 0xFFFFFF
};

const MOLECULES = [
    {
        name: "Hidrocarboneto",
        molecule: "Metano (CH4)",
        nomenclature: "O ponto de partida da química orgânica fundamenta-se nos hidrocarbonetos, moléculas compostas exclusivamente por carbono e hidrogênio, onde o metano representa a estrutura mais simples e estável, utilizando o sufixo 'o' para sua identificação técnica.",
        properties: "Devido à sua natureza apolar, apresenta insolubilidade total em água e pontos de fusão e ebulição extremamente baixos, mantendo-se em estado gasoso sob condições normais em virtude das fracas forças de London.",
        atoms: [
            { type: 'C', pos: [0, 0, 0] },
            { type: 'H', pos: [1, 1, 1] },
            { type: 'H', pos: [1, -1, -1] },
            { type: 'H', pos: [-1, 1, -1] },
            { type: 'H', pos: [-1, -1, 1] }
        ],
        bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]
    },
    {
        name: "Álcool",
        molecule: "Metanol (CH3OH)",
        nomenclature: "Os álcoois são caracterizados pela presença da hidroxila (OH) ligada a um carbono saturado, recebendo o sufixo 'ol'. O metanol é o representante primordial desta classe.",
        properties: "Sua solubilidade em água é total devido à formação de ligações de hidrogênio intensas. Apresenta pontos de ebulição significativamente maiores que os hidrocarbonetos de massa similar.",
        atoms: [
            { type: 'C', pos: [0, 0, 0] },
            { type: 'O', pos: [1.2, 0.5, 0] },
            { type: 'H', pos: [1.8, -0.2, 0] },
            { type: 'H', pos: [-0.5, 0.8, 0.8] },
            { type: 'H', pos: [-0.5, 0.8, -0.8] },
            { type: 'H', pos: [-0.5, -1, 0] }
        ],
        bonds: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1]]
    },
    {
        name: "Fenol",
        molecule: "Hidroxibenzeno (C6H5OH)",
        nomenclature: "Os fenóis possuem a hidroxila ligada diretamente ao anel aromático. A nomenclatura utiliza o radical 'hidróxi' seguido pelo nome do aromático correspondente.",
        properties: "Apresenta solubilidade parcial em água e pontos de fusão e ebulição elevados em virtude da forte interação intermolecular e da ressonância do anel benzênico.",
        atoms: [
            { type: 'C', pos: [0, 1.4, 0] }, { type: 'C', pos: [1.2, 0.7, 0] }, { type: 'C', pos: [1.2, -0.7, 0] },
            { type: 'C', pos: [0, -1.4, 0] }, { type: 'C', pos: [-1.2, -0.7, 0] }, { type: 'C', pos: [-1.2, 0.7, 0] },
            { type: 'O', pos: [0, 2.6, 0] }, { type: 'H', pos: [0, 3.4, 0] }
        ],
        bonds: [[0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1], [0, 6, 1], [6, 7, 1]]
    },
    {
        name: "Éter",
        molecule: "Metoximetano (CH3OCH3)",
        nomenclature: "Éteres possuem um oxigênio como heteroátomo entre duas cadeias carbônicas. A nomenclatura oficial utiliza o prefixo do radical menor com o sufixo 'óxi'.",
        properties: "Apresentam solubilidade moderada em água e pontos de ebulição menores que os álcoois, pois não realizam ligações de hidrogênio entre suas próprias moléculas.",
        atoms: [
            { type: 'O', pos: [0, 0, 0] },
            { type: 'C', pos: [1.2, 0.5, 0] },
            { type: 'C', pos: [-1.2, 0.5, 0] },
            { type: 'H', pos: [1.2, 1.5, 0] }, { type: 'H', pos: [1.8, 0, 0.8] }, { type: 'H', pos: [1.8, 0, -0.8] },
            { type: 'H', pos: [-1.2, 1.5, 0] }, { type: 'H', pos: [-1.8, 0, 0.8] }, { type: 'H', pos: [-1.8, 0, -0.8] }
        ],
        bonds: [[0, 1, 1], [0, 2, 1], [1, 3, 1], [1, 4, 1], [1, 5, 1], [2, 6, 1], [2, 7, 1], [2, 8, 1]]
    },
    {
        name: "Ácido Carboxílico",
        molecule: "Ácido Metanoico (HCOOH)",
        nomenclature: "Identificados pelo grupo carboxila (COOH) e sufixo 'oico'. O ácido metanoico ou fórmico é a estrutura mais simples desta função orgânica.",
        properties: "Altamente solúvel em água e possui pontos de ebulição muito elevados, frequentemente formando dímeros que estabilizam a estrutura líquida via ligações de hidrogênio.",
        atoms: [
            { type: 'C', pos: [0, 0, 0] },
            { type: 'O', pos: [0, 1.2, 0] },
            { type: 'O', pos: [1.1, -0.6, 0] },
            { type: 'H', pos: [1.8, 0, 0] },
            { type: 'H', pos: [-1.0, -0.5, 0] }
        ],
        bonds: [[0, 1, 2], [0, 2, 1], [2, 3, 1], [0, 4, 1]]
    },
    {
        name: "Aldeído",
        molecule: "Metanal (HCHO)",
        nomenclature: "Caracterizado pelo grupo carbonila terminal (CHO) e sufixo 'al'. O metanal (formol) é um gás incolor de odor forte em condições ambientais.",
        properties: "Por ser uma molécula pequena e polar, é solúvel em água, mas seus pontos de ebulição situam-se abaixo dos álcoois por não possuírem ligações de hidrogênio próprias.",
        atoms: [
            { type: 'C', pos: [0, 0, 0] },
            { type: 'O', pos: [0, 1.2, 0] },
            { type: 'H', pos: [1.0, -0.6, 0] },
            { type: 'H', pos: [-1.0, -0.6, 0] }
        ],
        bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1]]
    },
    {
        name: "Cetona",
        molecule: "Propanona (CH3COCH3)",
        nomenclature: "Cetonas possuem a carbonila em carbono secundário, recebendo o sufixo 'ona'. A propanona (acetona) é a estrutura mínima necessária para esta função.",
        properties: "Demonstra alta solubilidade em água e pontos de ebulição superiores aos dos éteres, mas inferiores aos dos álcoois equivalentes devido à polaridade da carbonila.",
        atoms: [
            { type: 'C', pos: [0, 0, 0] },
            { type: 'O', pos: [0, 1.2, 0] },
            { type: 'C', pos: [1.2, -0.7, 0] },
            { type: 'C', pos: [-1.2, -0.7, 0] },
            { type: 'H', pos: [1.2, -1.7, 0] }, { type: 'H', pos: [1.8, -0.2, 0.8] }, { type: 'H', pos: [1.8, -0.2, -0.8] },
            { type: 'H', pos: [-1.2, -1.7, 0] }, { type: 'H', pos: [-1.8, -0.2, 0.8] }, { type: 'H', pos: [-1.8, -0.2, -0.8] }
        ],
        bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [2, 4, 1], [2, 5, 1], [2, 6, 1], [3, 7, 1], [3, 8, 1], [3, 9, 1]]
    },
    {
        name: "Éster",
        molecule: "Metanoato de Metila (HCOOCH3)",
        nomenclature: "Ésteres derivam da reação entre ácidos e álcoois, utilizando o sufixo 'ato' seguido de 'de' e o nome do radical com a terminação 'a'.",
        properties: "Sua solubilidade diminui com o aumento da cadeia e seus pontos de ebulição são baixos devido à ausência de ligações de hidrogênio intermoleculares.",
        atoms: [
            { type: 'C', pos: [0, 0, 0] },
            { type: 'O', pos: [0, 1.2, 0] },
            { type: 'O', pos: [1.1, -0.6, 0] },
            { type: 'C', pos: [2.3, 0, 0] },
            { type: 'H', pos: [-1.0, -0.5, 0] },
            { type: 'H', pos: [2.3, 1, 0] }, { type: 'H', pos: [2.9, -0.5, 0.8] }, { type: 'H', pos: [2.9, -0.5, -0.8] }
        ],
        bonds: [[0, 1, 2], [0, 2, 1], [2, 3, 1], [0, 4, 1], [3, 5, 1], [3, 6, 1], [3, 7, 1]]
    },
    {
        name: "Anidrido",
        molecule: "Anidrido Etanoico ((CH3CO)2O)",
        nomenclature: "Derivados da desidratação intermolecular de ácidos carboxílicos, sua nomenclatura reflete o nome dos ácidos de origem.",
        properties: "Reage prontamente com a água (hidrólise) e possui pontos de ebulição elevados devido à massa molecular e polaridade dos grupos carbonila adjacentes.",
        atoms: [
            { type: 'O', pos: [0, 0, 0] },
            { type: 'C', pos: [1, 0.7, 0] }, { type: 'O', pos: [1, 1.9, 0] }, { type: 'C', pos: [2.2, 0, 0] },
            { type: 'C', pos: [-1, 0.7, 0] }, { type: 'O', pos: [-1, 1.9, 0] }, { type: 'C', pos: [-2.2, 0, 0] }
        ],
        bonds: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [0, 4, 1], [4, 5, 2], [4, 6, 1]]
    },
    {
        name: "Amina",
        molecule: "Metanamina (CH3NH2)",
        nomenclature: "Aminas são derivados da amônia pela substituição de hidrogênios por radicais orgânicos, utilizando o sufixo 'amina'.",
        properties: "Bastante solúvel em água e apresenta pontos de ebulição consideráveis por realizar ligações de hidrogênio, embora menos intensas que as dos álcoois.",
        atoms: [
            { type: 'N', pos: [0, 0, 0] },
            { type: 'C', pos: [1.2, 0.5, 0] },
            { type: 'H', pos: [-0.5, 0.8, 0] }, { type: 'H', pos: [-0.5, -0.8, 0] },
            { type: 'H', pos: [1.2, 1.5, 0] }, { type: 'H', pos: [1.8, -0.2, 0.8] }, { type: 'H', pos: [1.8, -0.2, -0.8] }
        ],
        bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1], [1, 6, 1]]
    },
    {
        name: "Amida",
        molecule: "Metanamida (HCONH2)",
        nomenclature: "Amidas possuem o nitrogênio ligado diretamente ao grupo carbonila, recebendo o sufixo 'amida'. É a base para muitas poliamidas sintéticas.",
        properties: "Alta solubilidade em água e pontos de fusão/ebulição muito elevados devido à intensa polaridade e capacidade de formar múltiplas redes de ligações de hidrogênio.",
        atoms: [
            { type: 'C', pos: [0, 0, 0] },
            { type: 'O', pos: [0, 1.2, 0] },
            { type: 'N', pos: [1.2, -0.6, 0] },
            { type: 'H', pos: [-1.0, -0.5, 0] },
            { type: 'H', pos: [1.8, 0, 0] }, { type: 'H', pos: [1.2, -1.6, 0] }
        ],
        bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [2, 4, 1], [2, 5, 1]]
    }
];

// Scene Setup
let scene, camera, renderer, composer, moleculeGroup;
let currentSlideIndex = 0;
let mouse = new THREE.Vector2();
let targetRotation = new THREE.Vector2();

function init() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0); // Absolute transparency for background image
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x404040, 2);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(NEON_COLORS.H, 2);
    mainLight.position.set(5, 5, 5);
    scene.add(mainLight);

    const backLight = new THREE.DirectionalLight(NEON_COLORS.O, 1.5);
    backLight.position.set(-5, -2, -5);
    scene.add(backLight);

    // Post-processing
    const renderScene = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
    
    composer = new EffectComposer(renderer);
    composer.addPass(renderScene);
    composer.addPass(bloomPass);

    moleculeGroup = new THREE.Group();
    scene.add(moleculeGroup);

    loadMolecule(0);
    animate();

    // Event Listeners
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') changeSlide(1);
        if (e.key === 'ArrowLeft') changeSlide(-1);
    });
    document.getElementById('prev-btn').addEventListener('click', () => changeSlide(-1));
    document.getElementById('next-btn').addEventListener('click', () => changeSlide(1));

    // Splash Screen Transition
    const startBtn = document.getElementById('start-btn');
    startBtn.addEventListener('click', () => {
        document.getElementById('splash-screen').classList.add('hidden');
        document.querySelector('.hud-overlay').classList.remove('hud-hidden');
        
        // Trigger initial molecule animation
        fadeInMolecule();
    });
}

function loadMolecule(index) {
    // Clear previous molecule
    while(moleculeGroup.children.length > 0){ 
        moleculeGroup.remove(moleculeGroup.children[0]); 
    }

    const data = MOLECULES[index];
    
    // UI Update with Animation
    const infoPanel = document.getElementById('info-panel');
    infoPanel.classList.add('switching');
    
    setTimeout(() => {
        document.getElementById('molecule-name').textContent = data.name;
        document.getElementById('nomenclature-text').textContent = data.nomenclature;
        document.getElementById('properties-text').textContent = data.properties;
        document.getElementById('current-slide').textContent = String(index + 1).padStart(2, '0');
        infoPanel.classList.remove('switching');
    }, 300);

    // Create Atoms
    data.atoms.forEach(atom => {
        const radius = atom.type === 'C' ? 0.4 : (atom.type === 'H' ? 0.2 : 0.35);
        const geo = new THREE.SphereGeometry(radius, 32, 32);
        const mat = new THREE.MeshStandardMaterial({
            color: NEON_COLORS[atom.type],
            emissive: NEON_COLORS[atom.type],
            emissiveIntensity: 0.5,
            roughness: 0.1,
            metalness: 0.8
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(...atom.pos);
        moleculeGroup.add(mesh);
    });

    // Create Bonds
    data.bonds.forEach(bond => {
        const start = new THREE.Vector3(...data.atoms[bond[0]].pos);
        const end = new THREE.Vector3(...data.atoms[bond[1]].pos);
        const type = bond[2] || 1; // 1 = simple, 2 = double
        
        const distance = start.distanceTo(end);
        const mat = new THREE.MeshStandardMaterial({
            color: NEON_COLORS.BOND,
            transparent: true,
            opacity: 0.8,
            emissive: NEON_COLORS.BOND,
            emissiveIntensity: 0.2
        });

        if (type === 1) {
            const geo = new THREE.CylinderGeometry(0.08, 0.08, distance, 12);
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.copy(start.clone().lerp(end, 0.5));
            mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
            moleculeGroup.add(mesh);
        } else {
            // Double bond: two parallel curved tubes
            const bulge = 0.4;
            const dir = end.clone().sub(start).normalize();
            
            // Find an orthogonal vector for the bulge
            let ortho = new THREE.Vector3(0, 1, 0);
            if (Math.abs(dir.dot(ortho)) > 0.9) {
                ortho.set(1, 0, 0);
            }
            const sideDir = new THREE.Vector3().crossVectors(dir, ortho).normalize();
            
            [1, -1].forEach(side => {
                const mid = start.clone().lerp(end, 0.5);
                const offset = sideDir.clone().multiplyScalar(bulge * side);
                const controlPoint = mid.add(offset);
                
                const curve = new THREE.QuadraticBezierCurve3(start, controlPoint, end);
                const geo = new THREE.TubeGeometry(curve, 20, 0.06, 8, false);
                const mesh = new THREE.Mesh(geo, mat);
                moleculeGroup.add(mesh);
            });
        }
    });

    // Reset rotation and set initial scale for transition
    moleculeGroup.rotation.set(0, 0, 0);
    moleculeGroup.scale.set(0, 0, 0);
    targetRotation.set(0, 0);
}

function fadeInMolecule() {
    let scaleIn = 0;
    const animateIn = setInterval(() => {
        scaleIn += 0.1;
        if (scaleIn >= 1) {
            clearInterval(animateIn);
            scaleIn = 1;
        }
        moleculeGroup.scale.set(scaleIn, scaleIn, scaleIn);
    }, 16);
}

function changeSlide(dir) {
    // Initial scale down animation
    let scale = 1;
    const fadeOut = setInterval(() => {
        scale -= 0.1;
        if (scale <= 0) {
            clearInterval(fadeOut);
            currentSlideIndex = (currentSlideIndex + dir + MOLECULES.length) % MOLECULES.length;
            loadMolecule(currentSlideIndex);
            fadeInMolecule();
        }
        moleculeGroup.scale.set(scale, scale, scale);
    }, 16);
}

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    targetRotation.y = mouse.x * Math.PI * 0.5;
    targetRotation.x = -mouse.y * Math.PI * 0.5;

    // Update HUD data
    document.getElementById('val-rot-x').textContent = targetRotation.x.toFixed(2);
    document.getElementById('val-rot-y').textContent = targetRotation.y.toFixed(2);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    // Smooth rotation (Lerp)
    moleculeGroup.rotation.y += (targetRotation.y - moleculeGroup.rotation.y) * 0.05;
    moleculeGroup.rotation.x += (targetRotation.x - moleculeGroup.rotation.x) * 0.05;

    composer.render();
}

init();
