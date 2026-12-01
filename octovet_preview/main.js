/* Octó Vet: navigation and initialization of the static educational modules. */
import { initBreeds } from './breeds.js';
import { initCharts } from './charts.js';
import { initDairyPanel, stationDescription } from './dairy.js';
import { loadHerd } from './farm-data.js';
import { select } from './store.js';
import { initAnatomy } from './anatomy.js';
import { initNutrition } from './nutrition.js';

const VIEWS = ['inicio', 'fazenda', 'anatomia', 'nutricao', 'racas'];
const $ = (id) => document.getElementById(id);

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
    const heading = view.querySelector('h1,h2');
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }
  window.dispatchEvent(new Event('octovet:route'));
}

function showError(message) {
  const note = document.createElement('p');
  note.className = 'notice';
  note.setAttribute('role', 'alert');
  note.textContent = message;
  $('conteudo')?.prepend(note);
}

function initCoverPhoto() {
  const cover = document.querySelector('.photo-slot');
  if (!cover || cover.querySelector('img')) return;
  const image = document.createElement('img');
  image.src = 'https://upload.wikimedia.org/wikipedia/commons/3/3c/Jersey_cows_near_Brighstone%2C_Isle_of_Wight%2C_England.jpg';
  image.alt = 'Vacas Jersey pastando em um campo verde, perto de Brighstone, na Ilha de Wight.';
  image.loading = 'eager';
  image.decoding = 'async';
  image.addEventListener('error', () => {
    image.remove();
    const pending = cover.querySelector('.photo-pending');
    if (pending) pending.textContent = 'A foto da capa não carregou. Verifique a conexão e recarregue a página.';
  }, { once: true });
  cover.prepend(image);
}

async function start() {
  window.addEventListener('hashchange', () => route(true));
  route(false);
  initCoverPhoto();

  let data;
  try {
    const response = await fetch(new URL('./breeds.json', import.meta.url));
    if (!response.ok) throw new Error(`HTTP ${response.status} ao carregar os dados de raças`);
    data = await response.json();
    if (!Array.isArray(data.breeds) || !data.sources) throw new Error('Formato inválido em breeds.json');
    initBreeds(data);
    initCharts(data);
    initAnatomy();
    initNutrition();
  } catch (error) {
    console.error(error);
    showError(`Não foi possível carregar os módulos de conteúdo: ${error.message}. Confira a conexão e recarregue a página.`);
    return;
  }

  const jersey = data.breeds.find((breed) => breed.id === 'jersey');
  if (!jersey) {
    showError('A ficha Jersey não foi encontrada; a fazenda 3D não pode ser iniciada.');
    return;
  }

  try {
    const herd = loadHerd().filter((animal) => animal.breedId === 'jersey');
    const dairy = initDairyPanel(herd, jersey);
    const stationInfo = $('farm-station-info');

    // Try a direct local-module import. If it fails, report the exact CDN/WebGL cause.
    const { initSimulator } = await import('./simulator.js');
    const simulator = initSimulator({
      herd,
      onAnimalSelected(animal) { dairy.select(animal); select('jersey'); },
      onStationSelected(id) { if (stationInfo) stationInfo.textContent = stationDescription(id); },
    });

    if (!simulator) {
      showError('A fazenda 3D não iniciou. Verifique o suporte WebGL no navegador e recarregue a página. A pesquisa e os demais módulos continuam disponíveis.');
    } else {
      const resize = () => window.dispatchEvent(new Event('octovet:resize'));
      window.addEventListener('octovet:route', resize);
      window.addEventListener('resize', resize);
      window.addEventListener('pagehide', () => simulator.dispose(), { once: true });
    }
  } catch (error) {
    console.error('Falha ao carregar a fazenda 3D:', error);
    showError(`A fazenda 3D não carregou: ${error.message}. Verifique a conexão com o CDN Three.js e o suporte WebGL; a pesquisa continua disponível.`);
  }
}

start();
