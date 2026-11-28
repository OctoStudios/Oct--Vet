/* Shared education selection plus individual animal selection for the dairy simulator. */
const listeners = new Set();
const animalListeners = new Set();
let selected = 'nelore';
let selectedAnimal = null;

export const getSelected = () => selected;
export const getSelectedAnimal = () => selectedAnimal;

export function select(id) {
  if (id === selected) return;
  selected = id;
  listeners.forEach((fn) => fn(id));
}

export function onSelect(fn) {
  listeners.add(fn);
  fn(selected);
  return () => listeners.delete(fn);
}

export function selectAnimal(id) {
  if (id === selectedAnimal) return;
  selectedAnimal = id;
  animalListeners.forEach((fn) => fn(id));
}

export function onAnimalSelect(fn) {
  animalListeners.add(fn);
  fn(selectedAnimal);
  return () => animalListeners.delete(fn);
}
