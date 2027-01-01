/* runas-gestao: o que a tela Organizar runas precisa saber. Sem desenho: a aparência fica em visual-fera.js.
   Nenhuma conta nova de batalha: os números saem de atributos(), previaDano(), nota() e vende().
   Nada aqui entra no progresso salvo. O plano só vira equipamento em rgAplica(). */
const RG = {
  f: 0,                 // fera aberta (0: a bolsa, sem fera)
  tipo: 'runas', s: 0,  // runas ou artes; encaixe (1 a 6) ou, em artes, 'arma' / 'reliquia'
  k: [], varios: 0,     // conjuntos marcados, e se dá para marcar mais de um
  m: '', u: ['', ''],   // atributo principal e dois secundários
  uso: '',              // '', 'livre' ou 'equipada'
  ord: 'nivel', plano: {}, sel: 0, venda: 0, marc: new Set(), lim: 120
};
const rgNome = a => { const t = ATRS[a].n; return t[0].toUpperCase() + t.slice(1) + (a.endsWith('%') ? ' %' : ''); };
const rgVal = (x, a) => (x.m[0] === a ? x.m[1] : 0) + (x.x && x.x[0] === a ? x.x[1] : 0) + x.sub.reduce((t, s) => t + (s.a === a ? s.v + (s.g || 0) : 0), 0);
const rgLugar = x => x.k ? x.s : x.t;
const RG_LUGARES = [1, 2, 3, 4, 5, 6, 'arma', 'reliquia'];
const rgUsa1 = f => ({ runas: runasDe(f.i), artes: artesDe(f.i) });
/* só as peças da fera, com x no lugar: a conta fica leve mesmo com a bolsa cheia */
function rgCom(f, x) { const t = rgUsa1(f), y = { ...x, on: f.i }; if (x.k) t.runas = [...t.runas.filter(r => r.s !== x.s), y]; else t.artes = [...t.artes.filter(a => a.t !== x.t), y]; return t; }

/* ---------- plano: { lugar: número da peça, ou 0 para tirar } ---------- */
const rgHoje = (f, l) => (typeof l === 'number' ? runasDe(f.i) : artesDe(f.i)).find(x => rgLugar(x) === l) || null;
const rgDepois = (f, l) => { const p = RG.plano[l]; return p === undefined ? rgHoje(f, l) : p ? achaItem(p) || null : null; };
function rgRegistro(f) { const l = RG_LUGARES.map(q => rgDepois(f, q)).filter(Boolean).map(x => ({ ...x, on: f.i })); return { runas: l.filter(x => x.k), artes: l.filter(x => !x.k) }; }
const rgMudou = f => RG_LUGARES.filter(l => { const a = rgHoje(f, l), b = rgDepois(f, l); return (a && a.i) !== (b && b.i); });
/* a busca do Laboratório monta; aqui ela só vira plano. Peça usada por outra fera fica fora */
function rgSugere(f) {
  const l = labMonta(f, PESO_PAPEL[FERAS[f.id].papel] || PESO_PAPEL.ataque, false); RG.plano = {};
  for (const x of l) if (x.on !== f.i) RG.plano[rgLugar(x)] = x.i;
}
/* troca de verdade. Devolve a função de desfazer, ou null se a bolsa mudou no meio */
function rgAplica(f) {
  const dono = S, ls = rgMudou(f), antes = new Map(), entra = [];
  for (const l of ls) { const a = rgHoje(f, l), b = rgDepois(f, l); if (RG.plano[l] && !b) return null; if (a) antes.set(a, a.on); if (b) { antes.set(b, b.on); entra.push(b); } }
  for (const x of antes.keys()) x.on = 0; for (const x of entra) x.on = f.i; RG.plano = {};
  const depois = new Map([...antes.keys()].map(x => [x, x.on]));
  return () => {
    if (S !== dono || [...depois].some(([x, on]) => achaItem(x.i) !== x || x.on !== on) || [...antes.values()].some(k => k && !acha(k))) return false;
    /* o lugar de onde a peça saiu pode ter sido ocupado por outra */
    for (const [x, on] of antes) if (on && [...S.runas, ...S.artes].some(y => !antes.has(y) && y.on === on && rgLugar(y) === rgLugar(x))) return false;
    for (const [x, on] of antes) x.on = on; return true;
  };
}

/* ---------- filtros e ordem ---------- */
function rgPassa(x, semK) {
  if (RG.s && rgLugar(x) !== RG.s) return false;
  if (!semK && x.k && RG.k.length && !RG.k.includes(x.k)) return false;
  if (RG.m && x.m[0] !== RG.m) return false;
  for (const a of RG.u) if (a && !x.sub.some(s => s.a === a) && !(x.x && x.x[0] === a)) return false;
  return !RG.uso || (RG.uso === 'livre' ? !x.on : !!x.on);
}
const rgConta = () => { const n = {}; for (const x of S.runas) if (rgPassa(x, 1)) n[x.k] = (n[x.k] || 0) + 1; return n; };
const rgOrdens = () => [...(RG.f ? [['poder', 'Mais poder'], ['papel', 'Para o papel']] : []), ['nivel', 'Nível'], ['raro', 'Raridade'], ['nota', 'Nota'], ['novas', 'Mais novas'],
  ...Object.keys(ATRS).filter(a => RG.tipo === 'runas' ? ATRS[a].gema : ATRS[a].arte).map(a => [a, rgNome(a)])];
function rgLista() {
  const f = RG.f && acha(RG.f); if (!rgOrdens().some(o => o[0] === RG.ord)) RG.ord = 'nivel'; const o = RG.ord;
  const v = x => o === 'nota' ? nota(x) : o === 'novas' ? x.i : o === 'nivel' ? x.n * 10 + x.e : o === 'raro' ? x.r * 100 + x.n : o === 'poder' ? poderDe(atributos(f, rgCom(f, x)).total) : o === 'papel' ? rende(f, rgCom(f, x)) : rgVal(x, o);
  return S[RG.tipo].filter(x => rgPassa(x)).map(x => [x, v(x), nota(x)]).sort((a, b) => b[1] - a[1] || b[2] - a[2] || b[0].i - a[0].i).map(q => q[0]);
}
const rgFiltrado = () => !!(RG.s || RG.k.length || RG.m || RG.u[0] || RG.u[1] || RG.uso);
function rgLimpa() { RG.s = 0; RG.k = []; RG.m = ''; RG.u = ['', '']; RG.uso = ''; RG.lim = 120; }

/* ---------- venda em lote: equipada e protegida nunca entram ---------- */
const rgVende = x => !x.on && !x.tr;
const rgVao = () => S[RG.tipo].filter(x => RG.marc.has(x.i) && rgVende(x));
