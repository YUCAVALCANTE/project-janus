// Idioma: ?lang= na URL, depois a escolha salva (a mesma da página inicial), depois o navegador.
const raiz = document.documentElement;
const META = JSON.parse(document.getElementById('meta-idiomas').textContent);
const L = (pt, en) => (raiz.lang === 'en' ? en : pt);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const nf = (v, d = 0) => v.toLocaleString(raiz.lang === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const redesenhar = [];
function aplicarIdioma(id) {
  raiz.lang = id === 'en' ? 'en' : 'pt-BR';
  document.title = META[id].titulo;
  $('meta[name="description"]').content = META[id].descricao;
  for (const b of $$('.idiomas button')) b.setAttribute('aria-pressed', String(b.dataset.lang === id));
  for (const el of $$('[data-en]')) {
    const attr = el.dataset.attr || 'alt';
    if (el.dataset.pt === undefined) el.dataset.pt = el.getAttribute(attr);
    el.setAttribute(attr, id === 'en' ? el.dataset.en : el.dataset.pt);
  }
  redesenhar.forEach((f) => f());
}
let salvo = null;
try { salvo = localStorage.getItem('idioma'); } catch (e) { /* armazenamento bloqueado */ }
const daUrl = new URLSearchParams(location.search).get('lang');
const inicial = [daUrl, salvo].find((x) => x === 'pt' || x === 'en') || ((navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en');
for (const b of $$('.idiomas button')) b.addEventListener('click', () => {
  aplicarIdioma(b.dataset.lang);
  try { localStorage.setItem('idioma', b.dataset.lang); } catch (e) { /* ignora */ }
  const u = new URL(location.href);
  if (u.searchParams.has('lang')) { u.searchParams.set('lang', b.dataset.lang); history.replaceState(null, '', u); }
});
const pouco = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Série fictícia: variação mensal do emprego, em milhares. Cada linha lista [mês da divulgação, valor].
const MES = { pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'] };
const SERIE = [
  { m: 0, v: [[1, 52], [2, 49]] }, { m: 1, v: [[2, 41], [3, 44]] },
  { m: 2, v: [[3, 38], [5, -6]] }, { m: 3, v: [[4, 21], [6, 12]] },
  { m: 4, v: [[5, -14]] }, { m: 5, v: [[6, -31]] },
];
let ed = 4; // edição de maio
const ver = (s, e) => { const p = s.v.filter(([d]) => d <= e); return p.length ? p[p.length - 1][1] : null; };
const sinal = (v) => (v === null ? '' : (v > 0 ? '+' : v < 0 ? '\u2212' : '') + Math.abs(v));
const nome = (i) => (raiz.lang === 'en' ? MES.en : MES.pt)[i];
const LONGO = { pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July'] };
const longo = (i) => (raiz.lang === 'en' ? LONGO.en : LONGO.pt)[i];
$('#ed').innerHTML = [3, 4, 5, 6].map((e) => `<button type="button" data-e="${e}"></button>`).join('');
function desenhar() {
  for (const x of $$('#ed button')) { x.textContent = L('Edição de ' + LONGO.pt[+x.dataset.e], LONGO.en[+x.dataset.e] + ' edition'); if (innerWidth < 700) x.textContent = longo(+x.dataset.e); x.setAttribute('aria-pressed', String(+x.dataset.e === ed)); }
  $('#cap').textContent = L('Vagas criadas ou fechadas, em milhares', 'Jobs created or lost, in thousands');
  $('#tb').innerHTML = SERIE.map((s) => {
    const a = ver(s, ed), ant = ver(s, ed - 1), mudou = a !== null && ant !== null && a !== ant;
    return `<tr><td>${longo(s.m)}</td><td class="${mudou ? 'mudou' : ''}">${a === null ? L('não divulgado', 'not released') : sinal(a)}${mudou ? `<span class="so-leitor"> ${L('revisado', 'revised')}</span>` : ''}</td><td>${sinal(ver(s, 9))}</td></tr>`;
  }).join('');
  const X = (i) => 74 + i * 88, Y = (v) => 190 - v * 2.6; let g = '';
  for (const v of [60, 30, 0, -30]) g += `<path d="M44 ${Y(v)}H546" stroke="#30291f" stroke-opacity="${v ? 0.2 : 1}"/><text x="36" y="${Y(v) + 5}" text-anchor="end">${sinal(v)}</text>`;
  SERIE.forEach((s, i) => { g += `<text x="${X(i)}" y="344" text-anchor="middle">${nome(i)}</text>`; });
  const tr = (e) => SERIE.map((s, i) => [X(i), ver(s, e)]).filter((q) => q[1] !== null).map(([x, v]) => `${x} ${Y(v)}`).join('L');
  g += `<path d="M${tr(9)}" fill="none" stroke="#7d5526" stroke-width="2" stroke-dasharray="3 6"/><path d="M${tr(ed)}" fill="none" stroke="#235642" stroke-width="4" stroke-linejoin="round"/>`;
  SERIE.forEach((s, i) => { const v = ver(s, ed); if (v !== null) g += `<circle cx="${X(i)}" cy="${Y(v)}" r="5.5" fill="#235642"/>`; });
  $('#gr').innerHTML = g;
  $('#ver').textContent = [
    L('Em abril, março aparece com 38 mil vagas novas. Quem lê o jornal vê uma economia que ainda contrata.', 'In April, March shows 38,000 new jobs. Whoever reads the paper sees an economy that is still hiring.'),
    L('Em maio, março continua com 38 mil. Um modelo testado hoje não pode saber que esse número vai cair.', 'In May, March still shows 38,000. A model tested today must not know that this number will fall.'),
    L('Em junho, março é corrigido para 6 mil vagas fechadas. O mês que parecia bom já era ruim.', 'In June, March is corrected to 6,000 jobs lost. The month that looked good was already bad.'),
    L('Em julho, abril também encolhe. Só agora dá para ver a virada inteira, meses depois de ela acontecer.', 'In July, April shrinks too. Only now is the whole turn visible, months after it happened.'),
  ][ed - 3];
}
$('#ed').addEventListener('click', (e) => { const x = e.target.closest('button'); if (x) { ed = +x.dataset.e; desenhar(); } });
redesenhar.push(desenhar);

aplicarIdioma(inicial);
