/* Laboratório de builds: a mesma fera, o mesmo time, o mesmo inimigo e a mesma sorte, trocando só as runas e os equipamentos dela.
   Nada é gasto nem equipado até o jogador tocar em "Equipar esta". As contas são as de combate.js. */
const LAB_LUTAS = 40, LAB_ALVOS = [['boneco', 'Boneco de treino'], ['mapa', 'Próxima fase do mapa'], ['masm', 'Masmorra mais funda'], ['abismo', 'Abismo da Gruta dos Ecos'], ['fenda', 'Fenda da Tormenta']];
let LB = null;   // { i, outras, vs, builds: [{ n, itens, res }], roda }
/* sorteio com semente: a luta número 7 tem a mesma sorte em todas as builds */
const labSorte = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const labUsa = i => [...S.runas, ...S.artes].filter(x => x.on === i);
const labLugar = x => x.k ? x.s : x.t;
/* registro de faz de conta: a fera i veste só estes itens; o resto do jogo fica igual */
function labReg(i, itens) {
  const q = new Set(itens), muda = l => l.map(x => q.has(x) ? { ...x, on: i } : x.on === i ? { ...x, on: 0 } : x);
  return { ...S, runas: muda(S.runas), artes: muda(S.artes) };
}
/* pesos por objetivo: vida/8, ataque com crítico, defesa, velocidade, precisão, resistência */
const LAB_FOCOS = { Dano: [.2, 1.6, .1, .8, 0, 0], Velocidade: [.35, .4, .25, 6, 40, 20], Resistente: [1.5, .15, 1.6, .8, 0, 120], Efeitos: [.6, .3, .4, 3, 420, 20] };
/* sobe degrau a degrau: troca um encaixe por vez pela peça que mais ajuda, até ninguém melhorar */
function labMonta(f, peso, outras) {
  const vai = {}, tem = [...S.runas, ...S.artes].filter(x => !x.on || x.on === f.i || outras);
  const nota1 = () => { const xs = Object.values(vai).filter(Boolean), a = atributos(f, { runas: xs.filter(x => x.k).map(x => ({ ...x, on: f.i })), artes: xs.filter(x => !x.k).map(x => ({ ...x, on: f.i })) }), t = a.total, [h, k, d, v, p, r] = peso; return t.hp / 8 * h + t.atk * (1 + Math.min(1, t.crit) * t.critd) * k + t.def * d + t.spd * v + t.prec * p + t.res * r + Object.keys(a.especiais || {}).length * 6; };
  for (let volta = 0, mudou = true; mudou && volta < 4; volta++) {
    mudou = false;
    for (const l of [1, 2, 3, 4, 5, 6, 'arma', 'reliquia']) {
      let m = vai[l], mp = nota1();
      for (const x of tem) if (labLugar(x) === l && x !== vai[l]) { const antes = vai[l]; vai[l] = x; const p = nota1(); vai[l] = antes; if (p > mp + .01) { mp = p; m = x; } }
      if (m !== vai[l]) { vai[l] = m; mudou = true; }
    }
  }
  return Object.values(vai).filter(Boolean);
}
function labFase(vs) {
  if (vs === 'mapa') return FASES[proximaFase(S) || 'dificil-24'];
  if (vs === 'abismo') return FASES['runas-11'];
  if (vs === 'fenda') return FASES[MASMORRAS.fenda.fases[Math.min(S.masm.fenda || 0, 4)]];
  const [k, n] = Object.entries(S.masm).filter(([k]) => k !== 'fenda').sort((a, b) => b[1] - a[1])[0]; return FASES[MASMORRAS[k].fases[Math.min(n, 10)]];
}
/* boneco: três feras médias que mal machucam; serve para medir dano e efeitos */
const labOndas = vs => vs === 'boneco' ? [['nv_panda_luz', 'nv_panda_escuridao', 'nv_panda_luz'].map(id => ({ id, lv: 40, desp: 0, hab: [0, 0], vidaX: 3, atkX: .15 }))] : inimigosDe(labFase(vs));
function labTime(i) { const t = S.time.filter(x => x !== i && acha(x)); return [i, ...t.slice(0, 3)]; }
/* uma luta inteira sem tela, contando o que a fera i fez */
function labLuta(i, reg, ondas, rnd) {
  const time = labTime(i).map(n => acha(n)), nova = n => ondas[n].map(e => criaUnidade(1, e, e));
  const b = { us: [...time.map(f => criaUnidade(0, f, reg)), ...nova(0)], rnd }, eu = b.us[0], r = { venceu: false, turnos: 0, dano: 0, vezes: 0, extra: 0, pegou: 0, resistiu: 0, vivo: 0 };
  let onda = 0; const conta = ev => { for (const e of ev) { if (e.t === 'dano' && e.de === eu && e.u.lado) r.dano += e.v; if (e.t === 'extra' && e.u === eu) r.extra++; } };
  while (r.turnos < 300) {
    r.turnos++; const u = proximo(b), q = inicio(b, u); conta(q.ev); if (u === eu) r.vezes++;
    if (!q.perde) { const e = escolhe(b, u), ev = agir(b, u, e.s, e.alvo); conta(ev); if (u === eu) for (const x of ev) if (x.u && x.u.lado) { if (x.t === 'efeito' && !EFEITOS[x.k].bom) r.pegou++; else if (x.t === 'resiste') r.resistiu++; } }
    conta(fim(b, u));
    if (!vivos(b, 0).length) break;
    if (!vivos(b, 1).length) { if (++onda >= ondas.length) { r.venceu = true; break; } proximaOnda(b, nova(onda)); }
  }
  r.vivo = eu.hp > 0 ? 1 : 0; return r;
}
async function labRoda(l) {
  const ondas = labOndas(l.vs);
  for (const x of l.builds) {
    const reg = labReg(l.i, x.itens), s = { v: 0, t: 0, d: 0, n: 0, ex: 0, p: 0, r: 0, viva: 0 };
    for (let k = 0; k < LAB_LUTAS; k++) {
      const q = labLuta(l.i, reg, ondas, labSorte(7919 * (k + 1)));
      if (q.venceu) { s.v++; s.t += q.turnos; } s.d += q.dano; s.n += q.vezes; s.ex += q.extra; s.p += q.pegou; s.r += q.resistiu; s.viva += q.vivo;
      if (k % 5 === 4) { await espera(0); if (LB !== l) return false; }
    }
    x.res = { vitoria: s.v / LAB_LUTAS, turnos: s.v ? s.t / s.v : null, dano: s.d / Math.max(1, s.n), extra: s.ex / LAB_LUTAS, efeito: s.p + s.r ? s.p / (s.p + s.r) : null, viva: s.viva / LAB_LUTAS };
  }
  return true;
}
function lab(i) {
  const f = acha(i); if (!f) return;
  LB = { i: f.i, outras: LB && LB.outras || 0, vs: LB && LB.vs || 'mapa', builds: [] }; labCria(); labDesenha();
}
function labCria() {
  const f = acha(LB.i), vistos = new Set(), b = [{ n: 'Como está agora', itens: labUsa(f.i), atual: 1 }, ...Object.entries(LAB_FOCOS).map(([n, p]) => ({ n, itens: labMonta(f, p, LB.outras) }))];
  LB.builds = b.filter(x => { const k = x.itens.map(y => (y.k ? 'r' : 'a') + y.i).sort().join(); if (vistos.has(k)) return false; vistos.add(k); return true; });
}
function labMais() { if (!LB || LB.roda) return; LB.outras = LB.outras ? 0 : 1; labCria(); labDesenha(); }
function labVs(k) { if (!LB || LB.roda || !LAB_ALVOS.some(a => a[0] === k)) return; LB.vs = k; for (const x of LB.builds) x.res = null; labDesenha(); }
/* a melhor: mais vitórias; depois mais dano por vez */
const labMelhor = () => { const b = LB.builds.filter(x => x.res); return b.length > 1 ? b.reduce((a, c) => c.res.vitoria - a.res.vitoria > .001 || (Math.abs(c.res.vitoria - a.res.vitoria) <= .001 && c.res.dano > a.res.dano) ? c : a) : null; };
function labDesenha() {
  const f = acha(LB.i), y = $('#folha').open && $('#folha .labL') ? $('#folha').scrollTop : 0, mel = labMelhor(), rs = LB.builds.map(x => x.res).filter(Boolean), nomeVs = LB.vs === 'boneco' ? 'três bonecos resistentes' : `${labFase(LB.vs).n}, nível ${labFase(LB.vs).nv}`;
  const dado = (n, k, r, txt, menor) => { const v = rs.map(q => q[k]).filter(q => q !== null), top = rs.length > 1 && r[k] !== null && r[k] === (menor ? Math.min(...v) : Math.max(...v)) && new Set(v).size > 1; return `<div><dt>${n}</dt><dd class="${top ? 'top' : ''}">${r[k] === null ? '–' : txt(r[k])}</dd></div>`; };
  folha(`<div class="corpo"><h2>Laboratório</h2><p>${FERAS[f.id].n} luta ${LAB_LUTAS} vezes com cada build, com o seu time e a mesma sorte. Nada é gasto.</p>
  <h3>Contra quem</h3><div class="lin">${LAB_ALVOS.map(([k, n]) => `<button class="bt ${LB.vs === k ? 'luz' : 'oco'}" aria-pressed="${LB.vs === k}" data-a="labVs ${k}" ${LB.roda ? 'disabled' : ''}>${n}</button>`).join('')}</div><p class="fraco">${maiusc(nomeVs)}.</p>
  <div class="lin"><button class="bt oco" role="switch" aria-checked="${!!LB.outras}" data-a="labMais" ${LB.roda ? 'disabled' : ''}>Usar também runas de outras feras: ${LB.outras ? 'sim' : 'não'}</button></div>
  <div class="labL">${LB.builds.map((x, n) => { const a = atributos(f, labReg(f.i, x.itens)), c = (a.conjuntos || []).filter(q => q.vezes).map(q => q.n + (q.vezes > 1 ? ` x${q.vezes}` : '')).join(', '), de = [...new Set(x.itens.filter(q => q.on && q.on !== f.i).map(q => FERAS[acha(q.on).id].n))]; return `<section class="labB ${mel === x ? 'melhor' : ''}"><h3>${x.n}${mel === x ? '<em>Melhor aqui</em>' : ''}</h3>
    <div class="pecasL">${x.itens.length ? x.itens.map(q => q.k ? runaIcone(q) : arteIcone(q)).join('') : '<p class="fraco">Sem runas nem equipamentos.</p>'}</div><p class="fraco">${c ? `Conjuntos: ${c}. ` : ''}Vida ${milhar(a.total.hp)}, ataque ${milhar(a.total.atk)}, defesa ${milhar(a.total.def)}, velocidade ${a.total.spd}, crítico ${pct(Math.min(1, a.total.crit))}.${de.length ? ` Tira peças de ${de.join(', ')}.` : ''}</p>
    ${x.res ? `<dl class="labN">${dado('Vitórias', 'vitoria', x.res, pct)}${dado('Dano por vez', 'dano', x.res, v => milhar(Math.round(v)))}${dado('Turnos até vencer', 'turnos', x.res, v => milhar(Math.round(v)), 1)}${dado('Turnos extras', 'extra', x.res, v => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }))}${dado('Efeitos que pegam', 'efeito', x.res, pct)}${dado('Termina de pé', 'viva', x.res, pct)}</dl>` : ''}
    ${x.atual || !x.itens.length ? '' : `<div class="lin"><button class="bt ${mel === x ? 'luz' : 'oco'}" data-a="labPoe ${n}" ${LB.roda ? 'disabled' : ''}>Equipar esta</button></div>`}</section>`; }).join('')}</div>
  ${LB.builds.length < 2 ? '<p class="fraco">Suas peças livres não formam outra build. Ganhe mais runas ou permita usar as de outras feras.</p>' : ''}
  <div class="solta lin"><button class="bt oco" data-a="ficha ${f.i} runas">Voltar</button><button class="bt luz" data-a="labVai" ${LB.roda ? 'disabled' : ''}>${LB.roda ? 'Testando…' : rs.length ? 'Testar de novo' : 'Testar'}</button></div></div>`);
  $('#folha').scrollTop = y;
}
async function labVai() {
  const l = LB; if (!l || l.roda) return; l.roda = 1; labDesenha(); await espera(60);
  let ok = false; try { ok = await labRoda(l); } finally { l.roda = 0; }
  if (ok && LB === l && $('#folha').open && $('#folha .labL')) labDesenha();
}
function labPoe(n) {
  const x = LB && LB.builds[+n], f = x && acha(LB.i); if (!f || LB.roda) return;
  for (const y of labUsa(f.i)) y.on = 0;
  for (const y of x.itens) vesteItem(y, f.i);
  salva(); ficha(f.i, 'runas'); avisa(`Build ${x.n.toLowerCase()} equipada`);
}
