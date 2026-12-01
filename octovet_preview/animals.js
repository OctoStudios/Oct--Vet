/* Stylized Jersey cattle models built from Three.js primitives (no external asset dependency). */
const mat = (THREE, color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });

function part(THREE, parent, geometry, material, position, scale = null) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  if (scale) mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function createJerseyCow(THREE, animal, position = [0, 0, 0]) {
  const root = new THREE.Group();
  root.position.set(...position);
  root.userData.animalId = animal.id;
  root.userData.animal = animal;
  const coat = mat(THREE, 0x9a5a32);
  const coatLight = mat(THREE, 0xb8794b);
  const cream = mat(THREE, 0xe7d9bb);
  const muzzle = mat(THREE, 0x4a3028);
  const hoof = mat(THREE, 0x3e3029);
  const udder = mat(THREE, 0xc98d82);
  const eye = mat(THREE, 0x191410, 0.35);

  const body = part(THREE, root, new THREE.SphereGeometry(1, 16, 12), coatLight, [0, 1.35, 0], [1.32, 0.78, 0.67]);
  body.userData.body = true;
  part(THREE, root, new THREE.SphereGeometry(0.55, 14, 12), coat, [0.83, 1.85, 0], [0.62, 0.7, 0.57]);
  const head = new THREE.Group();
  head.position.set(1.05, 2.03, 0);
  root.add(head);
  part(THREE, head, new THREE.SphereGeometry(0.48, 14, 12), coat, [0.25, 0, 0], [0.75, 0.92, 0.65]);
  part(THREE, head, new THREE.SphereGeometry(0.29, 12, 10), cream, [0.57, -0.28, 0], [0.78, 0.52, 0.78]);
  part(THREE, head, new THREE.SphereGeometry(0.17, 12, 10), muzzle, [0.76, -0.24, 0], [0.8, 0.55, 0.8]);

  for (const side of [-1, 1]) {
    part(THREE, head, new THREE.SphereGeometry(0.09, 10, 8), eye, [0.38, 0.1, side * 0.39]);
    const ear = part(THREE, head, new THREE.SphereGeometry(0.23, 10, 8), coatLight, [-0.06, 0.12, side * 0.6], [1, 0.32, 0.45]);
    ear.rotation.y = side * -0.3;
  }

  const legs = [];
  for (const x of [-0.78, 0.8]) {
    for (const z of [-0.4, 0.4]) {
      const leg = new THREE.Group();
      leg.position.set(x, 0.88, z);
      root.add(leg);
      part(THREE, leg, new THREE.CylinderGeometry(0.13, 0.1, 0.82, 8), coat, [0, -0.32, 0]);
      part(THREE, leg, new THREE.CylinderGeometry(0.12, 0.15, 0.18, 8), hoof, [0.02, -0.79, 0]);
      legs.push(leg);
    }
  }

  const udderGroup = new THREE.Group();
  udderGroup.position.set(-0.45, 0.86, 0);
  root.add(udderGroup);
  part(THREE, udderGroup, new THREE.SphereGeometry(0.34, 12, 10), udder, [0, -0.05, 0], [1.12, 0.72, 0.9]);
  for (const x of [-0.18, 0.18]) for (const z of [-0.13, 0.13]) {
    part(THREE, udderGroup, new THREE.CylinderGeometry(0.045, 0.035, 0.22, 8), udder, [x, -0.27, z]);
  }

  const tail = new THREE.Group();
  tail.position.set(-1.23, 1.72, 0);
  root.add(tail);
  part(THREE, tail, new THREE.CylinderGeometry(0.055, 0.04, 0.9, 8), coat, [0, -0.4, 0]);
  part(THREE, tail, new THREE.SphereGeometry(0.12, 8, 8), hoof, [0, -0.87, 0]);

  const label = animal.name || animal.id;
  root.userData.animation = { legs, tail, head, body, phase: Math.random() * Math.PI * 2 };
  root.userData.label = label;
  root.traverse((object) => { if (object.isMesh) object.userData.animalId = animal.id; });
  return root;
}

export function animateJerseyCow(cow, elapsed, moving = true) {
  const rig = cow?.userData.animation;
  if (!rig) return;
  rig.phase = elapsed * (moving ? 5 : 1.2) + (cow.userData.phaseOffset || 0);
  const gait = moving ? Math.sin(rig.phase) * 0.32 : Math.sin(rig.phase) * 0.025;
  rig.legs.forEach((leg, index) => { leg.rotation.z = gait * (index % 2 ? -1 : 1); });
  rig.tail.rotation.z = Math.sin(elapsed * 1.8) * 0.22;
  rig.head.rotation.z = Math.sin(elapsed * 1.1) * 0.035;
  rig.body.position.y = 1.35 + Math.sin(elapsed * 2) * (moving ? 0.035 : 0.012);
}
