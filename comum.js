/* Farol das Feras: peças usadas por todas as telas (ícones, retratos, cores). */

const $ = s => document.querySelector(s);
const ic = (n, c = '') => `<svg class="i i-${n} ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const espera = ms => new Promise(r => setTimeout(r, ms));
const milhar = n => Math.round(n).toLocaleString('pt-BR');
const pct = x => (x * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
const palco = import('./arena3d.js');
/* som é enfeite: sem som.js, o jogo segue calado */
const som = (n, ...a) => { const s = globalThis.SOM; if (s && s[n]) s[n](...a); };
/* pergunta antes do que não tem volta. o: { t: título, d: texto, sim, nao, vai: o sim é o botão principal }. Devolve true só no sim */
function certeza({ t, d = '', sim = 'Sim', nao = 'Voltar', vai = 0 }) {
  const q = $('#certeza'); if (q.vai) q.vai(false);
  q.innerHTML = `<div class="corpo"><h2>${t}</h2>${d}<div class="lin duas"><button class="bt ${vai ? 'oco' : 'luz'}" data-q="0">${nao}</button><button class="bt ${vai ? 'luz' : 'perigo'}" data-q="1">${sim}</button></div></div>`;
  q.desde = performance.now(); q.showModal(); return new Promise(ok => { q.vai = r => { q.vai = null; if (q.open) q.close(); ok(r); }; });
}
$('#certeza').addEventListener('click', e => { const q = $('#certeza'), b = e.target.closest('[data-q]'); /* o segundo toque de um toque duplo não responde à pergunta que acabou de abrir */
  if (e.isTrusted && performance.now() - q.desde < 400) return; if (q.vai && (b || e.target === q)) { som('toque'); q.vai(!!b && b.dataset.q === '1'); } });
$('#certeza').addEventListener('cancel', e => { e.preventDefault(); const q = $('#certeza'); if (q.vai) q.vai(false); });
/* listas longas crescem a pedido, e dizem quanto falta */
const limite = { runas: 120, feras: 120, banco: 60, encaixe: 60, mat: 40 };
const maisBt = (k, tot) => tot > limite[k] ? `<div class="lin"><button class="bt oco" data-a="mais ${k}">Mostrar mais. ${tot - limite[k] > 1 ? `Faltam ${tot - limite[k]}` : 'Falta 1'}</button></div>` : '';

const EL = { fogo: 'Fogo', agua: 'Água', vento: 'Vento', luz: 'Luz', escuridao: 'Escuridão' };
const PAPEL = { ataque: 'Ataque', defesa: 'Defesa', suporte: 'Suporte', controle: 'Controle' };
const RAR = [['Comum', '#b9b2ac'], ['Mágica', '#6fcf5a'], ['Rara', '#4aa8ff'], ['Heroica', '#b565ff'], ['Lendária', '#ff9a2e']];
const COR_PERG = { mistico: '#ff8a4a', fogo: '#ff5a26', agua: '#2f9bff', vento: '#59c94a', luzesc: '#c79bff', total: '#ffd23e', estrelado: '#ffb84a' };
const PERG = Object.fromEntries(Object.entries(PERGAMINHOS).map(([k, p]) => [k, [p.n, COR_PERG[k]]]));

/* efeitos: nome, se é ruim, desenho 24x24. EFC: palavras curtas usadas na batalha */
const EFX = new Proxy({
  ataque: ['Ataque maior', 0, 'M12 2l4 5h-2.500v8h-3V7H8zM7 17h10v2H7zM11 19h2v3h-2z'],
  defesa: ['Defesa maior', 0, 'M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z'],
  pressa: ['Mais veloz', 0, 'M3 5l8 7-8 7zM12 5l8 7-8 7z'],
  escudo: ['Escudo', 0, 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3.500a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM12 8a4 4 0 0 0-4 4h2a2 2 0 0 1 2-2z'],
  regenera: ['Regenera', 0, 'M9.500 3h5v6.500H21v5h-6.500V21h-5v-6.500H3v-5h6.500z'],
  imune: ['Imune', 0, 'M12 2l3 6.700 7.300.8-5.400 4.900 1.500 7.100L12 17.900l-6.400 3.600 1.500-7.100L1.700 9.500l7.300-.8z'],
  contra: ['Contra-ataca', 0, 'M4 4h7v3H7v6h8V9l6 5.500-6 5.500v-4H4z'],
  queima: ['Queimadura', 1, 'M12.500 1.500c1 4-1.200 5.600-3 8C8 11.500 6.500 13 6.500 16a5.800 5.800 0 0 0 11.500.5c.2-3-1.300-4.600-2.200-6.500-.6 1.300-1.200 2-2.200 2.500.8-4-.2-8.500-1.100-11z'],
  quebra: ['Defesa quebrada', 1, 'M11 2.400L4 5v6c0 4.500 3 8.500 6.500 10.500L9 15l3-3-2-4zM14 2.800l-1 5 2.500 4-3.500 3.500 1.500 6C17.500 19 20 15.500 20 11V5z'],
  fraco: ['Ataque menor', 1, 'M10.500 3h3v8H16l-4 5-4-5h2.500zM7 18h10v2H7z'],
  lento: ['Mais lento', 1, 'M21 5l-8 7 8 7zM12 5l-8 7 8 7z'],
  gelo: ['Congelado', 1, 'M11 2h2v5l3-2 1 1.700L13.900 9 13 10.300l5.200-3 1-3.300 1.900.6-.8 2.700 2.700.8-.6 1.900-3.400-.9L14 12l5 2.900 3.400-.9.6 1.900-2.700.8.8 2.700-1.900.6-1-3.300-5.200-3L13 22h-2v-8.300l-5.200 3-1 3.300-1.900-.6.8-2.700-2.700-.8.6-1.900 3.400.9L10 12 5 9.100l-3.400.9L1 8.100l2.700-.8L2.900 4.600 4.800 4l1 3.300 5.200 3z'],
  atordoa: ['Atordoado', 1, 'M12 3a9 9 0 1 0 9 9h-3a6 6 0 1 1-6-6 4 4 0 0 1 0 8 2 2 0 0 1 0-4v-2.500a4.500 4.500 0 0 0 0 9 6.500 6.500 0 0 0 0-13z'],
  sono: ['Dormindo', 1, 'M13 2a10 10 0 1 0 9 13A8 8 0 0 1 13 2zM15 3h6v2l-3.500 4H21v2h-6V9l3.500-4H15z'],
  semcura: ['Sem cura', 1, 'M9.500 3h5v6.500H21v5h-3.500l-8-8zM3 9.500h3l11 11L15.500 22l-1-1h-5v-6.500H3zM4 2l18 18-1.500 1.500L2.500 3.500z'],
  veneno: ['Veneno', 1, 'M12 1.500c4 5.500 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7.500 7-13zM9.500 11.500a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM14.500 11.500a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM9.500 17.200h5v1.500h-5z'],
  provoca: ['Provocado', 1, 'M3 4h18v12h-8l-5 5v-5H3zM11 6h2v5.500h-2zM11 12.500h2v2h-2z'],
  invencivel: ['Invencível', 0, 'M12 1l3 5 6-2-2 6 4 3-5 3 1 6-5-2-2 3-2-3-5 2 1-6-5-3 4-3-2-6 6 2zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'],
  casca: ['Casca', 0, 'M12 1l9.500 5.500v11L12 23l-9.500-5.500v-11zM12 5L6 8.500v7L12 19l6-3.500v-7zM12 8.500l3 1.700v3.600l-3 1.700-3-1.700v-3.600z'],
  esquece: ['Esquecido', 1, 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8 8.500l1.500-1.500L12 9.500 14.500 7 16 8.500 13.500 11 16 13.500 14.500 15 12 12.500 9.500 15 8 13.500 10.500 11zM8 17h8v1.500H8z'],
  marca: ['Marcado', 1, 'M11 1h2v3.100A8 8 0 0 1 19.900 11H23v2h-3.100a8 8 0 0 1-6.900 6.900V23h-2v-3.100A8 8 0 0 1 4.100 13H1v-2h3.100A8 8 0 0 1 11 4.100zM12 6.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11zm0 3.500a2 2 0 1 1 0 4 2 2 0 0 1 0-4z']
}, { get: (o, k) => o[k] || (typeof k === 'string' ? (e => [e ? e.n : 'Efeito', e && e.bom ? 0 : 1, 'M12 3l9 9-9 9-9-9z'])(typeof EFEITOS === 'object' && EFEITOS[k]) : undefined) }); // efeito sem desenho aqui: nome do motor e desenho neutro
const EFC = { ataque: '+ Ataque', defesa: '+ Defesa', pressa: '+ Velocidade', fraco: '− Ataque', quebra: '− Defesa', lento: '− Velocidade' };
const efInfo = k => EFX[k];
const efCurto = k => EFC[k] || efInfo(k)[0];
const efChip = (k, ch) => `<span class="chip ${efInfo(k)[1] ? 'ruim' : 'bom'}">${efIcone(k)}${ch < 1 ? Math.round(ch * 100) + '% ' : ''}${efCurto(k)}</span>`;
const efIcone = k => { const e = efInfo(k); return `<svg class="ef e-${k} ${e[1] ? 'mal' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${e[2]}"/></svg>`; };

/* os retratos saem das artes das famílias, recortados ao abrir o jogo; quem já está na tela é trocado na hora */
const VAZIO = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const retrato = id => FERAS[id].img ? `<img src="${FERAS[id].img}" alt="" decoding="async">` : `<img src="${VAZIO}" data-f="${id}" alt="">`;
/* a figura inteira, sem fundo. Quem não tem recorte mostra o retrato */
const recorte = (id, c = '') => { const b = FERAS[id]; return b.fam ? `<img class="${c}" src="img/f/${b.fam}_${b.el}.webp" alt="" decoding="async">` : retrato(id).replace('<img ', `<img class="ret ${c}" `); };
/* uma tela que acabou de nascer não recebe o segundo toque de um toque duplo */
let travaAte = 0; const travaToque = (ms = 450) => { travaAte = performance.now() + ms; };
/* dicas das primeiras lutas: cada uma aparece uma vez, sem travar o jogo, e dá para dispensar todas */
/* a versão de teste guarda tudo com outro nome (ver CHAVES em principal.js); as dicas são lidas só depois disso */
let DICAS = {};
const leDicas = () => { try { DICAS = JSON.parse(localStorage.getItem(CHAVES.dicas)) || {}; } catch { } };
const guardaDicas = () => { try { localStorage.setItem(CHAVES.dicas, JSON.stringify(DICAS)); } catch { } };
function tiraDica() { document.querySelectorAll('.dica').forEach(d => d.remove()); }
function dica(id, txt, alvo, antes, estilo = '') {
  if (!alvo || DICAS.off || DICAS[id] || S.teste || S.mapa.normal > 5) return false; tiraDica();
  const d = document.createElement('div'); d.className = 'dica'; d.dataset.d = id; d.style.cssText = estilo; d.setAttribute('role', 'note');
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) txt = txt.replace('Segure o dedo em', 'Segure o clique em').replace(/Toque/g, 'Clique').replace(/toque/g, 'clique');
  d.innerHTML = `<p>${txt}</p><div><button class="liga" data-a="dicaFim">Pular dicas</button><button class="bt luz" data-a="dicaOk ${id}">Entendi</button></div>`;
  if (antes) alvo.before(d); else alvo.append(d); return true;
}
const vistaDica = () => { const d = document.querySelector('.dica'); if (d) { DICAS[d.dataset.d] = 1; guardaDicas(); d.remove(); } };
const ACD = { dicaOk: vistaDica, dicaFim() { DICAS.off = 1; guardaDicas(); tiraDica(); } };
async function fazRetratos(M) {
  for (const [fam, l] of Object.entries(AMOSTRA)) for (const id of l) if (!FERAS[id].img) {
    try { FERAS[id].img = await M.retrato2d(fam, FAMILIAS[fam], FERAS[id].el); } catch (e) { console.error(e); continue; }
    document.querySelectorAll(`img[data-f="${id}"]`).forEach(i => { i.src = FERAS[id].img; i.removeAttribute("data-f"); });
    await new Promise(r => setTimeout(r));
  }
}
const estrelas = n => `<span class="est e${n}" role="img" aria-label="${n} ${n > 1 ? 'estrelas' : 'estrela'}">${ic('estrela').repeat(n)}</span>`;
/* fera desperta: sol de latão no alto da carta, moldura dupla e brilho que sobe do pé */
const COROA = `<svg class="coroa" viewBox="0 0 60 30" role="img" aria-label="Desperta"><path class="r" d="M30 28L4 6 12 20 0 16 14 26ZM30 28L56 6 48 20 60 16 46 26ZM30 28L16 1 22 14 14 10 26 24ZM30 28L44 1 38 14 46 10 34 24ZM30 26L25 6 30 0 35 6Z"/><path class="s" d="M19 30a11 11 0 0 1 22 0z"/></svg>`;
/* o: { a: ação, sub, marca, lv, c: classe, p: marcado, oculta, est: estrelas de agora, trava }. A moldura segue as estrelas de nascença */
function carta(id, o = {}) {
  const b = FERAS[id], tag = o.a ? 'button' : 'div';
  return `<${tag} class="carta e${b.e} ${o.desp ? 'desp d-' + b.el : ''} ${o.c || ''}" ${o.a ? `data-a="${o.a}"` : ''} ${o.p !== undefined ? `aria-pressed="${!!o.p}"` : ''}>${retrato(id)}
  ${o.desp ? COROA : ''}<span class="el ${b.el}" title="${EL[b.el]}">${ic(b.el)}</span>${o.marca ? `<span class="marca2">${o.marca}</span>` : ''}
  ${o.trava ? `<span class="cad1" title="Travada">${ic('cadeado')}</span>` : ''}<span class="pe">${estrelas(o.est || b.e)}${o.oculta ? 'Não encontrada' : b.n}${o.sub ? `<small>${o.sub}</small>` : ''}</span></${tag}>`;
}
/* desenhos dos conjuntos de runa, também gravados na runa 3D */
const GLIFO_BASE = ['M5 3l3 18-2 .5L3 4zM11 2l3 19-2 .5L9 3zM17 3l3 18-2 .5L15 4z', 'M3 4l9 8-9 8zM12 4l9 8-9 8z', 'M13 1L4 14h6l-1 9 10-14h-6z', 'M12 2c3.500 5 6.500 8.400 6.500 12.500a6.500 6.500 0 0 1-13 0C5.500 10.400 8.500 7 12 2z',
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 3.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z', 'M12 1l3 9 8 2-8 2-3 9-3-9-8-2 8-2z', 'M12 21C5 16 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 8-10 13z', 'M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5zM12 6v11c2.500-1.500 4-3.700 4-6V7.500z',
  'M2 12c5-8 15-8 20 0-5 8-15 8-20 0zm10-4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', EFX.marca[2], 'M16 2a10 10 0 1 0 6 14A8 8 0 0 1 16 2z', 'M12 3C5 3 2 10 2 15l10 6 10-6C22 10 19 3 12 3zm-1.200 3v11L6 14c0-3 1.500-7 4.800-8zm2.400 0c3.300 1 4.800 5 4.800 8l-4.800 3z', 'M12 1l3 8 8-3-3 8 3 6-7-1-4 4-4-4-7 1 3-6-3-8 8 3z', EFX.imune[2]];
const glifo = k => GLIFO_BASE[Math.max(0, Object.keys(CONJUNTOS).indexOf(k)) % GLIFO_BASE.length];
/* ícone de runa: hexágono na cor da raridade, com o desenho do conjunto */
const runaIcone = r => `<span class="runa" style="--r:${RAR[r.r][1]}"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="h1" d="M24 2l19 11v22L24 46 5 35V13z"/><path class="h2" d="M24 8l14 8v16l-14 8-14-8V16z"/><g transform="translate(13.500 13) scale(.875)"><path class="gl" fill-rule="evenodd" d="${glifo(r.k)}"/></g></svg>${r.n ? `<b>+${r.n}</b>` : ''}<i>${r.s}</i></span>`;
const arteIcone = a => `<span class="runa arte" style="--r:${RAR[a.r][1]}">${ic(a.t)}${a.n ? `<b>+${a.n}</b>` : ''}</span>`;
