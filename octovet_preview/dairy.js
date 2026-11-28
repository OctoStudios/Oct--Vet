/* Dairy panel presentation. No milk yield or clinical values are fabricated. */
import { herdSummary } from './farm-data.js';

const $ = (id) => document.getElementById(id);
const text = (tag, value) => {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
};

export function initDairyPanel(herd, jerseyProfile) {
  const list = $('farm-herd-list');
  const detail = $('farm-info');
  const summary = $('dairy-summary');
  if (!list || !detail || !summary) return { select: () => {} };

  const total = herdSummary(herd);
  summary.replaceChildren();
  summary.append(text('p', `Rebanho demonstrativo: ${total.total} Jersey · ${total.lactating} em lactação.`));
  summary.append(text('p', total.milkDataComplete
    ? `Produção informada: ${total.milkLiters} L (dados cadastrados).`
    : 'Produção diária: sem dados individuais informados; nenhum valor foi estimado.'));
  summary.append(text('p', 'Estados e nomes são dados demonstrativos de interface, não registros clínicos ou zootécnicos reais.'));

  list.replaceChildren();
  herd.forEach((animal) => {
    const li = document.createElement('li');
    const button = text('button', `${animal.name} · ${animal.category}`);
    button.type = 'button';
    button.className = 'btn farm-animal-button';
    button.dataset.animalId = animal.id;
    li.append(button);
    list.append(li);
  });

  function select(animal) {
    if (!animal) return;
    detail.replaceChildren();
    detail.append(text('h4', `${animal.name} · Jersey`));
    const data = document.createElement('dl');
    data.className = 'spec-list';
    const facts = [
      ['Categoria', animal.category],
      ['Estado demonstrativo', animal.status],
      ['Produção individual', Number.isFinite(animal.milkLiters) ? `${animal.milkLiters} L` : 'Não informada'],
      ['Registro veterinário', 'Nenhum registro individual fornecido'],
      ['Raça', jerseyProfile?.name || 'Jersey'],
    ];
    facts.forEach(([label, value]) => {
      const row = document.createElement('div');
      row.append(text('dt', label), text('dd', value));
      data.append(row);
    });
    detail.append(data);
    const note = text('p', animal.notes || 'Não há observações registradas.');
    detail.append(note);
    const breedLink = document.createElement('a');
    breedLink.href = '#breed-jersey';
    breedLink.textContent = 'Abrir ficha educativa Jersey e referências';
    detail.append(breedLink);
  }

  return { select };
}

export function stationDescription(id) {
  const descriptions = {
    milking: 'Área de ordenha: ponto de interação demonstrativo. Não há registro de ordenha ou produção conectada.',
    corral: 'Curral: instalação representada para navegação; não simula manejo clínico.',
    feed: 'Cocho: representação visual. Não prescreve dieta nem quantidade de alimento.',
    water: 'Bebedouro: representação visual. Não mede consumo ou qualidade da água.',
  };
  return descriptions[id] || 'Instalação da fazenda.';
}
