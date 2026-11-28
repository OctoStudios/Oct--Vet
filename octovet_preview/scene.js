/* Three.js-compatible scene module. */
export function createScene(THREE, canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbfd2a0);
  scene.fog = new THREE.Fog(0xbfd2a0, 42, 82);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 250);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const hemisphere = new THREE.HemisphereLight(0xeaf4d8, 0x5b4a33, 2.1);
  scene.add(hemisphere);
  const sun = new THREE.DirectionalLight(0xfff2c8, 2.2);
  sun.position.set(-24, 38, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -42;
  sun.shadow.camera.right = 42;
  sun.shadow.camera.top = 42;
  sun.shadow.camera.bottom = -42;
  scene.add(sun);

  return { THREE, scene, camera, renderer };
}

export function createGround(THREE, scene) {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 60),
    new THREE.MeshStandardMaterial({ color: 0x7e9a52, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 60),
    new THREE.MeshStandardMaterial({ color: 0xbda27a, roughness: 1 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.012, 0);
  road.receiveShadow = true;
  scene.add(road);

  for (let i = 0; i < 160; i++) {
    const grass = new THREE.Mesh(
      new THREE.ConeGeometry(0.04, 0.42, 4),
      new THREE.MeshStandardMaterial({ color: i % 3 ? 0x66864a : 0x91aa61, roughness: 1 })
    );
    grass.position.set((Math.random() - 0.5) * 70, 0.2, (Math.random() - 0.5) * 50);
    grass.rotation.y = Math.random() * Math.PI;
    scene.add(grass);
  }
}

export function createBarn(THREE, scene) {
  const group = new THREE.Group();
  group.position.set(-22, 0, -16);

  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(18, 7, 12),
    new THREE.MeshStandardMaterial({ color: 0x8b5035, roughness: 0.9 })
  );
  walls.position.y = 3.5;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  const roof = new THREE.Mesh(
    new THREE.CylinderGeometry(8.8, 8.8, 20, 3, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x4e5960, roughness: 0.85, side: THREE.DoubleSide })
  );
  roof.position.set(0, 8.2, 0);
  roof.rotation.z = Math.PI / 2;
  roof.rotation.y = Math.PI / 2;
  roof.castShadow = true;
  group.add(roof);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 5.2, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x5d3928, roughness: 1 })
  );
  door.position.set(0, 2.6, 6.08);
  group.add(door);

  scene.add(group);
  return group;
}

export function createMilkingArea(THREE, scene) {
  const group = new THREE.Group();
  group.position.set(19, 0, -14);

  const platform = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.25, 9),
    new THREE.MeshStandardMaterial({ color: 0xd6d1bc, roughness: 0.9 })
  );
  platform.position.y = 0.125;
  platform.receiveShadow = true;
  group.add(platform);

  const railMaterial = new THREE.MeshStandardMaterial({ color: 0xc5cbd0, metalness: 0.55, roughness: 0.35 });
  for (let x = -6; x <= 6; x += 3) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 7.5, 8), railMaterial);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(x, 1.3, 0);
    group.add(rail);
  }

  scene.add(group);
  return group;
}

export function createCorral(THREE, scene) {
  const group = new THREE.Group();
  group.position.set(18, 0, 13);

  const mat = new THREE.MeshStandardMaterial({ color: 0xddd2b2, roughness: 0.95 });
  for (const z of [-7, 7]) {
    for (let x = -9; x <= 9; x += 3) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.8, 8), mat);
      post.position.set(x, 0.9, z);
      post.castShadow = true;
      group.add(post);
    }
  }
  for (const x of [-9, 9]) {
    for (let z = -7; z <= 7; z += 3) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.8, 8), mat);
      post.position.set(x, 0.9, z);
      post.castShadow = true;
      group.add(post);
    }
  }

  const railMat = new THREE.MeshStandardMaterial({ color: 0x9a7b51, roughness: 1 });
  for (const z of [-7, 7]) {
    for (const y of [0.65, 1.25]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(18, 0.12, 0.12), railMat);
      rail.position.set(0, y, z);
      group.add(rail);
    }
  }

  scene.add(group);
  return group;
}

export function createFeedAndWater(THREE, scene) {
  const feed = new THREE.Group();
  feed.position.set(-8, 0, 16);
  const trough = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.8, 2),
    new THREE.MeshStandardMaterial({ color: 0x4f5d62, roughness: 0.7 })
  );
  trough.position.y = 0.55;
  trough.castShadow = true;
  feed.add(trough);
  const ration = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.12, 1.6),
    new THREE.MeshStandardMaterial({ color: 0xc49a54, roughness: 1 })
  );
  ration.position.y = 1.02;
  feed.add(ration);
  scene.add(feed);

  const water = new THREE.Group();
  water.position.set(7, 0, 16);
  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 1.8, 0.7, 24),
    new THREE.MeshStandardMaterial({ color: 0x9ab8bb, metalness: 0.15, roughness: 0.45 })
  );
  basin.position.y = 0.5;
  basin.castShadow = true;
  water.add(basin);
  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(1.85, 1.85, 0.03, 24),
    new THREE.MeshStandardMaterial({ color: 0x77afc4, roughness: 0.2 })
  );
  liquid.position.y = 0.86;
  water.add(liquid);
  scene.add(water);

  return { feed, water };
}
