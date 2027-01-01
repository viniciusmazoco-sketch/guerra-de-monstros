/* Farol das Feras: amostra do estilo novo. Mostra as famílias e luta com o mesmo motor do jogo; não mexe no progresso. */
let AM = { fam: 'campeao', time: ['nv_campeao_fogo', 'nv_dragao_agua', 'nv_bruxinha_luz'], ar: null, n: 0 };
const NOME_FAM = Object.fromEntries(Object.keys(AMOSTRA).map(k => [k, FAMILIA[k].n]));
async function amRetratos() {
  const M = await palco; for (const [fam, l] of Object.entries(AMOSTRA)) for (const id of l) if (!FERAS[id].img) FERAS[id].img = await M.retrato2d(fam, FAMILIAS[fam], FERAS[id].el);
}
function amFecha() { AM.n++; const a = AM.ar; AM.ar = null; if (a) a.fecha(); }
async function amostra() {
  folha(`<div class="corpo amostra"><div><h2>Amostra do estilo novo</h2><p>As suas 16 famílias, com as artes que você gerou. A escuridão foi feita a partir da água.</p></div>
  <div class="abas">${Object.entries(NOME_FAM).map(([k, n]) => `<button data-a="amFam ${k}" aria-pressed="${k === AM.fam}">${n}</button>`).join('')}</div><div class="amp"></div><div class="lin"><button class="bt oco" data-a="amGolpe">Ver os golpes</button><button class="bt" data-a="fichas">Fichas das 80 feras</button></div>
  <div class="amt"><p>Preparando os retratos...</p></div><div class="solta lin"><button class="bt luz" data-a="amLuta" disabled>Lutar</button></div></div>`);
  amPalco(); await amRetratos(); amTime();
}
function amTime() {
  const t = $('#folha .amt'); if (!t) return; const lv = $('#folha [data-a=amLuta]'); lv.disabled = AM.time.length !== 3; lv.textContent = AM.time.length === 3 ? 'Lutar' : `Escolha mais ${3 - AM.time.length}`;
  t.innerHTML = `<h3>Sua equipe: ${AM.time.length} de 3</h3><div class="escolha">${Object.values(AMOSTRA).flat().map(id => carta(id, { a: 'amEsc ' + id, p: AM.time.includes(id), c: AM.time.includes(id) ? 'dentro' : 'fora' })).join('')}</div>`;
}
async function amPalco() {
  amFecha(); const n = AM.n, alvo = $('#folha .amp'); if (!alvo) return; alvo.innerHTML = ''; const M = await palco; if (n !== AM.n || !alvo.isConnected) return;
  const ar = AM.ar = new M.Arena(alvo, { cena: 'jardim', modo: 'grupo' }), ids = AMOSTRA[AM.fam];
  await Promise.all(ids.map((id, i) => ar.entra({ ...FERAS[id].v, alt: FERAS[id].v.alt * (['dragao', 'cavaleiro'].includes(AM.fam) ? .68 : .84), el: FERAS[id].el }, 0, i, 5)));
}
const amOnda = (ids, lv, k) => ids.map((id, i) => criaUnidade(1, { id, lv, desp: 0, hab: [0, 0] }, { vidaX: k * (i === 1 ? 1.25 : 1), atkX: .8 }));
Object.assign(AC, {
  amostra, amFam(k) { AM.fam = k; document.querySelectorAll('#folha .abas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === 'amFam ' + k)); amPalco(); },
  amGolpe() { if (AM.ar) AM.ar.atores.forEach((a, i) => setTimeout(() => AM.ar && cPose(AM.ar, a, ['Atk1', 'Atk2', 'Cast'][(AM.g || 0) % 3]), i * 160)); AM.g = (AM.g || 0) + 1; },
  amEsc(id) { const i = AM.time.indexOf(id); if (i >= 0) AM.time.splice(i, 1); else if (AM.time.length < 3) AM.time.push(id); else return avisa('A equipe já tem três. Tire uma antes.'); const y = $('#folha').scrollTop; amTime(); $('#folha').scrollTop = y; },
  async amLuta() {
    if (L || AM.time.length !== 3) return; amFecha(); fecha(); pausaCasa(true); const s = a => a[Math.floor(Math.random() * a.length)], P = e => FAM_POR_E[e].flatMap(k => AMOSTRA[k]), c = P(4), d = P(5), b = P(3);
    await abreLuta({ nome: 'Pátio do Farol', cena: 'jardim', auto: false, vel: 1, time: AM.time.map(id => criaUnidade(0, { id, lv: 25, desp: 0, hab: [2, 2] }, {})), ondas: [amOnda([s(b), s(c), s(b)], 21, .32), amOnda([s(c), s(d), s(b)], 23, .42)],
      saiu() { amostra(); }, fim(r) { folha(`<div class="placar"><h2>${r.venceu ? 'Vitória' : 'Desta vez não deu'}</h2><p>Esta luta é só da amostra. Seu progresso não mudou.</p><div class="lin"><button class="bt luz" data-a="amLuta">Lutar de novo</button><button class="bt" data-a="amostra">Trocar a equipe</button><button class="bt oco" data-a="fecha">Voltar ao farol</button></div></div>`); } });
    if (!L && !$('#folha').open) pausaCasa(false);
  }
});
$('#folha').addEventListener('close', amFecha);

/* ---- fichas do elenco novo: status, passiva e habilidades ---- */
let fichaFam = 'campeao';
function fichas(k) {
  if (k) fichaFam = k; amFecha(); const F = FAMILIA[fichaFam];
  folha(`<div class="corpo fichas"><h2>Álbum das feras</h2><div class="prat">${Object.entries(FAMILIA).map(([k, x]) => `<button data-a="fichas ${k}" aria-pressed="${k === fichaFam}"><span class="mini1">${retrato(BESTIARIO[k][0])}</span>${x.n}</button>`).join('')}</div>
  <p>${estrelas(F.e)} ${F.tipo}. ${F.d}${F.fig ? '' : ' O desenho desta família ainda vai ser feito.'}</p>
  ${BESTIARIO[fichaFam].map(id => { const b = FERAS[id], h = HABS[id], um = (x, r) => `<div><b>${x.n}</b> <small>${r}</small><p>${x.d}</p></div>`;
    return `<section class="bloco nova"><div class="cabn">${recorte(id)}<div><h3>${b.n}</h3><p class="fraco">${b.ep}</p><p><span class="${b.el}">${ic(b.el)} ${EL[b.el]}</span>, ${PAPEL[b.papel]}</p></div></div>
    <dl class="quatro">${[['Vida', b.hp], ['Ataque', b.atk], ['Defesa', b.def], ['Veloc.', b.spd]].map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <div class="hab">${um(h.p, 'passiva')}${um(h.h1, 'básica')}${um(h.h2, `segunda, recarrega em ${h.h2.cd} turnos`)}${h.h3 ? um(h.h3, `terceira, recarrega em ${h.h3.cd} turnos`) : ''}</div><p class="fraco">${b.lore}</p></section>`; }).join('')}
  <p class="fraco">Status no nível 1, sem runas.</p><div class="solta lin"><button class="bt luz" data-a="fecha">Voltar</button></div></div>`);
  $('#folha').scrollTop = 0; const p = $('#folha .prat [aria-pressed=true]'); if (p) p.parentNode.scrollLeft = p.offsetLeft - p.parentNode.clientWidth / 2 + p.offsetWidth / 2;
}
AC.fichas = async k => { fichas(k); if (!FERAS[BESTIARIO.campeao[0]].img) { await amRetratos(); if ($('#folha .fichas')) fichas(); } };