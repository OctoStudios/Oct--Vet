/* Searchable introductory nutrition concepts; no clinical prescription or thresholds. */
const concepts = [
  { id:'energia', name:'Energia', category:'energia', keywords:'metabolismo crescimento manutenção produção', summary:'A energia sustenta manutenção, crescimento, termorregulação e produção. A disponibilidade adequada depende da categoria animal, do ambiente e da composição da dieta.', caution:'Não há cálculo de exigências nesta versão. Não use esta descrição para formular dieta individual.' },
  { id:'proteina', name:'Proteína', category:'proteina', keywords:'aminoácidos rúmen degradável metabolizável', summary:'Em ruminantes, é importante distinguir proteína degradável no rúmen, proteína não degradável e proteína metabolizável. A utilização depende também da fermentação e da energia disponível.', caution:'Não representa uma recomendação de quantidade ou suplementação.' },
  { id:'fibra', name:'Fibra', category:'fibra', keywords:'FDN ruminação mastigação saliva', summary:'A fibra está relacionada à mastigação, ruminação, produção de saliva e dinâmica ruminal. Fibra em detergente neutro e fibra fisicamente efetiva são conceitos relacionados, mas não equivalentes.', caution:'A adequação depende da dieta completa e das características do alimento.' },
  { id:'agua', name:'Água', category:'agua', keywords:'hidratação consumo temperatura', summary:'A água participa do transporte de nutrientes, regulação térmica, digestão, absorção e eliminação de metabólitos. A necessidade varia com o animal, a dieta e o ambiente.', caution:'O protótipo não mede consumo nem qualidade da água.' },
  { id:'minerais', name:'Minerais', category:'mineral', keywords:'cálcio fósforo magnésio cobre zinco selênio', summary:'Minerais participam de funções estruturais, metabólicas, enzimáticas e eletrolíticas. Interações entre nutrientes e disponibilidade biológica também importam.', caution:'Deficiência ou excesso não podem ser identificados apenas por esta página; procure avaliação profissional e referências técnicas.' },
];
const $ = (id) => document.getElementById(id);
const make = (tag, text) => { const el = document.createElement(tag); el.textContent = text; return el; };
export function initNutrition() {
  const form=$('nutrition-form'), query=$('nutrition-search'), category=$('nutrition-class'), list=$('nutrient-list'), count=$('nutrition-count'), detail=$('nutrient-detail');
  if (!form || !query || !category || !list || !count || !detail) return;
  function show(item) { detail.replaceChildren(make('h3', item.name), make('p', item.summary), make('p', item.caution), make('p', 'Conteúdo introdutório; confira as fontes técnicas do PESQ-BASE e não use como prescrição veterinária.')); }
  function render() {
    const q=query.value.trim().toLocaleLowerCase('pt-BR');
    const found=concepts.filter((item) => (!category.value || item.category===category.value) && (!q || `${item.name} ${item.keywords} ${item.summary}`.toLocaleLowerCase('pt-BR').includes(q)));
    list.replaceChildren(); count.textContent=`${found.length} conceito(s) encontrado(s).`;
    found.forEach((item,index) => { const li=document.createElement('li'); li.className='nutrition-item'; const button=make('button',item.name); button.type='button'; button.setAttribute('aria-pressed','false'); button.addEventListener('click',()=>{list.querySelectorAll('button').forEach((b)=>b.setAttribute('aria-pressed',String(b===button))); show(item);}); li.append(button); list.append(li); if(index===0) { button.setAttribute('aria-pressed','true'); show(item); } });
    if (!found.length) detail.replaceChildren(make('h3','Nenhum resultado'),make('p','Tente outro termo ou limpe os filtros.'));
  }
  query.addEventListener('input',render); category.addEventListener('change',render); form.addEventListener('reset',()=>setTimeout(render,0)); render();
}
