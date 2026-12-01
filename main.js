import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const host = document.getElementById('scene');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x14100e, 2.2, 4.5);

const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 20);

const TARGET = new THREE.Vector3(0, 0.79, 0);
const DIR = new THREE.Vector3(0.55, 0.78, 0.62).normalize();

// Cadrage automatique : le diorama tient entierement, quel que soit le format d'ecran
function frame() {
  const radius = 0.58;
  const vFov = (camera.fov * Math.PI) / 180;
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
  const d = Math.max(radius / Math.sin(vFov / 2), radius / Math.sin(hFov / 2)) * 1.08;
  camera.position.copy(TARGET).addScaledVector(DIR, d);
  camera.lookAt(TARGET);
}

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(TARGET);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 0.6;
controls.maxDistance = 2.4;
controls.maxPolarAngle = Math.PI / 2.15;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.55;
controls.enablePan = false;

frame();

// Lumières : une clé chaude, un remplissage froid, un sol d'ombre
scene.add(new THREE.HemisphereLight(0xffe9d0, 0x241a16, 0.38));

const key = new THREE.DirectionalLight(0xfff0dc, 2.8);
key.position.set(1.4, 2.6, 1.2);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 6;
const s = 1.2;
Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s });
key.shadow.bias = -0.0012;
scene.add(key);

const rim = new THREE.DirectionalLight(0xffb37a, 0.9);
rim.position.set(-1.2, 0.9, -1.8);
scene.add(rim);

const fill = new THREE.DirectionalLight(0x9ec6ff, 0.5);
fill.position.set(-1.6, 1.2, -1.4);
scene.add(fill);

// Sol (reçoit l'ombre, se fond dans le fond)
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(3, 48),
  new THREE.MeshStandardMaterial({ color: 0x241c18, roughness: 1 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const loader = new GLTFLoader();
const gltf = await loader.loadAsync('diorama-plat-01.glb');

gltf.scene.traverse((o) => {
  if (o.isMesh) {
    o.castShadow = true;
    o.receiveShadow = true;
    if (o.material) o.material.envMapIntensity = 0.6;
  }
});
scene.add(gltf.scene);

document.getElementById('loader').classList.add('done');

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  frame();
});

// Rotation automatique qui s'arrête dès que l'utilisateur touche la scène
let idle = true;
controls.addEventListener('start', () => { idle = false; controls.autoRotate = false; });
setTimeout(() => { if (idle) controls.autoRotate = true; }, 1200);

function tick() {
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();