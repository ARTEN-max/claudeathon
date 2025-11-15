import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // Light blue sky color
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('canvas-container').appendChild(renderer.domElement);

// Fog for atmosphere
scene.fog = new THREE.Fog(0xffd9e8, 10, 200);

// Camera position
camera.position.set(0, 2, 0);

// Controls
const controls = new PointerLockControls(camera, document.body);
let moveForward = false;
let moveBackward = false;
let moveLeft = false;
let moveRight = false;
let moveUp = false;
let moveDown = false;
let speedBoost = false;

const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();

// Click to start
document.body.addEventListener('click', () => {
    controls.lock();
});

controls.addEventListener('lock', () => {
    document.getElementById('loading').classList.add('hidden');
});

// Keyboard controls
const onKeyDown = (event) => {
    switch (event.code) {
        case 'KeyW': moveForward = true; break;
        case 'KeyS': moveBackward = true; break;
        case 'KeyA': moveLeft = true; break;
        case 'KeyD': moveRight = true; break;
        case 'Space': moveUp = true; break;
        case 'ShiftLeft': moveDown = true; break;
        case 'KeyE': speedBoost = true; break;
    }
};

const onKeyUp = (event) => {
    switch (event.code) {
        case 'KeyW': moveForward = false; break;
        case 'KeyS': moveBackward = false; break;
        case 'KeyA': moveLeft = false; break;
        case 'KeyD': moveRight = false; break;
        case 'Space': moveUp = false; break;
        case 'ShiftLeft': moveDown = false; break;
        case 'KeyE': speedBoost = false; break;
    }
};

document.addEventListener('keydown', onKeyDown);
document.addEventListener('keyup', onKeyUp);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffd9e8, 0.6);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffeeff, 0.8);
sunLight.position.set(50, 100, 50);
sunLight.castShadow = true;
sunLight.shadow.camera.left = -100;
sunLight.shadow.camera.right = 100;
sunLight.shadow.camera.top = 100;
sunLight.shadow.camera.bottom = -100;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
scene.add(sunLight);

// Hemisphere light for natural look
const hemiLight = new THREE.HemisphereLight(0xffd9e8, 0x8d6e97, 0.4);
scene.add(hemiLight);

// Cherry blossom pink point lights
const pinkLight1 = new THREE.PointLight(0xffb7d5, 0.5, 50);
pinkLight1.position.set(20, 5, 20);
scene.add(pinkLight1);

const pinkLight2 = new THREE.PointLight(0xffb7d5, 0.5, 50);
pinkLight2.position.set(-20, 5, -20);
scene.add(pinkLight2);

// Ground
const groundGeometry = new THREE.PlaneGeometry(2000, 2000);
const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a7c59,
    roughness: 0.9,
    metalness: 0.1
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Chunk-based world generation
const chunkSize = 50;
const loadDistance = 3; // Load chunks in a 3x3 grid around player
const chunks = new Map();

class WorldChunk {
    constructor(x, z) {
        this.x = x;
        this.z = z;
        this.objects = [];
        this.generate();
    }

    generate() {
        const chunkGroup = new THREE.Group();
        const offsetX = this.x * chunkSize;
        const offsetZ = this.z * chunkSize;

        // Random seed based on chunk position for consistent generation
        const seed = this.x * 1000 + this.z;
        const random = () => {
            const x = Math.sin(seed++) * 10000;
            return x - Math.floor(x);
        };

        // Add cherry blossom trees
        const treeCount = 8 + Math.floor(random() * 5);
        for (let i = 0; i < treeCount; i++) {
            const x = offsetX + (random() - 0.5) * chunkSize * 0.8;
            const z = offsetZ + (random() - 0.5) * chunkSize * 0.8;
            const tree = createCherryBlossomTree(x, z, random);
            chunkGroup.add(tree);
        }

        // Add stone lanterns
        const lanternCount = 2 + Math.floor(random() * 3);
        for (let i = 0; i < lanternCount; i++) {
            const x = offsetX + (random() - 0.5) * chunkSize * 0.7;
            const z = offsetZ + (random() - 0.5) * chunkSize * 0.7;
            const lantern = createStoneLantern(x, z);
            chunkGroup.add(lantern);
        }

        // Add rocks
        const rockCount = 5 + Math.floor(random() * 8);
        for (let i = 0; i < rockCount; i++) {
            const x = offsetX + (random() - 0.5) * chunkSize * 0.9;
            const z = offsetZ + (random() - 0.5) * chunkSize * 0.9;
            const rock = createRock(x, z, random);
            chunkGroup.add(rock);
        }

        // Add stepping stones path
        if (random() > 0.5) {
            const pathLength = 5 + Math.floor(random() * 5);
            for (let i = 0; i < pathLength; i++) {
                const x = offsetX + (random() - 0.5) * chunkSize * 0.6;
                const z = offsetZ + (random() - 0.5) * chunkSize * 0.6;
                const stone = createSteppingStone(x, z, random);
                chunkGroup.add(stone);
            }
        }

        // Add small pond occasionally
        if (random() > 0.7) {
            const x = offsetX + (random() - 0.5) * chunkSize * 0.5;
            const z = offsetZ + (random() - 0.5) * chunkSize * 0.5;
            const pond = createPond(x, z, random);
            chunkGroup.add(pond);
        }

        scene.add(chunkGroup);
        this.objects.push(chunkGroup);
    }

    remove() {
        this.objects.forEach(obj => {
            scene.remove(obj);
            obj.traverse(child => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (Array.isArray(child.material)) {
                        child.material.forEach(mat => mat.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            });
        });
        this.objects = [];
    }
}

// Create cherry blossom tree
function createCherryBlossomTree(x, z, random) {
    const tree = new THREE.Group();

    // Trunk
    const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.5, 6, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({
        color: 0x4a3728,
        roughness: 0.9
    });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 3;
    trunk.castShadow = true;
    tree.add(trunk);

    // Cherry blossom foliage
    const foliageCount = 3 + Math.floor(random() * 3);
    for (let i = 0; i < foliageCount; i++) {
        const foliageGeometry = new THREE.SphereGeometry(2 + random() * 1.5, 8, 8);
        const foliageMaterial = new THREE.MeshStandardMaterial({
            color: new THREE.Color().setHSL(0.95, 0.6, 0.8),
            emissive: new THREE.Color().setHSL(0.95, 0.3, 0.2),
            roughness: 0.7
        });
        const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
        foliage.position.set(
            (random() - 0.5) * 2,
            5 + random() * 2,
            (random() - 0.5) * 2
        );
        foliage.castShadow = true;
        tree.add(foliage);
    }

    tree.position.set(x, 0, z);
    return tree;
}

// Create stone lantern
function createStoneLantern(x, z) {
    const lantern = new THREE.Group();

    // Base
    const baseGeometry = new THREE.BoxGeometry(1.2, 0.3, 1.2);
    const stoneMaterial = new THREE.MeshStandardMaterial({
        color: 0x8b8680,
        roughness: 0.9
    });
    const base = new THREE.Mesh(baseGeometry, stoneMaterial);
    base.position.y = 0.15;
    base.castShadow = true;
    lantern.add(base);

    // Pole
    const poleGeometry = new THREE.CylinderGeometry(0.2, 0.2, 2.5, 8);
    const pole = new THREE.Mesh(poleGeometry, stoneMaterial);
    pole.position.y = 1.5;
    pole.castShadow = true;
    lantern.add(pole);

    // Light box
    const boxGeometry = new THREE.BoxGeometry(0.8, 1, 0.8);
    const box = new THREE.Mesh(boxGeometry, stoneMaterial);
    box.position.y = 3.2;
    box.castShadow = true;
    lantern.add(box);

    // Light
    const lightGeometry = new THREE.BoxGeometry(0.7, 0.9, 0.7);
    const lightMaterial = new THREE.MeshStandardMaterial({
        color: 0xfff4e6,
        emissive: 0xffd699,
        emissiveIntensity: 0.8
    });
    const light = new THREE.Mesh(lightGeometry, lightMaterial);
    light.position.y = 3.2;
    lantern.add(light);

    // Point light
    const pointLight = new THREE.PointLight(0xffd699, 0.5, 15);
    pointLight.position.y = 3.2;
    lantern.add(pointLight);

    // Roof
    const roofGeometry = new THREE.ConeGeometry(0.7, 0.5, 4);
    const roof = new THREE.Mesh(roofGeometry, stoneMaterial);
    roof.position.y = 4;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    lantern.add(roof);

    lantern.position.set(x, 0, z);
    return lantern;
}

// Create rock
function createRock(x, z, random) {
    const size = 0.3 + random() * 0.7;
    const rockGeometry = new THREE.DodecahedronGeometry(size, 0);
    const rockMaterial = new THREE.MeshStandardMaterial({
        color: 0x6b6b6b,
        roughness: 0.95,
        metalness: 0.1
    });
    const rock = new THREE.Mesh(rockGeometry, rockMaterial);
    rock.position.set(x, size * 0.5, z);
    rock.rotation.set(random() * Math.PI, random() * Math.PI, random() * Math.PI);
    rock.castShadow = true;
    rock.receiveShadow = true;
    return rock;
}

// Create stepping stone
function createSteppingStone(x, z, random) {
    const stoneGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.2, 8);
    const stoneMaterial = new THREE.MeshStandardMaterial({
        color: 0x9b9b9b,
        roughness: 0.9
    });
    const stone = new THREE.Mesh(stoneGeometry, stoneMaterial);
    stone.position.set(x, 0.1, z);
    stone.rotation.y = random() * Math.PI;
    stone.castShadow = true;
    stone.receiveShadow = true;
    return stone;
}

// Create pond
function createPond(x, z, random) {
    const pond = new THREE.Group();

    // Water
    const waterGeometry = new THREE.CircleGeometry(4 + random() * 2, 32);
    const waterMaterial = new THREE.MeshStandardMaterial({
        color: 0x87ceeb,
        roughness: 0.1,
        metalness: 0.9,
        transparent: true,
        opacity: 0.7
    });
    const water = new THREE.Mesh(waterGeometry, waterMaterial);
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.05;
    water.receiveShadow = true;
    pond.add(water);

    // Pond border rocks
    const rockCount = 8 + Math.floor(random() * 6);
    for (let i = 0; i < rockCount; i++) {
        const angle = (i / rockCount) * Math.PI * 2;
        const radius = 4 + random() * 2;
        const rockX = Math.cos(angle) * radius;
        const rockZ = Math.sin(angle) * radius;
        const borderRock = createRock(rockX, rockZ, random);
        pond.add(borderRock);
    }

    pond.position.set(x, 0, z);
    return pond;
}

// Falling petals system
const petalCount = 500;
const petals = [];
const petalGeometry = new THREE.PlaneGeometry(0.15, 0.15);
const petalMaterial = new THREE.MeshStandardMaterial({
    color: 0xffb7d5,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    emissive: 0xffb7d5,
    emissiveIntensity: 0.2
});

for (let i = 0; i < petalCount; i++) {
    const petal = new THREE.Mesh(petalGeometry, petalMaterial);
    petal.position.set(
        (Math.random() - 0.5) * 200,
        Math.random() * 50 + 10,
        (Math.random() - 0.5) * 200
    );
    petal.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
    );
    petal.userData.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.02,
        -0.02 - Math.random() * 0.02,
        (Math.random() - 0.5) * 0.02
    );
    petal.userData.rotationSpeed = new THREE.Vector3(
        (Math.random() - 0.5) * 0.05,
        (Math.random() - 0.5) * 0.05,
        (Math.random() - 0.5) * 0.05
    );
    scene.add(petal);
    petals.push(petal);
}

// Sky gradient
const skyGeometry = new THREE.SphereGeometry(500, 32, 32);
const skyMaterial = new THREE.ShaderMaterial({
    uniforms: {
        topColor: { value: new THREE.Color(0xffd9e8) },
        bottomColor: { value: new THREE.Color(0x87ceeb) },
        offset: { value: 33 },
        exponent: { value: 0.6 }
    },
    vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            vWorldPosition = worldPosition.xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,
    fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
            float h = normalize(vWorldPosition + offset).y;
            gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
        }
    `,
    side: THREE.BackSide
});
const sky = new THREE.Mesh(skyGeometry, skyMaterial);
scene.add(sky);

// Chunk management
function getChunkKey(x, z) {
    return `${x},${z}`;
}

function updateChunks() {
    const playerChunkX = Math.floor(camera.position.x / chunkSize);
    const playerChunkZ = Math.floor(camera.position.z / chunkSize);

    const neededChunks = new Set();

    // Determine which chunks should be loaded
    for (let x = playerChunkX - loadDistance; x <= playerChunkX + loadDistance; x++) {
        for (let z = playerChunkZ - loadDistance; z <= playerChunkZ + loadDistance; z++) {
            const key = getChunkKey(x, z);
            neededChunks.add(key);

            // Create chunk if it doesn't exist
            if (!chunks.has(key)) {
                chunks.set(key, new WorldChunk(x, z));
            }
        }
    }

    // Remove chunks that are too far
    for (const [key, chunk] of chunks.entries()) {
        if (!neededChunks.has(key)) {
            chunk.remove();
            chunks.delete(key);
        }
    }
}

// Initial chunk load
updateChunks();

// Animation loop
const clock = new THREE.Clock();
let lastChunkUpdate = 0;

function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const time = clock.getElapsedTime();

    // Update movement
    if (controls.isLocked) {
        const speed = speedBoost ? 20 : 10;

        velocity.x -= velocity.x * 10.0 * delta;
        velocity.z -= velocity.z * 10.0 * delta;
        velocity.y -= velocity.y * 10.0 * delta;

        direction.z = Number(moveForward) - Number(moveBackward);
        direction.x = Number(moveRight) - Number(moveLeft);
        direction.y = Number(moveUp) - Number(moveDown);
        direction.normalize();

        if (moveForward || moveBackward) velocity.z -= direction.z * speed * delta;
        if (moveLeft || moveRight) velocity.x -= direction.x * speed * delta;
        if (moveUp || moveDown) velocity.y += direction.y * speed * delta;

        controls.moveRight(-velocity.x * delta);
        controls.moveForward(-velocity.z * delta);
        camera.position.y += velocity.y * delta;

        // Clamp camera height
        if (camera.position.y < 1) camera.position.y = 1;
        if (camera.position.y > 50) camera.position.y = 50;

        // Update chunks periodically
        if (time - lastChunkUpdate > 0.5) {
            updateChunks();
            lastChunkUpdate = time;
        }
    }

    // Animate falling petals
    petals.forEach(petal => {
        petal.position.add(petal.userData.velocity);
        petal.rotation.x += petal.userData.rotationSpeed.x;
        petal.rotation.y += petal.userData.rotationSpeed.y;
        petal.rotation.z += petal.userData.rotationSpeed.z;

        // Reset petal if it falls too low or drifts too far
        if (petal.position.y < 0 ||
            Math.abs(petal.position.x - camera.position.x) > 100 ||
            Math.abs(petal.position.z - camera.position.z) > 100) {
            petal.position.set(
                camera.position.x + (Math.random() - 0.5) * 100,
                20 + Math.random() * 30,
                camera.position.z + (Math.random() - 0.5) * 100
            );
        }

        // Gentle sine wave motion
        petal.position.x += Math.sin(time + petal.position.y) * 0.01;
        petal.position.z += Math.cos(time + petal.position.y) * 0.01;
    });

    // Animate lights
    pinkLight1.position.x = Math.sin(time * 0.5) * 30;
    pinkLight1.position.z = Math.cos(time * 0.5) * 30;
    pinkLight2.position.x = Math.sin(time * 0.5 + Math.PI) * 30;
    pinkLight2.position.z = Math.cos(time * 0.5 + Math.PI) * 30;

    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Start animation
animate();

console.log('🌸 Cherry Blossom Explorer loaded! Click to start exploring.');
