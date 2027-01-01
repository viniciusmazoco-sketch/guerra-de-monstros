/* masmorras-chefes: o que cada dono de masmorra faz, por faixa de andar, e a força de cada andar que mudou.
   Só usa efeitos, passivas e golpes anunciados que combate.js já tem. A Fenda não entra aqui.
   Poço: pune o acúmulo de ataques. Gruta: casca que só golpes quebram, e mexe na barra de turno.
   Forja: limpa efeitos ruins (Voto de Proteção, a habilidade 2 dele) e solta sopro pela vida máxima. Pedreira: Eclipse, apaga passivas e atrasa. */
const MC_PAS = {
  paciencia: v => ({ n: 'Paciência Curta', g: 'aoSerAtacado', para: 'si', barra: v, d: `Cada vez que é atacado, ganha ${Math.round(v * 100)}% da barra de turno. Poucos ataques fortes são melhores que muitos fracos.` }),
  casca: (n, ch) => ({ n: 'Casca de Eco', g: 'turno', para: 'si', se: { vida: '>0.3' }, ch, ef: [{ k: 'casca', t: n, ch: 1, em: 'si' }], d: `No começo do próprio turno, enquanto a vida estiver acima de 30%, tem ${Math.round(ch * 100)}% de chance de criar uma casca de ${n} camadas. Com ela, só sofre 20% do dano, e cada golpe quebra uma camada.` }),
  atraso: v => ({ n: 'Eco Atrasado', g: 'turno', para: 'inimigos', barra: -v, d: `No começo do próprio turno, tenta tirar ${Math.round(v * 100)}% da barra de turno de cada inimigo. Resistência ajuda a evitar.` })
};
const mcSopro = (n, m, hp) => pzGolpe('Sopro da Fornalha', 'efeitos', n, { m, esc: { hp }, fx: 'explosao' }, `Jogue ${n} efeitos ruins nele, mesmo que ele resista.`,
  `Avisa em uma vez e solta na próxima: ataca todos com ${Math.round(m * 100)}% do ataque mais ${String(hp * 100).replace('.', ',')}% da vida máxima dele. Jogue ${n} efeitos ruins nele antes disso para interromper: vale mesmo se ele resistir.`);

/* faixas: andares 1 a 5, 6 a 10 e Abismo. pas e golpe trocam os de premios.js; dica aparece no preparo da luta.
   forca: um valor por andar (11 = Abismo), achado com forcaPrecisa() para subir por igual. Abismo: equipe com runas de 5 estrelas +9 vence perto da metade */
const MC_CHEFES = {
  essencia: {
    pas: [null, [MASMORRAS.essencia.boss.pas, MC_PAS.paciencia(.08)], [MASMORRAS.essencia.boss.pas, MC_PAS.paciencia(.12)]],
    dica: ['Ele cura a equipe dele. Guarde os golpes fortes para quando o Clarão for anunciado.', 'Cada ataque adianta a vez dele. Bata pouco e bata forte.', 'Cada ataque adianta muito a vez dele. Poucos ataques, todos fortes.'],
    forca: [1.17, 1.23, 1.5, 2.14, 3.05, 3.05, 3.38, 3.93, 4.89, 5.79, 10]
  },
  runas: {
    pas: [[MC_PAS.casca(3, .4)], [MC_PAS.casca(4, .5), MC_PAS.atraso(.1)], [MC_PAS.casca(5, .5), MC_PAS.atraso(.15)]],
    dica: ['A casca segura o dano. Habilidade de vários golpes quebra mais depressa.', 'Quebre a casca com muitos golpes. Ele também atrasa a vez da sua equipe.', 'Casca de 5 camadas e eco que atrasa. Leve muitos golpes, velocidade e resistência.'],
    forca: [0.67, 1.27, 1.84, 2.29, 2.95, 2.45, 2.62, 3.38, 3.67, 4.73, 11]
  },
  artes: {
    pas: [null, null, null],
    golpe: [null, mcSopro(2, .9, .015), mcSopro(2, 1.1, .025)],
    dica: ['Um efeito ruim interrompe a Bigorna. Abaixo de metade da vida, ele bate mais forte.', 'Ele limpa efeitos ruins e solta um sopro que cresce com a própria vida. Guarde 2 efeitos ruins para o aviso.', 'Ele limpa a si mesmo, tira seus efeitos bons e solta o sopro. Guarde 2 efeitos ruins para o aviso.'],
    forca: [1.09, 1.38, 1.9, 2.33, 3.49, 3, 3.55, 4.65, 5.7, 6.74, 9.7]
  },
  pedras: {
    pas: [null, null, null],
    dica: ['Quem tiver escudo ou outro efeito bom leva metade do Eclipse. Cada aliado que cai adianta a vez dele.', 'Ponha um efeito bom em todos antes do Eclipse. Derrube os ajudantes longe do aviso.', 'Ele atrasa a equipe e apaga passivas. Limpe os efeitos e proteja todos antes do Eclipse.'],
    forca: [0.95, 1.02, 1.5, 1.9, 2.37, 1.75, 2.14, 2.95, 3.32, 4.14, 8.8]
  }
};
/* refaz os inimigos de um andar com a força x, sem tocar no nível nem nos prêmios. Serve também para calibrar.
   Os andares 1 a 10 têm uma onda de ajudantes e depois o dono. Em premios.js as ondas saíam trocadas: o dono não aparecia do 1 ao 5
   e vinha nas duas ondas do 6 ao 10 */
function mcForca(id, x) {
  const f = FASES[id], m = f.sub, M = MASMORRAS[m], X = MC_CHEFES[m], k = f.k, q = k > 9 ? 2 : k > 4 ? 1 : 0, A = ABISMO[m];
  const o = q > 1 ? A.o : q ? [M.o[2], M.o[3]] : [M.o[0], M.o[1]];
  const boss = { t: q > 1 ? A.t : M.boss.t[q], tam: [1.1, 1.2, 1.3][q], hab: [[0, 0], [2, 2], [3, 3]][q], pas: X.pas[q] || (q > 1 ? [M.boss.pas, A.pas] : M.boss.pas), golpe: X.golpe && X.golpe[q] || (q > 1 && A.golpe) || M.boss.golpe };
  f.ondas = o.map(w => pzOnda(w, f.nv, x, boss));
  if (f.nv < 6) for (const e of f.ondas.flat()) e.vidaX = +(e.vidaX * .65).toFixed(2);   // o primeiro andar é curto
  f.chefe = f.ondas[1].find(e => e.chefe).id;
}
for (const m in MC_CHEFES) MASMORRAS[m].fases.forEach((id, k) => {
  const X = MC_CHEFES[m], f = FASES[id];
  f.t = (f.t ? f.t + ' ' : '') + X.dica[k > 9 ? 2 : k > 4 ? 1 : 0];
  mcForca(id, X.forca[k] || 1);
});
/* o Abismo custa 12 de energia e o andar 10 custa 8: por ponto gasto, ele tem de render mais */
FASES['essencia-11'].premio.sorte.find(p => p.t === 'essencia').n = [25, 35];
for (const m in MC_CHEFES) FASES[m + '-11'].premio.sorte.find(p => p.t === 'peca').ch = .3;

/* fim de luta nas masmorras: repetir 10 vezes sem voltar ao preparo. O botão usa a ação 'repete', que já é protegida contra toque duplo */
addEventListener('load', () => {
  if (typeof placar !== 'function') return;
  const css = document.createElement('style'); css.textContent = '@media (max-width:520px){.placar.anda h2{font-size:34px;line-height:1.1}}'; document.head.append(css);   // o título cortava no celular
  const antes = placar;
  placar = function (f, id) {
    antes.apply(this, arguments);
    const l = document.querySelector('#folha .placar > .lin');
    if (!l || f.modo !== 'masmorra' || f.sub === 'fenda' || !podeRepetir(S, id) || l.querySelector('[data-a^="repete "]')) return;
    const b = document.createElement('button');
    b.className = 'bt'; b.dataset.a = 'repete ' + id; b.innerHTML = `Repetir ${REPETE_MAX}x${enCusto(id, REPETE_MAX)}`;
    const de = l.querySelector('[data-a^="lutar "]'); if (de) de.after(b); else l.prepend(b);
  };
});
