/* Interactive Three.js dairy farm controller. Uses locally generated assets only. */
import * as THREE from 'three';
import { createScene, createGround, createBarn, createMilkingArea, createCorral, createFeedAndWater } from './scene.js';
import { createCameraController } from './camera.js';
import { createJerseyCow, animateJerseyCow } from './animals.js';
import { createInteractions, markStation } from './interactions.js';
import { selectAnimal } from './store.js';

const $ = (id) => document.getElementById(id);

export function initSimulator({ herd = [], onAnimalSelected, onStationSelected } = {}) {
  const canvas = $('farm3d-canvas');
  if (!canvas || !herd.length) return null;

  let resources;
  try {
    resources = createScene(THREE, canvas);
  } catch (error) {
    console.error('Falha ao criar o renderer 3D:', error);
    return null;
  }
  const { scene, camera, renderer } = resources;
  createGround(THREE, scene);
  createBarn(THREE, scene);
  const milking = markStation(createMilkingArea(THREE, scene), 'milking');
  const corral = markStation(createCorral(THREE, scene), 'corral');
  const farmResources = createFeedAndWater(THREE, scene);
  const feed = markStation(farmResources.feed, 'feed');
  const water = markStation(farmResources.water, 'water');

  const animalRoots = new Map();
  const placements = [[-13, 0, 5], [-8, 0, -3], [3, 0, 7], [12, 0, -2], [25, 0, 21], [0, 0, 24]];
  herd.filter((animal) => animal.breedId === 'jersey').forEach((animal, index) => {
    const cow = createJerseyCow(THREE, animal, placements[index % placements.length]);
    cow.userData.phaseOffset = index * 1.7;
    cow.traverse((node) => {
      if (node.isMesh && node.material) node.material = node.material.clone();
    });
    animalRoots.set(animal.id, cow);
    scene.add(cow);
  });
  if (!animalRoots.size) {
    renderer.dispose();
    return null;
  }

  const cameraControl = createCameraController(THREE, camera, renderer.domElement);
  const interactions = createInteractions(THREE, camera, renderer, animalRoots, [milking, corral, feed, water], (id, animal) => {
    selectAnimal(id);
    const root = animalRoots.get(id);
    if (root) cameraControl.setNearAnimal(root.position);
    onAnimalSelected?.(animal);
  }, (stationId) => onStationSelected?.(stationId));

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  $('farm-camera-admin')?.addEventListener('click', () => cameraControl.setAdministrative());
  $('farm-camera-ground')?.addEventListener('click', () => {
    const selected = interactions.getSelected() || animalRoots.values().next().value;
    if (selected) cameraControl.setNearAnimal(selected.position);
  });
  $('farm-reset')?.addEventListener('click', () => {
    cameraControl.setAdministrative();
    interactions.selectAnimal(animalRoots.keys().next().value);
  });
  $('farm-herd-list')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-animal-id]');
    if (button) interactions.selectAnimal(button.dataset.animalId);
  });

  const clock = new THREE.Clock();
  let frame = 0;
  let running = true;
  const render = () => {
    if (!running) return;
    frame = requestAnimationFrame(render);
    if (document.hidden || !canvas.offsetParent) return;
    const elapsed = clock.getElapsedTime();
    animalRoots.forEach((cow, index) => animateJerseyCow(cow, elapsed + index, true));
    cameraControl.update();
    renderer.render(scene, camera);
  };
  render();

  return {
    scene, camera, renderer, interactions,
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      interactions.dispose();
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
