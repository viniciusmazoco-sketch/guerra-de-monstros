/* Fenda da Tormenta (raid, frente e trás) e Toca Secreta. Usa pzFase, pzGolpe e MASMORRAS (premios.js). Prefixo: fd.
   Nada aqui muda o motor: fases de vida são passivas com se: { vida }, e cada inimigo de apoio usa as habilidades que já tem. */

/* ---------- Fenda da Tormenta ---------- */
/* Ventoriel: a 1ª e a 2ª habilidade dele pegam um alvo só, então caem sempre na linha da frente; a 3ª e o golpe anunciado pegam todos */
const FD_FASES = [
  { n: 'Tormenta sem Fim', vida: 'Do começo ao fim', g: 'turno', para: 'inimigos', ef: [{ k: 'semcura', t: 1, ch: .3, em: 'alvo' }, { k: 'fraco', t: 1, ch: .3, em: 'alvo' }, { k: 'lento', t: 1, ch: .3, em: 'alvo' }],
    d: 'No começo do próprio turno, tenta impedir a cura, enfraquecer e deixar lento cada inimigo por 1 turno (30% de chance para cada efeito).' },
  { n: 'Chuva de Sal', vida: 'Abaixo de 65% da vida', g: 'turno', para: 'inimigos', se: { vida: '<0.65' }, ef: [{ k: 'veneno', t: 2, ch: .5, em: 'alvo' }],
    d: 'Com menos de 65% da vida, no começo do próprio turno, também tenta envenenar cada inimigo por 2 turnos (50% de chance).' },
  { n: 'Olho Aberto', vida: 'Abaixo de 30% da vida', g: 'turno', para: 'si', se: { vida: '<0.3' }, barra: .2, ef: [{ k: 'ataque', t: 2, ch: 1, em: 'si' }],
    d: 'Com menos de 30% da vida, no começo do próprio turno, aumenta o próprio ataque em 35% por 2 turnos e ganha 20% da barra de turno.' }
];
const FD_GOLPE = pzGolpe('Rasgo na Fenda', 'dano', .12, { m: 1.9, esc: { hp: .01 }, fx: 'explosao' }, 'Tire 12% da vida dele antes da próxima vez.',
  'Avisa em uma vez e solta na próxima: ataca todos com 190% do ataque mais 1% da vida máxima dele. Tire 12% da vida dele antes disso para interromper.');
/* quem ajuda o chefe: título na luta, papel no preparo e, no Martelo, uma passiva a mais */
const FD_APOIO = {
  nv_samurai_agua: { t: 'a Porta do Convés', p: 'protege os outros com escudo e defesa.' },
  nv_anubis_escuridao: { t: 'a Névoa', p: 'faz dormir e impede a cura. Derrube cedo.' },
  nv_campeao_vento: { t: 'o Remador', p: 'bate forte. Está ali para testar sua frente.' },
  nv_samurai_escuridao: { t: 'o Martelo da Proa', p: 'bate na linha da frente e quebra a defesa dela.',
    pas: [{ n: 'Racha Casco', g: 'aoAtacar', para: 'alvo', ef: [{ k: 'quebra', t: 2, ch: .4, em: 'alvo' }], d: 'Ao atacar, tem 40% de chance de quebrar a defesa do alvo por 2 turnos.' }] },
  nv_dancarina_agua: { t: 'a Maré que Cura', p: 'cura o chefe e limpa os efeitos que você pôs nele. É o primeiro alvo.' }
};
const FD_ONDAS = ['samurai_agua anubis_escuridao campeao_vento', 'samurai_escuridao arcanjo_vento* dancarina_agua'];
/* achadas com forcaPrecisa(): a equipe de prova precisa de 2,15 no andar 1 a 3,3 no andar 5, como antes */
const FD_FORCA = [3.5, 4, 4.8, 5.6, 6.3];
const FD_RARO = [[0, 40, 42, 16, 2], [0, 20, 50, 25, 5], [0, 0, 55, 36, 9], [0, 0, 42, 44, 14], [0, 0, 28, 48, 24]];
function fdMonta(k, forca = FD_FORCA[k]) {
  const M = MASMORRAS.fenda, alto = k > 2, pedra = ch => ({ t: 'pedra', k: '', n: 1, ch, e: [0, 0, 0, 0, 0, 1], r: FD_RARO[k] });
  const id = pzFase('fenda', k, 'fenda-' + (k + 1), { modo: 'masmorra', sub: 'fenda', n: M.n + ', andar ' + (k + 1), t: 'Duas na frente, duas atrás.', cena: M.cena, forca,
    boss: { t: M.boss.t[+alto], tam: 1.3, hab: alto ? [3, 3] : [1, 1], pas: FD_FASES, golpe: FD_GOLPE } }, FD_ONDAS, 200 + k * 60,
    /* as peças de Corvina, antiga dona da Fenda, continuam caindo aqui */
    [pedra(1), pedra(.35 + k * .1), ...(alto ? [pedra(k > 3 ? .3 : .15)] : []), { ...pzR(1), ch: .08 + k * .04 }, { t: 'peca', k: 'nv_valquiria_escuridao', n: 1, ch: .1, limite: 1 }],
    [pzC(800 + k * 500), pzK(60 + k * 30), pzR(1 + (k >> 1)), { t: 'pedra', e: 6, r: alto ? 4 : 3 }, ...(k ? [{ t: 'pedra', e: 6, r: 3 }] : [])]);
  for (const e of FASES[id].ondas.flat()) { e.linha = 1; const A = FD_APOIO[e.id]; if (A && !e.chefe) { e.titulo = A.t; if (A.pas) e.pas = A.pas; } }
  return id;
}
Object.assign(MASMORRAS.fenda, { o: FD_ONDAS, boss: { t: ['a Asa da Tormenta', 'o Olho da Tormenta'], pas: FD_FASES, golpe: FD_GOLPE }, da: 'Pedras de grind e gemas: uma certa por vitória, até três' });
MASMORRAS.fenda.fases = NIVEIS.fenda.map((_, k) => fdMonta(k));

/* ---------- Toca Secreta ---------- */
/* a primeira vitória do dia em qualquer masmorra abre a toca. Uma vitória por dia; a fera é a mesma a semana inteira, para dar tempo de juntar
   as peças dela. Campo novo: S.secreta = { d: dia da última vitória }, conferido em limpaRegistro */
const FD_TOCA = { n: 'Toca Secreta', t: 'Uma fresta que ontem era parede. Alguém mora aí, e não esperava visita.', pecas: { 3: 6, 4: 15 } };
const FD_CENA = { fogo: 'fogo', agua: 'mar', vento: 'mata', luz: 'farol', escuridao: 'topo' };
function fdFeraDaSemana(sem) {
  let h = 2166136261; for (const c of 'toca' + sem) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  const l = [...pzFeras(3, [...TRIO, ...PAR]), ...pzFeras(4, [...TRIO, ...PAR])].sort();
  return l[(h >>> 0) % l.length];
}
let fdChave = '';
/* monta a fase da semana, no nível do andar mais fundo que o jogador já venceu */
function fdToca(S) {
  const sem = semanaLocal(agoraPremios()), k = S ? Math.max(0, Math.min(9, Math.max(...['essencia', 'runas', 'artes', 'pedras'].map(m => S.masm[m] || 0)) - 1)) : 0, chave = sem + k;
  if (chave === fdChave) return FASES.secreta; fdChave = chave;
  const id = fdFeraDaSemana(sem), F = FERAS[id], fam = id.slice(3, id.lastIndexOf('_')), nv = NIVEIS.masm[k], irmas = [...TRIO, ...PAR].filter(e => e !== F.el).slice(0, 3).map(e => fam + '_' + e);
  /* k da fase fica em 0: é uma luta só. O nível vem do progresso */
  pzFase('masm', k, 'secreta', { modo: 'masmorra', sub: 'secreta', n: FD_TOCA.n, t: FD_TOCA.t, cena: FD_CENA[F.el], forca: FD_TOCA_FORCA[k] },
    [irmas.slice(0, 2).join(' '), `${irmas[2]} ${id.slice(3)}*`], Math.round(60 + nv * 8), [{ ...pzE(1 + (k >> 2)), ch: .5 }], [{ t: 'peca', k: id, n: FD_TOCA.pecas[F.e] }]);
  FASES.secreta.k = 0;
  return FASES.secreta;
}
const FD_TOCA_FORCA = [1.2, 1.6, 2.4, 3.1, 3.9, 4.2, 5, 6.2, 7.6, 9];
Object.defineProperty(MASMORRAS, 'secreta', { enumerable: false, value: { n: FD_TOCA.n, cena: 'mata', t: FD_TOCA.t, da: 'Peças de uma fera', fases: ['secreta'] } });   // fora da lista de masmorras, mas as telas acham pelo nome
fdToca(null);
/* null se dá para entrar, ou o texto do que falta */
function fdFaltaToca(S) {
  viraDia(S); fdToca(S);
  if (S.teste) return null;
  if ((S.secreta || {}).d === S.dia.d) return 'Você já visitou a toca hoje. Ela abre de novo amanhã, depois de uma masmorra.';
  return S.dia.feito.masm ? null : 'Vença qualquer masmorra hoje para achar a entrada.';
}
{
  const falta0 = faltaFase, drops0 = drops, limpa0 = limpaRegistro;
  faltaFase = function (S, x) { const f = faseDe(x); return f && f.sub === 'secreta' ? fdFaltaToca(S) : falta0(S, x); };
  drops = function (S, x, ok = true, ...r) {
    const f = faseDe(x), toca = f && f.sub === 'secreta', ps = drops0(S, x, ok, ...r);
    if (toca && ps) { delete S.masm.secreta; if (ok) S.secreta = { d: S.dia.d }; }
    return ps;
  };
  limpaRegistro = function (o, ...r) {
    const S = limpa0(o, ...r), d = S && o.secreta && o.secreta.d;
    if (typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d)) S.secreta = { d };
    return S;
  };
}

/* ---------- telas ---------- */
/* quem aguenta mais vai para a frente; entre as duas da frente, a líder é a que tem habilidade de líder */
function fdMelhorOrdem(S, ids) {
  const dura = i => { const f = feraDe(S, i), a = atributos(f, S).total; return a.hp * (1 + a.def / 100) * (FERAS[f.id].papel === 'defesa' ? 1.3 : FERAS[f.id].papel === 'suporte' ? .8 : 1); };
  const l = [...ids].sort((a, b) => dura(b) - dura(a)), lid = i => HABS[feraDe(S, i).id].lider ? 1 : 0, fr = l.slice(0, 2).sort((a, b) => lid(b) - lid(a));
  return [...fr, ...l.slice(2)];
}
function fdPreparo(f) {
  const corpo = document.querySelector('#folha .prep > .corpo'), vs = corpo && corpo.querySelector('.vagas'); if (!vs) return;
  const cheio = vagas.every(acha), cel = [...vs.children].map((v, i) => {
    const d = document.createElement('div'), p = v.querySelector('.posF'); d.className = 'fdC'; if (p && cheio) p.remove(); d.append(v);
    if (cheio) d.insertAdjacentHTML('beforeend', `<button class="bt oco fdB" data-a="fdTroca ${i}" aria-label="Mandar ${FERAS[acha(vagas[i]).id].n} ${i < 2 ? 'para trás' : 'para a frente'}">${i < 2 ? 'Para trás' : 'Para a frente'}</button>`);
    return d;
  });
  const gr = (t, s, l) => { const g = document.createElement('div'); g.className = 'fdG'; g.innerHTML = `<h3>${t}</h3><small>${s}</small><div></div>`; g.lastChild.append(...l); return g; };
  vs.className = 'fdL'; vs.append(gr('Frente', 'apanha primeiro', cel.slice(0, 2)), gr('Atrás', 'protegidas', cel.slice(2)));
  vs.insertAdjacentHTML('afterend', cheio ? '<button class="bt oco fdA" data-a="fdArruma">Arrumar por mim: as mais resistentes na frente</button>' : '<p class="fraco">Com menos de quatro feras, a frente é sempre das duas primeiras.</p>');
  const c = f.ondas.flat().find(e => e.chefe), passivas = corpo.querySelector(':scope > p'), velho = [...corpo.querySelectorAll(':scope > p.alerta')].find(p => p.textContent.startsWith('Frente e trás'));
  const limpam = vagas.map(acha).filter(x => x && ['h1', 'h2', 'h3'].some(h => (HABS[x.id][h] || {}).limpa)).map(x => FERAS[x.id].n);
  const tira = d => d.replace(/^Com menos de \d+% da vida, n/, 'N'), det = `<details class="fdV" data-fd><summary>Chefe e ajudantes em detalhe</summary><ul>${FD_FASES.map(p => `<li><b>${p.vida}: ${p.n}.</b> ${tira(p.d)}</li>`).join('')}</ul><ul>${f.ondas.flat().filter(e => FD_APOIO[e.id]).map(e => `<li><b>${FERAS[e.id].n}, ${FD_APOIO[e.id].t}:</b> ${FD_APOIO[e.id].p}</li>`).join('')}</ul></details>`;
  const bate = Object.keys(EL).find(e => relacao(e, FERAS[c.id].el) > 0), como = `<section class="fdV"><h3>Como vencer ${FERAS[c.id].n}, ${c.titulo}</h3><ol><li><b>Frente:</b> os golpes mais fortes dele são em uma fera só e caem na linha da frente. Ponha ali quem tem mais vida e defesa.</li><li><b>Limpeza:</b> a tormenta põe efeitos ruins todo turno, e piora abaixo de 65% da vida. ${limpam.length ? `Na sua equipe, limpa: <b>${limpam.join(', ')}</b>.` : '<b>Ninguém da sua equipe limpa efeitos ruins.</b>'}</li><li><b>Aviso:</b> ele anuncia ${FD_GOLPE.n} uma vez antes de atacar todos. Tire 12% da vida dele para interromper.</li><li><b>Alvo:</b> derrube primeiro ${FERAS.nv_dancarina_agua.n}, que cura o chefe. Nele, feras de ${ic(bate)} ${EL[bate].toLowerCase()} batem mais forte.</li></ol></section>`;
  if (passivas && !passivas.className) passivas.outerHTML = como;
  if (velho) velho.outerHTML = det;
  const q = corpo.querySelector('.queda'); if (q) { q.open = true; q.insertAdjacentHTML('beforeend', '<p class="fraco">Cada pedra tem a mesma chance de ser grind ou gema, e serve para um conjunto sorteado.</p>'); }
}
const fdPortaToca = () => {
  const f = fdToca(S), id = f.chefe, F = FERAS[id], tr = fdFaltaToca(S), c = custoPecas(id), t = S.pecas[id] || 0;
  return `<section class="porta ${tr ? 'fechada' : ''}"><img src="img/bg_${f.cena}.jpg" alt=""><h2>${FD_TOCA.n}</h2><p>${FD_TOCA.t}</p><div class="fdT">${retrato(id)}<span><b>${F.n}</b><small>Fera desta semana, nível ${f.nv}</small><small>${t} de ${c} peças</small></span></div><p class="da">${ic('feras')} ${f.premio.primeira[0].n} peças por visita, uma visita por dia</p>${tr ? `<p class="cadeado">${ic('cadeado')} ${tr}</p>` : `<button class="bt luz" data-a="preparo secreta">Entrar na toca${enCusto('secreta')}</button>`}</section>`;
};
if (document.querySelector('#folha')) document.addEventListener('DOMContentLoaded', () => {
  const preparo0 = preparo, masm0 = tMasm, lider0 = AC.lider, placar0 = placar;
  preparo = AC.preparo = function (id, ...r) {
    const f0 = FASES[id], y = $('#folha').open && noPreparo(id) ? $('#folha').scrollTop : 0, x = preparo0(id, ...r), f = f0 && noPreparo(id) ? f0 : null;
    if (f && f.sub === 'fenda') { fdPreparo(f); $('#folha').scrollTop = y; }
    if (f && f.sub === 'secreta') for (const h of document.querySelectorAll('#folha .prep h3')) if (h.textContent === 'Prêmio da primeira vitória') h.textContent = 'Prêmio da visita de hoje';
    return x;
  };
  tMasm = (...a) => { const h = masm0(...a), i = h.lastIndexOf('</div>'); return h.slice(0, i) + fdPortaToca() + h.slice(i); };
  placar = function (f, id, r, ps) {
    const x = placar0(f, id, r, ps), lin = document.querySelector('#folha .placar .lin');
    if (lin && r.venceu && f.modo === 'masmorra' && f.sub !== 'secreta' && !S.teste && !fdFaltaToca(S)) lin.insertAdjacentHTML('beforebegin', `<div class="bloco"><h3>Uma toca secreta abriu</h3><p>${FERAS[FASES.secreta.chefe].n} está lá dentro. Uma visita por dia.</p><button class="bt" data-a="preparo secreta">Ver a toca</button></div>`);
    return x;
  };
  /* trocar a líder na Fenda troca só as duas da frente: a linha de trás não se mexe */
  AC.lider = (...a) => { const f = FASES[naFila]; if (!f || f.sub !== 'fenda' || !noPreparo(naFila) || !acha(vagas[0]) || !acha(vagas[1])) return lider0(...a); [vagas[0], vagas[1]] = [vagas[1], vagas[0]]; preparo(naFila); };
  AC.fdTroca = i => { i = +i; if (!noPreparo(naFila) || !(i >= 0 && i < 4)) return; const j = i ^ 2;[vagas[i], vagas[j]] = [vagas[j], vagas[i]]; preparo(naFila); };
  AC.fdArruma = () => { if (!noPreparo(naFila) || !vagas.every(acha)) return; vagas = fdMelhorOrdem(S, vagas); preparo(naFila); };
  const css = document.createElement('style');
  css.textContent = `.fdL{display:grid;grid-template-columns:1fr 1fr;gap:10px}.fdG{display:grid;justify-items:center;border-radius:14px;padding:6px 4px;background:#0a1b33b3;min-width:0}.fdG:first-child{box-shadow:inset 0 0 0 2px #ffb866b3}.fdG:last-child{box-shadow:inset 0 0 0 1.5px #79c4b680}.fdG h3{margin:0;font-size:17px}.fdG>small{color:var(--fraco)}.fdG>div{display:grid;grid-template-columns:1fr 1fr;gap:4px;width:100%}.fdC{display:grid;gap:4px;min-width:0}.fdC .vaga{width:100%;min-width:0}.bt.fdB{min-height:44px;padding:4px 2px;font-size:13px;width:100%;min-width:0}.bt.fdA{width:100%;margin-top:8px}.fdV{display:grid;gap:8px}.fdV h3{margin:0}.fdV ul,.fdV ol{margin:0;padding-left:20px;display:grid;gap:6px}.fdV li .ic,.fdV li svg{vertical-align:-3px}.fdV summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700}.fdV[open] ul+ul{margin-top:8px}.fdT{display:flex;align-items:center;justify-content:center;gap:10px;text-align:left}.fdT img{width:64px;height:64px;object-fit:cover;border-radius:50%}.fdT small{display:block}`;
  document.head.append(css);
});
