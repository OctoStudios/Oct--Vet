/* Octó Vet: navigation and initialization of the static educational modules. */
import { initBreeds } from './breeds.js';
import { initCharts } from './charts.js';
import { initSimulator } from './simulator.js';
import { initDairyPanel, stationDescription } from './dairy.js';
import { loadHerd } from './farm-data.js';
import { select } from './store.js';
import { initAnatomy } from './anatomy.js';
import { initNutrition } from './nutrition.js';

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
    if (link.dataset.section === view.id) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  if (target && target !== view) target.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
  if (focus) { const heading = view.querySelector('h1,h2'); if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); } }
}
function showError(message) { const note=document.createElement('p'); note.className='notice'; note.setAttribute('role','alert'); note.textContent=message; $('conteudo')?.prepend(note); }
async function start() {
  window.addEventListener('hashchange',()=>route(true)); route(false);
  try {
    const response=await fetch(new URL('./breeds.json',import.meta.url));
    if(!response.ok) throw new Error(`HTTP ${response.status} ao carregar os dados de raças`);
    const data=await response.json();
    if(!Array.isArray(data.breeds)||!data.sources) throw new Error('Formato inválido em breeds.json');
    initBreeds(data); initCharts(data); initAnatomy(); initNutrition();
    const jersey=data.breeds.find((breed)=>breed.id==='jersey');
    if(!jersey) throw new Error('Ficha Jersey não encontrada');
    const herd=loadHerd().filter((animal)=>animal.breedId==='jersey');
    const dairy=initDairyPanel(herd,jersey);
    const stationInfo=$('farm-station-info');
    simulator=initSimulator({herd,onAnimalSelected(animal){dairy.select(animal);select('jersey');},onStationSelected(id){if(stationInfo) stationInfo.textContent=stationDescription(id);}});
    if(!simulator) showError('A fazenda 3D não iniciou. Verifique a conexão para carregar Three.js, o suporte WebGL e tente recarregar a página. Os módulos textuais continuam disponíveis.');
    window.addEventListener('pagehide',()=>simulator?.dispose(),{once:true});
  } catch(error) { console.error(error); showError(`Não foi possível carregar os módulos: ${error.message}. Confira a conexão e recarregue a página.`); }
}
start();
