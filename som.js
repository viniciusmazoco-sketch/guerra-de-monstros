/* Farol das Feras: som feito em código com a Web Audio, sem nenhum arquivo.
   Só começa depois do primeiro toque; a escolha de ligar ou desligar fica no aparelho.
   Para usar em outra frente: globalThis.SOM && SOM.lacre(). Tudo é seguro com o som desligado. */
globalThis.SOM = (() => {
  const CH = 'farol-som'; let on = true, x = null, saida = null, chiado = null, onde = 'mar', mar = null; const ultimo = {};
  try { on = localStorage.getItem(CH) !== '0'; } catch { }
  function abre() {
    if (x || !on) return; const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return;
    try {
      x = new A(); saida = x.createGain(); saida.gain.value = .34; const c = x.createDynamicsCompressor(); c.threshold.value = -20; c.ratio.value = 5; saida.connect(c); c.connect(x.destination);
      chiado = x.createBuffer(1, x.sampleRate * 2, x.sampleRate); const d = chiado.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      fundo(onde);
    } catch { x = null; }
  }
  const pronto = () => on && x && x.state === 'running';
  /* o mesmo som várias vezes ao mesmo tempo vira um só */
  const cedo = (n, ms = 45) => { const t = performance.now(); if (t - (ultimo[n] || -1e9) < ms) return true; ultimo[n] = t; return false; };
  const envelope = (v, t, sobe, d) => { const g = x.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + sobe); g.gain.exponentialRampToValueAtTime(.0001, t + sobe + d); g.connect(saida); return g; };
  function tom(f, d, { v = .2, ate = f, em = 0, tipo = 'sine', sobe = .006 } = {}) {
    const t = x.currentTime + em, o = x.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, ate), t + sobe + d);
    o.connect(envelope(v, t, sobe, d)); o.start(t); o.stop(t + sobe + d + .05);
  }
  function sopro(d, { v = .2, f = 1000, ate = f, q = .8, em = 0, tipo = 'bandpass', sobe = .004 } = {}) {
    const t = x.currentTime + em, s = x.createBufferSource(), b = x.createBiquadFilter(); s.buffer = chiado; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, ate), t + sobe + d);
    s.connect(b); b.connect(envelope(v, t, sobe, d)); s.start(t, Math.random()); s.stop(t + sobe + d + .05);
  }
  /* sino de vidro: a voz do farol, usada em tudo o que é ganho */
  const sino = (f, em = 0, v = .13, d = 1.1) => { tom(f, d, { v, em }); tom(f * 2.76, d * .4, { v: v * .28, em }); tom(f * 5.4, d * .16, { v: v * .12, em }); };
  /* fundo: ondas ao longe; na luta, vento baixo */
  function fundo(k) {
    onde = k || ''; if (!x) return;
    if (mar) { const m = mar; mar = null; m.g.gain.setTargetAtTime(0, x.currentTime, .5); setTimeout(() => { try { m.s.stop(); m.l.stop(); } catch { } }, 2500); }
    if (!onde) return; const luta = onde === 'luta', s = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(), l = x.createOscillator(), a = x.createGain();
    s.buffer = chiado; s.loop = true; s.playbackRate.value = .5; b.type = 'lowpass'; b.frequency.value = luta ? 240 : 420; g.gain.value = 0; g.gain.setTargetAtTime(luta ? .05 : .07, x.currentTime, 1.6);
    l.frequency.value = luta ? .17 : .09; a.gain.value = luta ? .02 : .04; l.connect(a); a.connect(g.gain); s.connect(b); b.connect(g); g.connect(saida); s.start(); l.start(); mar = { s, l, g };
  }
  const T = {
    toque(forte) { if (cedo('toque')) return; tom(forte ? 520 : 400, .07, { v: .09, ate: forte ? 780 : 340, tipo: 'triangle' }); if (forte) sino(1046, .02, .035, .3); },
    /* peso: 0 leve, 1 forte, 2 crítico */
    golpe(peso = 0) { if (cedo('golpe', 38)) return; sopro([.07, .12, .2][peso], { v: [.2, .3, .4][peso], f: [2400, 1700, 1300][peso], ate: 220, q: .6 }); tom([170, 130, 95][peso], [.09, .16, .3][peso], { v: [.2, .32, .45][peso], ate: 42 }); if (peso > 1) sino(1568, .01, .06, .4); },
    cura() { if (cedo('cura', 120)) return; [523, 659, 784].forEach((f, i) => tom(f, .4, { v: .07, em: i * .07, sobe: .04 })); },
    escudo() { if (cedo('escudo', 120)) return; tom(330, .3, { v: .1, ate: 495, tipo: 'triangle' }); sino(990, .04, .04, .5); },
    ruim() { if (cedo('ruim', 120)) return; tom(290, .24, { v: .08, ate: 170, tipo: 'triangle' }); },
    queda() { if (cedo('queda', 100)) return; tom(200, .5, { v: .26, ate: 38 }); sopro(.4, { v: .14, f: 700, ate: 90 }); },
    chefe() { if (cedo('chefe', 500)) return; [73, 110].forEach(f => tom(f, 1.5, { v: .2, tipo: 'sawtooth', sobe: .16, ate: f * .94 })); sopro(1.3, { v: .16, f: 140, ate: 60, tipo: 'lowpass', sobe: .1 }); },
    lacre() { if (cedo('lacre', 200)) return; [0, .07, .14].forEach(em => sopro(.035, { v: .26, f: 3600, q: 2, em })); tom(150, .28, { v: .3, ate: 48, em: .2 }); sopro(.55, { v: .13, f: 900, ate: 3800, em: .24, sobe: .1 }); },
    trovao(forte) { if (cedo('trovao', 300)) return; sopro(forte ? 1.8 : 1, { v: forte ? .42 : .24, f: 420, ate: 50, tipo: 'lowpass', sobe: .02 }); },
    /* n: 0 é a primeira estrela; cada uma soa mais alta */
    estrela(n = 0) { if (cedo('estrela', 40)) return; sino([523, 659, 784, 1046, 1318][Math.min(4, n)], 0, .12 + n * .02, .9 + n * .15); },
    surge(estrelas = 3) { if (cedo('surge', 200)) return; sopro(.5, { v: .2, f: 300, ate: 3200, sobe: .08 }); (estrelas > 4 ? [392, 523, 659, 784, 1046] : estrelas > 3 ? [392, 523, 659] : [392, 523]).forEach((f, i) => sino(f, .06 + i * .05, .1, 1.5)); },
    /* invocação: o rolo desce, a luz estoura junto de surge, e a cor enche a silhueta (mais estrelas, mais tempo) */
    chega() { if (cedo('chega', 300)) return; sopro(.6, { v: .09, f: 1500, ate: 260, sobe: .18 }); tom(210, .6, { v: .05, ate: 120, sobe: .15 }); sino(784, .62, .05, .7); },
    explode(estrelas = 3) { if (cedo('explode', 200)) return; const n = Math.max(0, Math.min(2, estrelas - 3)); tom([110, 92, 76][n], [.4, .6, .9][n], { v: [.26, .34, .42][n], ate: 30 }); sopro([.35, .55, .9][n], { v: [.1, .14, .2][n], f: 380, ate: 60, tipo: 'lowpass' }); },
    revela(estrelas = 3) { if (cedo('revela', 200)) return; const n = Math.max(0, Math.min(2, estrelas - 3)), d = [.3, .7, 1.3][n]; tom(262, d, { v: .06, ate: 523, sobe: d * .5, tipo: 'triangle' }); sopro(d, { v: .05, f: 900, ate: 4200, q: 2, sobe: d * .5 }); sino([784, 1046, 1318][n], d, .06, 1); },
    premio() { if (cedo('premio', 150)) return; sino(784, 0, .09, .7); sino(1175, .08, .08, .9); },
    moeda() { if (cedo('moeda', 60)) return; sino(1318, 0, .05, .25); sino(1760, .05, .05, .3); },
    forja() { if (cedo('forja', 150)) return; sopro(.06, { v: .28, f: 4200, q: 3 }); [620, 1430, 2310].forEach(f => tom(f, .5, { v: .07 })); },
    vitoria() { if (cedo('vitoria', 800)) return; [392, 523, 659, 784].forEach((f, i) => { sino(f, i * .13, .13, 1.4); tom(f / 2, .5, { v: .07, em: i * .13, tipo: 'triangle', sobe: .02 }); }); [523, 659, 1046].forEach(f => sino(f, .58, .1, 2.2)); },
    /* ---- golpes dos dragões e do corpo. d: segundos, já na velocidade da luta ---- */
    puxaAr(d = .5) { if (cedo('puxaAr', 200)) return; sopro(d * .2, { v: .12, f: 260, ate: 1500, q: 1.2, sobe: Math.max(.05, d * .75) }); },
    jato(d = .8, f = 1) { if (cedo('jato', 200)) return; sopro(d, { v: .34 * f, f: 900, ate: 380, q: .5, sobe: .05 }); sopro(d, { v: .3 * f, f: 190, ate: 90, tipo: 'lowpass', sobe: .06 }); tom(62, d, { v: .16 * f, ate: 44, tipo: 'sawtooth', sobe: .05 }); for (let i = 0; i < 7; i++) sopro(.04, { v: .12, f: 2600 + Math.random() * 1800, q: 3, em: Math.random() * d }); },
    brasa() { if (cedo('brasa', 200)) return; sopro(.5, { v: .1, f: 700, ate: 1600, sobe: .1 }); },
    pinga(k = 0) { if (cedo('pinga', 60)) return; k ? tom(900 + Math.random() * 400, .08, { v: .03, ate: 420 }) : (sopro(.18, { v: .14, f: 800, ate: 160 }), tom(120, .14, { v: .14, ate: 50 })); },
    erupcao(k = 0) { if (cedo('erupcao', 250)) return; tom(k ? 74 : 92, .9, { v: .42, ate: 26 }); sopro(.9, { v: .36, f: k ? 300 : 620, ate: 60, tipo: 'lowpass' }); if (!k) sopro(.5, { v: .2, f: 1500, ate: 300 }); },
    agua(v = 1) { if (cedo('agua', 180)) return; sopro(.6 * v + .2, { v: .13, f: 420, ate: 900, q: 1.6, sobe: .12 }); for (let i = 0; i < 4; i++) tom(380 + Math.random() * 500, .09, { v: .04, ate: 900 + Math.random() * 400, em: Math.random() * .4 }); },
    vagalhao(d = 1.2) { if (cedo('vagalhao', 300)) return; sopro(d * .5, { v: .34, f: 160, ate: 900, q: .5, sobe: d * .5 }); sopro(d * .5, { v: .3, f: 90, ate: 220, tipo: 'lowpass', sobe: d * .5 }); },
    quebraOnda() { if (cedo('quebraOnda', 70)) return; sopro(.45, { v: .3, f: 2600, ate: 420, q: .4 }); tom(105, .25, { v: .26, ate: 44 }); },
    bocejo(d = 1.4) { if (cedo('bocejo', 400)) return; tom(98, d, { v: .22, ate: 58, tipo: 'sawtooth', sobe: d * .25 }); tom(147, d, { v: .1, ate: 82, tipo: 'triangle', sobe: d * .3 }); sopro(d, { v: .1, f: 500, ate: 200, q: 2, sobe: d * .3 }); },
    vento(v = 1) { if (cedo('vento', 150)) return; sopro(.55 * v + .1, { v: .2, f: 600, ate: 2200, q: 2.4, sobe: .12 }); },
    tufao(d = 1.6) { if (cedo('tufao', 400)) return; [[420, 1100, 3], [780, 520, 4], [150, 210, .7]].forEach(([f, ate, q], i) => sopro(d * .7, { v: [.2, .15, .3][i], f, ate, q, sobe: d * .3 })); },
    sino() { if (cedo('sinoD', 150)) return; sino(1046, 0, .05, .5); },
    sol(d = 1.3) { if (cedo('sol', 300)) return; [262, 330, 392].forEach((f, i) => tom(f, d * .5, { v: .07, ate: f * 2, sobe: d * .5, em: i * .05, tipo: 'triangle' })); },
    coluna() { if (cedo('coluna', 70)) return; tom(130, .45, { v: .3, ate: 50 }); sino(880, 0, .1, .9); sopro(.4, { v: .14, f: 3400, ate: 1200, q: 1.4 }); },
    frota(d = 1.2) { if (cedo('frota', 300)) return; for (let i = 0; i < 12; i++) sino([784, 880, 988, 1175, 1318][i % 5], i / 12 * d, .035, .35); sopro(d * .6, { v: .12, f: 900, ate: 2400, sobe: d * .3 }); },
    trevas(v = 1) { if (cedo('trevas', 200)) return; [87, 92.5].forEach(f => tom(f, .7 * v, { v: .16, ate: f * .72, tipo: 'sawtooth', sobe: .15 })); sopro(.7 * v, { v: .12, f: 340, ate: 120, q: 3, sobe: .15 }); },
    buraco(d = 1.4) { if (cedo('buraco', 400)) return; tom(48, d * .2, { v: .34, ate: 130, sobe: d * .8, tipo: 'sawtooth' }); sopro(d * .1, { v: .26, f: 2600, ate: 180, q: 1.6, sobe: d * .85 }); },
    mordida(el) { if (cedo('mordida', 60)) return; if (el !== 'vento') { sopro(.05, { v: .3, f: 2100, q: 1.8 }); sopro(.05, { v: .22, f: 1300, q: 2, em: .035 }); } ({ fogo: () => sopro(.4, { v: .24, f: 1100, ate: 240 }), agua: () => sopro(.4, { v: .26, f: 2800, ate: 500, q: .5 }), vento: () => { sopro(.13, { v: .3, f: 5200, ate: 1500, q: 2.4 }); sopro(.13, { v: .22, f: 4200, ate: 1200, q: 2.4, em: .06 }); }, luz: () => { sino(1318, 0, .1, .7); sino(1760, .05, .06, .6); }, escuridao: () => { tom(70, .5, { v: .3, ate: 34, tipo: 'sawtooth' }); sopro(.4, { v: .16, f: 300, ate: 90 }); } }[el] || (() => { }))(); },
    critico() { if (cedo('critico', 80)) return; sopro(.05, { v: .4, f: 3800, q: 1.4 }); tom(82, .5, { v: .5, ate: 28 }); [1568, 2093].forEach(f => sino(f, .015, .07, .5)); },
    baque(p = 1) { if (cedo('baque', 80)) return; tom(95 - 18 * p, .18 + .14 * p, { v: .2 + .16 * p, ate: 27 }); sopro(.2 + .1 * p, { v: .1 + .1 * p, f: 420, ate: 80, tipo: 'lowpass' }); },
    resiste() { if (cedo('resiste', 100)) return; tom(620, .14, { v: .1, ate: 880, tipo: 'triangle' }); sopro(.08, { v: .12, f: 3000, q: 4 }); },
    escudoBate() { if (cedo('escudoBate', 60)) return; sino(660, 0, .1, .3); sopro(.06, { v: .16, f: 1800, q: 3 }); },
    escudoQuebra() { if (cedo('escudoQuebra', 100)) return; for (let i = 0; i < 7; i++) sino(1400 + Math.random() * 1900, i * .025, .05, .25); sopro(.3, { v: .26, f: 4200, ate: 1400, q: 1 }); },
    tonto() { if (cedo('tonto', 200)) return; [880, 740, 880].forEach((f, i) => tom(f, .12, { v: .05, em: i * .1 })); },
    derrota() { if (cedo('derrota', 800)) return; [330, 294, 220].forEach((f, i) => tom(f, .7, { v: .13, em: i * .24, ate: f * .97, tipo: 'triangle', sobe: .03 })); }
  };
  const R = { ligado: () => on, liga(v) { on = !!v; try { localStorage.setItem(CH, on ? '1' : '0'); } catch { } if (!on) { if (x) x.suspend(); } else { abre(); if (x) x.resume(); } return on; }, fundo, estado: () => x ? x.state : 'fechado', tocados: ultimo };
  for (const k in T) R[k] = (...a) => { if (pronto()) try { T[k](...a); } catch { } };
  const acorda = () => { abre(); if (on && x && x.state === 'suspended') x.resume(); };
  if (globalThis.document) { for (const n of ['pointerdown', 'keydown', 'touchend']) addEventListener(n, acorda, { capture: true, passive: true }); document.addEventListener('visibilitychange', () => { if (x && on) document.hidden ? x.suspend() : x.resume(); }); }
  return R;
})();