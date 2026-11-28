/* Farm domain data and Jersey-only starter herd. All production values are explicitly illustrative. */
const HERD_KEY = 'octovet.jerseyFarm.herd.v1';

export const DEFAULT_HERD = [
  { id: 'jersey-001', name: 'Boneca', breedId: 'jersey', category: 'Vaca adulta', status: 'Em lactação', lactationDay: null, milkLiters: null, notes: 'Cadastro demonstrativo; produção individual não informada.' },
  { id: 'jersey-002', name: 'Canela', breedId: 'jersey', category: 'Vaca adulta', status: 'Seca', lactationDay: null, milkLiters: null, notes: 'Cadastro demonstrativo; registros sanitários não informados.' },
  { id: 'jersey-003', name: 'Mel', breedId: 'jersey', category: 'Novilha', status: 'Acompanhamento', lactationDay: null, milkLiters: null, notes: 'Cadastro demonstrativo; dados reprodutivos não informados.' },
  { id: 'jersey-004', name: 'Pérola', breedId: 'jersey', category: 'Vaca adulta', status: 'Em lactação', lactationDay: null, milkLiters: null, notes: 'Cadastro demonstrativo; produção individual não informada.' },
];

function clone(value) { return JSON.parse(JSON.stringify(value)); }

export function loadHerd(storage = globalThis.localStorage) {
  try {
    const saved = storage?.getItem(HERD_KEY);
    if (!saved) return clone(DEFAULT_HERD);
    const herd = JSON.parse(saved);
    if (!Array.isArray(herd) || herd.some((animal) => animal.breedId !== 'jersey' || !animal.id || !animal.name)) {
      return clone(DEFAULT_HERD);
    }
    return herd;
  } catch {
    return clone(DEFAULT_HERD);
  }
}

export function saveHerd(herd, storage = globalThis.localStorage) {
  if (!Array.isArray(herd) || herd.some((animal) => animal.breedId !== 'jersey')) {
    throw new TypeError('O rebanho da fazenda deve conter exclusivamente animais Jersey.');
  }
  try { storage?.setItem(HERD_KEY, JSON.stringify(herd)); } catch { /* Persistence is optional in private/restricted contexts. */ }
  return herd;
}

export function herdSummary(herd) {
  return {
    total: herd.length,
    lactating: herd.filter((animal) => animal.status === 'Em lactação').length,
    milkLiters: herd.reduce((sum, animal) => sum + (Number.isFinite(animal.milkLiters) ? animal.milkLiters : 0), 0),
    milkDataComplete: herd.every((animal) => Number.isFinite(animal.milkLiters)),
  };
}
