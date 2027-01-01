/* Farol das Feras: ilustração 2D viva dentro do palco 3D.
   1. tira o fundo magenta; 2. recolore por área (roupa, metal, brilho, cabelo) guardando luz e sombra;
   3. corta em partes com pivô; 4. dobra a malha para respirar, atacar, apanhar e cair.
   Família (familias.js): { arte, areas, nativo, chao, topo, eixo, partes:[{ n, pol, piv, junta, tapa, atras }], golpe, rosto } em 1000 x 1000. */
import * as THREE from 'three';
import { Vivo, apagaPintura, mascara, coresDe } from './elementos.js';

/* lado da folha de corte. Luta: 900. Vitrine, ficha e invocação, nas famílias com desenho em HD (F.hd): 1440.
   Muda a cada figura; todo trecho que usa LADO roda de uma vez só, sem await no meio, logo depois de folhas(). */
const LUTA = 900, ALTA = 1440; let LADO = LUTA, K = LADO / 1000, usadas = null;
const folhas = n => { LADO = n; K = n / 1000; }, px = n => n * LADO / 900, area = n => n * (LADO / 900) ** 2; // medidas escritas para a folha de 900
const imagem = src => new Promise((ok, ruim) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ruim(new Error('imagem não abriu')); i.src = src; });
function folha() { const c = document.createElement('canvas'); c.width = c.height = LADO; if (usadas) usadas.push(c); return c; }
const ctx = c => c.getContext('2d', { willReadFrequently: true });
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;

/* rampas: sombra, meio, luz, realce */
const RAMPAS = {
  fogo:      { roupa: ['#4d0d1c', '#b3262c', '#ee5f3a', '#ffbf8a'], metal: ['#46200f', '#a35f2a', '#e3a550', '#fff0b8'], brilho: ['#c22a08', '#ff6a1a', '#ffb52e', '#fff6c0'], cabelo: ['#3a0f12', '#9c301c', '#ee6a2c', '#ffc27a'] },
  agua:      { roupa: ['#13265e', '#2a60c0', '#53a6ee', '#c2f2ff'], metal: ['#26344e', '#6783a8', '#b6cde2', '#ffffff'], brilho: ['#0a58c8', '#22a4ff', '#7fe6ff', '#ffffff'], cabelo: ['#1c3a66', '#4a8ac4', '#a4dcf4', '#ffffff'] },
  vento:     { roupa: ['#123c34', '#2a8452', '#78c95a', '#eafaa6'], metal: ['#3b3416', '#8d8238', '#d2c868', '#fdfad0'], brilho: ['#1c8a3a', '#5fd84a', '#c8ff70', '#ffffff'], cabelo: ['#33401a', '#7c9636', '#cfe070', '#fdffd6'] },
  luz:       { roupa: ['#96683e', '#e2c188', '#fbeecb', '#ffffff'], metal: ['#74440e', '#d6951f', '#ffd25e', '#fffbdc'], brilho: ['#e09a10', '#ffd23a', '#fff0a0', '#ffffff'], cabelo: ['#8a5a1c', '#e0b050', '#ffe9a4', '#ffffff'] },
  escuridao: { roupa: ['#190e30', '#47277e', '#8652c8', '#e2b4ff'], metal: ['#15111d', '#453b5c', '#8274a4', '#e2d4fa'], brilho: ['#6a18c0', '#b44cff', '#f09aff', '#ffffff'], cabelo: ['#1b1530', '#544a86', '#a99ad8', '#f2eaff'] }
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const tabela = r => { const c = r.map(rgb), t = new Uint8Array(768); for (let i = 0; i < 256; i++) { const k = i / 255 * 3, a = Math.min(2, k | 0), f = k - a; for (let j = 0; j < 3; j++) t[i * 3 + j] = c[a][j] + (c[a + 1][j] - c[a][j]) * f; } return t; };

/* fundo magenta vira transparente; a borda perde o rosado */
export function tiraFundo(d, w, h) {
  const p = d.data; let kr = 0, kg = 0, kb = 0, n = 0;
  for (const [x, y] of [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]]) { const i = (y * w + x) * 4; kr += p[i]; kg += p[i + 1]; kb += p[i + 2]; n++; }
  kr /= n; kg /= n; kb /= n; const mk = Math.min(kr, kb) - kg; if (mk < 60) return d; // já veio sem fundo magenta
  const fr = new Float32Array(w * h), perto = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) fr[i] = lim((Math.min(p[i * 4], p[i * 4 + 2]) - p[i * 4 + 1]) / mk);
  const R = 3; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (fr[y * w + x] > .8) for (let b = Math.max(0, y - R); b <= Math.min(h - 1, y + R); b++) for (let a = Math.max(0, x - R); a <= Math.min(w - 1, x + R); a++) perto[b * w + a] = 1;
  for (let i = 0; i < w * h; i++) {
    if (!perto[i]) continue; const a = fr[i] > .8 ? 0 : 1 - fr[i], q = i * 4;
    if (a > 0) { p[q] = lim((p[q] - (1 - a) * kr) / a, 0, 255); p[q + 1] = lim((p[q + 1] - (1 - a) * kg) / a, 0, 255); p[q + 2] = lim((p[q + 2] - (1 - a) * kb) / a, 0, 255); }
    p[q + 3] = a * 255;
  }
  return d;
}
/* cada área troca de rampa conforme a própria luz: a sombra do desenho fica, a pele não é tocada */
export function recolore(d, m, el) {
  const p = d.data, q = m.data, R = RAMPAS[el], T = ['roupa', 'metal', 'brilho', 'cabelo'].map(k => tabela(R[k])), hs = T.map(() => new Uint32Array(256)), area = i => {
    const r = q[i], g = q[i + 1], b = q[i + 2]; if (r > 110 && g > 110) return [3, Math.min(r, g) / 255]; if (r > 110) return [0, r / 255]; if (g > 110) return [1, g / 255]; if (b > 110) return [2, b / 255]; return null; };
  const luz = i => (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) | 0;
  for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 128) continue; const a = area(i); if (a) hs[a[0]][luz(i)]++; }
  const lims = hs.map(h => { let s = 0, t = h.reduce((a, b) => a + b, 0), lo = 0, hi = 255; for (let i = 0; i < 256; i++) { s += h[i]; if (s < t * .04) lo = i; if (s < t * .97) hi = i; } return [lo, Math.max(lo + 24, hi)]; });
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue; const a = area(i); if (!a) continue; const [lo, hi] = lims[a[0]], l = luz(i), k = lim((l - lo) / (hi - lo)) * 255 | 0, t = T[a[0]], f = a[1] * .93;
    for (let j = 0; j < 3; j++) p[i + j] = p[i + j] * (1 - f) + t[k * 3 + j] * f;
  }
  return d;
}
const traca = (g, pol) => { g.beginPath(); pol.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * K, y * K)); g.closePath(); };

/* a peça sai com um fio de folga em volta: no encaixe, uma cobre a emenda da outra */
function recorta(c, pol, folga = 3) { const k = folha(), h = ctx(k); traca(h, pol); h.fill(); if (folga) { h.lineWidth = px(folga); h.lineJoin = 'round'; h.stroke(); } h.globalCompositeOperation = 'source-in'; h.drawImage(c, 0, 0); h.globalCompositeOperation = 'source-over'; return k; }

const bases = new Map(), prontas = new Map();
async function base(id, F) {
  if (!bases.has(id)) bases.set(id, (async () => {
    const [a, m] = await Promise.all([imagem(F.arte), imagem(F.areas)]), c = (folhas(LUTA), folha()), g = ctx(c), z = folha(), y = ctx(z);
    g.drawImage(a, 0, 0, LADO, LADO); y.drawImage(m, 0, 0, LADO, LADO);
    const d = tiraFundo(g.getImageData(0, 0, LADO, LADO), LADO, LADO); return { d, m: y.getImageData(0, 0, LADO, LADO) };
  })());
  return bases.get(id);
}
/* desenho inteiro já na cor do elemento */
export async function pinta(id, F, el, lado = LUTA, parte = '') {
  /* as figuras vão recortadas no jogo; CORTA só é ligado para gerar esses arquivos de novo */
  if (F.prancha && !globalThis.CORTA) { const i = new Image(); i.src = `img/f/${F.prancha}_${el}${parte}.webp`; await i.decode(); folhas(lado); const c = folha(), g = ctx(c); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, LADO, LADO); return c; }
  if (F.prancha) { const Q = globalThis.PRANCHA, f = await Q.figura(F.prancha, el), c = (folhas(LUTA), folha()), g = ctx(c), k = LADO / F.s; g.imageSmoothingQuality = 'high'; if (F.vira) { g.translate(LADO, 0); g.scale(-1, 1); } const X = LADO / 2 - (F.cx + (Q.FAM[F.prancha].w ? 0 : Q.MEIO)) * k, Y = 970 * K - (F.pe - Q.FAM[F.prancha].y[0]) * k, poe = () => g.drawImage(f, X, Y, f.width * k, f.height * k); /* figuras miúdas da prancha: alisa o serrilhado da ampliação */ if (Q.FAM[F.prancha].w === 780) { g.filter = 'blur(3.6px) contrast(1.22) saturate(1.1)'; poe(); g.globalAlpha = .85; poe(); g.globalAlpha = .22; g.filter = 'blur(1.2px)'; poe(); g.globalAlpha = 1; g.filter = 'none'; } else poe(); g.setTransform(1, 0, 0, 1, 0, 0); /* pranchas de 588: alisa o serrilhado sem borrar */ if (Q.FAM[F.prancha].w === 588) { const v = Q.aviva(c, { antes: 1, voltas: 1, anda: 4, firma: 1, tensor: 3, cor: 1.05, cont: 1.05 }); if (v && v !== c) { g.clearRect(0, 0, LADO, LADO); g.drawImage(v, 0, 0); } } if (el === 'luz') limpaLuz(g, F); return c; }
  const b = await base(id, F); folhas(LUTA); const d = new ImageData(new Uint8ClampedArray(b.d.data), LADO, LADO); if (el !== F.nativo) recolore(d, b.m, el);
  const c = folha(); ctx(c).putImageData(d, 0, 0); return c;
}
/* carta de 600 x 800 (img/c). É daqui que saem os arquivos das famílias em HD */
export async function retrato2d(id, F, el, q = .86) {
  const c = await pinta(id, F, el, F.hd ? ALTA : LUTA); folhas(c.width); const r = document.createElement('canvas'); r.width = 600; r.height = 800; const g = r.getContext('2d'), [x, y, l] = F.rosto, R = RAMPAS[el].roupa;
  g.scale(2, 2); g.imageSmoothingQuality = 'high'; const f = g.createRadialGradient(150, 150, 10, 150, 190, 300); f.addColorStop(0, R[2]); f.addColorStop(1, R[0]); g.fillStyle = f; g.fillRect(0, 0, 300, 400);
  g.globalAlpha = .16; g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(150, 160); g.arc(150, 160, 420, i * .5236, i * .5236 + .24); g.fill(); } g.globalAlpha = 1;
  g.drawImage(c, (x - l / 2) * K, (y - l / 2) * K, l * K, l * K * 4 / 3, 0, 0, 300, 400); return r.toDataURL('image/jpeg', q);
}
/* o corte é pesado: uma figura por vez, com pausas, para a tela não travar ao entrar na luta. Na pausa, LADO e usadas podem ser de outro; pausa() devolve os desta figura */
const canal = new MessageChannel(), espera = []; canal.port1.onmessage = () => { const f = espera.shift(); f && f(); };
const respiro = () => new Promise(r => { espera.push(r); canal.port2.postMessage(0); }); let fila = Promise.resolve();
async function pausa(lado) { const u = usadas; usadas = null; await respiro(); folhas(lado); usadas = u; }
/* F.solta: nomes (n, ou folha quando duas têm o mesmo n) das peças que vêm desenhadas à parte (img/f/<familia>_<elemento>_corpo.webp e _<peça>.webp); o que fica atrás dela está inteiro.
   alta: a fera vai aparecer grande. Só muda para quem tem desenho em HD */
export async function figura(id, F, el, alta) {
  alta = alta && F.hd; const ch = id + el + (alta ? '@' : ''); if (prontas.has(ch)) { const p = prontas.get(ch); prontas.delete(ch); prontas.set(ch, p); return p; }
  const p = (async () => {
    if (F.pecas && F.pecas.includes(el)) try { return await figuraPecas(id, F, el); } catch (e) { console.warn('peças de ' + ch + ' não abriram; uso o desenho único', e); }
    const lado = alta ? ALTA : LUTA, SO = F.solta || [], nome = q => q.folha || q.n, [c, ...soltas] = SO.length ? await Promise.all(['corpo', ...SO].map(n => pinta(id, F, el, lado, '_' + n))) : [await pinta(id, F, el, lado)], antes = fila; let livre; fila = new Promise(r => { livre = r; }); await antes; try { await respiro(); folhas(lado); usadas = [c]; let toda = c; if (SO.length) { usadas.push(...soltas); toda = folha(); const z = ctx(toda), tr = SO.map(n => /^(capa|membros)$/.test(n) || F.partes.find(q => nome(q) === n).atras); soltas.forEach((s, i) => tr[i] && z.drawImage(s, 0, 0)); z.drawImage(c, 0, 0); soltas.forEach((s, i) => tr[i] || z.drawImage(s, 0, 0)); } const W = F.vivo && F.vivo[el], mq = W && W.queima ? mascara(toda, W.queima, el) : null; if (W && W.limpa) { const z = ctx(c); for (const l of W.limpa) { z.save(); z.globalCompositeOperation = 'destination-out'; traca(z, l); z.fill(); z.restore(); } } if (W && W.vaza) apagaPintura(c, W.vaza, el, W.min, 1); if (W && W.apaga) apagaPintura(c, W.apaga, el, W.min); const nm = relevo(toda); await pausa(lado); const g = ctx(c), cam = [], PT = F.partes.map(q => q.por && q.por[el] ? { ...q, ...q.por[el] } : q);
    for (const q of PT) {
      if (SO.includes(nome(q))) { const s = soltas[SO.indexOf(nome(q))]; cam.push({ ...q, c: q.zona ? recorta(s, q.zona, 0) : s }); continue; } /* peça que já vem em folha própria: nada a cortar nem a remendar */
      const k = recorta(c, q.pol, q.folga); if (F.migalha && q.n !== 'outro') soltos(ctx(k), area(900)); /* pontas de outra peça que caem dentro do corte */ cam.push({ ...q, c: k });
    }
    for (const q of PT) {
      if (SO.includes(nome(q))) continue; const fica = folha(), h = ctx(fica); h.save(); h.beginPath(); h.arc(q.piv[0] * K, q.piv[1] * K, (q.junta || 0) * K, 0, 7); h.clip(); h.save(); traca(h, q.pol); h.clip(); h.drawImage(c, 0, 0); h.restore(); h.restore();
      g.save(); g.globalCompositeOperation = 'destination-out'; traca(g, q.pol); g.fill(); if (q.folga) { g.lineWidth = px(q.folga - 2); g.stroke(); } g.restore();
      if (q.cobre) remenda(g, q.pol, q.cobre); g.drawImage(fica, 0, 0);
    }
    if (F.migalha) soltos(g, area(900)); await pausa(lado);
    const O = F.ossos, ossos = [];
    let base = [{ n: 'corpo', c, piv: [F.eixo, F.chao], j: [] }];
    if (SO.includes('membros')) { /* pernas e braços inteiros numa folha, capa em outra: nada a cortar nem a tapar */
      const s = soltas[SO.indexOf('membros')], an = (O.anda || {})[el] || 0, anda = l => an ? l.map(([x, ...r]) => [x + an, ...r]) : l; for (const q of O.partes) ossos.push({ piv: [F.eixo, F.chao], ...q, j: anda(q.j), meio: 1, c: recorta(s, anda(q.zona), 0) });
      base = [{ n: 'saia', c: soltas[SO.indexOf('capa')], piv: base[0].piv }, ...ossos, base[0]];
    } else if (O) {
      /* cada osso vira uma folha própria; a perna ganha um pedaço de coxa escondido atrás do tronco */
      const tira = q => {
        const k = recorta(c, q.pol), h = ctx(k);
        if (q.sobe) { const w = q.j[q.j.length - 1][0], [x0, x1, y0, y1] = (F.hd ? [Math.max(q.sobe[0], w - 48), Math.min(q.sobe[1], w + 48), q.sobe[2], q.sobe[3]] : q.sobe).map(v => v * K); /* HD: só a largura da coxa, para o canto não aparecer ao lado do quadril */ const s = folha(), z = ctx(s); z.drawImage(k, x0, y1, x1 - x0, 10 * K, x0, y0, x1 - x0, y1 - y0 + 2); if (F.hd) { z.globalCompositeOperation = 'destination-in'; z.drawImage(c, 0, 0); } /* e nunca para fora do tronco parado */ h.globalCompositeOperation = 'destination-over'; h.drawImage(s, 0, 0); h.globalCompositeOperation = 'source-over'; }
        ossos.push({ piv: [F.eixo, F.chao], ...q, c: k });
      };
      const OP = O.anda ? O.partes.map(q => ({ ...q, pol: q.pol.map(([x, y]) => [x + (O.anda[el] || 0), y]) })) : O.partes; /* anda: quanto o desenho deste elemento sai do lugar */
      OP.forEach(tira);
      for (const q of OP) { if (q.tampa && !F.hd) /* HD: a perna já cobre a emenda; a linha escura viraria risco */ tapaLinha(g, q.pol, q.tampa); else { g.save(); g.globalCompositeOperation = 'destination-out'; traca(g, q.pol); g.fill(); g.restore(); } }
      if (O.limpa) g.clearRect(0, O.limpa * K, LADO, LADO);
      if (O.desce) { const [x0, x1, y0, y1] = O.desce.map(v => v * K); g.globalCompositeOperation = 'destination-over'; g.drawImage(c, x0, y0 - 14 * K, x1 - x0, 14 * K, x0, y0 - 2, x1 - x0, y1 - y0); g.globalCompositeOperation = 'source-over'; }
      if (O.corte) soltos(g, area(2600));
      if (O.corte) { const a = folha(), b = folha(); ctx(a).drawImage(c, 0, 0); ctx(a).clearRect(0, 0, LADO, O.corte * K - px(6) | 0); /* sobra por baixo do corpo: sem fio na emenda */ ctx(b).drawImage(c, 0, 0); ctx(b).clearRect(0, O.corte * K + px(1) | 0, LADO, LADO); base = [{ n: 'saia', c: a, piv: base[0].piv }, ...ossos.filter(q => q.meio), { n: 'corpo', c: b, piv: base[0].piv }, ...ossos.filter(q => !q.meio && !q.frente)]; }
      else base = [...ossos.filter(q => q.meio), ...base, ...ossos.filter(q => !q.meio && !q.frente)];
    }
    await pausa(lado); const tex = x => { const t = new THREE.CanvasTexture(x); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.premultiplyAlpha = true; return t; };
    const saem = [...cam.filter(q => q.atras), ...base, ...cam.filter(q => !q.atras), ...ossos.filter(q => q.frente)].map(q => ({ n: q.n, s: q.s, piv: q.piv, j: q.j || [], fixo: q.fixo, preso: q.preso, atras: q.atras, ...justa(q.c, tex) })); saem.nm = nm; saem.mq = mq; saem.vivo = W && W.emissores; /* devolve já a memória das folhas de trabalho: o celular demora a recolher sozinho */ for (const q of usadas) q.width = q.height = 0; usadas = null; return saem; } finally { usadas = null; livre(); }
  })();
  p.then(q => { q.uso = q.uso || 0; }, () => prontas.delete(ch)); prontas.set(ch, p); enxuga(); return p;
}
/* guarda as últimas figuras prontas; as mais antigas que ninguém está usando saem da memória (Ator2D conta o uso) */
const GUARDA = { '': 14, '@': 5 };
function enxuga() {
  for (const m of ['', '@']) { let n = [...prontas.keys()].filter(k => k.endsWith('@') === !!m).length - GUARDA[m]; for (const [k, p] of n > 0 ? [...prontas] : []) { if (n <= 0) break; if (k.endsWith('@') !== !!m) continue; n--; p.then(q => { if (q.uso > 0 || q.uso === undefined) return; if (prontas.get(k) === p) prontas.delete(k); for (const x of q) x.t.dispose(); q.nm.dispose(); q.mq && q.mq.dispose(); }, () => {}); } }
}
/* figura entregue em peças prontas (img/p/<familia>_<elemento>/figura.json, ver formato-figura.md): nada é cortado nem remendado */
async function figuraPecas(id, F, el) {
  const pasta = `img/p/${F.prancha || id}_${el}/`, J = F.figuras && F.figuras[el] || await (await fetch(pasta + 'figura.json')).json(), por = Object.fromEntries(J.partes.map(q => [q.n, q])), im = await Promise.all(J.partes.map(q => imagem(/^(data|blob):/.test(q.img) ? q.img : pasta + q.img)));
  const tex = x => { const t = new THREE.CanvasTexture(x); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.premultiplyAlpha = true; return t; }, toda = (folhas(LUTA), folha()), g = ctx(toda), JUNTA = /^(quadril|joelho|pe|ombro|cot)[ED]$/;
  const saem = J.partes.map((q, i) => {
    const [x, y, w, h] = q.ret, e = Math.min(1, 1400 / Math.max(im[i].width, im[i].height)), m = 2, c = document.createElement('canvas'); c.width = Math.round(im[i].width * e) + m * 2; c.height = Math.round(im[i].height * e) + m * 2; const z = c.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(im[i], m, m, c.width - m * 2, c.height - m * 2); g.drawImage(im[i], x * K, y * K, w * K, h * K);
    const mx = w * m / (c.width - m * 2), my = h * m / (c.height - m * 2), j = []; for (let p = q, n = 0; p && n < 4; p = por[p.pai], n++) if (JUNTA.test(p.gira || '')) j.push([p.piv[0], p.piv[1], p.gira, 0]);
    /* quem gira no próprio pivô e é levado por outra peça */
    const nomes = { arma: 'arma', outro: 'outro', cabeca: 'cabeca', asa: 'asa', pano: 'pano' }; return { n: q.n === 'tronco' ? 'corpo' : q.n, papel: nomes[q.gira], s: q.s || 1, piv: q.piv || [J.eixo || 500, J.chao || 970], j: j.slice(0, 3), mole: q.mole ?? (q.gira === 'pano' ? 1 : 0), atras: q.atras, t: tex(c), ret: [(x - mx) / 1000, 1 - (y + h + my) / 1000, (w + mx * 2) / 1000, (h + my * 2) / 1000] };
  });
  const pernas = saem.filter(q => q.j.some(w => /^joelho/.test(w[2]))); saem.nm = relevo(toda); saem.vivo = J.emissores || F.vivo && F.vivo[el] && F.vivo[el].emissores;
  saem.F = { ...F, chao: J.chao || F.chao, topo: J.topo ?? F.topo, eixo: J.eixo || F.eixo, passos: pernas.length ? null : F.passos, cauda: null, golpe: { ...F.golpe, ...J.arco }, braco: J.golpe || (J.partes.some(q => q.gira === 'arma') ? '' : 'D'), ossos: pernas.length ? { corte: 1, partes: pernas.map(q => ({ n: 'perna', j: [q.j[0], q.j.find(w => /^joelho/.test(w[2]))] })) } : null, pecasJ: 1 }; return saem;
}
/* relevo da figura inteira, tirado do recorte e da luz pintada. r, g: para onde a superfície aponta; b: altura (barriga e cabeça mais perto de quem olha); a: vão escuro entre as partes.
   A silhueta sobe em três raios: braço fica roliço, tronco fica mais fundo. É feito antes do corte, por isso não aparece emenda entre as peças. */
const NR = 224;
/* média corrida em linha e em coluna, duas voltas. A borda da folha é vazia, então fora dela vale zero */
function espalha(o, r) {
  const n = NR, N = n * n, w = 1 / (2 * r + 1); let a = Float32Array.from(o), b = new Float32Array(N), z;
  for (let v = 0; v < 2; v++) {
    for (let y = 0; y < N; y += n) { let t = 0; for (let x = 0; x < r; x++) t += a[y + x]; for (let x = 0; x < n; x++) { if (x + r < n) t += a[y + x + r]; if (x > r) t -= a[y + x - r - 1]; b[y + x] = t * w; } }
    z = a; a = b; b = z; const c = new Float32Array(n); for (let y = 0; y < r; y++) for (let x = 0; x < n; x++) c[x] += a[y * n + x];
    for (let y = 0; y < n; y++) { const p = (y + r) * n, q = (y - r - 1) * n, s = y * n, e = y + r < n, l = y > r; for (let x = 0; x < n; x++) { if (e) c[x] += a[p + x]; if (l) c[x] -= a[q + x]; b[s + x] = c[x] * w; } }
    z = a; a = b; b = z;
  }
  return a;
}
export function relevo(c) {
  const n = NR, m = document.createElement('canvas'); m.width = m.height = n; const g = m.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, n, n);
  const p = g.getImageData(0, 0, n, n).data, N = n * n, A = new Float32Array(N), L = new Float32Array(N); for (let i = 0; i < N; i++) { A[i] = p[i * 4 + 3] / 255; L[i] = A[i] * (p[i * 4] * .3 + p[i * 4 + 1] * .59 + p[i * 4 + 2] * .11) / 255; }
  const a3 = espalha(A, 2), a8 = espalha(A, 6), a17 = espalha(A, 13), l1 = espalha(L, 1), b1 = espalha(A, 1), l7 = espalha(L, 5), b7 = espalha(A, 5), bola = b => { const t = Math.max(0, b * 2 - 1); return Math.sqrt(t * (2 - t)); };
  let h = new Float32Array(N); for (let i = 0; i < N; i++) h[i] = 2.5 * bola(a3[i]) + 5.8 * bola(a8[i]) + 9.4 * bola(a17[i]); h = espalha(h, 1); const v = espalha(h, 5), H = new Float32Array(N);
  for (let i = 0; i < N; i++) H[i] = h[i] + (l1[i] / Math.max(.05, b1[i]) - l7[i] / Math.max(.05, b7[i])) * 8.6 * A[i]; const f = espalha(H, 4), d = new Uint8Array(N * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, dx = (H[y * n + Math.min(n - 1, x + 1)] - H[y * n + Math.max(0, x - 1)]) * .5, dy = (H[Math.min(n - 1, y + 1) * n + x] - H[Math.max(0, y - 1) * n + x]) * .5, k = 1 / Math.sqrt(dx * dx + dy * dy + 1), q = ((n - 1 - y) * n + x) * 4;
    d[q] = 127.5 - dx * k * 127; d[q + 1] = 127.5 + dy * k * 127; d[q + 2] = Math.min(255, v[i] * 14.4); d[q + 3] = 255 * (1 - lim((f[i] - H[i]) / 3.9) * .75);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/* corpo atrás da arma: cada coluna do buraco recebe o desenho de cima e o de baixo espelhados, um passando para o outro */
function remenda(g, pol, cobre) {
  const m = folha(), h = ctx(m); traca(h, pol); h.clip(); traca(h, cobre); h.fill();
  const q = h.getImageData(0, 0, LADO, LADO).data, d = g.getImageData(0, 0, LADO, LADO), p = d.data, o = new Uint8ClampedArray(p), I = (x, y) => (y * LADO + x) * 4, cheio = (x, y) => y >= 0 && y < LADO && o[I(x, y) + 3] > 200;
  for (let x = 0; x < LADO; x++) for (let y = 0; y < LADO; y++) {
    if (q[I(x, y) + 3] < 90) continue; const y0 = y; while (y < LADO && q[I(x, y) + 3] >= 90) y++; const y1 = y - 1, n = y1 - y0 + 1;
    let ci = y0 - 1, ba = y1 + 1; while (ci > y0 - px(14) && !cheio(x, ci)) ci--; while (ba < y1 + px(14) && !cheio(x, ba)) ba++;
    const tc = cheio(x, ci), tb = cheio(x, ba); if (!tc && !tb) continue;
    for (let k = 0; k < n; k++) {
      const yy = y0 + k, a = ci - k, b = ba + (n - 1 - k), va = tc && cheio(x, a) ? I(x, a) : tc ? I(x, ci) : -1, vb = tb && cheio(x, b) ? I(x, b) : tb ? I(x, ba) : -1, f = lim((k / n - .5) * 2.4 + .5), w = va < 0 ? 1 : vb < 0 ? 0 : f * f * (3 - 2 * f), i = I(x, yy), A = va < 0 ? vb : va, B = vb < 0 ? va : vb;
      if (!tc && k < n * .35 || !tb && k > n * .65) continue;
      for (let j = 0; j < 3; j++) p[i + j] = (o[A + j] * (1 - w) + o[B + j] * w) * .86; p[i + 3] = 255;
    }
  }
  g.putImageData(d, 0, 0);
}
/* guarda só o retângulo ocupado de cada peça: menos memória e menos pontos para pintar. ret: canto de baixo e tamanho, de 0 a 1 */
function justa(c, tex) {
  const n = 90, m = document.createElement('canvas'); m.width = m.height = n; const g = ctx(m); g.drawImage(c, 0, 0, n, n); const p = g.getImageData(0, 0, n, n).data; let a = n, b = 0, y0 = n, y1 = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (p[(y * n + x) * 4 + 3] > 2) { a = Math.min(a, x); b = Math.max(b, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (a > b) { a = b = y0 = y1 = 0; } a = Math.max(0, a - 2); y0 = Math.max(0, y0 - 2); b = Math.min(n, b + 3); y1 = Math.min(n, y1 + 3);
  const k = LADO / n, r = document.createElement('canvas'); r.width = (b - a) * k; r.height = (y1 - y0) * k; r.getContext('2d').drawImage(c, -a * k, -y0 * k); return { t: tex(r), ret: [a / n, 1 - y1 / n, (b - a) / n, (y1 - y0) / n] };
}
/* apaga pedaços pequenos que sobraram soltos depois do recorte */
function soltos(g, min) {
  const d = g.getImageData(0, 0, LADO, LADO), p = d.data, v = new Uint8Array(LADO * LADO), f = new Int32Array(LADO * LADO);
  for (let i = 0; i < v.length; i++) { if (v[i] || p[i * 4 + 3] < 40) continue; let a = 0, b = 1; f[0] = i; v[i] = 1; while (a < b) { const q = f[a++], x = q % LADO; for (const n of [x ? q - 1 : -1, x < LADO - 1 ? q + 1 : -1, q - LADO, q + LADO]) if (n >= 0 && n < v.length && !v[n] && p[n * 4 + 3] >= 40) { v[n] = 1; f[b++] = n; } } if (b < min) for (let k = 0; k < b; k++) p[f[k] * 4 + 3] = 0; }
  g.putImageData(d, 0, 0);
}
/* feras de luz: o fundo claro já sai no recorte da prancha; aqui só o vão marcado e as migalhas soltas */
function limpaLuz(g, F) {
  if (F.vao) { const [x0, x1, y0] = F.vao; g.clearRect(x0 * K, y0 * K, (x1 - x0) * K, LADO); }
  soltos(g, area(260));
}
/* buraco da perna na capa: cada linha liga a cor da esquerda à da direita, mais escura; abaixo de ate fica vazio */
function tapaLinha(g, pol, ate) {
  const m = folha(), h = ctx(m); traca(h, pol); h.fill(); const q = h.getImageData(0, 0, LADO, LADO).data, d = g.getImageData(0, 0, LADO, LADO), p = d.data, folga = Math.round(px(5));
  for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) {
    let i = (y * LADO + x) * 4; if (q[i + 3] < 100) continue; const x0 = x; while (x < LADO && q[(y * LADO + x) * 4 + 3] >= 100) x++;
    const a = (y * LADO + Math.max(0, x0 - folga)) * 4, b = (y * LADO + Math.min(LADO - 1, x + folga)) * 4, A = p[a + 3] > 200, B = p[b + 3] > 200, vale = y < ate * K && (A || B);
    for (let k = x0; k < x; k++) { i = (y * LADO + k) * 4; const w = !A ? 1 : !B ? 0 : (k - x0) / (x - x0); if (vale) { for (let j = 0; j < 3; j++) p[i + j] = (p[a + j] * (1 - w) + p[b + j] * w) * .62; p[i + 3] = 255; } else p[i + 3] = 0; }
  }
  g.putImageData(d, 0, 0);
}

/* ---- movimento: quadros-chave de 0 a 1 ----
   a: braço da arma (fração do golpe: 1 = todo o arco), b: outro braço, c: curva do tronco para a frente, t: tomba inteiro, x e y: desloca, sx e sy: estica */
/* f: cotovelo do braço da arma, o: ombro, l: passada de ataque (1 = perna da frente bem à frente) */
const POSE = { a: 0, b: 0, c: 0, t: 0, x: 0, y: 0, sx: 1, sy: 1, f: 0, o: 0, l: 0, n: 0, w: 0, p: 0 }; // w: asa aberta e recuada (1) ou à frente (-1); p: patas da frente no ar
const CENA = {
  Run:   { d: 460, volta: 1, q: [[0, { t: .19, c: .06, a: .42, f: .45, o: -.1 }], [1, { t: .19, c: .06, a: .42, f: .45, o: -.1 }]] },
  /* arma sobe por trás da cabeça, segura um instante, desce de uma vez e trava embaixo */
  Atk1:  { d: 900, q: [[0, { l: .2 }], [.17, { a: .85, f: 1, o: .28, c: -.22, x: -.05, l: -.3, sy: .97 }], [.34, { a: 1.12, f: 1.2, o: .38, c: -.34, x: -.08, l: -.45, sy: 1.07, sx: .97 }], [.4, { a: -.26, f: .1, o: .05, c: .5, x: .15, l: 1.1, sx: 1.08, sy: .9, b: -.35 }], [.58, { a: -.32, f: .08, c: .42, x: .14, l: 1.05, sy: .93 }], [.8, { a: .08, c: .06, x: .03, l: .3 }], [1, {}]] },
  Atk2:  { d: 1250, q: [[0, { l: .2 }], [.15, { a: .85, f: .9, o: .25, c: -.24, l: -.3, b: .4 }], [.23, { a: -.22, f: .1, c: .34, x: .09, l: .85, sy: .95 }], [.31, { a: -.1, f: .2, c: .2, x: .04, l: .4, sy: .9 }], [.45, { a: 1.18, f: 1.3, o: .42, c: -.36, x: -.05, y: .19, l: -.25, sy: 1.1, sx: .96, b: .55 }], [.51, { a: -.34, f: .08, c: .58, x: .17, l: 1.2, sx: 1.12, sy: .84, b: -.45 }], [.7, { a: -.34, f: .08, c: .44, x: .15, l: 1.1, sy: .92 }], [.88, { a: .05, c: .05, l: .3 }], [1, {}]] },
  Cast:  { d: 1250, q: [[0, {}], [.12, { c: .1, sy: .94, sx: 1.03, l: .15 }], [.3, { a: 'm', f: .75, o: .22, c: -.16, y: .1, sy: 1.06, b: .75 }], [.42, { a: 'm', f: .98, o: .3, c: -.24, x: -.04, y: .15, sy: 1.09, sx: .96, b: 1, l: -.25 }], [.5, { a: 'm', f: .5, o: .15, c: .24, x: .09, y: .02, sy: .95, sx: 1.04, b: .3, l: .6 }], [.72, { a: 'm', f: .6, o: .2, c: .12, x: .05, y: .02, b: .5, l: .4 }], [1, {}]] },
  Hit:   { d: 520, q: [[0, {}], [.1, { c: -.4, l: -.55, f: .5, t: -.15, x: -.09, sx: 1.09, sy: .89, a: -.15, b: .35 }], [.38, { c: -.24, l: -.35, t: -.07, x: -.06, b: .2 }], [.72, { c: .09, l: .15, t: .02 }], [1, {}]] },
  /* derrota, sempre em pé, sem deitar nem tombar para a frente. Death: cambaleia dois passos para trás e a arma escorrega da mão;
     Queda: quem voa perde altura devagar; Assenta: o pesado baixa sobre o próprio peso; Afunda: a bruxa baixa no caldeirão */
  Death: { d: 1600, q: [[0, {}], [.08, { c: -.15, x: -.05, b: .5, f: .3, o: .15, l: -.2 }], [.2, { c: -.03, x: -.11, l: -.75, sy: .98 }], [.32, { c: -.1, x: -.16, l: .5, b: .3 }], [.46, { x: -.2, sy: .96, sx: 1.01 }], [1, { c: -.02, x: -.2, sy: .98, b: .1, f: -.15 }]], fica: 1 },
  Queda: { d: 1700, q: [[0, {}], [.08, { c: -.16, y: .03, w: .9, b: .5 }], [.28, { c: -.04, y: .01, w: .1, b: .2 }], [.6, { c: -.03, y: -.045, w: .6, b: .3 }], [1, { y: -.07, w: .8, b: .3 }]], fica: 1 },
  Assenta: { d: 1700, q: [[0, {}], [.07, { c: -.08, x: -.03, sy: 1.04 }], [.18, { sy: .92, sx: 1.04 }], [.28, { sy: .97, sx: 1.01 }], [.42, { sy: .85, sx: 1.07 }], [.52, { sy: .88, sx: 1.05 }], [1, { sy: .84, sx: 1.07 }]], fica: 1 },
  Afunda: { d: 1600, q: [[0, {}], [.08, { c: -.14, sy: 1.04 }], [.24, { sy: .92, sx: 1.03 }], [.36, { sy: .97 }], [1, { sy: .93, sx: 1.02 }]], fica: 1 },
  /* salto de volta, encarando o inimigo */
  Volta: { d: 500, volta: 1, q: [[0, { c: -.12, a: .3, f: .4, b: .5, l: -.25, w: .7 }], [1, { c: -.12, a: .3, f: .4, b: .5, l: -.25, w: .7 }]] },
  /* chefe caindo do alto, e o rugido depois do chão */
  Desce: { d: 500, volta: 1, q: [[0, { c: .16, a: .7, f: .8, o: .2, b: .9, l: -.4, w: 1, p: .6 }], [1, { c: .16, a: .7, f: .8, o: .2, b: .9, l: -.4, w: 1, p: .6 }]] },
  Rugido: { d: 1050, q: [[0, { c: .3, sy: .86, sx: 1.08 }], [.2, { c: .34, sy: .88, sx: 1.06, w: -.6, b: -.3, l: .3 }], [.33, { a: 'm', f: .6, c: -.42, sy: 1.12, sx: .98, w: 1, b: 1, p: .9, l: .5 }], [.5, { a: 'm', f: .6, c: -.34, sy: 1.07, w: .75, b: .9, p: .8, l: .5 }], [.72, { a: 'm', f: .6, c: -.38, sy: 1.09, w: 1, b: .95, p: .85, l: .5 }], [1, {}]] },
  /* despertar: recolhe-se em volta da luz, depois abre tudo de uma vez */
  Junta: { d: 500, volta: 1, q: [[0, { c: .46, sy: .86, sx: 1.05, a: .25, b: -.5, w: -.9, l: .35 }], [1, { c: .46, sy: .86, sx: 1.05, a: .25, b: -.5, w: -.9, l: .35 }]] },
  Abre:  { d: 1700, q: [[0, { c: .46, sy: .84, sx: 1.07, w: -.9 }], [.09, { a: 'm', f: 1, o: .35, c: -.4, sy: 1.16, sx: .96, b: 1, w: 1, p: 1, l: -.35 }], [.7, { a: 'm', f: .9, o: .3, c: -.26, sy: 1.06, b: .9, w: .9, p: .7, l: -.25 }], [.88, { c: .08, sy: .95, w: .2 }], [1, {}]] },
  Win:   { d: 1100, volta: 1, q: [[0, { sy: .93, sx: 1.05 }], [.25, { a: 'm', y: .2, sy: 1.06, b: 1 }], [.5, { a: 'm', sy: .93, sx: 1.05, b: .6 }], [.75, { a: 'm', y: .14, sy: 1.05, b: 1 }], [1, { sy: .93, sx: 1.05 }]] }
};
/* ---- tipos de corpo ----
   peso: quanto o golpe empurra; mola e freio: resposta do corpo; passo: ritmo da corrida; resp: [ritmo, tamanho] da respiração; bate: [ritmo, tamanho parado] da asa.
   cena: gestos próprios. Em todo golpe a arma cai em .40 a .43 do tempo: a luta conta com isso */
const cai = q => ({ d: q[0], volta: q[2], q: q[1] });
const TIPO = {
  /* pequeno e rápido: recolhe pouco, salta, passa do ponto */
  leve: { peso: .85, mola: 1.25, freio: .95, passo: 15.5, resp: [2.6, .010], bate: [2.6, .05], perna: 1.35, cena: {
    Run: cai([460, [[0, { t: .08, c: .42, sy: .94, a: .1, f: .4 }], [1, { t: .08, c: .42, sy: .94, a: .1, f: .4 }]], 1]),
    Atk1: cai([820, [[0, { l: .2 }], [.14, { a: .7, f: .9, o: .25, c: .22, x: -.07, sy: .88, sx: 1.05, l: .3 }], [.3, { a: 1.15, f: 1.2, o: .4, c: -.32, x: -.05, y: .12, sy: 1.1, sx: .95, l: -.4, b: .6 }], [.4, { a: -.3, f: .1, o: .05, c: .56, x: .17, l: 1.15, sx: 1.08, sy: .88, b: -.55 }], [.56, { a: -.34, f: .08, c: .46, x: .18, l: 1.1, sy: .92, b: -.4 }], [.78, { a: .12, c: -.06, x: .02, y: .03, l: .1 }], [1, {}]]]),
    Win: cai([900, [[0, { sy: .88, sx: 1.07, c: .1 }], [.28, { a: 'm', y: .3, sy: 1.08, sx: .96, b: 1, c: -.1 }], [.5, { a: 'm', sy: .86, sx: 1.08, b: .5 }], [.76, { a: 'm', y: .16, sy: 1.05, b: 1 }], [1, { sy: .88, sx: 1.07, c: .1 }]], 1]) } },
  /* armadura: recolhe devagar, segura, desce com o corpo todo e demora a voltar */
  armado: { peso: 1.2, mola: .92, freio: 1.05, passo: 12.6, resp: [1.9, .011], bate: [2.1, .06], cena: {
    Atk1: cai([1000, [[0, { l: .15 }], [.18, { a: .8, f: .95, o: .28, c: -.18, x: -.05, l: -.3, sy: .97, w: .4 }], [.35, { a: 1.14, f: 1.2, o: .4, c: -.36, x: -.09, l: -.5, sy: 1.05, sx: .98, w: .9 }], [.41, { a: -.26, f: .1, o: .05, c: .54, x: .15, l: 1.15, sx: 1.08, sy: .88, b: -.35, w: -.7 }], [.6, { a: -.34, f: .08, c: .47, x: .15, l: 1.1, sy: .9, w: -.4 }], [.84, { a: .1, c: .07, x: .03, l: .3 }], [1, {}]]]),
    Win: cai([1700, [[0, { c: -.04, sy: 1.01 }], [.2, { a: .3, c: .14, sy: .93, sx: 1.03 }], [.38, { a: 'm', f: 1, o: .35, c: -.2, sy: 1.05, w: 1, b: .3 }], [.72, { a: 'm', f: .95, o: .3, c: -.15, sy: 1.03, w: .8, b: .3 }], [1, { c: -.04, sy: 1.01 }]], 1]) } },
  /* manto: gesto comprido de braço, corpo quase parado, pano chega depois */
  manto: { peso: 1, mola: .72, freio: .92, passo: 10.4, resp: [1.8, .013], bate: [2.4, .08], cena: {
    Atk1: cai([980, [[0, {}], [.2, { a: .8, f: .8, o: .25, c: .1, x: -.07, sy: .92, sx: 1.04, b: .5 }], [.34, { a: 1.1, f: 1, o: .3, c: -.42, x: -.08, y: .1, sy: 1.12, sx: .95, b: .9 }], [.41, { a: -.3, f: .1, c: .66, x: .17, sy: .86, sx: 1.09, b: -.4 }], [.62, { a: -.24, c: .5, x: .15, sy: .92, sx: 1.04, b: -.2 }], [.86, { a: .06, c: .02, x: .02 }], [1, {}]]]),
    Win: cai([1900, [[0, { c: .02 }], [.3, { a: 'm', c: -.14, y: .03, sy: 1.04, b: 1 }], [.6, { a: 'm', c: -.1, y: .02, sy: 1.03, b: .8 }], [.82, { c: .2, sy: .96, b: .1 }], [1, { c: .02 }]], 1]) } },
  /* bruxa no caldeirão: ela se inclina atrás dele, sem saltos; o caldeirão desliza junto e nunca deforma */
  caldeirao: { peso: 1.15, mola: .75, freio: .95, passo: 10, resp: [1.9, .012], bate: [2.4, .08], cena: {
    Run: cai([500, [[0, { c: .1 }], [1, { c: .1 }]], 1]),
    Volta: cai([500, [[0, { c: -.08 }], [1, { c: -.08 }]], 1]),
    Atk1: cai([1000, [[0, {}], [.18, { sy: .96, sx: 1.02, c: .08, a: .3 }], [.35, { sy: 1.03, t: -.04, c: -.16, a: 1 }], [.41, { t: .04, c: .2, a: -.45, sy: .97 }], [.6, { c: .15, a: -.3 }], [.85, { sy: 1.01 }], [1, {}]]]),
    Atk2: cai([1250, [[0, {}], [.18, { sy: .96, sx: 1.02, c: .08, a: .3 }], [.42, { sy: 1.04, t: -.05, c: -.2, a: 1.2 }], [.52, { t: .05, c: .22, a: -.5, sy: .97 }], [.72, { c: .15, a: -.2 }], [1, {}]]]),
    Win: cai([1600, [[0, {}], [.28, { a: 'm', t: -.04, sy: 1.02 }], [.5, {}], [.78, { a: 'm', t: .04, sy: 1.02 }], [1, {}]], 1]) } },
  /* no ar: sobe batendo a asa, mergulha com ela fechada e freia abrindo */
  voador: { peso: .8, mola: .85, freio: .85, passo: 11, resp: [2.3, .010], bate: [5.4, .17], cena: {
    Run: cai([600, [[0, { t: .3, c: .1, a: .3, l: -.3, w: .5 }], [1, { t: .3, c: .1, a: .3, l: -.3, w: .5 }]], 1]),
    Atk1: cai([920, [[0, {}], [.16, { y: -.03, sy: .94, c: .12, a: .4 }], [.33, { a: 1.12, y: .24, c: -.3, t: -.12, x: -.08, sy: 1.06, sx: .97, w: 1, b: .6 }], [.41, { a: -.28, y: .01, c: .42, t: .2, x: .18, sy: .95, sx: 1.04, w: -1, b: -.4 }], [.58, { a: -.28, y: .02, c: .3, t: .1, x: .16, w: .8, b: -.2 }], [.8, { y: .07, c: -.08, t: -.06, w: .4 }], [1, {}]]]),
    Win: cai([1500, [[0, {}], [.25, { a: 'm', y: .13, c: -.12, w: .9, b: 1 }], [.5, { a: 'm', y: .05, t: .1, b: .7 }], [.75, { a: 'm', y: .14, t: -.1, w: .9, b: 1 }], [1, {}]], 1]) } },
  /* serpente alada: enrola para trás como mola e solta o pescoço */
  serpe: { peso: 1.15, mola: .8, freio: .88, passo: 9.5, resp: [1.7, .015], bate: [3.6, .2], cena: {
    Run: cai([700, [[0, { t: .34, c: .16, w: .4 }], [1, { t: .34, c: .16, w: .4 }]], 1]),
    Atk1: cai([1060, [[0, {}], [.2, { c: -.34, x: -.1, y: .05, sy: .96, w: .6 }], [.35, { c: -.8, t: -.2, x: -.2, y: .16, sy: 1.08, sx: .95, w: 1 }], [.41, { c: .95, t: .34, x: .3, y: .02, sy: .9, sx: 1.1, w: -.9 }], [.52, { c: .6, t: .2, x: .24, sy: .97, w: -.1 }], [.62, { c: .9, t: .28, x: .28, sy: .94, w: -.6 }], [.84, { c: -.08, x: .02, y: .05, w: .5 }], [1, {}]]]),
    Atk2: cai([1300, [[0, {}], [.18, { c: -.3, y: .06, w: .8 }], [.42, { c: -.6, t: -.12, x: -.12, y: .2, sy: 1.08, sx: .95, w: 1 }], [.52, { c: .56, t: .14, x: .18, y: .06, sy: .94, w: -1 }], [.74, { c: .46, t: .1, x: .16, y: .05, w: -.4 }], [.9, { c: -.05, w: .3 }], [1, {}]]]),
    Win: cai([1800, [[0, {}], [.3, { c: -.45, y: .14, sy: 1.06, w: 1 }], [.55, { c: -.3, y: .08, w: .4 }], [.75, { c: -.42, y: .14, w: 1 }], [1, {}]], 1]) } },
  /* quatro patas: empina, cai com o peso nas patas da frente, sacode a cabeça */
  quadru: { peso: 1.7, mola: .7, freio: 1, passo: 9.6, resp: [1.4, .016], bate: [1.8, .07], cena: {
    Run: cai([600, [[0, { c: .05, x: .02, w: .3 }], [1, { c: .05, x: .02, w: .3 }]], 1]),
    Atk1: cai([1120, [[0, {}], [.17, { c: .08, x: -.05, sy: .92, sx: 1.04, w: -.2 }], [.35, { t: -.3, c: -.2, x: -.13, y: .07, sy: 1.1, sx: .96, p: 1.5, w: 1 }], [.41, { t: .08, c: .42, x: .24, sy: .8, sx: 1.13, p: 0, w: -1 }], [.56, { t: .05, c: .32, x: .22, sy: .9, sx: 1.06, w: -.3 }], [.82, { c: -.04, x: .04, w: .2 }], [1, {}]]]),
    Atk2: cai([1380, [[0, {}], [.2, { c: -.1, x: -.06, sy: .94, w: .5 }], [.42, { t: -.2, c: -.26, x: -.08, sy: 1.08, p: .8, w: 1 }], [.52, { t: .08, c: .24, x: .14, sy: .9, sx: 1.06, w: -.9 }], [.76, { t: .05, c: .2, x: .13, sy: .93, w: -.5 }], [1, {}]]]),
    Cast: cai([1300, [[0, {}], [.2, { sy: .94, c: .08 }], [.42, { t: -.16, c: -.24, sy: 1.07, p: .6, w: 1 }], [.52, { t: .05, c: .2, x: .08, sy: .93, w: -.6 }], [.76, { c: .12, x: .05, w: -.2 }], [1, {}]]]),
    Win: cai([2100, [[0, {}], [.18, { sy: .93, c: .1 }], [.38, { t: -.24, c: -.2, sy: 1.07, p: 1, w: 1 }], [.62, { t: -.2, c: -.16, sy: 1.05, p: .8, w: .5 }], [.72, { sy: .88, sx: 1.06, c: .12 }], [1, {}]], 1]) } },
  /* grande e redondo: balança para juntar peso, o corpo todo cai no golpe, a barriga responde */
  pesado: { peso: 1.6, mola: .68, freio: .84, passo: 9.8, resp: [1.5, .018], bate: [2, .05], cena: {
    Run: cai([600, [[0, { t: .1, c: .08 }], [1, { t: .1, c: .08 }]], 1]),
    Atk1: cai([1120, [[0, {}], [.18, { t: -.13, c: -.08, x: -.08, sy: .94, sx: 1.04 }], [.34, { t: -.16, c: -.34, x: -.08, y: .26, sy: 1.15, sx: .92, p: .9 }], [.41, { t: .1, c: .54, x: .19, sy: .74, sx: 1.18 }], [.54, { t: .08, c: .4, x: .18, sy: .96, sx: 1.03 }], [.66, { t: .1, c: .22, x: .14, sy: .9, sx: 1.06 }], [.86, { t: -.02, x: .03 }], [1, {}]]]),
    Atk2: cai([1420, [[0, {}], [.2, { sy: .86, sx: 1.1, c: .1 }], [.42, { t: -.1, c: -.2, y: .3, sy: 1.12, sx: .93, p: .6 }], [.52, { t: .12, c: .32, x: .16, sy: .74, sx: 1.18 }], [.66, { t: .08, c: .22, x: .14, sy: .96, sx: 1.02 }], [.8, { t: .04, c: .1, x: .1, sy: .92, sx: 1.04 }], [1, {}]]]),
    Win: cai([1300, [[0, { sy: .9, sx: 1.07 }], [.25, { t: -.12, y: .05, sy: 1.04 }], [.5, { sy: .9, sx: 1.07 }], [.75, { t: .12, y: .05, sy: 1.04 }], [1, { sy: .9, sx: 1.07 }]], 1]) } }
};
/* ine: atraso do que é solto (cabelo, capa, asa) em relação ao corpo; giro: vira o corpo, e o relevo decide quanto cada ponto anda; prof: peça mais perto ou mais longe;
   ga: quanto a peça girou no plano, para a luz continuar vindo do mesmo lado */
const VERT = `uniform sampler2D nm;uniform float t,c,tb,sx,sy,ang,eixo,alto,lado,pano,giro,prof,chao,mole,fixo,dobra,flex;uniform vec2 des,piv,ine,cai,puxa;uniform vec4 j[3],pt[4],rs;uniform vec2 pm[4],cauda;uniform float bate;varying vec2 u,lq;varying float h,gy,ga,gv;
vec2 gira(vec2 p,float a){float s=sin(a),k=cos(a);return vec2(p.x*k-p.y*s,p.x*s+p.y*k);}
vec2 junta(vec2 p,vec4 q,float y){if(q.w<0.)return p;float w=q.w>0.?smoothstep(q.y+q.w,q.y-q.w,y):1.;ga+=q.z*w;return q.xy+gira(p-q.xy,q.z*w);}
void main(){u=uv;ga=ang;
#ifdef PRONTA
float vol=.5;
#else
float vol=texture2D(nm,uv).b;
#endif
vec2 p=position.xy;float y0=p.y;p.x=mix(p.x,piv.x,bate*smoothstep(.02,.12,abs(p.x-piv.x)));p=piv+gira(p-piv,ang+flex*smoothstep(.06,.36,distance(p,piv)));p=junta(p,j[0],y0);p=junta(p,j[1],y0);p=junta(p,j[2],y0);p.x-=eixo;float y=clamp(p.y/alto,0.,1.2);h=y;
float lat=abs(p.x);
for(int i=0;i<4;i++)if(pt[i].z>0.)p+=pm[i]*(1.-smoothstep(pt[i].z*.6,pt[i].z*1.35,abs(position.x-eixo-pt[i].x)))*(1.-smoothstep(.12,1.,y0/pt[i].y));
float vivo=1.-fixo;p.y+=vivo*alto*(rs.x*smoothstep(.2,.55,y)+rs.y*smoothstep(.5,.66,y)*(1.-smoothstep(.7,.9,y))*(.4+3.*lat)+rs.z*smoothstep(.66,.82,y));p.x*=1.+vivo*rs.x*1.7*smoothstep(.3,.5,y)*(1.-smoothstep(.62,.82,y));
p.y+=cauda.y*sin(t*1.9+p.x*9.)*smoothstep(.12,.36,-p.x)*(1.-smoothstep(.35,.7,y));p.x+=min(1.,mole*4.)*cauda.x*(sin(t*2.4+y*7.)+ine.x*26.)*(1.-smoothstep(.1,.62,y));
float dl=max(0.,abs(p.x)-.09)*smoothstep(.3,.45,y);p.x-=sign(p.x)*dl*dobra;
float solto=mole*max(smoothstep(.09,.36,lat)*smoothstep(.04,.2,y),smoothstep(.86,1.05,y)*.6);
float barra=(1.-smoothstep(.1,.55,y))*smoothstep(.06,.3,lat);
float pn=pano*mole;p.x+=pn*(barra*.03+solto*.010)*(sin(t*2.7+y*8.+p.x*4.)+.45*sin(t*4.9+y*15.));p.y+=pn*(barra*.014+solto*.012)*sin(t*2.3+p.x*9.);
p+=ine*solto*(1.+.35*sin(y*9.-t*6.));
float gy2=vivo*(giro*.5*(.75+.35*smoothstep(.5,.95,y))*smoothstep(-.05,.3,y+.12)+rs.w*smoothstep(.58,.8,y));gv=gy2;p.x=p.x*cos(gy2)+sin(gy2)*(vol*.15+prof*smoothstep(.03,.3,distance(position.xy,piv)));
p.x+=vivo*(.013*sin(t*1.05)*y+.009*sin(t*1.05+.9)*smoothstep(.15,.45,y)*(1.-smoothstep(.45,.8,y)));
float dob=-c*(1.-fixo)*smoothstep(.2,1.,y);ga+=dob-tb;
vec2 q=vec2(0.,.2*alto);p=q+gira(p-q,dob);p*=mix(vec2(sx,sy),vec2(1.),fixo);p=gira(p,-tb*vivo);
p+=cai;gy=p.y+des.y*(1.-fixo);
if(chao>.5){p=vec2(p.x+des.x+p.y*.42,p.y*.34);p.x*=lado;}else{p+=des*(1.-fixo);p.x*=lado;p+=puxa;}lq=p;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);}`;
const LE = `uniform sampler2D m;uniform vec4 ret;float al(vec2 v){return texture2D(m,(v-ret.xy)/ret.zw).a;}vec4 le(vec2 v){
#ifdef PRONTA
vec4 k=texture2D(m,(v-ret.xy)/ret.zw,-.7);
#else
vec4 k=texture2D(m,(v-ret.xy)/ret.zw);
#endif
k.rgb/=pow(max(k.a,.02),2.2);return k;}`;
/* luz do cenário no relevo: sol pela esquerda e de cima, céu, volta do chão, brilho no que é liso e um fio de luz por trás. O que já brilha no desenho (fogo, magia) não escurece */
const FRAG = LE + `uniform sampler2D nm;uniform float t,fl,op,lado,dist;uniform float som,corta,desp,ordem;uniform float facho,seco;uniform vec3 aura,kc,cc,sc,rc,ar,lcor;uniform vec4 lpt[2];varying vec2 u,lq;varying float h,gy,ga,gv;
#ifdef QUEIMA
uniform sampler2D mq;uniform vec3 q0,q1,q2,q3;uniform vec4 qz;
#endif
float ru(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ru(i),ru(i+vec2(1.,0.)),f.x),mix(ru(i+vec2(0.,1.)),ru(i+1.),f.x),f.y);}
/* desfaz com borda irregular. ordem 0: de cima para baixo; 1: das pontas das asas para o peito; 2: dos pés para cima. Abaixo do chão não aparece */
float resto(vec2 u,float h,float som){float o=ordem<.5?1.-clamp(h,0.,1.):ordem<1.5?1.-clamp(distance(u,vec2(.5,.42))*2.1,0.,1.):clamp(h,0.,1.);return o*.7+no(u*24.)*.24+no(u*70.)*.1-som*1.12;}
void main(){vec2 v=u;
#ifdef QUEIMA
/* a tinta quente do desenho queima: o ruído sobe, empurra o contorno e troca as cores. qz: força, velocidade, tamanho do empurrão, quanto recolore */
float qk=texture2D(mq,u).r*qz.x,qa=no(vec2(u.x*17.,u.y*11.-t*1.7*qz.y)),qb=no(vec2(u.x*37.+qa*2.,u.y*21.-t*3.4*qz.y)),qn=qa*.62+qb*.38;v+=qk*qz.z*vec2((qa-.5)*1.1+(qb-.5)*.5,-1.5*qn*qn);
#endif
vec4 k=le(v);if(k.a<.12||(corta>.5&&gy<-.012))discard;float re=som>0.?resto(u,h,som):1.;if(re<0.)discard;
vec4 q=texture2D(nm,u);vec3 n=vec3(q.xy*2.-1.,0.);n.z=sqrt(max(.02,1.-dot(n.xy,n.xy)));float s=sin(ga),c=cos(ga);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);
s=sin(gv*1.1);c=cos(gv*1.1);n=vec3(n.x*c+n.z*s,n.y,max(.05,n.z*c-n.x*s));n.x*=lado;n=normalize(n);
vec3 b=min(k.rgb,vec3(1.));float qq=0.;
#ifdef QUEIMA
{float l=dot(sqrt(b),vec3(.3,.59,.11)),e=l+(qn-.5)*.95*qk;vec3 z=mix(q0,q1,smoothstep(.18,.42,e));z=mix(z,q2,smoothstep(.45,.66,e));z=mix(z,q3,smoothstep(.72,.95,e));qq=qk*smoothstep(.16,.36,l);b=mix(b,z,qq*qz.w);}
#endif
vec3 L=vec3(-.56,.62,.55);float mx=max(b.r,max(b.g,b.b)),mi=min(b.r,min(b.g,b.b)),lu=dot(b,vec3(.3,.59,.11)),d=max(0.,(dot(n,L)+.3)/1.3);
vec3 luz=kc*d*1.36+(cc*(.5+.5*n.y)+sc*(.5-.5*n.y))*.44*q.a;luz*=mix(.62,1.,smoothstep(0.,.4,h))*mix(.62,1.,q.a);
/* lado de sombra: a cor não morre em cinza, puxa para o céu do lugar. fi: fio da silhueta inteira, tirado do relevo; as emendas entre peças não contam */
float som2=smoothstep(.62,.12,d),fi=1.-smoothstep(.03,.34,q.b);float ros=smoothstep(.46,.66,h);luz=mix(luz,luz*mix(vec3(1.),cc,.7)*.64,som2*(.45+.55*seco)*(1.-.75*ros));luz=mix(luz,max(luz,vec3(.7)),ros*.85);
float fogo=smoothstep(.7,.95,mx)*smoothstep(.45,.75,(mx-mi)/max(mx,.01));luz=mix(luz,max(luz,vec3(1.08+.08*sin(t*7.+u.y*20.))),max(fogo,qq*.9));
vec3 x=b*luz;float e=pow(max(0.,dot(n,normalize(L+vec3(0.,0.,1.)))),34.);x+=kc*e*(.05+.5*lu)*.4;
/* chama, raio ou água perto do corpo: ilumina o lado que olha para ela */
for(int i=0;i<2;i++){vec4 z=lpt[i];vec2 w=(z.xy-lq)/z.w;float r=dot(w,w);x+=(b+.04)*lcor*z.z*max(0.,dot(n,normalize(vec3(w,.5)))+.12)/(1.+r*1.9)*(1.-fogo*.6);}
float a=1.-n.z;x+=rc*a*a*smoothstep(.1,.9,dot(n.xy,vec2(.86,.5)))*(.3+.6*lu)*smoothstep(.02,.3,h);
/* o contorno preto do desenho some na luz: do lado do sol vira fio claro, do outro lado pega a cor do ar */
{float ls=smoothstep(-.1,.8,dot(n.xy,vec2(-.62,.78))),lt=smoothstep(.0,.9,dot(n.xy,vec2(.9,.3))),w=fi*smoothstep(.02,.22,h)*(1.-fogo);x=mix(x,max(x,(b*.6+.12)*kc*1.25),w*ls*.62);x=mix(x,max(x,rc*(.2+.5*lu)),w*lt*.66);x=mix(x,ar*.55*(.4+lu),w*(1.-max(ls,lt))*.3);}
#ifdef PRONTA
x=b*(.95+.1*d);
#endif
/* o facho do farol passa: ilumina o topo e a beira */
x+=facho*vec3(1.,.8,.46)*(b*(.35+.9*max(0.,n.y))+fi*.35*max(0.,n.y+.3));
#ifndef PRONTA
x=mix(x,1.-exp(-x*1.35),smoothstep(.65,1.1,max(x.r,max(x.g,x.b)))*.75);x=mix(x,ar*(.35+.65*lu),dist*.16);
#endif
x+=aura*desp*(a*a*1.1+.1*smoothstep(.35,.9,lu)+.4*smoothstep(.07,0.,abs(fract(t*.2)*1.6-.2-h)))*(.8+.2*sin(t*2.6+h*7.));x=mix(x,vec3(1.),fl*.8);x+=aura*.5*fl;if(som>0.){x=mix(x,x*.55+aura*.3,min(1.,som*3.));float bo=1.-smoothstep(0.,.13,re);x=mix(x,mix(aura*1.25,vec3(1.),smoothstep(.55,1.,bo)),bo);}
#ifdef PRONTA
gl_FragColor=vec4(x,smoothstep(.1,.92,k.a)*op);
#else
float bw=clamp(fwidth(k.a)*.9,.12,.42);gl_FragColor=vec4(x,smoothstep(.5-bw,.5+bw,k.a)*op);
#endif

#include <colorspace_fragment>
}`;
/* sombra no chão: nítida no pé, mole e mais clara na cabeça */
const FRAG_S = LE + `uniform float op,som;uniform vec3 breu;varying vec2 u;varying float h,gy;void main(){float r=.005+.02*clamp(h,0.,1.);float a=(1.-som)*(al(u+vec2(r,.5*r))+al(u+vec2(-r,.5*r))+al(u-vec2(0.,r)))*.3333;if(a<.04)discard;gl_FragColor=vec4(breu,a*op*mix(.92,.34,clamp(h,0.,1.)));
#include <colorspace_fragment>
}`;
/* reflexo no chão molhado: treme, perde cor e some a meia altura */
const FRAG_M = LE + `uniform float op,t;uniform vec3 ar;varying vec2 u;varying float h,gy;void main(){vec4 k=le(u+vec2(.007*sin(u.y*70.+t*2.2),0.));float a=k.a*(1.-smoothstep(.0,.62,h));if(a<.02)discard;gl_FragColor=vec4(mix(k.rgb*.72,ar*.5,.35),a*op);
#include <colorspace_fragment>
}`;
const FRAG_R = LE + `uniform float op;uniform vec3 aura;varying vec2 u;varying float h;void main(){float a=le(u).a;if(a<.3)discard;gl_FragColor=vec4(aura*(.55+.5*h),a*op);
#include <colorspace_fragment>
}`;
/* sombra de uma peça na de trás */
const FRAG_P = LE + `uniform float op;uniform vec3 breu;varying vec2 u;varying float h,gy;void main(){float a=(al(u)+al(u+vec2(.008,.005))+al(u+vec2(-.008,.005))+al(u-vec2(0.,.009)))*.25;if(a<.04)discard;gl_FragColor=vec4(breu,a*op*.5);
#include <colorspace_fragment>
}`;
/* molas: cada parte passa um pouco do ponto e volta, sem parar seco */
const DURO = { a: [520, 27], b: [260, 19], c: [420, 24], t: [380, 34], x: [420, 34], y: [420, 32], sx: [560, 26], sy: [560, 26], f: [520, 27], o: [420, 30], l: [420, 32], n: [340, 30], w: [240, 17], p: [360, 26] };
export class Ator2D {
  constructor(arena, camadas, v, F, tinta, ponto) {
    if (camadas.F) F = camadas.F; this.cam2 = camadas; camadas.uso = (camadas.uso || 0) + 1;
    Object.assign(this, { arena, v, F, vivo: true, pos: new THREE.Vector3(), rot: 0, lado: 1, d2: true, flash: { value: 0 }, at: 'Idle', nome: 'Idle', tq: 0, vel: 1, e: { ...POSE }, ve: Object.fromEntries(Object.keys(POSE).map(k => [k, 0])), T: F.caldeirao ? TIPO.caldeirao : TIPO[F.tipo] || TIPO.armado, sal: 0, pend: 0, pula: 0, ol: 0, olA: 0, prox: 2 + Math.random() * 4, batida: 0, corre: 0, fase: 0, il: [0, 0], iv: [0, 0], ant: null, gi: 0 });
    this.raiz = new THREE.Group(); this.corpo = new THREE.Group(); this.raiz.add(this.corpo); this.ac = Object.fromEntries(['Idle', ...Object.keys(CENA)].map(k => [k, k]));
    this.alt = v.alt || 2; const alto = (F.chao - F.topo) / 1000, s = this.s = this.alt / alto; this.tinta = tinta;
    const malha = r => { const q = new THREE.PlaneGeometry(1, 1, Math.max(4, Math.ceil(r[2] * (F.passos ? 56 : 40))), Math.max(4, Math.ceil(r[3] * 52))), P = q.attributes.position, U = q.attributes.uv; for (let i = 0; i < P.count; i++) { const x = r[0] + U.getX(i) * r[2], y = r[1] + U.getY(i) * r[3]; U.setXY(i, x, y); P.setXY(i, x, y - (1 - F.chao / 1000)); } return q; };
    const P = ([x, y]) => new THREE.Vector2(x / 1000, (F.chao - y) / 1000), uv = f => ({ value: f });
    this.un = { t: uv(Math.random() * 9), c: uv(0), tb: uv(0), sx: uv(1), sy: uv(1), eixo: uv(F.eixo / 1000), alto: uv(alto), lado: uv(1), pano: uv(F.pano === undefined ? 1 : F.pano), des: uv(new THREE.Vector2()), fl: this.flash, op: uv(1), giro: uv(0), ine: uv(new THREE.Vector2()), nm: uv(camadas.nm), rs: uv(new THREE.Vector4()), cauda: uv(new THREE.Vector2(...(F.cauda || [0, 0]))), pt: uv([0, 1, 2, 3].map(i => { const q = F.passos && F.passos[i]; return q ? new THREE.Vector4((q[0] - F.eixo) / 1000, (F.chao - q[1]) / 1000, q[2] / 1000, q[3]) : new THREE.Vector4(); })), pm: uv([0, 1, 2, 3].map(() => new THREE.Vector2())), dist: uv(0), facho: uv(0), seco: uv(arena.modo === 'luta' ? .7 : 1), desp: uv(v.desp ? .8 : 0), ordem: uv(F.voa ? 1 : /pesado|quadru/.test(F.tipo) ? 2 : 0), aura: uv(new THREE.Color(tinta.a)), lpt: uv([new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, 1)]), lcor: uv(coresDe(v.el)[1]), ...arena.luz };
    const mq = camadas.mq, Q = coresDe(v.el), qz = F.vivo && F.vivo[v.el] && F.vivo[v.el].qz; if (mq) Object.assign(this.un, { mq: uv(mq), q0: uv(Q[0]), q1: uv(Q[1]), q2: uv(Q[2]), q3: uv(Q[3]), qz: uv(new THREE.Vector4(1, ...(qz || [1, .026, .6]))) });
    const marca = Ator2D.conta = (Ator2D.conta || 0) % 250 + 1; this.cs = camadas.map((q, i) => { const m = new THREE.ShaderMaterial({ uniforms: { ...this.un, m: uv(q.t), ret: uv(new THREE.Vector4(...q.ret)), piv: uv(P(q.piv)), ang: uv(0), chao: uv(0), fixo: uv(q.fixo ? 1 : 0), dobra: uv(0), bate: uv(0), som: uv(0), corta: uv(0), cai: uv(new THREE.Vector2()), flex: uv(0), mole: uv(F.pronta ? 0 : q.mole !== undefined ? q.mole : q.n === 'arma' || q.n === 'manga' || q.n === 'caldeirao' ? 0 : F.ossos && F.ossos.corte ? (q.n === 'saia' ? (F.hd ? .3 : 1) : q.n === 'corpo' ? .3 : 0) : 1), j: uv([0, 1, 2].map(n => { const w = q.j && q.j[n]; return w ? new THREE.Vector4(w[0] / 1000, (F.chao - w[1]) / 1000, 0, w[3] / 1000) : new THREE.Vector4(0, 0, 0, -1); })), prof: uv(q.n === 'arma' || q.n === 'outro' ? .06 : q.n === 'asa' ? (q.atras ? -.09 : -.05) : 0) }, defines: { ...(mq ? { QUEIMA: 1 } : {}), ...(F.pronta || F.tinta ? { PRONTA: 1 } : {}) }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -i * 4, stencilWrite: true, stencilRef: this.marca = marca, stencilZPass: THREE.ReplaceStencilOp }), geo = malha(q.ret), k = new THREE.Mesh(geo, m); k.frustumCulled = false; this.corpo.add(k);
      /* a peça da frente faz sombra na de trás; o estêncil não deixa a sombra sair do corpo */
      let sb = null; if (i && !q.atras && /^(arma|outro|braco|asa|caldeirao)/.test(q.n)) { sb = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...m.uniforms, puxa: uv(new THREE.Vector2(.013, -.018)) }, vertexShader: VERT, fragmentShader: FRAG_P, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: marca, stencilFunc: THREE.EqualStencilFunc })); sb.frustumCulled = false; this.corpo.add(sb); }
      return { n: q.n, papel: q.papel, s: q.s, j: q.j || [], m, k, sb }; });
    this.corpo.scale.setScalar(s);
    /* a silhueta também cai no chão, com o mesmo movimento */
    this.chao = new THREE.Group(); this.chao.rotation.x = -Math.PI / 2; this.chao.position.y = .03; this.chao.scale.setScalar(s); this.raiz.add(this.chao);
    this.ss = this.cs.map(q => { const m = new THREE.ShaderMaterial({ uniforms: { ...q.m.uniforms, chao: uv(1) }, vertexShader: VERT, fragmentShader: FRAG_S, transparent: true, depthWrite: false, side: THREE.DoubleSide }), k = new THREE.Mesh(q.k.geometry, m); k.frustumCulled = false; k.renderOrder = -2.9; this.chao.add(k); return m; });
    const so = this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ponto, color: arena.luz.breu.value, transparent: true, opacity: .62, depthWrite: false })); so.rotation.x = -Math.PI / 2; so.position.y = .025; so.scale.set(this.alt * (F.sombra || .75), this.alt * .34, 1); so.renderOrder = -3; this.raiz.add(so); const pe = this.contato = new THREE.Mesh(so.geometry, new THREE.MeshBasicMaterial({ map: ponto, color: arena.luz.breu.value, transparent: true, opacity: .7, depthWrite: false })); pe.rotation.x = -Math.PI / 2; pe.position.y = .027; pe.renderOrder = -2.98; this.raiz.add(pe);
    this.rf = null; { const L = arena.cen && arena.cen.L; if (L && L.mol && !arena.leve) { const g = this.rfG = new THREE.Group(), op = { value: .34 }; this.rf = { ms: this.cs.filter(q => arena.modo !== 'luta' || /^(corpo|saia|cabeca|caldeirao)$/.test(q.n)).map((q, i) => { const m = new THREE.ShaderMaterial({ uniforms: { ...q.m.uniforms, op }, vertexShader: VERT, fragmentShader: FRAG_M, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }), k = new THREE.Mesh(q.k.geometry, m); k.frustumCulled = false; k.renderOrder = -3.2 + i * .001; g.add(k); return m; }), op }; g.scale.set(s, -s * .86, s); this.raiz.add(g); } }
    const pj = F.ossos && F.ossos.partes.find(q => /^perna/.test(q.n)); this.peso = this.T.peso; this.canela = pj ? (F.chao - pj.j[1][1]) / 1000 - .03 : 0; this.som = 0; this.voo = 1; this.queda = F.caldeirao ? 'Afunda' : F.voa ? 'Queda' : /pesado|quadru/.test(F.tipo) ? 'Assenta' : 'Death';
    this.mix = { update: dt => this.passo(dt) }; this.passo(.001); const es = v.semVivo ? null : camadas.vivo; if (es && es.length) this.ele = new Vivo(this, es, v.el);
  }
  cena(n) { return this.T.cena[n] || CENA[n]; }
  toca(nome, fade, umaVez = false, vel = 1) {
    const c = this.cena(nome); if (!c && nome !== 'Idle') nome = 'Idle'; if (this.at === nome && !umaVez) return c ? c.d : 600;
    this.at = nome; this.tq = 0; this.vel = vel; this.umaVez = umaVez; return c ? c.d / vel : 600;
  }
  poe(x, z, rot) { this.pos.set(x, 0, z); this.rot = rot; this.raiz.position.copy(this.pos); this.lado = this.vaga && this.vaga[0] ? -1 : 1; }
  /* tranco nas molas. f: força; v: -1 vem de cima e achata, 0 de frente e inclina para trás, 1 de baixo e levanta */
  leva(f, v = 0) { const q = this.ve, k = f / this.peso; q.w += 7 * k; if (v < 0) { q.sy -= 5 * k; q.sx += 3 * k; q.c += 2 * k; } else if (v > 0) { q.y += 3.6 * k; q.sy += 2 * k; q.t -= 1.4 * k; } else { q.c -= 5.5 * k; q.t -= 2.2 * k; q.sx += 1.5 * k; } q.b += 5 * k; this.gi -= .5 * f; }
  /* vulto que fica para trás numa arrancada: a pose do instante, na cor do elemento */
  rastro() {
    const g = new THREE.Group(), copia = v => v && v.isTexture ? v : Array.isArray(v) ? v.map(copia) : v && v.clone ? v.clone() : v; g.position.copy(this.raiz.position); g.quaternion.copy(this.corpo.quaternion); g.scale.copy(this.corpo.scale); const op = { value: .4 };
    const ms = this.cs.map(q => { const m = new THREE.ShaderMaterial({ uniforms: { ...Object.fromEntries(Object.entries(q.m.uniforms).map(([k, v]) => [k, { value: copia(v.value) }])), op }, vertexShader: VERT, fragmentShader: FRAG_R, transparent: true, depthWrite: false, side: THREE.DoubleSide }), k = new THREE.Mesh(q.k.geometry, m); k.frustumCulled = false; k.renderOrder = -1.9; g.add(k); return m; });
    this.arena.s.add(g); this.arena.tween(260, k => { op.value = .4 * (1 - k); }).then(() => { this.arena.s.remove(g); ms.forEach(m => m.dispose()); });
  }
  /* desperta: anel de energia no chão e labaredas baixas atrás do corpo, os dois num material simples */
  fazAura() {
    const V2 = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', op = this.auraOp = { value: 0 }, faz = fr => new THREE.ShaderMaterial({ uniforms: { t: this.un.t, aura: this.un.aura, op }, vertexShader: V2, fragmentShader: 'uniform float t,op;uniform vec3 aura;varying vec2 u;void main(){vec2 p=u*2.-1.;' + fr + 'gl_FragColor=vec4(mix(aura,vec3(1.),.3*k*k)*k*op,1.);\n#include <colorspace_fragment>\n}', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const c = this.auraC = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), faz('float r=length(p),a=atan(p.y,p.x),f=.74+.05*sin(a*5.+t*2.2)+.035*sin(a*9.-t*3.1);float k=exp(-pow((r-f)*(r<f?5.:12.),2.))*.85+.16*(1.-smoothstep(.1,.95,r));')); c.rotation.x = -Math.PI / 2; c.position.y = .028; c.renderOrder = -2.95;
    const l = this.auraL = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), faz('float x=p.x,n=sin(x*9.+t*3.)*.5+sin(x*17.-t*4.3)*.3+sin(x*5.+t*1.7)*.4,h=(.6+.26*n)*max(0.,1.-x*x);float k=.42*(1.-smoothstep(h*.1,h+.001,u.y))*smoothstep(0.,.3,u.y)*step(.01,h);')); l.material.depthTest = false; this.raiz.add(c, l);
  }
  /* cai no chão: achata, solta poeira e, se for pesado, sacode a cena */
  pousa(f = 1) { const q = this.ve; q.sy -= 4.6 * f; q.sx += 3 * f; q.c += 1.4 * f; q.b -= 2 * f; if (this.arena.poeira && this.raiz.visible) for (let i = 0; i < 2 + f * 2; i++) this.arena.poeira(this); if (this.T.peso > 1.5 || f > 1.5) this.arena.treme = Math.max(this.arena.treme, .04 * f); }
  agacha() { const q = this.ve; q.sy -= 3.4; q.sx += 1.8; q.c += 3; q.l += 5; }
  /* quem ataca corpo a corpo passa na frente dos vizinhos */
  destaca(v) { this.topo = v; this.cs.forEach(q => { q.m.depthTest = !v; }); }
/* passo das patas sem osso: apoio (o pé fica e o corpo passa) e balanço (o pé sobe e vai à frente). O corpo cai a cada apoio e joga o peso para o lado do pé no chão */
  anda(cr, u, e, T) {
    const F = this.F, L = F.passos, quatro = L.length > 2, tam = quatro ? .085 : F.tipo === 'pesado' ? .105 : .085, vez = this.fase / 6.2832, M = u.pm.value;
    L.forEach((q, i) => { const f = ((vez + q[3]) % 1 + 1) % 1, apoio = f < .58, k = apoio ? f / .58 : (f - .58) / .42, x = apoio ? 1 - 2 * k : 2 * (k * k * (3 - 2 * k)) - 1, y = apoio ? 0 : Math.sin(k * Math.PI), frente = quatro ? (q[0] > 500 ? 1 : 0) : i ? 1 : .35;
      M[i].set(cr * x * tam + e.p * frente * .035, cr * y * tam * .95 + e.p * frente * (quatro ? .075 : .06) * (1 + .25 * Math.sin(u.t.value * 9 + i * 2)));
      if (cr > .6 && apoio && !this['pe' + i] && this.arena.poeira && this.raiz.visible) { this.arena.poeira(this); if (T.peso > 1.5) { this.arena.poeira(this); this.arena.treme = Math.max(this.arena.treme, .025); } } this['pe' + i] = apoio; });
    const s = Math.sin(this.fase), d = Math.abs(Math.sin(this.fase + .5));
    if (quatro) { u.tb.value += cr * .035 * Math.sin(this.fase * 2 + .6); u.des.value.y += cr * .03 * (Math.sin(this.fase * 2) + 1); u.c.value += cr * .12 * Math.sin(this.fase * 2 - .7); }
    else { u.tb.value += cr * s * (T.peso > 1.5 ? .13 : .05); u.des.value.y += cr * d * (T.peso > 1.5 ? .075 : .06); u.sy.value *= 1 - cr * (1 - d) * (T.peso > 1.5 ? .1 : .06); u.sx.value *= 1 + cr * (1 - d) * (T.peso > 1.5 ? .05 : .015); this.gi += cr * s * .06; }
  }
  olha() { } // a figura sempre encara o outro lado
  centro(k = .55) { return this.raiz.position.clone().add(new THREE.Vector3(0, this.alt * k, 0)); }
  passo(dt) {
    const morto = this.at === 'Death', c = this.cena(morto ? this.queda : this.at), T = this.T, u = this.un, G = this.F.golpe; u.t.value += dt; let alvo = POSE;
    if (c) {
      this.tq += dt * 1000 * this.vel / c.d; let k = this.tq; if (/^(Atk|Cast)/.test(this.at)) k = Math.max(k, Math.min(1, k + 52 / Math.sqrt(T.mola) * this.vel / c.d)); /* o corpo mais mole recebe a pose antes, para chegar na hora do golpe */ if (this.tq > 1) { if (c.volta && !this.umaVez) k %= 1; else { k = 1; if (!c.fica) { this.at = 'Idle'; } } }
      let i = 0; while (i < c.q.length - 2 && k > c.q[i + 1][0]) i++; const [t0, a] = c.q[i], [t1, b] = c.q[i + 1], f = lim((k - t0) / (t1 - t0)), s = f * f * (3 - 2 * f), val = (o, n) => o[n] === undefined ? POSE[n] : o[n] === 'm' ? (G.arco ? G.magia / G.arco : 0) : o[n];
      alvo = {}; for (const n in POSE) alvo[n] = val(a, n) + (val(b, n) - val(a, n)) * s;
      if (this.at === 'Hit' && this.tr) for (const n in POSE) alvo[n] = POSE[n] + (alvo[n] - POSE[n]) * this.tr; // tr: força do golpe levado
      if (this.at === 'Cast' && !this.F.voa) alvo.y *= .15;
    }
    const e = this.e, ve = this.ve, R = this.raiz.position, ant = this.ant || (this.ant = R.clone()), tot = Math.min(dt, .12), np = Math.max(1, Math.ceil(tot / .012)), h = tot / np;
    /* velocidade do corpo na tela: puxa cabelo, capa e asas para trás */
    const corrido = Math.hypot(R.x - ant.x, R.z - ant.z) / Math.max(dt, .004) / (this.s * (this.escala || 1));
    const vx = lim((R.x - ant.x) / Math.max(dt, .008) * .05 + .5) * 2 - 1, vy = lim((R.y - ant.y) / Math.max(dt, .008) * .05 + .5) * 2 - 1; ant.copy(R);
    for (let i = 0; i < np; i++) {
      for (const n in POSE) { const k = DURO[n][0] * T.mola, d = DURO[n][1] * T.freio; ve[n] += ((alvo[n] - e[n]) * k - ve[n] * d) * h; e[n] += ve[n] * h; }
      const ax = -vx * this.lado * .5 - ve.x * .06 - ve.c * .035 - ve.t * .03, ay = -vy * .4 - ve.y * .07 - ve.sy * .03;
      this.iv[0] += ((ax - this.il[0]) * 150 - this.iv[0] * 9) * h; this.il[0] += this.iv[0] * h; this.iv[1] += ((ay - this.il[1]) * 150 - this.iv[1] * 9) * h; this.il[1] += this.iv[1] * h;
    }
    const li = x => Math.max(-.13, Math.min(.13, x)), vt = this.arena.modo && !this.som ? .012 * Math.sin(u.t.value * .9) + .007 * Math.sin(u.t.value * 2.3 + 1) : 0; /* brisa: o que é solto nunca fica parado */ u.ine.value.set(li(this.il[0] * 1.25 + vt), li(this.il[1] * 1.15));
    this.gi += (((c ? 1.3 * Math.sign(e.a || e.c) * Math.min(1, Math.abs(e.a) + Math.abs(e.c) * 2) : this.arena.modo === 'luta' ? .94 + .16 * Math.sin(u.t.value * .8) : .55 + .34 * Math.sin(u.t.value * .8)) - this.gi)) * (1 - Math.exp(-dt * 9)); u.giro.value = this.gi;
    /* respiração em sequência: peito, depois ombros, depois cabeça. Puxa o ar mais depressa do que solta */
    const [rv, ra] = T.resp, bt = u.t.value * rv, ar1 = v => { const q = bt - v; return Math.sin(q + .4 * Math.sin(q)); }, calma = this.vivo ? 1 : 0, fole = ra * calma * (this.at === 'Idle' ? 1.35 : 1.5);
    /* de vez em quando olha para o lado ou muda o peso */
    if (this.vivo && this.at === 'Idle' && (this.prox -= dt) < 0) { this.prox = 2.5 + Math.random() * 4.5; this.olA = this.olA ? 0 : (Math.random() > .4 ? -.34 : .22); if (!this.olA) { const q = this.ve; q.sy -= .5 * T.peso; q.c += (Math.random() - .5) * 1.4; q.w += 3; if (T === TIPO.leve) q.l += 2; } } if (this.at !== 'Idle') this.olA = 0;
    this.ol += (this.olA - this.ol) * (1 - Math.exp(-dt * 7)); u.rs.value.set(fole * ar1(0), fole * .6 * ar1(.45), fole * .55 * ar1(.95), this.ol * (this.arena.modo === 'luta' ? .7 : 1) + (this.arena.modo === 'luta' && this.vivo ? .2 : 0));
    /* asa: desce com força e sobe devagar; quem voa sobe um instante depois da batida */
    { const v = this.F.voa ? 1 + 1.1 * (this.at === 'Run' ? 1 : 0) + .5 * Math.max(0, e.w) : 1; this.batida += dt * T.bate[0] * v; const q = this.batida; this.asaA = Math.sin(q - 1.1 + .45 * Math.sin(q - 1.1)); this.asa = T.bate[1] * (this.F.bate || 1) * (this.at === 'Run' && this.F.voa ? 1.5 : 1) * calma * Math.sin(q + .45 * Math.sin(q)); this.sobe = this.F.voa ? Math.sin(q - 1.1) * T.bate[1] * .07 : 0; }
    u.c.value = e.c * (G.curva || 1); u.tb.value = e.t + this.pend; u.sx.value = e.sx; u.sy.value = e.sy; u.des.value.set(e.x, e.y - e.n * this.canela + this.voo * (this.F.voa || 0) * (1 + .2 * Math.sin(u.t.value * 1.3)) + this.sobe * this.voo + this.sal / (this.s * (this.escala || 1))); u.lado.value = this.lado;
    /* derrota: a arma escorrega da mão e se apaga antes do corpo */
    const tm = morto ? this.tq * c.d / this.vel : 0, larga = lim((tm - 240) / 560); this.voo = Math.min(1, this.voo + dt * 3);
    for (const q of this.cs) { const U = q.m.uniforms, arma = (q.papel || q.n) === 'arma'; U.corta.value = morto && !this.F.voa ? 1 : 0; U.som.value = lim(arma && morto ? Math.max(this.som, (tm - 420) / 560) : q.n === 'caldeirao' ? this.som * 1.6 - .6 : this.som * 1.2); if (arma) U.cai.value.set(larga * .035, -.2 * larga * larga); if (q.fixo) U.cai.value.y = this.sal / (this.s * (this.escala || 1)); }
    this.sombra.material.opacity = .62 * (1 - this.som);
    if (this.som > 0 && this.som < .95 && this.arena.fx) for (let i = Math.random() < dt * 150 ? 2 : 0; i--;) { const t = this.tinta; this.arena.fx.solta({ p: this.raiz.position.clone().add(new THREE.Vector3((Math.random() - .5) * this.alt * .5, this.alt * (u.ordem.value > 1.5 ? .1 + .7 * this.som : u.ordem.value > .5 ? .25 + Math.random() * .5 : Math.max(.05, .75 * (1 - this.som * 1.1))) + Math.random() * .2, .2)), v: new THREE.Vector3((Math.random() - .5) * .7, .7 + Math.random() * 1.1, 0), c: new THREE.Color(Math.random() > .5 ? t.a : t.b), s: .1 + Math.random() * .12, t: 0, d: .9 }); }
    /* passada: uma perna vai enquanto a outra volta; o joelho dobra quando a perna avança */
    const O = this.F.ossos && this.F.ossos.corte, cr = this.corre += ((this.at === 'Run' ? 1 : 0) - this.corre) * (1 - Math.exp(-dt * 16)); /* o passo acompanha o chão percorrido: o pé apoiado não patina */
    this.fase += dt * (this.at === 'Run' ? Math.max(T.passo * this.vel, Math.min(T.peso > 1.5 ? 17 : 23, corrido / (O ? .8 : this.F.passos && this.F.passos.length > 2 ? .4 : .42) * 6.283)) : T.passo * .6);
    if (O) {
      const A = {}, Y = T.perna || 1.1, s = Math.sin(this.fase) * Y, k = Math.cos(this.fase) * (Y > 1.2 ? 1.2 : 1), res = u.rs.value.y * 70, ar = Math.max(0, e.y) + Math.min(.3, this.sal / this.alt * .7);
      A.quadrilE = cr * .62 * s - e.l * .34 + ar * .5; A.joelhoE = -cr * (.22 + 1.25 * Math.max(0, k)) - Math.max(0, e.l) * .12 - ar * 2.2; A.peE = -A.quadrilE * .3 - A.joelhoE * .25;
      A.quadrilD = -cr * .62 * s + e.l * .5 + ar * .9; A.joelhoD = -cr * (.22 + 1.25 * Math.max(0, -k)) - Math.max(0, e.l) * .5 - ar * 2.6; A.peD = -A.quadrilD * .3 - A.joelhoD * .25;
      A.quadrilE -= e.n * .1; A.joelhoE -= e.n * 1.42; A.quadrilD += e.n * .22; A.joelhoD -= e.n * 1.7; A.peE -= e.n * .25; A.peD -= e.n * .25;
      A.ombroD = cr * .3 * s - e.b * .25; A.cotD = cr * (.75 + .45 * s) + e.b * .8 + Math.max(0, e.l) * -.35 + res * .025;
      A.ombroE = e.o - cr * .16 * s; A.cotE = e.f - cr * .22 * s + res * .02;
      if (this.F.pecasJ) { /* peças prontas: o braço D golpeia; se não há arma, é o punho que bate */ const g = this.F.braco, b = e.a > 0 ? e.a : -e.a * 1.6; A.ombroD = -cr * .3 * s + (g === 'D' ? b * 1.15 + e.b * .2 : e.o * .7 + e.a * .25); A.cotD = cr * .5 + (g === 'D' ? Math.max(0, e.a) * .9 : e.f * .4) + res * .02; A.ombroE = -cr * .3 * s - (g === 'E' ? b * 1.15 : e.b * .55); A.cotE = -cr * .5 - (g === 'E' ? Math.max(0, e.a) * .9 : Math.max(0, e.b) * .4); }
      u.des.value.y += cr * Math.abs(k) * .075 - Math.max(0, e.l) * .028; this.gi += cr * .5 * s * dt * 10;
      for (const q of this.cs) q.j.forEach((w, n) => { q.m.uniforms.j.value[n].z = (A[w[2]] || 0); });
    } else for (const q of this.cs) q.j.forEach((w, n) => { q.m.uniforms.j.value[n].z = w[2] === 'ombroA' ? e.a * .62 + e.o * .5 + .05 * Math.sin(u.t.value * 1.9) + cr * .2 : w[2] === 'ombroB' ? -e.b * .75 - .05 * Math.sin(u.t.value * 1.9 + .8) - cr * .35 + e.c * .3 : 0; });
    if (O) { /* já andou */ } else if (this.F.passos) this.anda(cr, u, e, T); else if (this.F.ginga) { u.des.value.y += cr * Math.abs(Math.sin(this.fase * .75)) * .11; u.tb.value += cr * this.F.ginga * Math.sin(this.fase * .75 + .6); u.sy.value *= 1 - cr * .07 * Math.max(0, Math.cos(this.fase * 1.5)); u.sx.value *= 1 + cr * .05 * Math.max(0, Math.cos(this.fase * 1.5)); }
    else u.des.value.y += cr * (.04 + .03 * Math.sin(this.fase));
    if (this.F.dobra) { const d = morto ? .22 + .3 * larga : .22 + .34 * Math.sin(u.t.value * 11); for (const q of this.cs) if (q.n === 'corpo') q.m.uniforms.dobra.value = d; }
    /* a bruxa balança de leve atrás do caldeirão, que solta faíscas do elemento */
    if (this.F.caldeirao) { if (!morto) u.tb.value += .012 * Math.sin(u.t.value * 1.3); if (this.vivo && this.arena.fx && this.raiz.visible && Math.random() < dt * (this.at === 'Idle' ? 7 : 46)) { const t = this.tinta, r = this.at === 'Idle' ? 1 : 2.6; this.arena.fx.solta({ p: this.raiz.position.clone().add(new THREE.Vector3((Math.random() - .5) * this.alt * .3, this.alt * .31, .25)), v: new THREE.Vector3((Math.random() - .5) * r * .6, .6 * r, 0), c: new THREE.Color(Math.random() > .5 ? t.a : t.b), s: .15, t: 0, d: .7, g: r > 1 ? 3 : 0 }); } }
    const mex = Math.sin(u.t.value * 2.1 - .5) * .03; for (const q of this.cs) { const N = q.papel || q.n, an = N === 'pano' ? lim(-u.ine.value.x * 3.2 + .05 * Math.sin(u.t.value * 2.2 + q.k.id), -.6, .6) : N === 'arma' ? ((e.a < 0 && G.baixo ? e.a * G.baixo : e.a * G.arco) + mex + lim(-u.ine.value.x * 1.7, -.2, .2)) - larga * .4 * Math.sign(G.arco || 1) - (this.F.rastro ? cr * (.6 * Math.sin(this.fase) + .3) : 0) : N === 'outro' ? e.b * (G.outro || .4) - mex + (this.F.rastro ? cr * (.55 * Math.sin(this.fase) - .25) : 0) : N === 'asa' ? q.s * (this.asa * .5 + e.b * .16 + e.w * .3) : N === 'cabeca' ? -mex * .8 - e.c * .25 + lim(-u.ine.value.x * .8, -.09, .09) : 0; q.m.uniforms.ang.value = an; if (q.n === 'asa') { q.m.uniforms.flex.value = q.s * (this.asaA * T.bate[1] * (this.F.bate || 1) * .55 - e.w * .12); } if (q.n === 'asa') q.m.uniforms.bate.value = lim(.1 + this.asa * .8 - e.w * .2, -.1, .5); }
    /* peça reta presa à mão (bengala): acompanha o ponto do corpo sem entortar */
    this.cam2.forEach((q, i) => { if (!q.preso) return; const [x, y] = q.preso, X = x / 1000, Y = (this.F.chao - y) / 1000, s = this.onde(this.cs.find(w => w.n === 'corpo'), X, Y); this.cs[i].m.uniforms.cai.value.set(s[0] * u.lado.value - X + u.eixo.value, s[1] - Y); });
    /* sempre de frente para a câmera, na ordem certa de profundidade */
    const cam = this.arena.cam; this.raiz.rotation.set(0, 0, 0); this.corpo.quaternion.copy(cam.quaternion); if (this.rf) { const k = this.escala || 1; this.rfG.quaternion.copy(cam.quaternion); this.rfG.scale.set(this.s * k, -this.s * k * .86, this.s * k); this.rfG.visible = !this.arena.leve && this.som < .3; this.rf.op.value = .34 * (this.arena.breu ?? 1); } const di = cam.position.distanceTo(this.raiz.position); this.cs.forEach((q, i) => { const o = q.k.renderOrder = (this.topo ? 0 : -1.2) - di / 25 + i * .001; if (q.sb) { q.sb.renderOrder = o - .0005; q.sb.visible = !this.arena.leve && this.som <= 0; } }); u.dist.value = lim((di - 9) / 14); u.facho.value = this.arena.cen ? this.arena.cen.noFacho(this.raiz.position) : 0;
    if (this.v.desp) { if (!this.auraC) this.fazAura(); const A = this.alt * (this.F.sombra || .75), pl = .9 + .1 * Math.sin(u.t.value * 2.3); this.auraOp.value = (1 - this.som) * pl * (this.v.el === 'luz' ? .48 : .64); this.auraC.scale.set(A * 1.75, A * 1.4, 1); this.auraL.scale.set(A * 1.7, this.alt * 1.05, 1); this.auraL.quaternion.copy(cam.quaternion); this.auraL.position.set(0, this.alt * .4, 0); this.auraL.renderOrder = (this.topo ? 0 : -1.2) - di / 25 - .002; this.auraL.visible = !(this.arena.leve > 1); }
    this.sombra.scale.x = this.alt * (this.F.sombra || .75) * Math.max(.4, 1 - e.y * 1.4 - this.sal / this.alt * .35);
    { /* mancha pequena e escura onde o corpo pesa; some quando ele sai do chão */ const alto = (u.des.value.y > 0 ? u.des.value.y : 0) * 2.2, q = Math.max(0, 1 - alto * 2.4); this.contato.scale.set(this.alt * (this.F.sombra || .75) * .95 * (1 + alto * .5), this.alt * .2 * (1 + alto), 1); this.contato.position.x = u.des.value.x * this.lado * this.s * .5; this.contato.material.opacity = .9 * q * (1 - this.som); }
    if (this.arena.fx && this.vivo && this.raiz.visible && Math.random() < dt * (this.v.desp ? 14 : 5)) { const t = this.tinta, V = (x, y, z) => new THREE.Vector3(x, y, z), a = Math.random() * 6.28; this.arena.fx.solta({ p: this.raiz.position.clone().add(V(Math.cos(a) * this.alt * .38, Math.random() * this.alt * .8, Math.sin(a) * .3 + .1)), v: V(0, this.v.el === 'agua' ? -.25 : .45, 0), c: new THREE.Color(Math.random() > .5 ? t.a : t.b), s: .11, t: 0, d: 1.1 }); }
    if (this.ele) { const E = this.ele; E.passo(dt); E.ordena((this.topo ? 0 : -1.2) - di / 25, this.cs.length); /* as duas luzes mais fortes caem no corpo */ const l = E.luzes.sort((a, b) => b[2] - a[2]); for (let i = 0; i < 2; i++) { const z = l[i], w = u.lpt.value[i]; if (z && !(this.arena.leve > 1) && this.som < .5) w.set(z[0], z[1], z[2] * .8, Math.max(.05, z[3] * .7)); else w.z = 0; } if (u.qz) u.qz.value.x = lim(E.f * .9, 0, 1.5) * (E.un.op.value > 0 ? 1 : 0); } else if (u.qz) u.qz.value.x = this.vivo ? 1 : 0;
  }
  /* onde está na tela da figura um ponto da peça q: a mesma conta do VERT, feita aqui */
  onde(q, X, Y, sai = [0, 0]) {
    const U = q.m.uniforms, u = this.un, V = n => U[n].value, ss = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); }, t = u.t.value, piv = V('piv'), alto = u.alto.value, eixo = u.eixo.value, fixo = V('fixo'), mole = V('mole'), ine = u.ine.value, J = V('j'), rs = u.rs.value, y0 = Y; let x = X, y = Y, a, c, s, dx, dy;
    const roda = (ox, oy, an) => { c = Math.cos(an); s = Math.sin(an); dx = x - ox; dy = y - oy; x = ox + dx * c - dy * s; y = oy + dx * s + dy * c; };
    x += (piv.x - x) * V('bate') * ss(.02, .12, Math.abs(x - piv.x)); roda(piv.x, piv.y, V('ang') + V('flex') * ss(.06, .36, Math.hypot(x - piv.x, y - piv.y)));
    for (const w of J) if (w.w >= 0) roda(w.x, w.y, w.z * (w.w > 0 ? 1 - ss(w.y - w.w, w.y + w.w, y0) : 1));
    if (fixo) { const cf = V('cai'); sai[0] = (x - eixo + cf.x) * u.lado.value; sai[1] = y + cf.y; return sai; } /* peça que não deforma */
    x -= eixo; const h = lim(y / alto, 0, 1.2), lat = Math.abs(x); for (let i = 0; i < 4; i++) { const p = u.pt.value[i], m = u.pm.value[i]; if (p.z > 0) { a = (1 - ss(p.z * .6, p.z * 1.35, Math.abs(X - eixo - p.x))) * (1 - ss(.12, 1, y0 / p.y)); x += m.x * a; y += m.y * a; } }
    y += alto * (rs.x * ss(.2, .55, h) + rs.y * ss(.5, .66, h) * (1 - ss(.7, .9, h)) * (.4 + 3 * lat) + rs.z * ss(.66, .82, h)); x *= 1 + rs.x * 1.7 * ss(.3, .5, h) * (1 - ss(.62, .82, h));
    const ca = u.cauda.value; y += ca.y * Math.sin(t * 1.9 + x * 9) * ss(.12, .36, -x) * (1 - ss(.35, .7, h)); x += Math.min(1, mole * 4) * ca.x * (Math.sin(t * 2.4 + h * 7) + ine.x * 26) * (1 - ss(.1, .62, h));
    x -= Math.sign(x) * Math.max(0, Math.abs(x) - .09) * ss(.3, .45, h) * V('dobra'); const so = mole * Math.max(ss(.09, .36, lat) * ss(.04, .2, h), ss(.86, 1.05, h) * .6), ba = (1 - ss(.1, .55, h)) * ss(.06, .3, lat), pn = u.pano.value * mole;
    x += pn * (ba * .03 + so * .01) * (Math.sin(t * 2.7 + h * 8 + x * 4) + .45 * Math.sin(t * 4.9 + h * 15)); y += pn * (ba * .014 + so * .012) * Math.sin(t * 2.3 + x * 9); a = so * (1 + .35 * Math.sin(h * 9 - t * 6)); x += ine.x * a; y += ine.y * a;
    const nm = u.nm.value.image, vx = lim(X * nm.width | 0, 0, nm.width - 1), vy = lim((Y + 1 - this.F.chao / 1000) * nm.height | 0, 0, nm.height - 1), vol = nm.data[(vy * nm.width + vx) * 4 + 2] / 255, gy = u.giro.value * .5 * (.75 + .35 * ss(.5, .95, h)) * ss(-.05, .3, h + .12) + rs.w * ss(.58, .8, h); x = x * Math.cos(gy) + Math.sin(gy) * (vol * .15 + V('prof') * ss(.03, .3, Math.hypot(X - piv.x, Y - piv.y)));
    x += .013 * Math.sin(t * 1.05) * h + .009 * Math.sin(t * 1.05 + .9) * ss(.15, .45, h) * (1 - ss(.45, .8, h)); roda(0, .2 * alto, -u.c.value * (1 - fixo) * ss(.2, 1, h)); x *= u.sx.value + (1 + .02 * Math.sin(t * 5) - u.sx.value) * fixo; y *= u.sy.value + (1 - .02 * Math.sin(t * 5) - u.sy.value) * fixo; roda(0, 0, -u.tb.value);
    const cai = V('cai'), des = u.des.value; sai[0] = (x + cai.x + des.x * (1 - fixo)) * u.lado.value; sai[1] = y + cai.y + des.y * (1 - fixo); return sai;
  }
  solta() { if (this.cam2) { this.cam2.uso--; this.cam2 = null; } if (this.ele) this.ele.solta(); for (const m of [this.auraC, this.auraL]) if (m) { m.geometry.dispose(); m.material.dispose(); } this.cs.forEach(q => { q.m.dispose(); q.sb && q.sb.material.dispose(); }); this.ss.forEach(m => m.dispose()); this.cs.forEach(q => q.k.geometry.dispose()); this.sombra.geometry.dispose(); this.sombra.material.dispose(); this.contato.material.dispose(); if (this.rf) this.rf.ms.forEach(m => m.dispose()); }
}
