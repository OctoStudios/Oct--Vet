/* Octó Vet | Jersey Dairy Farm: navigation and module initialization. */
import { initBreeds } from './breeds.js';
import { initCharts } from './charts.js';
import { initFarm } from './farm.js';
import { initSimulator } from './simulator.js';
import { initDairyPanel, stationDescription } from './dairy.js';
import { loadHerd } from './farm-data.js';
import { select } from './store.js';

const VIEWS = ['inicio', 'fazenda', 'anatomia', 'nutricao', 'racas'];
const $ = (id) => document.getElementById(id);
let simulator;

function route(focus = false) {
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id ? $(id) : null;
  const view = (target && target.closest('.view')) || $(VIEWS.includes(id) ? id : 'inicio');
  if (!view) return;
  document.querySelectorAll('.view').forEach((section) => { section.hidden = section !== view; });
  document.querySelectorAll('#main-nav a').forEach((link) => {
    if (link.dataset.section === view.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (target && target !== view) target.scrollIntoView({ block: 'start' });
  else window.scrollTo(0, 0);
  if (focus) {
    const heading = view.querySelector('h1, h2');
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }
}

function validateBreedData(data) {
  if (!data || !Array.isArray(data.breeds) || !data.breeds.length || !data.sources) {
    throw new Error('Formato inválido em breeds.json: esperado { breeds: [], sources: {} }.');
  }
  for (const breed of data.breeds) {
    if (!breed.id || !breed.name || !breed.fields) throw new Error('Há uma ficha de raça incompleta em breeds.json.');
  }
}

function showError(message) {
  const notice = document.createElement('p');
  notice.className = 'notice';
  notice.setAttribute('role', 'alert');
  notice.textContent = message;
  $('conteudo')?.prepend(notice);
}

async function start() {
  window.addEventListener('hashchange', () => route(true));
  route(false);
  try {
    const dataUrl = new URL('./breeds.json', import.meta.url);
    const response = await fetch(dataUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status} ao carregar ${dataUrl.pathname}`);
    const data = await response.json();
    validateBreedData(data);

    // Os módulos educativos continuam a usar o conjunto completo de raças.
    initBreeds(data);
    initCharts(data);
    initFarm(data); // Mantém compatibilidade com o cercado educativo antigo, se presente.

    // O simulador operacional recebe apenas Jersey; dados de outros perfis ficam no Atlas educativo.
    const jersey = data.breeds.find((breed) => breed.id === 'jersey');
    const herd = loadHerd().filter((animal) => animal.breedId === 'jersey');
    const dairy = initDairyPanel(herd, jersey);
    const stationInfo = $('farm-station-info');
    simulator = initSimulator({
      herd,
      onAnimalSelected(animal) {
        dairy.select(animal);
        select('jersey');
      },
      onStationSelected(stationId) {
        if (stationInfo) stationInfo.textContent = stationDescription(stationId);
      },
    });
    if (!simulator) showError('Não foi possível iniciar a fazenda 3D. Verifique suporte WebGL e carregamento do Three.js.');
    window.addEventListener('pagehide', () => simulator?.dispose(), { once: true });
  } catch (error) {
    console.error(error);
    showError(`Não foi possível inicializar a aplicação: ${error.message}. Abra o site por HTTP(S) e confira os arquivos publicados.`);
  }
}

start();
