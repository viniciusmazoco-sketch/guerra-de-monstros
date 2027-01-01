/* torre-dificil: a Escada difícil. 100 andares, um problema por andar e um chefe a cada 10.
   Só usa efeitos e gatilhos que combate.js já tem. Mexe apenas nas fases de ESCADA.dificil, criadas em premios.js. */

/* ---------- problemas dos andares comuns ----------
   Cada andar tem um portador na última onda, com uma passiva a mais. Do 51 em diante são dois portadores.
   f(t): passiva no degrau t (0: andares 1 a 30, 1: 31 a 60, 2: 61 a 99). c: o que faz, em poucas palavras. r: o que resolve. papel: quem carrega.
   Passiva de 'aoAtacar' só sai quando ele age: por isso atordoar ou congelar resolve; 'turno' sai mesmo preso. */
const TD_PROVAS = [
  { papel: 'controle', c: 'envenena seu time', r: 'limpe os efeitos ruins ou comece por essa fera', f: t => ({ n: 'Fumaça de Pavio', g: 'turno', para: 'inimigos', ef: [{ k: 'veneno', t: 2, ch: [.35, .5, .6][t], em: 'alvo' }], d: `No começo do próprio turno, tem ${[35, 50, 60][t]}% de chance de envenenar cada inimigo por 2 turnos.` }) },
  { papel: 'defesa', c: 'dá defesa extra à própria equipe', r: 'quebre a defesa ou comece por essa fera', f: t => ({ n: 'Parede Mestra', g: 'sempre', para: 'time', mod: { def: [.5, .7, .9][t] }, d: `Enquanto estiver de pé, a própria equipe tem ${[50, 70, 90][t]}% a mais de defesa.` }) },
  { papel: 'ataque', c: 'acelera a própria equipe a cada ataque', r: 'atordoe, congele ou deixe lenta essa fera', f: t => ({ n: 'Passo Dobrado', g: 'aoAtacar', para: 'time', barra: [.12, .16, .2][t], d: `Depois de atacar, dá ${[12, 16, 20][t]}% da barra de turno para a própria equipe.` }) },
  { papel: 'ataque', c: 'queima quem acerta', r: 'limpe os efeitos ruins ou use imunidade', f: t => ({ n: 'Óleo Fervente', g: 'aoAtacar', para: 'alvo', ef: [{ k: 'queima', t: 2, ch: [.6, .75, .9][t], em: 'alvo' }], d: `Depois de atacar, tem ${[60, 75, 90][t]}% de chance de deixar o alvo queimando por 2 turnos.` }) },
  { papel: 'defesa', c: 'dá casca à própria equipe', r: 'use vários golpes, tire os efeitos bons ou use veneno e queimadura', f: t => ({ n: 'Casca de Cal', g: 'inicio', para: 'time', ef: [{ k: 'casca', t: [3, 4, 5][t], ch: 1, em: 'alvo' }], d: `Entra na luta dando a cada um da equipe uma casca de ${[3, 4, 5][t]} camadas. Com ela, só se sofre 20% do dano, e cada golpe quebra uma camada.` }) },
  { papel: 'suporte', c: 'cura a própria equipe a cada ataque', r: 'impeça a cura, ou atordoe e congele essa fera', f: t => ({ n: 'Vela de Cabeceira', g: 'aoAtacar', para: 'time', cura: [.06, .08, .1][t], d: `Depois de atacar, cura cada um da própria equipe em ${[6, 8, 10][t]}% da vida.` }) },
  { papel: 'controle', c: 'impede sua cura', r: 'limpe os efeitos ruins ou use imunidade', f: t => ({ n: 'Sal na Ferida', g: 'turno', para: 'inimigos', ef: [{ k: 'semcura', t: 1, ch: [.4, .5, .6][t], em: 'alvo' }], d: `No começo do próprio turno, tem ${[40, 50, 60][t]}% de chance de impedir a cura de cada inimigo por 1 turno.` }) },
  { papel: 'suporte', c: 'dá escudo à própria equipe', r: 'tire os efeitos bons ou comece por essa fera', f: t => ({ n: 'Tijolo por Tijolo', g: 'turno', para: 'time', escudo: [.06, .08, .1][t], t: 2, d: `No começo do próprio turno, dá a cada um da equipe um escudo de ${[6, 8, 10][t]}% da vida por 2 turnos.` }) },
  { papel: 'ataque', c: 'dá ataque alto à própria equipe', r: 'atordoe ou congele essa fera, ou tire os efeitos bons', f: t => ({ n: 'Sino de Alarme', g: 'aoAtacar', para: 'time', ch: [.5, .65, .8][t], ef: [{ k: 'ataque', t: 2, ch: 1, em: 'alvo' }], d: `Depois de atacar, tem ${[50, 65, 80][t]}% de chance de dar ataque alto à própria equipe por 2 turnos.` }) }
];

/* ---------- chefes: andares 10, 20, 30... ----------
   p: passiva a mais. g: golpe anunciado. r: as formas de vencer, mostradas antes da luta */
const TD_CHEFES = [
  { id: 'ancestral_agua', t: 'a Maré que Subiu', g2: 'fada_agua dancarina_agua',
    p: { n: 'Degrau Molhado', g: 'turno', para: 'inimigos', ef: [{ k: 'lento', t: 1, ch: .45, em: 'alvo' }], d: 'No começo do próprio turno, tem 45% de chance de deixar cada inimigo lento por 1 turno.' },
    g: pzGolpe('Onda de Caracol', 'golpes', 3, { m: 1.6, fx: 'onda' }, 'Acerte 3 golpes nela antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 160% do ataque. Acerte 3 golpes antes disso para interromper. Habilidade de vários golpes conta cada um.'),
    r: 'acerte 3 golpes depois do aviso; ou limpe a lentidão e aguente a onda com escudo e cura.' },
  { id: 'rainha_vento', t: 'a Corrente de Ar', g2: 'ninja_vento lampiao_vento',
    p: { n: 'Leque Aberto', g: 'aoAtacar', para: 'time', barra: .15, d: 'Depois de atacar, dá 15% da barra de turno para a equipe dela.' },
    g: pzGolpe('Vendaval de Janela', 'efeitos', 2, { m: 1.8, fx: 'onda' }, 'Jogue 2 efeitos ruins nela, mesmo que ela resista.', 'Avisa em uma vez e solta na próxima: ataca todos com 180% do ataque. Jogue 2 efeitos ruins nela antes disso para interromper: vale mesmo se ela resistir.'),
    r: 'jogue 2 efeitos ruins depois do aviso; ou derrube os guardas primeiro e deixe-a lenta ou com ataque fraco.' },
  { id: 'arcanjo_fogo', t: 'a Chama que Não Cabe', g2: 'samurai_fogo anubis_fogo',
    p: { n: 'Cinza Quente', g: 'turno', para: 'inimigos', ef: [{ k: 'queima', t: 1, ch: .4, em: 'alvo' }], d: 'No começo do próprio turno, tem 40% de chance de deixar cada inimigo queimando por 1 turno.' },
    g: pzGolpe('Fogo de Lanterna', 'dano', .2, { m: 1.6, fx: 'explosao' }, 'Tire 20% da vida dele antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 160% do ataque e cura a equipe dele em 15% da vida. Tire 20% da vida dele antes disso para interromper.', { cura: .15 }),
    r: 'tire 20% da vida depois do aviso; ou impeça a cura dele e limpe as queimaduras.' },
  { id: 'valquiria_agua', t: 'a Porta do Meio', g2: 'fada_agua lampiao_agua',
    p: { n: 'Tranca Dupla', g: 'turno', para: 'time', ef: [{ k: 'defesa', t: 2, ch: 1, em: 'alvo' }], d: 'No começo do próprio turno, dá defesa alta à equipe dela por 2 turnos.' },
    g: pzGolpe('Batida de Porta', 'protege', 0, { m: 2.2, fx: 'investida' }, 'Quem tiver um efeito bom leva metade.', 'Avisa em uma vez e solta na próxima: ataca todos com 220% do ataque. Não dá para interromper, mas quem tiver escudo ou outro efeito bom leva metade.'),
    r: 'quebre a defesa ou tire os efeitos bons dela; ou dê escudo e bônus à sua equipe antes de cada batida.' },
  { id: 'ancestral_vento', t: 'o Fôlego do Farol', g2: 'samurai_vento anubis_vento',
    p: { n: 'Pulmão de Pedra', g: 'turno', para: 'time', cura: .04, d: 'No começo do próprio turno, cura cada um da equipe dele em 4% da vida.' },
    g: pzGolpe('Sopro de Escada Abaixo', 'golpes', 4, { m: 1.9, fx: 'sopro' }, 'Acerte 4 golpes nele antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 190% do ataque e cura a equipe dele em 10% da vida. Acerte 4 golpes nele antes disso para interromper. Habilidade de vários golpes conta cada um.', { cura: .1 }),
    r: 'acerte 4 golpes depois do aviso; ou impeça a cura e quebre a defesa dele.' },
  { id: 'valquiria_fogo', t: 'a Lança da Lâmpada', g2: 'lampiao_fogo dancarina_fogo',
    p: { n: 'Brasa Encurralada', g: 'turno', para: 'si', se: { vida: '<0.5' }, ef: [{ k: 'ataque', t: 2, ch: 1, em: 'si' }, { k: 'pressa', t: 2, ch: 1, em: 'si' }], d: 'No começo do próprio turno, se a vida estiver abaixo de 50%, ganha ataque alto e fica rápida por 2 turnos.' },
    g: pzGolpe('Lança Apontada', 'efeitos', 2, { m: 3.6, fx: 'investida', alvo: 'um' }, 'Jogue 2 efeitos ruins nela, ou provoque: a lança vai em quem provocou.', 'Avisa em uma vez e solta na próxima: ataca quem tem mais ataque, com 360% do ataque. Jogue 2 efeitos ruins nela antes disso para interromper, mesmo se ela resistir. Se ela estiver provocada, a lança vai em quem provocou.', { alvo: 'um' }),
    r: 'jogue 2 efeitos ruins depois do aviso; ou provoque com uma fera resistente, que leva a lança no lugar da atacante.' },
  { id: 'rainha_luz', t: 'a Coroa Acesa', g2: 'panda_luz campeao_luz',
    p: { n: 'Manto de Vidro', g: 'turno', para: 'time', escudo: .08, t: 2, d: 'No começo do próprio turno, dá a cada um da equipe dela um escudo de 8% da vida por 2 turnos.' },
    g: pzGolpe('Clarão da Coroa', 'protege', 0, { m: 2.6, fx: 'explosao' }, 'Quem tiver um efeito bom leva metade.', 'Avisa em uma vez e solta na próxima: ataca todos com 260% do ataque. Não dá para interromper, mas quem tiver escudo ou outro efeito bom leva metade.'),
    r: 'dê escudo ou bônus à sua equipe antes de cada clarão; ou tire os efeitos bons dela e acabe depressa com quebra de defesa.' },
  { id: 'cavaleiro_escuridao', t: 'o Apagador de Velas', g2: 'anubis_escuridao samurai_escuridao',
    p: { n: 'Dedos Frios', g: 'turno', para: 'inimigos', tira: 1, d: 'No começo do próprio turno, tira 1 efeito bom de cada inimigo.' },
    g: pzGolpe('Apagar Tudo', 'dano', .15, { m: 2, fx: 'explosao' }, 'Tire 15% da vida dele antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 200% do ataque. Tire 15% da vida dele antes disso para interromper.'),
    r: 'tire 15% da vida depois do aviso; ou deixe-o com ataque fraco e cure depois do golpe. Escudo dura pouco aqui.' },
  { id: 'rainha_escuridao', t: 'a Noite Inteira', g2: 'dancarina_escuridao campeao_escuridao',
    p: { n: 'Chá da Meia-Noite', g: 'turno', para: 'inimigos', ef: [{ k: 'veneno', t: 2, ch: .5, em: 'alvo' }, { k: 'semcura', t: 1, ch: .25, em: 'alvo' }], d: 'No começo do próprio turno, tenta envenenar cada inimigo por 2 turnos (50% de chance) e impedir a cura dele por 1 turno (25%).' },
    g: pzGolpe('Última Badalada', 'efeitos', 3, { m: 2.1, fx: 'explosao' }, 'Jogue 3 efeitos ruins nela, mesmo que ela resista.', 'Avisa em uma vez e solta na próxima: ataca todos com 210% do ataque. Jogue 3 efeitos ruins nela antes disso para interromper: vale mesmo se ela resistir.'),
    r: 'jogue 3 efeitos ruins depois do aviso; ou limpe o veneno, use imunidade e vença na resistência.' },
  { id: 'ancestral_luz', t: 'o Olho no Topo', g2: 'lampiao_luz samurai_luz',
    p: [{ n: 'Lente Inteira', g: 'turno', para: 'si', se: { vida: '>0.25' }, ch: .5, ef: [{ k: 'casca', t: 4, ch: 1, em: 'si' }], d: 'No começo do próprio turno, enquanto a vida estiver acima de 25%, tem 50% de chance de criar uma casca de 4 camadas. Com ela, só sofre 20% do dano, e cada golpe quebra uma camada.' },
      { n: 'Luz que Cega', g: 'turno', para: 'inimigos', ef: [{ k: 'fraco', t: 1, ch: .3, em: 'alvo' }], d: 'No começo do próprio turno, tem 30% de chance de deixar cada inimigo com ataque fraco por 1 turno.' }],
    g: pzGolpe('Farol Aceso', 'protege', 0, { m: 2.4, fx: 'explosao' }, 'Quem tiver um efeito bom leva metade.', 'Avisa em uma vez e solta na próxima: ataca todos com 240% do ataque. Não dá para interromper, mas quem tiver escudo ou outro efeito bom leva metade.'),
    r: 'quebre a casca com vários golpes ou tirando efeitos bons; ou use veneno e queimadura, que passam por ela. Nos dois casos, leve escudo para o golpe.' }
];

/* elemento de cada dezena (o mesmo do chefe) e o parceiro, que vence quem viria só com a vantagem óbvia */
const TD_ELEM = ['agua', 'vento', 'fogo', 'agua', 'vento', 'fogo', 'luz', 'escuridao', 'escuridao', 'luz'];
const TD_PAR = { agua: 'fogo', fogo: 'vento', vento: 'agua', luz: 'escuridao', escuridao: 'luz' };

/* força dos inimigos por andar, medida com equipes sorteadas: a exigência sobe por igual, não este número */
const TD_FORCA = [
  2.35, 3.72, 2.18, 3.19, 4.97, 4.75, 5.53, 6.25, 5.44, 3.34, 4.67, 3.19, 5.7, 4.6, 3.95, 5.88, 5.12, 4.14, 5.97, 3.5,
  5.53, 3.66, 5.79, 6.15, 3.66, 4.89, 4.89, 3.24, 4.53, 4.14, 5.36, 6.34, 5.53, 5.44, 6.44, 4.67, 5.28, 7.28, 5.12, 4.75,
  5.97, 3.44, 7.28, 6.44, 5.53, 7.62, 6.64, 5.7, 8.23, 5.61, 6.85, 6.06, 6.54, 6.34, 5.7, 8.35, 7.74, 4.4, 6.95, 7.06,
  7.62, 10.19, 11.17, 9.88, 6.85, 11.51, 9.73, 9.88, 9.73, 8.74, 10.19, 6.15, 10.03, 9.58, 9.58, 9.73, 12.05, 8.61, 10.34, 8.74,
  9.88, 10.5, 8.88, 11.69, 12.43, 12.24, 11.34, 9.73, 9.88, 10.19, 11.87, 13.01, 15.16, 14.93, 10.67, 14.26, 15.16, 12.81, 13.62, 11];

const tdDegrau = k => k < 30 ? 0 : k < 60 ? 1 : 2;
/* qual problema cai em cada andar: os nove aparecem uma vez por dezena, em ordem diferente */
const tdProva = k => (k + 2 * Math.floor(k / 10)) % 9;
/* uma fera de 3 ou 4 estrelas do elemento, de preferência no papel pedido, que ainda não esteja na onda */
function tdFera(el, papel, k, fora) {
  const l = Object.keys(FERAS).filter(id => id.startsWith('nv_') && FERAS[id].el === el && FERAS[id].e < 5 && !fora.includes(id)).sort();
  const p = l.filter(id => FERAS[id].papel === papel), q = p.length ? p : l;
  return q[k % q.length];
}
/* ondas de um andar (k de 0 a 99) com a força x. Separada para dar para medir de novo */
function tdOndas(k, x) {
  const nv = NIVEIS.tdificil[k], dz = Math.floor(k / 10), E = TD_ELEM[dz], P = TD_PAR[E], t = tdDegrau(k), curto = l => l.map(id => id.slice(3)).join(' ');
  const abre = []; for (const [el, papel] of [[E, 'ataque'], [P, 'ataque'], [E, 'controle']]) abre.push(tdFera(el, papel, k + dz, abre));
  if (k % 10 === 9) {
    const C = TD_CHEFES[dz], [a, b] = C.g2.split(' ');
    return [pzOnda(curto(abre), nv, x, null, 3), pzOnda(`${a} ${C.id}* ${b}`, nv, x, { t: C.t, tam: 1.1 + dz * .02, hab: dz < 3 ? [0, 0] : dz < 7 ? [1, 1] : [2, 2], pas: C.p, golpe: C.g }, 3)];
  }
  const q = tdProva(k), A = TD_PROVAS[q], dois = k >= 50, B = dois && TD_PROVAS[(q + 4) % 9], ult = [];
  ult.push(tdFera(E, A.papel, k + dz, ult)); ult.push(tdFera(P, dois ? B.papel : 'ataque', k, ult)); ult.push(tdFera(E, A.papel === 'suporte' ? 'ataque' : 'suporte', k, ult));
  const o = [pzOnda(curto(abre), nv, x, null, 3), pzOnda(curto(ult), nv, x, null, 3)];
  o[1][0].pas = [A.f(t)]; if (dois) o[1][1].pas = [B.f(Math.max(0, t - 1))];
  return o;
}
/* o aviso que aparece no preparo da luta */
function tdTexto(k, ondas) {
  if (k % 10 === 9) return 'Duas formas de vencer: ' + TD_CHEFES[Math.floor(k / 10)].r;
  return 'Na última onda, ' + ondas[1].filter(u => u.pas).map(u => { const q = TD_PROVAS.find(q => q.f(0).n === u.pas[0].n); return `${FERAS[u.id].n} ${q.c}: ${q.r}.`; }).join(' ');
}

/* ---------- prêmios: primeira vitória do mês em cada andar, sempre acima da Escada normal ---------- */
function tdPremio(k) {
  const a = k + 1, nv = NIVEIS.tdificil[k], c = a % 10 ? -1 : a / 10 - 1, pr = [];
  if (c >= 0) {
    pr.push(...[
      [{ t: 'energia', k: '', n: 120 }], [pzE(50)], [pzP('mistico', 4)], [{ t: 'runa', e: 6, r: 4 }], [pzP('mistico', 5)],
      [{ t: 'arte', e: 6, r: 4 }, pzE(50)], [pzL(3)], [pzK(1000)], [pzP('luzesc', 3)], [pzP('total', 2), pzL(1)]
    ][c]);
    if (c !== 7) pr.push(pzK(300));
    pr.push(pzF(3), { t: 'pedra', e: 6, r: c < 5 ? 3 : 4 }, { t: 'peca', k: 'nv_' + TD_CHEFES[c].id, n: 15 });
  } else if (a === 25 || a === 75) pr.push(pzL(a === 75 ? 2 : 1), pzC(200 + nv * 12));
  else if (a % 5 === 0) pr.push({ t: 'runa', e: a < 50 ? 5 : 6, r: 3 }, pzC(200 + nv * 12));
  else if (a % 2) pr.push(pzC(100 + nv * 12 + a * 2));
  else pr.push(pzE(4 + Math.floor(a / 12)));
  if (a % 20 === 15 && a !== 75) pr.push(pzR(2));
  return pr;
}

ESCADA.dificil.forEach((id, k) => {
  const f = FASES[id], ondas = tdOndas(k, TD_FORCA[k]), chefe = ondas.flat().find(u => u.chefe);
  f.ondas = ondas; f.chefe = chefe ? chefe.id : null; f.t = tdTexto(k, ondas); f.premio.primeira = tdPremio(k);
});
