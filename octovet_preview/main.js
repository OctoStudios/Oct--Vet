/* Octó Vet | Jersey Dairy Farm: navigation and module initialization. */
import { initBreeds } from './breeds.js';
import { initCharts } from './charts.js';
import { initFarm } from './farm.js';

const VIEWS = ['inicio', 'atlas', 'anatomia', 'nutricao', 'racas'];
const $ = (id) => document.getElementById(id);

function route(focus) {
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id ? document.getElementById(id) : null;
  const view = (target && target.closest('.view')) || $(VIEWS.includes(id) ? id : 'inicio');
  document.querySelectorAll('.view').forEach((v) => { v.hidden = v !== view; });
  document.querySelectorAll('#main-nav a').forEach((a) => {
    if (a.dataset.section === view.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (target && target !== view) target.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
  if (focus) { const hd = view.querySelector('h1, h2'); if (hd) { hd.tabIndex = -1; hd.focus({ preventScroll: true }); } }
}

function stubs() {
  const err = $('viewer-error');
  if (err) {
    $('viewer-error-text').textContent = 'O atlas anatômico 3D ainda não está disponível. O ambiente da fazenda está em desenvolvimento.';
    $('viewer-retry').hidden = true; err.hidden = false;
  }
  ['btn-rotate-left', 'btn-rotate-right', 'btn-zoom-in', 'btn-zoom-out', 'btn-autorotate', 'btn-reset-view'].forEach((id) => { if ($(id)) $(id).disabled = true; });
  document.querySelectorAll('[data-loading]').forEach((e) => { e.textContent = 'Módulo educativo ainda não implementado nesta versão.'; });
  document.querySelectorAll('#nutrition-form input, #nutrition-form select, #nutrition-form button').forEach((e) => { e.disabled = true; });
  if ($('nutrition-count')) $('nutrition-count').textContent = 'Busca de nutrientes indisponível nesta versão.';
}

function validateBreedData(data) {
  if (!data || !Array.isArray(data.breeds) || !data.breeds.length || !data.sources) {
    throw new Error('Formato inválido em breeds.json: esperado { breeds: [], sources: {} }.');
  }
}

async function start() {
  window.addEventListener('hashchange', () => route(true));
  route(false); stubs();
  try {
    // O documento e breeds.json residem no mesmo diretório publicado pelo Pages.
    const res = await fetch('./breeds.json');
    if (!res.ok) throw new Error(`HTTP ${res.status} ao carregar ./breeds.json`);
    const data = await res.json();
    validateBreedData(data);
    initBreeds(data); initCharts(data); initFarm(data);
  } catch (e) {
    console.error(e);
    const p = document.createElement('p');
    p.className = 'notice'; p.setAttribute('role', 'alert');
    p.textContent = `Não foi possível inicializar os módulos educativos: ${e.message}. Abra o site por um servidor HTTP e confira o caminho de breeds.json.`;
    $('conteudo').prepend(p);
  }
}
start();
