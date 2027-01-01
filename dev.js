/* Modo desenvolvedor: só para quem é dono do artefato (principal.js pergunta à página, sem guardar nome nem e-mail).
   O saldo sem fim existe só na memória. O que vai para o aparelho e para a conta é sempre o saldo real, então desligar,
   recarregar ou abrir uma versão antiga nunca perde nem inventa nada.
   Começa desligado. S.dev = { on, esc }: esc = 1 quando o dono ligou ou desligou por conta própria. */
const REAL = new WeakMap(), DEV_CHAVES = ['cent', 'cristal', 'essencia', 'lumestre', 'recomeco', 'xpd', 'mare', 'eclipse', 'farol', 'perg', 'pecas', 'en', 'gar'];   // gar: a conta da garantia não anda com pergaminho sem fim
const emDev = S => REAL.has(S), saldoReal = S => REAL.get(S);
let devCompra = false;
function devEnche(S) {
  if (!emDev(S)) return S;
  S.cent = S.cristal = S.essencia = 9999999; S.lumestre = S.recomeco = S.mare = S.eclipse = 9999; S.farol = FAROL_MAX; S.en = { n: 99999, t: +agoraPremios() };
  for (const k in S.perg) S.perg[k] = 9999;
  S.pecas = Object.fromEntries(Object.keys(FERAS).map(id => [id, 9999]));
  return S;
}
function devLiga(S) {
  if (emDev(S) || S.teste) return S;
  REAL.set(S, JSON.parse(JSON.stringify(Object.fromEntries(DEV_CHAVES.map(k => [k, S[k]]))))); S.dev = { on: 1, esc: 1 };
  return devEnche(S);
}
function devDesliga(S) { if (!emDev(S)) return; Object.assign(S, REAL.get(S)); REAL.delete(S); S.dev = { on: 0, esc: 1 }; }
/* o registro como deve ser salvo: com o saldo real */
const paraSalvar = S => emDev(S) ? { ...S, ...REAL.get(S) } : S;
/* prêmio ganho jogando também entra no saldo real; compra feita com saldo sem fim, não */
function somaReal(S, t, k, n) {
  const r = REAL.get(S); if (!r || devCompra) return;
  if (t === 'perg') r.perg[k] = Math.max(0, r.perg[k] + n);
  else if (t === 'peca') { r.pecas[k] = Math.max(0, (r.pecas[k] || 0) + n); if (!r.pecas[k]) delete r.pecas[k]; }
  else if (t === 'energia') { energia(r); r.en.n += n; }
  else if (t === 'farol') r.farol = Math.min(FAROL_TETO, r.farol + n);
  else r[t] = Math.max(0, r[t] + n);
}
/* sorteio em massa: usa a mesma função da invocação de verdade, em um registro de rascunho que é jogado fora */
function testaChances(tipo, vezes) {
  const T = novoRegistro(), saiu = { 3: 0, 4: 0, 5: 0 }; let garantidas = 0; T.perg[tipo] = vezes;
  for (let i = 0; i < vezes; i++) { T.feras.length = 0; const r = invoca(T, tipo); if (r.garantido) garantidas++; else saiu[r.e]++; }
  const livres = vezes - garantidas;
  return { vezes, garantidas, livres, linhas: [5, 4, 3].map(e => { const p = PERGAMINHOS[tipo].fatias.filter(f => f.e === e).reduce((a, f) => a + f.p, 0) / 100, m = livres * p, d = 1.96 * Math.sqrt(m * (1 - p)); return { e, p, saiu: saiu[e], de: Math.max(0, Math.floor(m - d)), ate: Math.min(livres, Math.ceil(m + d)) }; }).filter(x => x.p) };
}