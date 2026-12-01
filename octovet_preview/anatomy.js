/* Introductory bovine anatomy content for the functional educational prototype. */
const systems = [
  { id: 'digestorio', name: 'Digestório', structures: [
    { name: 'Rúmen', place: 'Compartimento fermentativo de maior volume, situado principalmente no lado esquerdo do abdômen.', function: 'Abriga fermentação microbiana e participa da digestão de componentes fibrosos. O processo depende da dieta e da microbiota ruminal.' },
    { name: 'Retículo', place: 'Anterior ao rúmen, em continuidade funcional com ele.', function: 'Participa da movimentação e seleção de partículas e da dinâmica da ruminação.' },
    { name: 'Omaso', place: 'Entre o retículo e o abomaso.', function: 'Suas lâminas internas ampliam a superfície de contato; participa da absorção de água e componentes do conteúdo digestivo.' },
    { name: 'Abomaso', place: 'Compartimento glandular do estômago dos ruminantes.', function: 'Secreta componentes do suco gástrico e participa da digestão química, incluindo proteínas.' },
    { name: 'Intestino delgado', place: 'Porção intestinal após o abomaso.', function: 'Local importante de digestão enzimática e absorção de nutrientes.' },
  ] },
  { id: 'respiratorio', name: 'Respiratório', structures: [
    { name: 'Traqueia', place: 'Conduz o ar entre a laringe e os brônquios.', function: 'Via aérea de condução; divide-se em brônquios que seguem para os pulmões.' },
    { name: 'Pulmões', place: 'Na cavidade torácica, protegidos pela caixa torácica.', function: 'Participam das trocas gasosas entre o ar e o sangue.' },
    { name: 'Diafragma', place: 'Separa as cavidades torácica e abdominal.', function: 'Músculo importante para os movimentos ventilatórios.' },
  ] },
  { id: 'cardiovascular', name: 'Cardiovascular', structures: [
    { name: 'Coração', place: 'Na cavidade torácica, entre os pulmões.', function: 'Bombeia o sangue pela circulação pulmonar e sistêmica.' },
    { name: 'Vasos sanguíneos', place: 'Distribuídos por todo o organismo.', function: 'Artérias, veias e capilares conduzem o sangue e permitem trocas com os tecidos.' },
  ] },
  { id: 'urinario', name: 'Urinário', structures: [
    { name: 'Rins', place: 'Na região dorsal do abdômen.', function: 'Filtram o sangue e participam do equilíbrio hídrico e eletrolítico.' },
    { name: 'Bexiga urinária', place: 'Na cavidade pélvica.', function: 'Armazena temporariamente a urina antes da eliminação.' },
  ] },
];
const $ = (id) => document.getElementById(id);
const make = (tag, text) => { const el = document.createElement(tag); el.textContent = text; return el; };
export function initAnatomy() {
  const nav = $('anatomy-systems'), items = $('anatomy-structures-items'), title = $('anatomy-structures-title'), detail = $('anatomy-detail');
  if (!nav || !items || !detail) return;
  let activeSystem = null;
  function showSystem(system) {
    activeSystem = system;
    title.textContent = `Estruturas · ${system.name}`;
    nav.querySelectorAll('button').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.system === system.id)));
    items.replaceChildren();
    system.structures.forEach((structure, index) => {
      const li = document.createElement('li'); const button = make('button', structure.name); button.type = 'button';
      button.addEventListener('click', () => showStructure(structure, button)); li.append(button); items.append(li);
      if (index === 0) showStructure(structure, button);
    });
  }
  function showStructure(structure, button) {
    items.querySelectorAll('button').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    detail.replaceChildren(make('h3', structure.name), make('p', `Localização: ${structure.place}`), make('p', `Função: ${structure.function}`), make('p', 'Resumo introdutório baseado no dossiê PESQ-BASE; consulte bibliografia veterinária revisada para aprofundamento.'));
  }
  systems.forEach((system) => { const button = make('button', system.name); button.type = 'button'; button.dataset.system = system.id; button.addEventListener('click', () => showSystem(system)); nav.append(button); });
  showSystem(systems[0]);
}
