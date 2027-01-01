/* Farol das Feras: a batalha em cena. As contas vêm de combate.js; aqui só se mostra e se pergunta. */

let L = null; // batalha aberta

/* o: { nome, cena, time:[unidades], ondas:[[unidades]], auto, vel, op(auto,vel), fim({venceu, turnos, dano:{k:n}}) } */
async function abreLuta(o) {
  if (L) return;
  const l = $('#luta'); l.hidden = false;
  l.innerHTML = `<div class="palco"></div><div class="espera"><i></i>Preparando o campo</div><div class="placas"></div>
  <div class="placa"><h2>${o.nome}</h2><span class="nonda"></span>${S.teste ? '<span class="tagT">Modo de teste</span>' : ''}</div>
  <div class="ordem" aria-hidden="true"></div><div class="grito" hidden></div><div class="fala" aria-live="polite"></div>
  <div class="ctrl"><button data-a="lSai" aria-label="Pausar ou sair">${ic('pausa')}</button><button data-a="lVel" aria-label="Velocidade">${Math.min(3, o.vel || 1)}x</button><button data-a="lAuto" aria-pressed="${!!o.auto}">Auto</button></div>
  <div class="golpes"></div><div class="faixa" role="status" hidden></div>`; lSegurar(l);
  const b = { us: [] }, p = L = { o, b, at: new Map(), onda: 0, auto: !!o.auto, vel: Math.min(3, o.vel || 1), turnos: 0, dano: {}, apoio: {}, velhos: [], resolve: null, s: 0 }; som('fundo', 'luta');
  try {
    const M = await palco; if (L !== p) return;
    p.ar = new M.Arena(l.querySelector('.palco'), { cena: o.cena }); p.ar.vel = p.vel;
    p.ar.el.addEventListener('click', e => { const r = p.ar.el.getBoundingClientRect(), a = p.ar.toque(e.clientX - r.left, e.clientY - r.top); if (a) lToca(a.u.k); });
    p.ar.aoQuadro = () => lPlacas(p);
    b.us.push(...o.time); await lEntra(p, o.time, 0); if (L !== p) return; l.querySelector('.espera')?.remove();
    await lOnda(p); if (L !== p) return;
    await lLaco(p);
  } catch (e) {
    console.error(e); if (L === p) { lFecha(); avisa('A cena 3D não abriu. Confira a internet e tente de novo.'); }
  }
}
function lFecha() { const p = L; L = null; som('fundo', 'mar'); if (p && p.ar) p.ar.fecha(); const l = $('#luta'); l.hidden = true; l.innerHTML = ''; }

async function lEntra(p, us, lado) {
  await Promise.all(us.map(async (u, i) => {
    const f = FERAS[u.id], a = await p.ar.entra({ ...f.v, el: f.el, alt: (f.v.alt || 1.7) * (u.chefe ? 1.45 * (u.tam || 1) : 1), desp: u.desp }, lado, i, us.length);
    if (!a || L !== p) return;
    p.ar.prepara((globalThis.ROTEIRO || {})[u.id]); lPoses(a);
    a.u = u; const e = document.createElement('button');
    e.className = 'pl l' + lado + (u.chefe ? ' chefe' : ''); e.dataset.a = 'lToca ' + u.k;
    e.innerHTML = `<span class="lin1"><span class="el ${f.el}">${ic(f.el)}</span><small>${u.lv}</small><span class="rel"></span></span><span class="hpb"><i></i><s></s><u></u></span><span class="gb"><i></i></span><span class="sts"></span>`;
    p.at.set(u.k, { a, e, hp: u.hp, esc: u.escudo || 0 }); $('#luta .placas').append(e); if (lado && u.chefe && !p.ch) lBarraChefe(p, u, e); lPinta(p, u);
  }));
}
/* pose da terceira habilidade, só dela. perto: encolhe, salta e desce com tudo (cai em .43 do tempo, como arena3d.js espera);
   longe e apoio: junta força por mais tempo e solta em .66, quando a cena lança a forma */
function lPoses(a) {
  const T = a.d2 && a.T; if (!T || !T.cena || T.cena.Atk3) return; const y = .3 / Math.max(.8, T.peso || 1);
  T.cena.Atk3 = { d: 1350, q: [[0, { l: .2 }], [.13, { a: .3, c: .34, x: -.1, sy: .8, sx: 1.1, w: -.8, b: -.4, l: .3 }], [.3, { a: 1.25, f: 1.3, o: .45, c: -.5, x: -.12, y, sy: 1.16, sx: .94, w: 1, p: 1.2, b: .9, l: -.5 }], [.38, { a: 1.32, f: 1.35, o: .48, c: -.56, x: -.12, y: y * 1.1, sy: 1.18, sx: .93, w: 1, p: 1.3, b: 1, l: -.55 }], [.43, { a: -.4, f: .08, c: .7, x: .22, sy: .76, sx: 1.2, w: -1, b: -.7, l: 1.3 }], [.64, { a: -.38, f: .08, c: .52, x: .2, sy: .88, sx: 1.08, w: -.4, b: -.4, l: 1.15 }], [.84, { a: .12, c: -.08, x: .04, w: .5, l: .3 }], [1, {}]] };
  T.cena.Atk3m = { d: 1500, q: [[0, {}], [.14, { c: .4, sy: .84, sx: 1.08, a: .2, b: -.5, w: -.9, l: .3 }], [.3, { a: 'm', f: .8, o: .25, c: -.2, y: y * .6, sy: 1.08, b: .8, w: .7, p: .6 }], [.58, { a: 'm', f: 1.05, o: .38, c: -.42, x: -.09, y: y * .85, sy: 1.15, sx: .95, b: 1, w: 1, p: 1.1, l: -.4 }], [.66, { a: 'm', f: .3, o: .1, c: .52, x: .18, sy: .84, sx: 1.12, b: -.6, w: -1, l: 1 }], [.84, { a: 'm', f: .4, c: .3, x: .12, sy: .94, b: -.2, w: .2, l: .6 }], [1, {}]] };
  T.cena.Atk3c = { d: 1500, q: [[0, {}], [.18, { c: .42, sy: .85, sx: 1.06, a: .15, b: -.5, w: -.9 }], [.4, { a: 'm', f: .7, c: -.1, y: y * .4, sy: 1.05, b: .7, w: .4 }], [.62, { a: 'm', f: 1, o: .35, c: -.36, y: y * .9, sy: 1.15, sx: .95, b: 1, w: 1, p: .8 }], [.86, { a: 'm', f: .9, o: .3, c: -.24, y: y * .5, sy: 1.07, b: .9, w: .8, p: .5 }], [1, {}]] };
}
const lPose3 = h => ['corte', 'mordida', 'investida'].includes(h.fx) ? 'Atk3' : ['cura', 'bencao'].includes(h.fx) ? 'Atk3c' : 'Atk3m';
/* o chefe tem barra própria no alto; a placa sobre o corpo fica só com o elemento e os efeitos */
function lBarraChefe(p, u, e) {
  p.ch = u.k; e.classList.add('semB'); const d = document.createElement('button'); d.className = 'barraC'; d.dataset.a = 'lDet ' + u.k;
  d.innerHTML = `<span><b>${FERAS[u.id].n}</b>${u.titulo ? `<small>${u.titulo}</small>` : ''}<em></em></span><span class="hpb"><i></i><s></s><u></u></span><span class="sts"></span><span class="carga" hidden></span>`; $('#luta').append(d);
}
async function lOnda(p) {
  await lSemFaixa(p); if (L !== p) return;
  const us = p.o.ondas[p.onda]; let ini = [];
  if (p.onda) { p.ch = 0; p.velhos.push(...p.b.us.filter(u => u.lado)); $('#luta .barraC')?.remove(); for (const [k, x] of p.at) if (x.a.u.lado) { p.ar.tira(x.a); x.e.remove(); x.vz && x.vz.remove(); p.at.delete(k); } ini = proximaOnda(p.b, us) || []; p.b.us.filter(u => !u.lado).forEach(u => { const x = p.at.get(u.k); if (x) { x.hp = u.hp; x.esc = u.escudo || 0; lPinta(p, u); } }); }
  else { p.b.us.push(...us); ini = comeca(p.b) || []; p.b.us.forEach(u => { const x = p.at.get(u.k); if (x) { x.hp = u.hp; lPinta(p, u); } }); }
  $('#luta .nonda').textContent = p.o.ondas.length > 1 ? `Onda ${p.onda + 1}/${p.o.ondas.length}` : '';
  await lEntra(p, us, 1); if (L !== p) return;
  const chefe = us.find(u => u.chefe); lFala(chefe ? '' : 'Lá vêm eles');
  if (chefe) { som('chefe'); const g = $('#luta .grito'); g.hidden = false; g.className = 'grito vemC'; g.innerHTML = `<small>Chefe</small><b>${FERAS[chefe.id].n}</b>${chefe.titulo ? `<span>${chefe.titulo}</span>` : ''}`; }
  us.forEach(u => { const x = p.at.get(u.k); if (!x || u.chefe) return; p.ar.onda(x.a.raiz.position, x.a.v.el, 2.6); x.a.flash.value = 1; });
  if (chefe) await lChega(p, p.at.get(chefe.k)); if (L !== p) return;
  await p.ar.espera(chefe ? 500 : 900); if (L === p && chefe) $('#luta .grito').hidden = true; if (L === p && ini.length) await lMostra(p, ini);
}
/* a chegada do chefe é só vista: se falhar ou demorar demais, ele aparece no lugar e a luta segue */
async function lChega(p, x) {
  if (!x) return; const a = x.a; let fim;
  try { await Promise.race([p.ar.chegaChefe(a), new Promise(r => fim = setTimeout(r, 7000 / (p.ar.vel || 1)))]); } catch (e) { console.warn(e); }
  clearTimeout(fim); if (L === p && a.vivo) { a.raiz.visible = true; a.sal = a.pend = a.som = 0; }
}
/* placas de vida acompanham o corpo da fera na tela. Lugar preferido: acima da cabeça. Sem espaço ali, ou se fosse tapar um rosto, vai para os pés */
function lTopo(p) {   // onde acaba o cabeçalho; medido poucas vezes por segundo
  const t = performance.now(); if (p.topoT && t - p.topoT < 400) return p.topoY; p.topoT = t; let y = 0;
  for (const q of ['.placa', '.ordem', '.barraC', '.barraC .carga:not([hidden])']) { const e = $('#luta ' + q); if (e) y = Math.max(y, e.getBoundingClientRect().bottom); } 
  const b = $('#luta .prev') || $('#luta .faixa:not([hidden])') || $('#luta .ctrl'); p.baixoY = b ? b.getBoundingClientRect().top - 4 : 0; return p.topoY = y + 4;
}
/* retângulo do rosto, um pouco menor que a cabeça */
function lRosto(p, a) { const c = p.ar.naTela(a, .99), b = p.ar.naTela(a, .7), h = b.y - c.y, l = Math.max(10, h * .5); return { x0: c.x - l, x1: c.x + l, y0: c.y, y1: b.y }; }
function lPlacas(p) {
  const w = p.ar.alvo.clientWidth, H = p.ar.alvo.clientHeight, y0 = lTopo(p), l = [], us = [...p.at.values()], vivas = us.filter(x => x.hp > 0 && x.a.raiz.visible), rostos = vivas.map(x => lRosto(p, x.a)), baixo = p.baixoY || H - 60;
  for (const x of us) { const q = p.ar.naTela(x.a, 1.03), pe = p.ar.naTela(x.a, -.02), m = x.e.offsetWidth / 2 || 36, h = x.e.offsetHeight || 34; l.push({ x, m, h, cx: q.x, cima: q.y - h - 2, pe: pe.y + 2, fora: x.hp <= 0 || x.e.classList.contains('age') }); }
  /* quem está na frente escolhe primeiro */
  l.sort((a, b) => b.pe - a.pe); const postos = [];
  for (const a of l) {
    const lim = v => Math.max(2, Math.min(w - a.m * 2 - 2, v)), base = lim(a.cx - a.m); let melhor = null;
    if (!a.fora) for (const [y, c0] of [[a.cima, 0], [a.pe, 26], [a.cima - a.h - 2, 30], [a.pe + a.h * .6, 44], [a.pe - a.h * .5, 40]]) for (const dx of [0, -.6, .6, -1.1, 1.1]) {
      const px = lim(base + dx * a.m * 2), py = Math.max(y0, Math.min(baixo - a.h, y)), cobre = (r, f) => { const lx = Math.min(px + a.m * 2, r.x1) - Math.max(px, r.x0), ly = Math.min(py + a.h, r.y1) - Math.max(py, r.y0); return lx > 0 && ly > 0 ? lx * ly * f : 0; };
      let c = c0 + Math.abs(dx) * 22 + Math.abs(py - y) * .5; for (const r of rostos) c += cobre(r, .5); for (const r of postos) c += cobre(r, .9) + (cobre(r, 1) ? 40 : 0);
      /* fica onde estava enquanto o lugar servir, para não pular a cada quadro */
      if (a.x.op === `${c0},${dx},${w}`) c -= 14;
      if (!melhor || c < melhor.c) melhor = { c, px, py, op: `${c0},${dx},${w}` };
    }
    if (!melhor) melhor = { px: base, py: Math.max(y0, a.cima), op: a.x.op }; else postos.push({ x0: melhor.px, x1: melhor.px + a.m * 2, y0: melhor.py, y1: melhor.py + a.h });
    a.x.op = melhor.op; const k = a.x.py === undefined ? 1 : .3, dy = melhor.py - (a.x.py ?? melhor.py), dx = melhor.px - (a.x.px ?? melhor.px);
    a.x.py = Math.abs(dy) < 1 ? melhor.py : (a.x.py ?? melhor.py) + dy * k; a.x.px = Math.abs(dx) < 1 ? melhor.px : (a.x.px ?? melhor.px) + dx * k;
    a.x.e.style.visibility = a.cx < -8 || a.cx > w + 8 || a.cima > H ? 'hidden' : '';   // saiu do quadro no golpe: a barra não fica solta na borda
    a.x.e.style.transform = `translate(${a.x.px}px,${a.x.py}px)`; if (a.x.vz && a.x.vz.firstChild) lPosVoz(p, a.x);
  }
}
function lPinta(p, u) {
  const x = p.at.get(u.k); if (!x) return;
  x.e.querySelector('.hpb i').style.transform = `scaleX(${Math.max(0, x.hp / u.max)})`;
  x.e.querySelector('.hpb u').style.transform = `scaleX(${Math.min(1, x.esc / u.max)})`;
  x.e.querySelector('.gb i').style.transform = `scaleX(${Math.min(1, (u.g || 0) / 100)})`;
  x.e.classList.toggle('caiu', x.hp <= 0);
  if (p.ch === u.k) { const d = $('#luta .barraC'); if (d) { d.querySelector('.hpb i').style.transform = `scaleX(${Math.max(0, x.hp / u.max)})`; d.querySelector('.hpb u').style.transform = `scaleX(${Math.min(1, x.esc / u.max)})`; d.querySelector('em').textContent = `${milhar(Math.max(0, x.hp))} de ${milhar(u.max)}`; const c = d.querySelector('.carga'), t = x.hp > 0 ? lCarga(u) : ''; c.hidden = !t; if (t) c.innerHTML = t; } }
  x.e.setAttribute('aria-label', `${FERAS[u.id].n}, vida ${Math.max(0, x.hp)} de ${u.max}`);
  (p.ch === u.k && $('#luta .barraC .sts') || x.e.querySelector('.sts')).innerHTML = lEfeitos(u).map(s => `<span title="${efInfo(s.k)[0]}${s.n > 1 ? ` ${s.n} vezes` : ''}">${efIcone(s.k)}<small>${s.t}</small>${s.n > 1 ? `<b>x${s.n}</b>` : ''}</span>`).join('');
}
/* o que o chefe anunciou e quanto falta para interromper */
function lCarga(u) {
  const c = u.carga, g = u.golpe; if (!c) return '';
  const f = Math.max(0, c.falta), q = g.tipo === 'protege' ? 'efeito bom corta metade' : g.tipo === 'dano' ? `tire mais ${milhar(f)}` : g.tipo === 'golpes' ? `mais ${f} ${f === 1 ? 'golpe' : 'golpes'}` : `mais ${f} ${f === 1 ? 'efeito ruim' : 'efeitos ruins'}`;
  return `<b>${g.n}</b> vem aí: ${q}`;
}
const lFala = t => { const e = $('#luta .fala'); if (e) e.textContent = t; };
function lOrdem(p, u) { $('#luta .ordem').innerHTML = [u, ...fila(p.b, 6)].map((x, i) => `<span class="cara l${x.lado} ${i ? '' : 'ja'} ${lCara(x)}" data-k="${x.k}">${retrato(x.id)}</span>`).join(''); }
const lVivos = (p, l) => p.b.us.filter(u => u.lado === l && u.hp > 0);

async function lLaco(p) {
  const b = p.b;
  while (L === p) {
    const u = proximo(b); p.vez = u; p.turnos++; b.us.forEach(x => lPinta(p, x)); lOrdem(p, u);
    p.at.forEach((x, k) => x.e.classList.toggle('vez', k === u.k));
    const ini = inicio(b, u); if (ini.ev.length) { await lMostra(p, ini.ev); if (L !== p) return; }
    if (!ini.perde && u.hp > 0) {
      let j;
      if (u.lado || p.auto) { $('#luta .golpes').innerHTML = ''; await p.ar.espera(u.lado ? 380 : 220); j = escolhe(b, u); }
      else { await lSemFaixa(p); if (L !== p) return; j = await lPergunta(p, u); }
      if (L !== p) return;
      $('#luta .golpes').innerHTML = ''; lMiras(p, null);
      await lMostra(p, agir(b, u, j.s, j.alvo)); if (L !== p) return;
    }
    const fe = fim(b, u) || []; if (fe.length) await lMostra(p, fe); if (L !== p) return;
    b.us.forEach(x => lPinta(p, x));
    if (!lVivos(p, 0).length) break;
    if (!lVivos(p, 1).length) { if (++p.onda >= p.o.ondas.length) break; await p.ar.espera(500); if (L !== p) return; await lOnda(p); }
  }
  if (L !== p) return; await lSemFaixa(p); if (L !== p) return;
  const ok = lVivos(p, 0).length > 0;
  /* o resultado é guardado antes do letreiro: recarregar ou sair agora não perde nada */
  const r = { venceu: ok, turnos: p.turnos, dano: p.dano, apoio: p.apoio, us: [...new Set([...b.us, ...p.velhos])] }; p.acabou = true; p.o.guarda && p.o.guarda(r);
  if (ok) p.ar.festeja(lVivos(p, 0).map(u => p.at.get(u.k).a));
  const g = $('#luta .grito'); g.hidden = false; g.className = 'grito fim' + (ok ? '' : ' der'); g.innerHTML = `<b>${ok ? 'Vitória' : 'Derrota'}</b>`; lFala(''); som(ok ? 'vitoria' : 'derrota');
  await Promise.race([espera(ok ? 1700 : 1300), new Promise(f => p.pula = f)]); if (L !== p) return;
  lFecha(); p.o.fim(r);
}

/* ---- vez do jogador ---- */
function lPergunta(p, u) { p.s = 0; lGolpes(p, u); lDicas(p, u); return new Promise(r => p.resolve = r); }
/* uma dica por vez do jogador, nas primeiras lutas */
function lDicas(p, u) {
  const l = $('#luta'), vant = alvosValidos(p.b, u, p.s).some(x => x.lado !== u.lado && relacao(u.el, x.el) > 0);
  dica('golpe', 'Sua vez! Escolha a skill embaixo, à direita. A prévia mostra o dano em cada inimigo: toque em um para atacar.', l) ||
  (vant && dica('elemento', 'Seta verde é vantagem: seu elemento vence o dele e bate mais forte.', l)) ||
  dica('segura', 'Segure o dedo em qualquer fera para ver vida, efeitos e habilidades.', l) ||
  dica('auto', 'Embaixo, à esquerda: Auto luta sozinho e 1x muda a velocidade. Perder não gasta energia.', l);
}
/* desenho de cada tipo de golpe, 24 x 24 */
const SKI = { corte: 'M3 21C9 19 19 12 21.500 2.500C13 5 5 12 3 21zM11 21c5-2 9-6 10.500-12C17 11 13 15 11 21zM3 12c1.500-4 4.500-7.500 9-9.500C8 3 4 6 3 12z', mordida: 'M2 3h20l-2.200 9.500-3-5L14.500 13 12 7l-2.500 6-2.300-5.500-3 5zM4.500 15.500l3 .8L9.500 13 12 17l2.500-4 2 3.300 3-.8L12 22z', investida: 'M10 4.500L22 12l-12 7.500V15H1.500V9H10zM1.500 4.500H7V7H1.500zM1.500 17H7v2.500H1.500z',
  explosao: 'M12 1l2.600 6.500L21 4l-2.300 6.700L23 14l-6.300 1L18 22l-6-4-6 4 1.300-7L1 14l4.300-3.300L3 4l6.400 3.500zM12 9.500l-1.200 2.700-2.800 1 2.800 1L12 17l1.200-2.800 2.800-1-2.800-1z', onda: 'M1.500 8c4-5 8 1.500 12-1.500 3-2.200 6-1.500 9 1.500-4-.8-5.500 3-9.500 3S5.500 6.500 1.500 8zM1.500 14c4-5 8 1.500 12-1.500 3-2.200 6-1.500 9 1.500-4-.8-5.500 3-9.500 3s-7.500-4.500-11.500-3zM1.500 20c4-5 8 1.500 12-1.500 3-2.200 6-1.500 9 1.500-4-.8-5.500 3-9.500 3s-7.500-4.500-11.500-3z', raio: 'M14 1L4 14h6l-1.500 9L20 9.500h-6.500z',
  bencao: 'M12 1.500l8.500 3v6.300c0 5.200-3.600 9.400-8.500 11.700-4.900-2.300-8.500-6.500-8.500-11.700V4.500zM10.700 6.500v4H7V13h3.700v5h2.600v-5H17v-2.500h-3.700v-4z', chuva: 'M6 1.500l3.200 8L6 14 2.800 9.500zM18 1.500l3.200 8L18 14l-3.200-4.500zM12 9.500l3.200 8L12 22l-3.200-4.500z', projetil: 'M16.500 2a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11zM10.500 13.500L1.500 22.500l11-6zM8.500 8L1 14l8.500-2.500zM16 15.500l-6 7.500 8.500-7z', cura: 'M9 2.500h6V9h6.500v6H15v6.500H9V15H2.500V9H9z', maldicao: 'M12 1.500a9.500 9.500 0 0 0-9.500 9.300c0 3.200 1.600 5.400 4.200 6.700v4h3.200v-2h4.200v2h3.200v-4c2.600-1.300 4.200-3.500 4.200-6.700A9.500 9.500 0 0 0 12 1.500zM8 9a2.400 2.400 0 1 1 0 4.800A2.400 2.400 0 0 1 8 9zM16 9a2.400 2.400 0 1 1 0 4.800A2.400 2.400 0 0 1 16 9zM12 14l1.300 2.600h-2.600z' };
const skIcone = fx => `<svg class="skI" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${SKI[fx] || SKI.explosao}"/></svg>`;
/* s: a skill mostrada na prévia. Pode ser uma em recarga, só para ler; a que vale para atacar é p.s */
function lGolpes(p, u, ver = p.s) {
  const h = u.h, por = provocadoPor(u), presa = s => !!(s && (u.cd[s] || por));
  $('#luta .golpes').innerHTML = `${lPrevia(p, u, ver, presa(ver))}<div class="sks" style="--el:var(--c-${u.el})">${h.map((x, s) => `<button class="sk s${s + 1} ${presa(s) ? 'espera1' : ''}" data-a="lGolpe ${s}" aria-pressed="${p.s === s}" aria-label="Habilidade ${s + 1}: ${x.n}. ${lEspera(u, s)}" ${presa(s) ? 'aria-disabled="true"' : ''}>${skIcone(x.fx)}${s && u.cd[s] ? `<em>${Math.min(u.cd[s], cdDe(u, s))}</em>` : s && por ? `<em>${ic('cadeado')}</em>` : ''}<i>${s + 1}</i></button>`).join('')}</div>`;
  const a = h[p.s].alvo; lFala(por ? 'Provocado por ' + FERAS[por.id].n : a === 'um' ? 'Escolha o alvo' : a === 'aliado' ? 'Escolha um aliado' : a === 'todos' ? 'Acerta todos os inimigos' : 'Vale para a equipe');
  lMiras(p, u);
}
/* prévia da skill escolhida. O dano vem de previsao(), a mesma conta do golpe, sem crítico. A chance de crítico soma os 15% da vantagem
   de elemento, como chanceCrit em combate.js, que não é exportada */
function lPrevia(p, u, s, presa) {
  const h = u.h[s], ataque = h.alvo === 'um' || h.alvo === 'todos', vs = presa ? [] : alvosValidos(p.b, u, s), cr = v => pct(Math.max(0, Math.min(1, valor(p.b, u, 'crit') + v))).replace(/,\d/, ''), vant = ataque && vs.some(x => relacao(u.el, x.el) > 0);
  const chip = x => { const pv = previsao(p.b, u, s, x), q = ataque ? relacao(u.el, x.el) : 0; return `<button class="mira1 ${q > 0 ? 'bom' : q < 0 ? 'mau' : ''}" data-a="lToca ${x.k}" aria-label="${ataque ? 'Atacar' : 'Usar em'} ${FERAS[x.id].n}${pv ? `, cerca de ${milhar(pv.v)} de dano${pv.mata ? ', derruba' : ''}` : ''}${q > 0 ? ', com vantagem de elemento' : q < 0 ? ', com desvantagem' : ''}">${retrato(x.id)}<span><b>${pv ? '−' + curto(pv.v) : x.hp <= 0 ? 'Caída' : ataque ? 'Efeito' : pct(x.hp / x.max).replace(/,\d/, '')}</b><small>${pv && pv.mata ? 'Derruba' : q > 0 ? 'Vantagem' : q < 0 ? 'Resiste' : ataque ? 'Neutro' : 'de vida'}</small></span></button>`; };
  const direto = !presa && !ataque && h.alvo !== 'aliado';
  return `<div class="prev"><button class="quem" data-a="lDet ${u.k}" aria-label="Detalhes de ${FERAS[u.id].n}">${retrato(u.id)}</button><div class="diz1"><p class="nomeS"><b>${h.n}</b><small>${s && provocadoPor(u) ? 'Provocado: só a 1' : lEspera(u, s)}</small></p><p class="oqS">${lResumo(h)}${ataque && h.m > 0 ? ` <span class="crS">Crítico ${cr(0)}${vant ? `, ${cr(.15)} com vantagem` : ''}</span>` : ''}</p>${presa ? '' : `<div class="miras1">${vs.map(chip).join('')}${direto ? `<button class="bt luz usa1" data-a="lUsa ${s}">Usar</button>` : ''}</div>`}</div></div>`;
}
function lMiras(p, u) {
  const vs = u ? alvosValidos(p.b, u, p.s).map(x => x.k) : [];
  p.at.forEach((x, k) => {
    const ok = vs.includes(k), r = x.e.querySelector('.rel'), q = ok && x.a.u.lado !== u.lado ? relacao(u.el, x.a.u.el) : 0;
    x.e.classList.toggle('alvo', ok); /* quanto da vida deve sair, antes de tocar */
    const alvo = x.a.u, pv = ok && previsao(p.b, u, p.s, alvo), perde = pv ? Math.min(alvo.hp, Math.max(0, pv.v - alvo.escudo)) / alvo.max : 0;
    for (const s of [x.e.querySelector('.hpb s'), p.ch === k && $('#luta .barraC .hpb s')]) if (s) { s.style.left = (alvo.hp / alvo.max - perde) * 100 + '%'; s.style.width = perde * 100 + '%'; }
    /* seta: verde para cima é vantagem; vermelha para baixo, desvantagem */
    r.textContent = pv && pv.mata ? 'Cai' : q > 0 ? '▲' : q < 0 ? '▼' : ''; r.className = 'rel ' + (pv && pv.mata ? 'cai' : q > 0 ? 'bom' : q < 0 ? 'mau' : '');
  });
}
function lJoga(s, alvo) { const r = L && L.resolve; if (r) { vistaDica(); L.resolve = null; L.jogou = performance.now(); r({ s, alvo }); } }
/* tocar de novo na mesma skill só usa a que não pede alvo; em recarga, o toque mostra o que ela faz */
function lGolpe(s) {
  s = +s; const p = L, u = p && p.vez; if (!p || !p.resolve || !u.h[s]) return;
  if (s && (u.cd[s] || provocadoPor(u))) return lGolpes(p, u, s);
  if (p.s === s && !['um', 'aliado', 'todos'].includes(u.h[s].alvo)) return lUsa(s);
  p.s = s; lGolpes(p, u);
}
function lUsa(s) { s = +s; const p = L; if (p && p.resolve && p.s === s) lJoga(s, alvosValidos(p.b, p.vez, s)[0]); }
function lToca(k) {
  const p = L, u = p && p.b.us.find(x => x.k === +k); if (!u) return;
  if (p.resolve && alvosValidos(p.b, p.vez, p.s).includes(u)) return lJoga(p.s, u);
  if (performance.now() - (p.jogou || 0) < 600) return; // segundo toque de um clique duplo
  lDet(k);
}
/* expressão do retrato, tirada do estado da fera: dormir, cair, congelar e atordoar mudam a pose e a cor (tema.css) */
const lCara = (u, hp = u.hp) => hp <= 0 ? 'c-caiu' : tem(u, 'sono') ? 'c-sono' : tem(u, 'gelo') ? 'c-gelo' : tem(u, 'atordoa') ? 'c-tonto' : '';
/* de onde vem cada atributo. Base já conta nível, estrela e despertar; passiva e líder ficam em coluna própria. Agora: com os efeitos desta luta */
function lAtributos(p, u) {
  const L1 = [['hp', 'Vida'], ['atk', 'Ataque'], ['def', 'Defesa'], ['spd', 'Velocidade'], ['crit', 'Chance de crítico', 1], ['critd', 'Dano crítico', 1], ['prec', 'Precisão', 1], ['res', 'Resistência', 1]];
  const agora = k => k === 'hp' ? u.max : valor(p.b, u, k), v = (x, q) => q ? pct(x).replace(/,\d/, '') : milhar(Math.round(x)), f = !u.lado && u.i && acha(u.i);
  const mais = (x, q) => Math.abs(x) < (q ? .004 : .5) ? '–' : (x > 0 ? '+' : '−') + v(Math.abs(x), q);
  if (!f) return `<section class="atrL"><h3>Atributos agora</h3><table class="stat"><tbody>${L1.map(([k, n, q]) => `<tr><th>${n}</th><td><b>${v(agora(k), q)}</b></td></tr>`).join('')}</tbody></table></section>`;
  const nu = atributos(f, { runas: [], artes: [] }), so = atributos(f, { runas: S.runas, artes: [] }).total, tudo = atributos(f, S).total;
  return `<section class="atrL"><h3>De onde vem a força</h3><table class="stat"><thead><tr><th></th><th>Base</th><th>Runas</th><th>Artef.</th><th>Outros</th><th>Agora</th></tr></thead><tbody>${L1.map(([k, n, q]) => { const a = agora(k), d = a - tudo[k] + nu.total[k] - nu.base[k]; return `<tr><th>${n}</th><td>${v(nu.base[k], q)}</td><td>${mais(so[k] - nu.total[k], q)}</td><td>${mais(tudo[k] - so[k], q)}</td><td>${mais(d, q)}</td><td><b class="${a > tudo[k] * 1.001 ? 'sobe1' : a < tudo[k] * .999 ? 'desce1' : ''}">${v(a, q)}</b></td></tr>`; }).join('')}</tbody></table><p class="fraco">Artef.: arma e relíquia. Outros: passivas, líder e os efeitos desta luta.</p></section>`;
}
/* resumo do que aconteceu, na ordem, para ler na pausa */
function lAnota(p, t) { (p.log = p.log || []).push(t); if (p.log.length > 60) p.log.shift(); }
const lNome = u => `<b class="${u.lado ? 'ini' : 'meu'}">${FERAS[u.id].n}</b>`;
function lDiz(v) {
  const n = lNome(v.u);
  return v.t === 'dano' ? v.nada ? `${n} não perdeu vida: invencível` : `${n} perdeu ${milhar(v.v)}${v.crit ? ', crítico' : ''}${v.raspa ? ', de raspão' : ''}${v.por ? `, por ${efCurto(v.por).toLowerCase()}` : ''}` : v.t === 'cura' && v.v ? `${n} recuperou ${milhar(v.v)}` : v.t === 'efeito' && v.k !== 'escudo' ? `${n}: ${efCurto(v.k)}` : v.t === 'escudo' ? `${n}: escudo de ${milhar(v.v || 0)}` : v.t === 'resiste' ? `${n} resistiu` : v.t === 'cai' ? `${n} caiu` : v.t === 'volta' ? `${n} voltou à luta` : v.t === 'extra' ? `${n} ganhou outro turno` : v.t === 'perde' ? `${n} perdeu a vez` : v.t === 'tira' && v.k === 'sono' ? `${n} acordou` : '';
}
const lPl = (n, t) => `${n} ${n === 1 ? t : t + 's'}`;
const lEspera = (u, s) => !s ? 'Sem espera' : u.cd[s] ? `${u.cd[s] === 1 ? 'Falta' : 'Faltam'} ${lPl(Math.min(u.cd[s], cdDe(u, s)), 'turno')}` : `Espera: ${lPl(cdDe(u, s), 'turno')}`;
/* efeitos iguais somados viram um só, com a conta */
function lEfeitos(u) {
  const m = new Map();
  for (const s of u.st) { if (s.k === 'casca') { m.set(s.k, { k: s.k, t: s.doses, n: 1 }); continue; } const n = s.doses || 1, a = m.get(s.k); if (a) { a.n += n; a.t = Math.max(a.t, s.t); } else m.set(s.k, { k: s.k, t: s.t, n }); }   // casca: o número são as camadas
  return [...m.values()];
}
const lRenasce = q => q.g === 'aoCair' && (q.para || 'si') === 'si' && q.cura;
/* detalhes da fera; a luta para enquanto a folha está aberta */
function lDet(k) {
  const p = L, u = p && p.b.us.find(x => x.k === +k), x = u && p.at.get(u.k); if (!x) return;
  lDetF(); p.ar.pausa = true;
  const f = FERAS[u.id], d = document.createElement('div'), st = lEfeitos(u), re = u.pas.find(lRenasce); d.className = 'det';
  d.innerHTML = `<button class="veu" data-a="lDetF" aria-label="Fechar"></button><div class="cx" role="dialog" aria-label="Detalhes de ${f.n}">
  <div class="cima cara ${lCara(u, x.hp)}">${retrato(u.id)}<div><h2>${f.n}</h2><p>${estrelas(u.est)}</p><p><span class="${f.el}">${ic(f.el)}</span> ${EL[f.el]}, nível ${u.lv}${u.lado ? ', inimigo' : ''}</p>${u.titulo ? `<p>${u.titulo}</p>` : ''}<p>Vida: ${milhar(Math.max(0, x.hp))} de ${milhar(u.max)}</p></div><button class="xis" data-a="lDetF" aria-label="Fechar">×</button></div>
  <section><h3>Efeitos agora</h3>${st.length ? st.map(s => `<p class="lef">${efIcone(s.k)}<span><b>${efCurto(s.k)}${s.n > 1 ? ` x${s.n}` : ''}</b> ${s.k === 'escudo' ? `Segura ${milhar(u.escudo)} de dano.` : typeof EFEITOS === 'object' && EFEITOS[s.k] ? EFEITOS[s.k].d : ''}</span><em>${lPl(s.t, s.k === 'casca' ? 'camada' : 'turno')}</em></p>`).join('') : '<p class="fraco">Nenhum efeito.</p>'}</section>${lAtributos(p, u)}
  ${u.lid && p.b.lider === u ? `<section class="pas"><span class="tag">Líder</span><p>${u.lid.d}</p></section>` : ''}<section class="pas"><span class="tag">Passiva</span>${u.pas.length ? u.pas.map(q => `<h3>${q.n}</h3><p>${q.d}</p>`).join('') : '<h3>Sem passiva</h3>'}<p class="nota ${re && !u.renasceu ? 'sim' : ''}">${re ? u.renasceu ? 'Já voltou à luta uma vez. Não volta de novo.' : 'Se cair, volta à luta sozinha uma vez.' : 'Se cair, não volta sozinha.'}</p>${u.chefe ? '<p class="nota">Chefes nunca ficam congelados, dormindo nem atordoados.</p>' : ''}</section>
  ${u.golpe ? `<section class="pas"><span class="tag">Golpe anunciado</span><h3>${u.golpe.n}</h3><p>${u.golpe.d}</p></section>` : ''}${u.h.map((h, s) => `<section class="h${s + 1}"><span class="tag">Habilidade ${s + 1}</span><small>${lEspera(u, s)}</small><h3>${h.n}</h3><p>${h.d}</p></section>`).join('')}</div>`;
  $('#luta').append(d); d.onkeydown = e => { if (e.key === 'Escape') lDetF(); }; d.querySelector('.xis').focus({ preventScroll: true });
}
function lDetF() { const d = $('#luta .det'); if (d) d.remove(); if (L && L.ar) L.ar.pausa = false; }
/* segurar o dedo numa fera abre os detalhes, mesmo quando o toque serviria para atacar */
function lSegurar(l) {
  let t = 0, x0 = 0, y0 = 0; const solta = () => clearTimeout(t);
  l.onpointerdown = e => {
    solta(); l.segurou = false; const p = L; if (!p || !p.ar || e.target.closest('.det,.placa,.golpes,.ctrl')) return;
    const pl = e.target.closest('.pl'), r = p.ar.el.getBoundingClientRect(), a = pl ? 0 : p.ar.toque(e.clientX - r.left, e.clientY - r.top), k = pl ? pl.dataset.a.split(' ')[1] : a && a.u && a.u.k;
    if (!k) return; x0 = e.clientX; y0 = e.clientY; t = setTimeout(() => { if (L === p) { l.segurou = true; lDet(k); } }, 420);
  };
  l.onpointermove = e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 12) solta(); };
  l.onpointerup = l.onpointercancel = solta; l.oncontextmenu = e => e.preventDefault();
  if (!l.ouve) { l.ouve = 1; l.addEventListener('click', e => { if (l.segurou) { l.segurou = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true); }
}

/* ---- mostrar o que aconteceu ---- */
/* cada fera mostra no máximo três letreiros. Efeitos juntam-se numa linha só: um efeito tem nome, vários viram desenhos */
function lVoa(p, u, t, c = '', k = '') {
  const x = p.at.get(u.k); if (!x) return; const vida = Math.max(800, 1700 / p.vel), junta = k && /^txt (bem|ruim)$/.test(c);
  if (!x.vz) { x.vz = document.createElement('div'); x.vz.className = 'vozes'; $('#luta').append(x.vz); }
  let e = junta && [...x.vz.children].find(q => q.junta);
  if (e) { if (!e.junta.has(k)) { e.junta.add(k); e.className = 'voa txt efs'; e.innerHTML = [...e.junta].map(efIcone).join(''); } clearTimeout(e.fim); }
  else {
    if (x.vz.lastChild && x.vz.lastChild.dito === t && c.startsWith('txt')) return;
    e = document.createElement('div'); e.dito = t; e.className = 'voa ' + c + (junta ? ' efs' : ''); if (junta) e.junta = new Set([k]);
    e.innerHTML = (k ? efIcone(k) : '') + (junta && p.muitos ? '' : t); e.style.setProperty('--vida', vida + 'ms'); x.vz.append(e); if (x.vz.children.length > 3) x.vz.firstChild.remove();
  }
  e.fim = setTimeout(() => e.remove(), vida); lPosVoz(p, x);
}
function lPosVoz(p, x) {
  const q = p.ar.naTela(x.a, .5), m = x.vz.offsetWidth / 2, w = p.ar.alvo.clientWidth;
  x.vz.style.transform = `translate(${Math.max(m + 4, Math.min(w - m - 4, q.x)) - m}px,${Math.max(p.topoY || 60, q.y - x.vz.offsetHeight)}px)`;
}
const lEf = (p, u, k, t = efCurto(k)) => lVoa(p, u, t, efInfo(k)[1] ? 'txt ruim' : 'txt bem', k);
/* número e barra de um evento; não anima corpo */
function lConta(p, v) {
  const x = v.u && p.at.get(v.u.k); if (!x) return;
  if (v.t === 'dano' && !v.nada) { const o = $(`#luta .ordem [data-k="${v.u.k}"]`); if (o) { o.classList.remove('levou'); void o.offsetWidth; o.classList.add('levou'); if (v.hp <= 0) o.classList.add('c-caiu'); } }
  if (v.t === 'tira' && v.k === 'sono') lVoa(p, v.u, 'Acordou', 'txt bem');
  if (v.nada) { lVoa(p, v.u, 'Invencível', 'txt bem', 'invencivel'); return; }
  if (v.t === 'dano') { const seg = v.escudo !== undefined && v.escudo < x.esc && v.hp === x.hp; x.hp = v.hp; if (v.escudo !== undefined) x.esc = v.escudo; lVoa(p, v.u, (v.raspa ? 'Raspão −' : '−') + milhar(v.v), (v.crit ? 'crit' : v.r > 0 ? 'bom' : v.r < 0 ? 'mau' : '') + (seg ? ' seg' : ''), seg ? 'escudo' : v.por || ''); if (v.de) p.dano[v.de.k] = (p.dano[v.de.k] || 0) + v.v; som('golpe', v.crit ? 2 : v.v > v.u.max * .16 ? 1 : 0); }
  else if (v.t === 'cura') { x.hp = v.hp; if (v.v) { lVoa(p, v.u, '+' + milhar(v.v), 'cura'); som('cura'); if (p.autor) p.apoio[p.autor.k] = (p.apoio[p.autor.k] || 0) + v.v; } }
  else if (v.t === 'efeito') { if (v.k === 'escudo') x.esc = v.u.escudo; else { lEf(p, v.u, v.k); if (efInfo(v.k)[1]) som('ruim'); } }
  else if (v.t === 'resiste') tem(v.u, 'imune') ? lVoa(p, v.u, 'Imune: não pegou', 'txt bem', 'imune') : lVoa(p, v.u, v.chefe ? 'Chefe não perde a vez' : 'Resistiu', 'txt');
  else if (v.t === 'tira') { if (v.k === 'escudo') x.esc = 0; }
  else if (v.t === 'barra') { if (!p.muitos) lVoa(p, v.u, v.v > 0 ? 'Vez mais perto' : 'Vez mais longe', v.v > 0 ? 'txt bem' : 'txt ruim'); }
  else if (v.t === 'escudo') { if (p.autor) p.apoio[p.autor.k] = (p.apoio[p.autor.k] || 0) + Math.max(0, v.u.escudo - x.esc); x.esc = v.u.escudo; som('escudo'); lEf(p, v.u, 'escudo', 'Escudo ' + milhar(v.v || x.esc)); }
  else if (v.t === 'extra') lVoa(p, v.u, 'Outro turno!', 'txt pas');
  lPinta(p, v.u);
}
async function lMostra(p, evs) {
  lMarca(evs); for (const v of evs) { const t = v.t === 'acao' ? `<i>${lNome(v.u)} usou ${v.h.n}</i>` : v.t === 'contra' ? `<i>${lNome(v.u)} contra-atacou</i>` : v.u ? lDiz(v) : ''; if (t) lAnota(p, t); }
  /* cada ação leva consigo os eventos que vieram dela */
  const blocos = []; let at = { ev: [] };
  for (const v of evs) { if (v.t === 'acao' || v.t === 'contra') { if (at.ev.length || at.a) blocos.push(at); at = { a: v, ev: [] }; } else at.ev.push(v); }
  blocos.push(at);
  for (const bl of blocos) {
    if (L !== p) return;
    let resto = bl.ev;
    const v = bl.a, eu = v && p.at.get(v.u.k); p.autor = v ? v.u : null; p.muitos = new Set(bl.ev.filter(e => e.u).map(e => e.u.k)).size > 2;
    if (eu) {
      const contra = v.t === 'contra', h = contra ? { fx: 'corte', anim: 'Atk1' } : v.h, rot = ((globalThis.ROTEIRO || {})[v.u.id] || {})['h' + (contra ? 1 : v.s + 1)], tres = !contra && v.s === 2, us = (contra ? [v.alvo] : v.alvos).filter(Boolean), alvos = us.map(u => p.at.get(u.k)).filter(x => x && x.a.raiz.visible); if (!alvos.length && ['cura', 'bencao'].includes(h.fx)) alvos.push(eu);
      lFala('');
      if (!contra) { if (tres && !eu.a.tres) lJunta(p, eu.a); await lFaixa(p, v.u, 'h' + (v.s + 1), v.golpe ? 'Golpe anunciado' : `Habilidade ${v.s + 1}`, h.n, lResumo(h), [950, 1900, 2200][v.s], [160, 700, 850][v.s], v.golpe ? '!' : v.s + 1); }
      else if (p.pas !== v.u) await lFaixa(p, v.u, 'pas', 'Contra-ataque', 'Devolve o golpe', '', 1000, 250);
      p.pas = null; if (L !== p) return;
      if (alvos.length) {
        const meus = new Set(alvos.map(x => x.a.u.k)), noGolpe = bl.ev.filter(e => e.u && meus.has(e.u.k) && ['dano', 'efeito', 'resiste', 'barra', 'cura', 'tira', 'escudo'].includes(e.t) && !e.por && !e.depois);
        resto = bl.ev.filter(e => !noGolpe.includes(e));
        const espalha = []; eu.e.classList.add('age');
        await p.ar.ataca(eu.a, alvos.map(x => x.a), { ...h, ...(tres ? { anim: lPose3(h) } : {}), el: FERAS[v.u.id].el, rot, crit: a => (noGolpe.find(e => e.t === 'dano' && e.u === a.u) || {}).crit }, a => {
          if (tres) lEstala(p, a, FERAS[v.u.id].el, v.u.lado === a.u.lado);
          const mine = noGolpe.filter(e => e.u === a.u); let g = 0;
          espalha.push((async () => { for (const e of mine) { if (L !== p) return; if (e.t === 'dano' && g++) { await p.ar.espera(130); p.ar.revida(a, rot, g - 1, e.crit); } lConta(p, e); if (e.t !== 'dano') await p.ar.espera(110); } })());
        });
        await Promise.all(espalha); eu.e.classList.remove('age');
      }
    }
    for (const e of resto) {
      if (L !== p) return; const x = e.u && p.at.get(e.u.k);
      if (e.t === 'cai') { if (x) { som('queda'); x.hp = 0; lPinta(p, e.u); await p.ar.cai(x.a); } continue; }
      if (e.t === 'volta') { if (x) { const q = e.passiva; await lFaixa(p, e.u, 'volta', 'Voltou à luta!', FERAS[e.u.id].n, `Com ${milhar(e.hp)} de vida${q ? `. Passiva: ${q}` : ''}`, 1700, 250); if (L !== p) return; x.hp = e.hp; x.esc = 0; lVoa(p, e.u, 'Voltou à luta!', 'txt volta', 'regenera'); lPinta(p, e.u); await p.ar.volta(x.a); } continue; }
      if (e.t === 'passiva') { p.pas = p.autor = e.u; if (x && x.a.raiz.visible) p.ar.onda(x.a.raiz.position, x.a.v.el, 2); await lFaixa(p, e.u, 'pas', 'Passiva', e.n, lResumoPas(e.u.pas.find(q => q.n === e.n)), 1200, 350); continue; }
      if (e.t === 'lider') { await lFaixa(p, e.u, 'pas', 'Líder', FERAS[e.u.id].n, e.u.lid.d, 1500, 350); continue; }
      if (e.t === 'anuncia') { lPinta(p, e.u); som('chefe'); if (x) { x.a.flash.value = 1; p.ar.onda(x.a.raiz.position, x.a.v.el, 3.4); } await lFaixa(p, e.u, 'anun', 'Vai soltar', e.n, e.u.golpe.aviso, 2100, 900); continue; }
      if (e.t === 'quebrou') { lPinta(p, e.u); await lFaixa(p, e.u, 'quebrou', 'Interrompido!', e.n, 'Ele fica marcado e perde a próxima vez.', 1700, 500); continue; }
      if (e.t === 'perde' && e.tonto) { lVoa(p, e.u, 'Interrompido: perdeu a vez', 'txt ruim'); await p.ar.espera(700); continue; }
    if (e.t === 'perde') { lEf(p, e.u, e.k, efInfo(e.k)[0] + ': perdeu a vez'); await p.ar.espera(700); continue; }
      if (e.t === 'dano' && x) { p.ar.estouro(x.a.centro(), e.por === 'queima' ? 'fogo' : e.por === 'veneno' ? 'veneno' : 'escuridao', 18, 3); x.a.flash.value = .7; }
      if (e.t === 'cura' && x && e.v) p.ar.aura(x.a, 'vento');
      lConta(p, e); await p.ar.espera(e.t === 'barra' ? 90 : 240);
    }
  }
}
/* só na terceira: anéis se fecham na fera antes do golpe, e cada alvo estala mais forte */
function lJunta(p, a) {
  const pos = a.raiz.position, el = a.v.el; som('chefe'); a.flash.value = 1; p.ar.aura(a, el);
  [5, 3.6, 2.2].forEach((r, i) => p.ar.espera(i * 200).then(() => { if (L === p && a.vivo) p.ar.onda(pos, el, r); }));
}
function lEstala(p, a, el, amigo) {
  p.ar.onda(a.raiz.position, el, 5.5); if (amigo) return p.ar.aura(a, el);
  p.ar.estouro(a.centro(), el, 34, 6.5); p.ar.treme = Math.max(p.ar.treme || 0, .38);
}
/* separa o que veio da passiva (sai depois da faixa dela) e o que veio depois de cair ou voltar */
const lLista = x => !x ? [] : Array.isArray(x) ? x : [x];
function lMarca(evs) {
  let q = null, dono = null, ja = null; const caiu = new Set();
  for (const v of evs) {
    if (v.t === 'passiva') { dono = v.u; q = (dono.pas || []).find(x => x.n === v.n); ja = new Set(); continue; }
    if (v.t === 'cai' || v.t === 'volta') caiu.add(v.u);
    if (q) {
      const ks = lLista(q.ef).map(e => e.k), ch = v.t + (v.k || '') + (v.u && v.u.k);
      const ok = ((q.para || 'si') !== 'si' || v.u === dono) && (v.t === 'resiste' || !ja.has(ch)) &&
        (v.t === 'volta' ? lRenasce(q) : v.t === 'cura' ? q.cura : v.t === 'escudo' || (v.t === 'efeito' && v.k === 'escudo') ? q.escudo || ks.includes('escudo') : v.t === 'efeito' ? ks.includes(v.k) : v.t === 'resiste' ? ks.length || q.barra < 0 : v.t === 'barra' ? q.barra : false);
      if (ok) { ja.add(ch); v.depois = 1; v.passiva = q.n; } else q = null;
    }
    if (caiu.has(v.u)) v.depois = 1;
  }
}
/* poucas palavras sobre o que a habilidade faz */
const lChips = ef => [...new Map(lLista(ef).map(e => [e.k, e])).values()].map(e => efChip(e.k, e.ch)).join('');
function lResumo(h) {
  const todos = h.alvo === 'todos', t = [];
  if (todos || h.alvo === 'um') {
    t.push((h.m > 0 ? 'Ataca' : 'Atrapalha') + (todos ? ' todos' : ' um inimigo') + (h.golpes > 1 ? ` ${h.golpes} vezes` : ''));
    if (h.ignora) t.push('ignora defesa'); if (h.bonus) t.push('mais dano em ' + ({ queima: 'queimando', lento: 'lento', quebra: 'defesa quebrada', marca: 'marcado', atordoa: 'atordoado', gelo: 'congelado', fraco: 'enfraquecido', semcura: 'sem cura', veneno: 'envenenado', provoca: 'provocado', esquece: 'esquecido', sono: 'dormindo' }[h.bonus.se] || 'alvo certo')); if (h.drena || h.cura) t.push('se cura'); if (h.tira) t.push('tira efeitos bons'); if (h.barra) t.push(h.barra < 0 ? 'atrasa a vez' : 'adianta a própria vez');
  } else {
    const q = h.alvo === 'time' ? 'a equipe' : h.alvo === 'si' ? 'a si' : 'um aliado';
    if (h.cura) t.push('Cura ' + q); if (h.revive) t.push('traz um caído de volta'); if (h.limpa) t.push('tira efeitos ruins'); if (h.barra > 0) t.push('adianta a vez');
    if (!t.length) t.push('Ajuda ' + q);
  }
  const s = t.length > 2 ? t.slice(0, -1).join(', ') + ' e ' + t[t.length - 1] : t.join(' e '); return s[0].toUpperCase() + s.slice(1) + lChips(h.ef);
}
function lResumoPas(q) {
  if (!q) return ''; const e = q.para === 'time' ? ' a equipe' : ' a si', t = lRenasce(q) ? 'Volta à luta uma vez' : q.contra ? 'Contra-ataca' : q.cura ? 'Cura' + e : q.barra ? q.barra > 0 ? 'Adianta a vez' : 'Atrasa a vez' : '';
  return t + (q.escudo ? efChip('escudo') : '') + lChips(q.ef);
}
/* faixa de quem age, embaixo, no lugar dos botões. min: tempo de leitura; antes: pausa até o golpe */
async function lSegura(p) { const f = p.faixa; if (!f) return; const r = f.min - (performance.now() - f.t) * p.ar.vel; if (r > 0) await p.ar.espera(r); }
async function lSemFaixa(p) { await lSegura(p); if (L !== p) return; p.faixa = null; $('#luta .faixa').hidden = true; }
async function lFaixa(p, u, tipo, tag, nome, txt, min, antes, num = tipo === 'pas' && tag !== 'Líder' ? 'P' : '') {
  await lSegura(p); if (L !== p) return;
  const f = $('#luta .faixa'); f.hidden = true; void f.offsetWidth; f.className = `faixa cara c-ataca ${tipo} l${u.lado}`;
  f.innerHTML = `${retrato(u.id)}<div><p class="de"><span class="tag">${tag}</span><span class="${u.el}">${ic(u.el)}</span><span class="no">${tipo === 'volta' ? '' : FERAS[u.id].n}</span></p><b>${num ? `<i class="nh">${num}</i>` : ''}${nome}</b><p class="oq">${txt}</p></div>`;
  f.hidden = false; p.faixa = { t: performance.now(), min }; await p.ar.espera(antes);
}
const ACL = {
  lToca, lGolpe, lUsa, lDet, lDetF,
  lAuto() { const p = L; if (!p) return; p.auto = !p.auto; $('[data-a=lAuto]').setAttribute('aria-pressed', p.auto); p.o.op && p.o.op(p.auto, p.vel); if (p.auto && p.resolve) { const e = escolhe(p.b, p.vez); lJoga(e.s, e.alvo); } },
  lVel() { const p = L; if (!p) return; p.vel = p.vel >= 3 ? 1 : p.vel + 1; if (p.ar) p.ar.vel = p.vel; $('[data-a=lVel]').textContent = p.vel + 'x'; p.o.op && p.o.op(p.auto, p.vel); },
  /* sair pergunta antes; a luta espera a resposta */
  async lSai(ja) {
    const p = L; if (!p) return; if (p.acabou) return p.pula && p.pula();
    if (!ja) { if (p.ar) p.ar.pausa = true; const ok = await certeza({ t: 'Luta pausada', d: `<p>Se sair, esta luta deixa de valer: sem prêmio e sem gastar energia.${subida ? ' Os andares que você já venceu ficam.' : ''}</p>${p.log && p.log.length ? `<details class="logL"><summary>O que aconteceu até aqui</summary><ol>${p.log.slice(-40).reverse().map(t => `<li>${t}</li>`).join('')}</ol></details>` : ''}`, sim: 'Sair da luta', nao: 'Continuar' }); if (L !== p) return; if (p.ar) p.ar.pausa = !!$('#luta .det'); if (!ok) return; if (p.acabou) return p.pula && p.pula(); }
    lFecha(); p.o.saiu && p.o.saiu();
  }
};
