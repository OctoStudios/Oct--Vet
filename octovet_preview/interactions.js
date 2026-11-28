/* Pointer selection and interactive farm stations. */
export function createInteractions(THREE, camera, renderer, animalRoots, stations, onAnimal, onStation) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let selected = null;

  function setSelected(root) {
    if (selected) selected.traverse((node) => {
      if (node.isMesh && node.material?.emissive) node.material.emissive.setHex(0x000000);
    });
    selected = root;
    if (selected) selected.traverse((node) => {
      if (node.isMesh && node.material?.emissive) node.material.emissive.setHex(0x302010);
    });
  }

  function click(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const roots = [...animalRoots.values()];
    const hits = raycaster.intersectObjects([...roots, ...stations], true);
    if (!hits.length) return;
    let node = hits[0].object;
    while (node && !node.userData.animalId && !node.userData.stationId) node = node.parent;
    if (!node) return;
    if (node.userData.animalId) {
      const root = animalRoots.get(node.userData.animalId);
      if (root) { setSelected(root); onAnimal?.(node.userData.animalId, root.userData.animal); }
    } else if (node.userData.stationId) {
      onStation?.(node.userData.stationId);
    }
  }

  renderer.domElement.addEventListener('click', click);
  return {
    getSelected: () => selected,
    selectAnimal(id) {
      const root = animalRoots.get(id);
      if (!root) return false;
      setSelected(root); onAnimal?.(id, root.userData.animal); return true;
    },
    dispose() { renderer.domElement.removeEventListener('click', click); setSelected(null); },
  };
}

export function markStation(object, id) {
  object.userData.stationId = id;
  object.traverse?.((child) => { child.userData.stationId = id; });
  return object;
}
