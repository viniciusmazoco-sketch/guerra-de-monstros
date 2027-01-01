/* historia-mapa: a história da campanha. Cenas em balões na entrada de cada região e antes e depois de cada chefe, mais o diário no mapa.
   Resumo do mundo em mundo.md. Prefixo dos nomes: hm.
   Cada cena aparece uma vez. Vista ou pulada, entra em S.cenas e só volta pelo diário. Nenhuma cena abre em fase já vencida,
   em repetição ou na Escada. */

/* [quem fala, fala]. Quem fala é família_elemento; '' é narração; '~' na frente é a sombra daquela fera. De 2 a 5 falas, até 18 palavras cada */
const HM_CENAS = (() => {
  const A = 'campeao_luz', F = 'cavaleiro_fogo', N = 'cavaleiro_escuridao', V = 'cavaleiro_vento', B = 'dragao_agua', M = 'dragao_fogo';
  return {
    /* ---- mapa normal: quem apagou o farol? ---- */
    'normal-mar-e': [
      [A, 'Você veio cuidar do farol? Chegou na hora. Eu cheguei ontem, desculpe.'],
      [A, 'A chama sumiu. No escuro, cada ilha agarrou a luz que sobrava e expulsou os vizinhos.'],
      [A, 'Chamam de guerra. Para mim, é muita gente com medo, com sono e com dentes.'],
      [A, 'Os pergaminhos obedecem a você, Vigia. Neles, as feras ainda são como eram antes disso tudo.'],
      ['fada_agua', 'Se vai entrar na enseada, limpe os pés. É tudo debaixo da água, mas tem regra.']],
    'normal-mar-a': [
      [B, 'Não chegue perto. Se eu soltar a cidade, ela afunda mais um andar.'],
      [A, 'Ela já encostou no fundo, Abissauro. Faz meses.'],
      [B, 'Você diz isso porque nunca abraçou uma cidade.'],
      [B, 'Está escuro. No escuro eu não solto nada.']],
    'normal-mar-d': [
      [B, 'Soltei. Ela não afundou. Estou com o braço dormente há meses, sabia?'],
      [B, 'A chama passou por cima da água, no colo de alguém. Foi para a serra.'],
      [A, 'Para chegar à serra é preciso atravessar a mata. Ela não gosta de visita.'],
      [B, 'Levem lanche. O rei de lá cobra até o suspiro.']],
    'normal-mata-e': [
      ['panda_vento', 'Alto. Esta árvore é do nosso lado. Aquela também. Na dúvida, todas.'],
      ['fada_vento', 'Ontem você disse que a ponte era nossa.'],
      ['panda_vento', 'Ontem tinha um vaga-lume aqui. A fronteira andou com ele.'],
      [A, 'A guerra é assim, Vigia: o mapa muda toda vez que alguém acende um fósforo.']],
    'normal-mata-a': [
      [V, 'Ajoelhem-se diante da coroa. Ela está aqui em cima, podem confiar.'],
      [A, 'Você guardava a porta do farol, Verdugal. Quem lhe deu uma coroa?'],
      [V, 'Veio de presente, no escuro. Não vi a mão. Achei educado não perguntar.'],
      [V, 'E rei não devolve presente. Em guarda.']],
    'normal-mata-d': [
      [V, 'Perdi. E, vendo de perto, a coroa é de lata.'],
      ['bruxinha_vento', 'Ele cobrou imposto do vento, Vigia. O vento pagou.'],
      [V, 'Vi uma chama azulada subir a serra. Quem levava tinha chifres iguais aos meus.'],
      [A, 'Um Elmo da Vigília roubando a própria torre. Vou precisar me sentar.']],
    'normal-serra-e': [
      ['bruxinha_fogo', 'Bem-vindos à serra. Aqui ninguém briga por luz. A briga é por sombra e água fresca.'],
      ['fada_fogo', 'Tem fogo de sobra e ninguém divide! Eu sou pequena e estou furiosa!'],
      ['bruxinha_fogo', 'Magmório fechou a subida. Diz que prometeu. Não diz a quem.'],
      [A, 'Então a chama está perto. Desculpe o calor, Vigia. Não é culpa minha, mas desculpe.']],
    'normal-serra-a': [
      [M, 'Daqui não passa ninguém. Prometi a um amigo.'],
      [A, 'E se o seu amigo estiver errado?'],
      [M, 'Ele está. Mas estava tremendo quando pediu. Promessa assim pesa mais.']],
    'normal-serra-d': [
      [M, 'Chega. Cumpri até onde deu, e deu bastante.'],
      [M, 'O amigo é Fornalgor. Ele levou a chama de volta para o topo do farol.'],
      [A, 'O ladrão estava em casa o tempo todo. Que vergonha. Eu moro lá.'],
      [M, 'Ele dorme de luz acesa. Vão com jeito.']],
    'normal-topo-e': [
      [A, 'Esta porta foi aberta por dentro. Eu tinha anotado que foi o vento.'],
      ['bruxinha_escuridao', 'Li a borra do chá: vocês sobem 199 degraus e se arrependem no centésimo.'],
      ['panda_escuridao', 'Fornalgor cobriu os espelhos. Disse que tinha alguém neles. E não era ele.'],
      [A, 'Vamos subir. E, por favor, ninguém pergunte do porão.']],
    'normal-topo-a': [
      [F, 'Não cheguem perto! Se ela apagar, fica escuro. Escuro de verdade.'],
      [A, 'Lá fora já está, Fornalgor. As ilhas estão em guerra por causa disso.'],
      [F, 'A voz disse que era só por uma noite. Depois, que era só por mais uma.'],
      [A, 'Que voz?'],
      [F, 'A do espelho. E eu não vou ficar no escuro com ela!']],
    'normal-topo-d': [
      [F, 'Eu só não queria ficar no escuro. Fiquei com a luz, e o escuro foi para todos.'],
      ['', 'Vocês põem a chama de volta juntos. O farol acende, e as ilhas respondem uma por uma.'],
      [F, 'Posso ficar perto da lâmpada? Prometo não abraçar de novo.'],
      [A, 'Pode. A guerra acabou, Vigia. Cheguei cedo para a festa, desculpe.']],

    /* ---- mapa difícil: o que o farol fazia com o escuro? ---- */
    'dificil-mar-e': [
      ['campeao_agua', 'Poli a lente hoje cedo. Ela nunca brilhou tanto. E as sombras nunca foram tão compridas.'],
      ['bruxinha_agua', 'Ontem minha sombra fez chá sozinha. Saiu frio, amargo, e ela me chamou de impostora.'],
      [A, 'As ilhas voltaram a brigar, e ninguém se lembra de ter começado.'],
      [A, 'Luz forte faz sombra forte, Vigia. Parece que elas cansaram de ficar deitadas.']],
    'dificil-mar-a': [
      ['~' + B, 'Ele abraça. Eu aperto. É quase a mesma coisa.'],
      [A, 'Vigia, esse não é o Abissauro. Olhe para o chão: quem está deitado é o dono.'],
      ['~' + B, 'Cem anos embaixo dele. Agora é a minha vez de bocejar.']],
    'dificil-mar-d': [
      [B, 'Sonhei que eu era plano. Foi horrível. Mas lembrei de uma coisa.'],
      [B, 'O sino da praça tocou antes de o farol apagar. Alguém já sabia.'],
      [A, 'A corda daquele sino passa pelo porão do farol.'],
      [B, 'O farol tem porão?'],
      [A, 'Eu não disse nada. Desculpe.']],
    'dificil-mata-e': [
      ['ninja_vento', 'Segui um vulto a noite inteira. Era eu. Sem mim.'],
      ['panda_vento', 'As sombras marcaram fronteira em tudo. Até na minha marmita.'],
      ['ninja_vento', 'Elas obedecem a alguém. Param, escutam o chão e seguem.'],
      [A, 'Escutam o chão. Claro que escutam.']],
    'dificil-mata-a': [
      ['~' + V, 'O rei verdadeiro sou eu. A coroa foi feita para a minha cabeça.'],
      [A, 'Feita por quem?'],
      ['~' + V, 'Por quem tem um trono e ninguém para ver. Ele coroa os outros e assiste.']],
    'dificil-mata-d': [
      [V, 'Ganhei a coroa para dividir a mata. Deu certo: eu era um péssimo rei.'],
      [V, 'Uma pergunta, Alvorino. Quantos somos nos Elmos da Vigília?'],
      [A, 'Quatro.'],
      [V, 'Somos cinco. Todo mundo para de contar no quatro. Por quê?'],
      [A, 'Na serra eu conto. Aqui até a árvore escuta.']],
    'dificil-serra-e': [
      [A, 'Vou contar. O escuro que o farol tirava das ilhas precisava ir para algum lugar.'],
      [A, 'Ia para o porão. Pusemos um cavaleiro lá, para segurar. Era só por uma noite.'],
      ['campeao_fogo', 'Foram cem anos. Eu levava o jantar. Depois me esqueci também.'],
      [A, 'Demos um trono a ele, para compensar. Não demos uma janela.']],
    'dificil-serra-a': [
      ['~' + M, 'Eu também prometi a um amigo. O meu mora no porão.'],
      [A, 'O que ele quer?'],
      ['~' + M, 'Que todos saibam como é. Só por uma noite. Depois, só por mais uma.']],
    'dificil-serra-d': [
      [M, 'Naquela noite subiram dois: Fornalgor e alguém sem sombra. Achei falta de educação comentar.'],
      [F, 'Era a voz do espelho. Vou lá falar com ele. Já não tenho medo. Quase.'],
      [A, 'Fornalgor, espere!'],
      [M, 'Ele não espera. Nem com promessa.']],
    'dificil-topo-e': [
      ['ninja_luz', 'Fornalgor desceu ao porão com uma vela. Voltou sem a vela e sem dizer oi.'],
      ['bruxinha_luz', 'Os espelhos estão descobertos. Em todos aparece o mesmo trono. Vazio.'],
      [A, 'O nome dele é Noctelmo. Ninguém diz há cem anos. Eu devia ter dito antes.'],
      ['ninja_luz', 'A porta está aberta, Vigia. Acho que ele espera visita.']],
    'dificil-topo-a': [
      ['~' + N, 'Então é você quem cuida da luz agora. Cem anos, e é a primeira visita.'],
      ['~' + N, 'Peguei emprestada a armadura do seu amigo. Por dentro, todo elmo é escuro.'],
      [A, 'A culpa foi nossa, Noctelmo. Deixe o Fornalgor fora disso.'],
      ['~' + N, 'Apaguei a luz por uma noite, e vocês fizeram uma guerra. Eu só assisti.'],
      ['~' + N, 'Vença, e eu devolvo o elmo. Ninguém nunca me trouxe nem uma cadeira.']],
    'dificil-topo-d': [
      [F, 'Voltei. Estava escuro, mas ele ficou conversando comigo. Nem tive tanto medo.'],
      [A, 'Noctelmo, o Pacto da Luz esqueceu você. Desta vez, escrevemos direito.'],
      [N, 'Escreva: uma noite por ano, o farol descansa. A vigília é minha, do lado de fora.'],
      ['', 'As sombras voltam a se deitar. Verdugal conta os Elmos da Vigília em voz alta: cinco.'],
      [N, 'Obrigado pela cadeira, Vigia. O trono pode virar lenha.']]
  };
})();
/* o que mudou em cada região depois do chefe; aparece no diário */
const HM_MUDA = {
  'normal-mar': 'A enseada largou as armas. Abissauro vigia a cidade de longe, com um braço só.',
  'normal-mata': 'As fronteiras da mata sumiram. Verdugal voltou a ser guarda e dorme melhor.',
  'normal-serra': 'A subida está aberta. Magmório cumprimenta quem passa, um por um.',
  'normal-topo': 'O farol acendeu. Fornalgor luta ao seu lado e cuida da lâmpada. De longe.',
  'dificil-mar': 'A sombra de Abissauro voltou para o chão. Pista: o farol tem porão.',
  'dificil-mata': 'A mata tem uma sombra por árvore outra vez. Pista: falta um Elmo da Vigília na conta.',
  'dificil-serra': 'Alvorino contou a verdade: todo o escuro das ilhas ia para o porão, com um guarda esquecido.',
  'dificil-topo': 'Noctelmo saiu do porão. Uma noite por ano o farol descansa, e a vigília é dele.'
};
/* a folha que já abre depois da última fase do mapa normal: aqui, só o que vem depois da cena */
HISTORIA_FIM.splice(0, HISTORIA_FIM.length,
  'As ilhas baixam as armas. Abissauro boceja, Verdugal devolve a coroa de lata e Magmório deixa alguém passar.',
  'Fornalgor agora luta ao seu lado.',
  'O farol nunca brilhou tão forte. Lá embaixo, as sombras estão compridas demais. O mapa difícil abriu.');

/* ---------- o que já foi visto ---------- */
/* S.cenas: { 'normal-mar-e': 1 }. Registro antigo não tem o campo: as cenas passadas ficam no diário, sem interromper ninguém */
{
  const limpa = limpaRegistro;
  limpaRegistro = function (o, teste = false) { const r = limpa(o, teste); if (r) r.cenas = pzMapa(o.cenas, Object.keys(HM_CENAS), 1); return r; };
}
const hmVista = c => !!(S.cenas && S.cenas[c]);
const hmIlha = c => { const [d, i, q] = c.split('-'), a = ILHAS.findIndex(x => x.id === i); return { d, q, a, il: ILHAS[a] }; };
/* dá para reler: já viu, ou já passou daquele ponto do mapa */
const hmAberta = c => { const { d, q, a } = hmIlha(c); return hmVista(c) || !!S.teste || (S.mapa[d] || 0) >= a * 6 + (q === 'e' ? 1 : 6); };
/* a cena desta fase, se ainda não foi vista. q: 'e' entrada da região, 'a' antes do chefe, 'd' depois do chefe */
function hmDaFase(id, q) {
  const f = faseDe(id); if (!f || f.modo !== 'mapa' || f.k % 6 !== (q === 'e' ? 0 : 5)) return null;
  const c = `${f.sub}-${ILHAS[Math.floor(f.k / 6)].id}-${q}`; return HM_CENAS[c] && !hmVista(c) ? c : null;
}

/* ---------- a cena ---------- */
const hmTela = document.createElement('dialog'); hmTela.id = 'hmCena'; hmTela.setAttribute('aria-label', 'História'); document.body.append(hmTela);
let hmAgora = null;
const HM_PARTE = { e: 'Chegada', a: 'Antes do chefe', d: 'Depois do chefe' };
function hmBalao([quem, t], i, l) {
  if (!quem) return `<p class="hmNarra">${t}</p>`;
  const sombra = quem[0] === '~', id = 'nv_' + quem.replace('~', ''), voz = l.find(x => x[0])[0];
  const nome = (sombra && !quem.includes('escuridao') ? 'Sombra de ' : '') + FERAS[id].n;
  return `<div class="hmFala ${quem === voz ? '' : 'dir'} ${sombra ? 'sombra' : ''}"><span class="hmRosto ${FERAS[id].el}">${retrato(id)}</span><div class="hmTxt"><b>${nome}</b><p>${t}</p></div></div>`;
}
/* mostra uma cena e termina quando a pessoa chega ao fim ou pula. reler: aberta pelo diário */
function hmMostra(c, reler) {
  if (hmAgora || !HM_CENAS[c]) return Promise.resolve();
  const { il, q, d } = hmIlha(c), l = HM_CENAS[c];
  hmTela.innerHTML = `<img class="hmFundo" src="img/bg_${il.cena}.jpg" alt=""><div class="hmCab"><div><small>${d === 'dificil' ? 'Mapa difícil. ' : ''}${HM_PARTE[q]}</small><h2>${il.n}</h2></div><button class="bt oco" data-hm="pula">${reler ? 'Fechar' : 'Pular'}</button></div><div class="hmFalas" aria-live="polite"></div><div class="hmPe"><button class="bt luz" data-hm="segue"></button></div>`;
  return new Promise(ok => {
    hmAgora = { c, l, n: 0, desde: performance.now(), fim: reler ? 'Voltar ao diário' : q === 'a' ? 'Lutar' : 'Continuar', ok };
    hmTela.showModal(); hmSegue(); hmTela.querySelector('[data-hm=segue]').focus();
  });
}
function hmSegue() {
  const h = hmAgora; if (!h) return; if (h.n >= h.l.length) return hmFecha();
  const p = hmTela.querySelector('.hmFalas'); p.insertAdjacentHTML('beforeend', hmBalao(h.l[h.n], h.n, h.l)); h.n++; p.scrollTop = p.scrollHeight;
  hmTela.querySelector('[data-hm=segue]').textContent = h.n < h.l.length ? 'Próxima' : h.fim;
}
function hmFecha() {
  const h = hmAgora; if (!h) return; hmAgora = null; if (hmTela.open) hmTela.close();
  if (!hmVista(h.c)) { S.cenas = { ...S.cenas, [h.c]: 1 }; salva(); }
  h.ok();
}
/* tocar em qualquer lugar passa a fala. O segundo toque de um toque duplo no botão Lutar não conta */
hmTela.addEventListener('click', e => {
  if (!hmAgora || (e.isTrusted && performance.now() - hmAgora.desde < 400)) return;
  const b = e.target.closest('[data-hm]'); som('toque'); if (b && b.dataset.hm === 'pula') hmFecha(); else hmSegue();
});
hmTela.addEventListener('cancel', e => { e.preventDefault(); hmFecha(); });
hmTela.addEventListener('close', hmFecha);

/* ---------- o diário ---------- */
const hmNovas = () => Object.keys(HM_CENAS).filter(c => hmAberta(c) && !hmVista(c)).length;
function hmDiario() {
  const um = (d, il) => {
    const chefe = FERAS[FASES[il[d][5]].chefe].n, fim = S.teste || (S.mapa[d] || 0) >= ILHAS.indexOf(il) * 6 + 6;
    return `<section class="bloco hmCap"><h3>${il.n}</h3>${fim ? `<p>${HM_MUDA[d + '-' + il.id]}</p>` : ''}<div class="hmLinhas">${['e', 'a', 'd'].map(q => {
      const c = `${d}-${il.id}-${q}`, ok = hmAberta(c), nome = { e: 'Chegada', a: 'Antes de ' + chefe, d: 'Depois de ' + chefe }[q];
      return `<button data-a="hmReler ${c}" ${ok ? '' : 'disabled'}>${ic(ok ? 'album' : 'cadeado')}<span>${ok ? nome : 'Ainda não aconteceu'}</span>${ok && !hmVista(c) ? '<em>Não lida</em>' : ''}</button>`; }).join('')}</div></section>`;
  };
  const D = S.teste || S.mapa.normal >= 24;
  folha(`<div class="corpo hmLivro"><h2>Diário do farol</h2><p>Uma noite a chama sumiu. No escuro, cada povo agarrou a luz que tinha perto, e começou a guerra dos monstros. Você, Vigia, cuida do farol e pode acabar com ela.</p>
  <h3 class="hmParte">Mapa normal: a chama roubada</h3>${ILHAS.map(il => um('normal', il)).join('')}
  <h3 class="hmParte">Mapa difícil: o porão do farol</h3>${D ? ILHAS.map(il => um('dificil', il)).join('') : `<p class="cadeado">${ic('cadeado')} Vença o mapa normal inteiro.</p>`}
  <div class="lin"><button class="bt luz" data-a="fecha">Fechar</button></div></div>`);
}
async function hmReler(c) {
  if (!HM_CENAS[c] || !hmAberta(c)) return; const y = $('#folha').scrollTop; await hmMostra(c, true);
  if ($('#folha .hmLivro')) { hmDiario(); $('#folha').scrollTop = y; const b = $(`#folha [data-a="hmReler ${c}"]`); if (b) b.focus({ preventScroll: true }); }
}

/* ---------- ligação com o jogo ---------- */
/* principal.js carrega depois deste arquivo: as ações são embrulhadas quando tudo já existe */
document.addEventListener('DOMContentLoaded', () => {
  const livre = () => !L && !C && !subida && !hmAgora;
  const preparo0 = preparo, lutar0 = lutar, fim0 = fimLuta, mapa0 = tMapa, voltar0 = voltar;
  preparo = function (id) {
    const c = livre() && !faltaFase(S, id) && !venceu(S, id) && hmDaFase(id, 'e');
    if (c) hmMostra(c).then(() => preparo0(id)); else return preparo0(id);
  };
  lutar = async function (id) {
    if (hmAgora) return;
    const c = livre() && !faltaFase(S, id) && !venceu(S, id) && hmDaFase(id, 'a');
    if (c && (noPreparo(id) ? vagas : S.time).some(acha) && temEnergia(S, id)) await hmMostra(c);
    return lutar0(id);
  };
  fimLuta = async function (id, r, g) {
    const c = r.venceu && g && g.nova && hmDaFase(id, 'd'); if (c) await hmMostra(c);
    return fim0(id, r, g);
  };
  /* o botão entra na linha de Normal e Difícil; se ela mudar de formato, entra logo acima das ilhas */
  tMapa = function () {
    const h = mapa0(), n = hmNovas(), b = `<button class="hmBt" data-a="hmDiario">${ic('album')}Diário${n ? cta(n, 'cenas não lidas') : ''}</button>`, x = '</div></div><div class="mapa">';
    return aba !== 'mapa' ? h : h.includes(x) ? h.replace(x, () => b + x) : h.replace('<div class="mapa">', m => `<div class="abas pq">${b}</div>` + m);
  };
  voltar = function () { if (hmAgora) { hmFecha(); return true; } return voltar0(); };
  Object.assign(AC, { preparo, lutar, hmDiario, hmReler });
  if (tela === 'mapa') desenha();
});

{
  const e = document.createElement('style'); e.textContent = `
#hmCena{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;background:#061022;color:var(--ink);overflow:hidden;-webkit-mask:none;mask:none}
#hmCena[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto;justify-items:center}
#hmCena>*{position:relative;width:min(620px,100%);box-sizing:border-box}
#hmCena>.hmFundo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.42}
.hmCab{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:18px 16px 10px}
.hmCab h2{margin:0;font-size:28px;line-height:1.05;color:#fff4dd;text-shadow:0 2px 6px #061022}
.hmCab small{font-size:15px;color:var(--espuma);text-shadow:0 1px 4px #061022}
.hmCab .bt{flex:none;min-height:44px;font-size:17px}
.hmFalas{display:flex;flex-direction:column;gap:14px;overflow-y:auto;padding:8px 16px 16px}
.hmFalas>:first-child{margin-top:auto}
.hmFala{display:flex;gap:12px;align-items:flex-end;padding-right:20px;animation:hmVem .25s ease-out}
.hmFala.dir{flex-direction:row-reverse;padding:0 0 0 20px}
.hmRosto{flex:none;width:72px;height:72px;border-radius:50%;overflow:hidden;background:#12304c;box-shadow:0 0 0 3px var(--hmc,#79c4b6),0 5px 12px #0009}
.hmRosto.fogo{--hmc:var(--c-fogo)}.hmRosto.agua{--hmc:var(--c-agua)}.hmRosto.vento{--hmc:var(--c-vento)}.hmRosto.luz{--hmc:var(--c-luz)}.hmRosto.escuridao{--hmc:var(--c-escuridao)}
.hmRosto img{width:100%;height:100%;object-fit:cover;display:block}
.hmTxt{flex:1;min-width:0;padding:10px 14px 12px;border-radius:18px 18px 18px 4px;background:#fbf4e4;color:#1b2b3c;box-shadow:0 5px 14px #0007}
.hmFala.dir .hmTxt{border-radius:18px 18px 4px 18px;background:#dcecf0}
.hmTxt b{font-size:15px;color:#7a3413}.hmTxt p{margin:2px 0 0;max-width:none;font-size:18px;line-height:1.28;color:inherit}
.hmFala.sombra .hmRosto{--hmc:#9a5cf0}.hmFala.sombra .hmRosto img{filter:grayscale(1) brightness(.5) contrast(1.25)}
.hmFala.sombra .hmTxt{background:#1d1533;color:#efe6ff}.hmFala.sombra .hmTxt b{color:#cfb0ff}
.hmNarra{max-width:none;margin:0;padding:10px 14px;text-align:center;font-size:18px;line-height:1.3;border-radius:14px;background:#061022c7;color:var(--luz2);animation:hmVem .25s ease-out}
.hmPe{padding:8px 16px max(18px,env(safe-area-inset-bottom))}.hmPe .bt{width:100%}
@keyframes hmVem{from{opacity:0;transform:translateY(10px)}}
@media (prefers-reduced-motion:reduce){.hmFala,.hmNarra{animation:none}}
.fixo .abas.pq .hmBt{display:inline-flex;align-items:center;gap:6px;position:relative}.hmBt svg.i{width:20px;height:20px}
.hmParte{margin-top:8px}.hmCap p{max-width:none}
.hmLinhas{display:grid;gap:6px;margin-top:8px}
.hmLinhas button{display:flex;align-items:center;gap:10px;min-height:46px;padding:6px 12px;border:0;border-radius:12px;background:#0a1f3bcc;box-shadow:inset 0 0 0 1.5px #79c4b659;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
.hmLinhas button:disabled{opacity:.55;cursor:default}.hmLinhas svg.i{flex:none;width:22px;height:22px}.hmLinhas span{flex:1}
.hmLinhas em{font-style:normal;font-size:14px;color:var(--luz)}`; document.head.append(e);
}
