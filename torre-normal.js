/* torre-normal: a Escada normal (ESCADA.facil). Troca inimigos, chefes, força e prêmios dos 100 andares criados em premios.js.
   Os ids das fases (facil-1a a facil-100a), o nível dos inimigos e o progresso salvo não mudam.
   TN_FAIXAS: 10 faixas de 10 andares. n: nome; t: dica dos 9 andares comuns; o: 'onda 1 | onda 2' de cada andar;
   c: o chefe (o: ondas; t: dica; boss: título, tamanho, passivas a mais e golpe anunciado, no formato de pzOnda) */
const TN_FAIXAS = [
  { n: 'Porão Alagado', t: 'Eles se curam uns aos outros. Derrube primeiro quem cura.', o: [
    'bruxinha_agua ninja_agua | panda_agua ninja_agua bruxinha_agua', 'fada_agua panda_agua | ninja_agua fada_agua panda_agua', 'panda_luz ninja_luz | fada_luz ninja_luz panda_luz',
    'bruxinha_agua ninja_vento fada_agua | panda_agua fada_agua ninja_agua', 'bruxinha_luz ninja_luz panda_luz | ninja_luz bruxinha_luz fada_luz', 'fada_vento panda_vento ninja_vento | bruxinha_vento fada_vento panda_vento',
    'panda_agua bruxinha_agua ninja_luz | dancarina_agua ninja_agua panda_agua', 'fada_luz ninja_agua panda_luz | campeao_luz ninja_luz fada_luz', 'bruxinha_agua panda_agua fada_agua | dancarina_agua campeao_agua bruxinha_agua'],
    c: { o: 'bruxinha_agua ninja_agua panda_agua | fada_agua rainha_agua* dancarina_agua', t: 'Ela cura todo mundo, mas depende das ajudantes. Comece por elas.', boss: { t: 'a Dona do Porão', tam: 1.1, hab: [0, 0],
      pas: { n: 'Sozinha, Não', g: 'aliadoCai', para: 'si', ef: [{ k: 'semcura', t: 3, ch: 1, em: 'si' }, { k: 'quebra', t: 2, ch: 1, em: 'si' }], d: 'Quando uma ajudante cai, ela fica 3 turnos sem poder ser curada e 2 turnos com a defesa quebrada.' },
      golpe: pzGolpe('Balde Cheio', 'dano', .15, { m: 1.1, fx: 'onda' }, 'Tire 15% da vida dela antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 110% do ataque e cura a equipe dela em 15% da vida. Tire 15% da vida dela antes disso para interromper.', { cura: .15 }) } } },
  { n: 'Poço dos Ventos', t: 'Eles agem primeiro e agem mais. Deixe-os lentos ou tire a barra de turno deles.', o: [
    'ninja_vento fada_vento panda_vento | ninja_vento bruxinha_vento fada_vento', 'panda_vento ninja_agua bruxinha_vento | dancarina_vento ninja_vento panda_vento', 'ninja_luz fada_vento ninja_vento | lampiao_vento ninja_vento bruxinha_fogo',
    'fada_vento panda_vento ninja_vento | samurai_vento fada_vento ninja_vento', 'bruxinha_vento ninja_luz fada_vento | campeao_vento dancarina_vento ninja_luz', 'ninja_vento ninja_agua ninja_luz | lampiao_vento samurai_vento ninja_agua',
    'dancarina_vento panda_vento ninja_vento | anubis_vento campeao_vento fada_vento', 'fada_vento bruxinha_vento ninja_fogo | lampiao_vento dancarina_fogo dancarina_vento', 'samurai_vento ninja_vento fada_vento | samurai_vento campeao_vento lampiao_vento'],
    c: { o: 'panda_vento ninja_vento fada_vento | lampiao_vento dragao_vento* dancarina_vento', t: 'Rápido, mas pesado: cada efeito ruim atrasa a vez dele.', boss: { t: 'a Corrente de Ar', tam: 1.1, hab: [0, 0],
      pas: [{ n: 'Vento a Favor', g: 'turno', para: 'time', barra: .08, d: 'No começo do próprio turno, dá 8% da barra de turno à equipe dele.' },
        { n: 'Asa Pesada', g: 'aoReceberRuim', para: 'si', barra: -.25, d: 'Ponto fraco: cada efeito ruim que pega nele tira 25% da própria barra de turno.' }],
      golpe: pzGolpe('Porta Batendo', 'golpes', 4, { m: 1.6, fx: 'onda' }, 'Acerte 4 golpes nele antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 160% do ataque. Acerte 4 golpes nele antes disso para interromper. Habilidade de vários golpes conta cada um.') } } },
  { n: 'Sala da Caldeira', t: 'O fogo tira vida todo turno. Leve quem limpa efeitos ruins, ou acabe depressa.', o: [
    'ninja_fogo fada_fogo panda_fogo | bruxinha_fogo ninja_fogo fada_fogo', 'fada_fogo bruxinha_fogo ninja_fogo | lampiao_fogo fada_fogo panda_fogo', 'panda_fogo fada_vento fada_fogo | dancarina_fogo ninja_fogo bruxinha_luz',
    'ninja_fogo panda_fogo bruxinha_luz | samurai_fogo fada_fogo ninja_fogo', 'fada_fogo ninja_fogo fada_luz | anubis_fogo lampiao_fogo fada_fogo', 'bruxinha_fogo fada_fogo panda_fogo | campeao_fogo ninja_fogo campeao_luz',
    'lampiao_fogo fada_fogo ninja_fogo | dancarina_fogo samurai_fogo panda_fogo', 'panda_fogo ninja_fogo fada_vento | anubis_fogo campeao_fogo lampiao_vento', 'dancarina_fogo fada_fogo bruxinha_fogo | samurai_fogo anubis_fogo lampiao_fogo'],
    c: { o: 'fada_fogo ninja_fogo panda_fogo | samurai_fogo ancestral_fogo* anubis_fogo', t: 'Ele põe fogo na sala inteira. Responda com efeitos ruins e limpe os seus.', boss: { t: 'o Fogo da Caldeira', tam: 1.15, hab: [0, 0],
      pas: { n: 'Brasa Solta', g: 'turno', para: 'inimigos', ef: [{ k: 'queima', t: 1, ch: .35, em: 'alvo' }], d: 'No começo do próprio turno, tem 35% de chance de queimar cada inimigo por 1 turno.' },
      golpe: pzGolpe('Válvula Aberta', 'efeitos', 2, { m: 1.7, fx: 'explosao' }, 'Jogue 2 efeitos ruins nele, mesmo que ele resista.', 'Avisa em uma vez e solta na próxima: ataca todos com 170% do ataque. Jogue 2 efeitos ruins nele antes disso para interromper: vale mesmo se ele resistir.') } } },
  { n: 'Corredor da Geada', t: 'Gelo, sono e tontura tiram a sua vez. Imunidade e limpeza de efeitos resolvem.', o: [
    'ninja_agua panda_escuridao bruxinha_agua | fada_escuridao ninja_escuridao panda_escuridao', 'ninja_agua ninja_escuridao fada_agua | lampiao_agua ninja_agua panda_agua', 'fada_escuridao panda_escuridao ninja_agua | anubis_escuridao ninja_escuridao bruxinha_escuridao',
    'panda_escuridao ninja_escuridao bruxinha_agua | campeao_agua fada_escuridao fada_agua', 'ninja_agua fada_escuridao panda_agua | dancarina_escuridao ninja_agua panda_escuridao', 'ninja_escuridao lampiao_agua fada_agua | anubis_vento campeao_agua ninja_escuridao',
    'fada_escuridao ninja_agua panda_escuridao | lampiao_escuridao lampiao_agua fada_agua', 'campeao_agua ninja_escuridao panda_agua | anubis_escuridao dancarina_escuridao panda_escuridao', 'lampiao_agua fada_escuridao ninja_escuridao | campeao_agua lampiao_agua dancarina_escuridao'],
    c: { o: 'ninja_agua ninja_escuridao fada_agua | lampiao_agua arcanjo_agua* campeao_agua', t: 'A nevasca sempre vem. Deixe a equipe com escudo ou outro efeito bom antes dela.', boss: { t: 'o Inverno da Escada', tam: 1.15, hab: [0, 0],
      pas: { n: 'Casca de Gelo', g: 'aliadoCai', para: 'si', ef: [{ k: 'casca', t: 4, ch: 1, em: 'si' }], d: 'Quando um aliado cai, cria uma casca de 4 camadas. Com ela, só sofre 20% do dano, e cada golpe quebra uma camada.' },
      golpe: pzGolpe('Nevasca', 'protege', 0, { m: 2, fx: 'onda' }, 'Quem tiver um efeito bom leva metade.', 'Avisa em uma vez e solta na próxima: ataca todos com 200% do ataque. Não dá para interromper, mas quem tiver escudo ou outro efeito bom leva metade.') } } },
  { n: 'Galeria das Lanças', t: 'Eles quebram a defesa, marcam e batem todos no mesmo alvo. Escudo e defesa alta seguram.', o: [
    'panda_vento ninja_vento ninja_escuridao | panda_vento bruxinha_fogo ninja_escuridao', 'ninja_escuridao ninja_luz panda_vento | campeao_vento panda_vento ninja_vento', 'panda_vento bruxinha_fogo ninja_agua | samurai_vento anubis_vento panda_vento',
    'ninja_agua bruxinha_luz ninja_vento | samurai_fogo panda_vento ninja_luz', 'panda_vento ninja_luz ninja_escuridao | lampiao_escuridao campeao_vento bruxinha_fogo', 'anubis_vento ninja_vento panda_fogo | samurai_escuridao anubis_vento ninja_escuridao',
    'campeao_agua ninja_luz panda_vento | dancarina_fogo samurai_vento bruxinha_luz', 'ninja_escuridao panda_vento samurai_vento | lampiao_escuridao samurai_escuridao campeao_vento', 'anubis_vento campeao_vento ninja_vento | samurai_vento samurai_fogo anubis_vento'],
    c: { o: 'panda_vento ninja_escuridao ninja_vento | samurai_vento valquiria_vento* anubis_vento', t: 'Ela mira em quem tem mais ataque. Proteja essa fera, ou provoque a chefe.', boss: { t: 'a Ponta da Lança', tam: 1.15, hab: [0, 0],
      pas: { n: 'Embalo', g: 'aoMatar', para: 'si', ef: [{ k: 'ataque', t: 2, ch: 1, em: 'si' }], d: 'Quando derruba alguém, aumenta em 35% o próprio ataque por 2 turnos.' },
      golpe: pzGolpe('Lança Certeira', 'protege', 0, { m: 4, fx: 'investida', alvo: 'um' }, 'Mira em quem tem mais ataque. Com um efeito bom, leva metade.', 'Avisa em uma vez e solta na próxima: ataca quem tem mais ataque, com 400% do ataque. Não dá para interromper, mas o alvo leva metade se tiver um efeito bom. Se alguém a provocar, o golpe vai em quem provocou.', { alvo: 'um' }) } } },
  { n: 'Estufa das Toxinas', t: 'O veneno soma doses e não espera. Limpe as doses ou termine a luta cedo.', o: [
    'bruxinha_vento bruxinha_escuridao panda_agua | bruxinha_escuridao anubis_agua bruxinha_vento', 'bruxinha_escuridao fada_fogo ninja_fogo | anubis_escuridao bruxinha_vento fada_agua', 'bruxinha_vento panda_escuridao fada_fogo | lampiao_fogo bruxinha_escuridao bruxinha_vento',
    'ninja_fogo bruxinha_vento fada_luz | anubis_escuridao anubis_fogo bruxinha_escuridao', 'bruxinha_escuridao bruxinha_vento fada_fogo | dancarina_fogo anubis_agua bruxinha_vento', 'fada_fogo panda_luz bruxinha_escuridao | anubis_escuridao samurai_agua bruxinha_vento',
    'bruxinha_vento ninja_fogo bruxinha_escuridao | lampiao_fogo anubis_escuridao dancarina_agua', 'anubis_fogo bruxinha_escuridao bruxinha_vento | campeao_fogo anubis_escuridao bruxinha_escuridao', 'bruxinha_vento fada_fogo anubis_escuridao | anubis_escuridao lampiao_fogo anubis_agua'],
    c: { o: 'bruxinha_escuridao bruxinha_vento fada_fogo | lampiao_fogo rainha_fogo* anubis_escuridao', t: 'O ar envenena a equipe aos poucos. Limpe as doses e guarde dano para o aviso.', boss: { t: 'o Bafo da Estufa', tam: 1.2, hab: [1, 1],
      pas: { n: 'Ar Parado', g: 'turno', para: 'inimigos', ef: [{ k: 'veneno', t: 2, ch: .5, em: 'alvo' }], d: 'No começo do próprio turno, tem 50% de chance de pôr uma dose de veneno em cada inimigo por 2 turnos.' },
      golpe: pzGolpe('Vidro Estourado', 'dano', .2, { m: 2, fx: 'explosao' }, 'Tire 20% da vida dela antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 200% do ataque. Tire 20% da vida dela antes disso para interromper.') } } },
  { n: 'Salão dos Vitrais', t: 'Escudo, imunidade e cura o tempo todo. Tire os efeitos bons deles ou bata em um por vez.', o: [
    'fada_luz panda_luz ninja_luz | bruxinha_luz fada_luz ninja_luz', 'bruxinha_agua ninja_luz fada_luz | campeao_luz ninja_luz bruxinha_luz', 'bruxinha_luz panda_agua ninja_luz | samurai_luz ninja_luz lampiao_luz',
    'fada_luz bruxinha_luz ninja_agua | dancarina_luz campeao_fogo fada_luz', 'panda_luz bruxinha_luz ninja_luz | anubis_luz samurai_agua ninja_luz', 'samurai_luz ninja_vento fada_agua | dancarina_luz samurai_luz ninja_luz',
    'bruxinha_luz fada_luz lampiao_fogo | campeao_luz samurai_escuridao bruxinha_luz', 'panda_luz campeao_luz ninja_luz | lampiao_luz samurai_agua dancarina_fogo', 'samurai_luz bruxinha_luz ninja_luz | dancarina_luz campeao_luz campeao_vento'],
    c: { o: 'fada_luz panda_luz ninja_luz | samurai_luz arcanjo_luz* campeao_luz', t: 'O escudo volta todo turno. Muitos golpes seguidos quebram o vitral e o aviso.', boss: { t: 'o Vitral Vivo', tam: 1.2, hab: [1, 1],
      pas: { n: 'Luz Colorida', g: 'turno', para: 'time', escudo: .08, t: 2, d: 'No começo do próprio turno, dá a cada um da equipe um escudo de 8% da vida por 2 turnos.' },
      golpe: pzGolpe('Chuva de Cacos', 'golpes', 5, { m: 1.8, fx: 'explosao' }, 'Acerte 5 golpes nele antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 180% do ataque. Acerte 5 golpes nele antes disso para interromper. Golpe no escudo também conta.') } } },
  { n: 'Portão de Ferro', t: 'Os da frente provocam: a sua fera só ataca quem a provocou. Imunidade e limpeza soltam a equipe.', o: [
    'panda_agua ninja_fogo panda_escuridao | samurai_agua ninja_vento panda_agua', 'panda_escuridao bruxinha_fogo fada_agua | anubis_agua lampiao_fogo fada_fogo', 'panda_agua ninja_luz bruxinha_agua | samurai_agua samurai_vento panda_luz',
    'panda_escuridao panda_fogo ninja_vento | anubis_agua samurai_escuridao bruxinha_luz', 'samurai_agua fada_fogo ninja_fogo | anubis_agua dancarina_fogo fada_agua', 'panda_agua campeao_vento fada_vento | samurai_agua anubis_agua bruxinha_fogo',
    'anubis_agua ninja_luz bruxinha_escuridao | samurai_agua campeao_escuridao lampiao_luz', 'panda_escuridao samurai_fogo fada_luz | anubis_agua campeao_fogo dancarina_agua', 'samurai_agua bruxinha_fogo ninja_escuridao | samurai_agua anubis_agua samurai_escuridao'],
    c: { o: 'panda_escuridao panda_agua ninja_escuridao | anubis_agua dragao_escuridao* samurai_escuridao', t: 'Cai uma vez e levanta. Guarde as habilidades fortes para a segunda queda.', boss: { t: 'o Portão que Respira', tam: 1.25, hab: [1, 1],
      pas: { n: 'Ninguém Passa', g: 'turno', para: 'inimigos', ef: [{ k: 'provoca', t: 1, ch: .3, em: 'alvo' }], d: 'No começo do próprio turno, tem 30% de chance de provocar cada inimigo por 1 turno.' },
      golpe: pzGolpe('Queda do Portão', 'efeitos', 2, { m: 1.2, esc: { def: 1.5 }, fx: 'investida' }, 'Jogue 2 efeitos ruins nele. Defesa quebrada enfraquece o golpe.', 'Avisa em uma vez e solta na próxima: ataca todos com 120% do ataque mais 150% da defesa dele. Jogue 2 efeitos ruins nele antes disso para interromper: vale mesmo se ele resistir. Com a defesa quebrada, bate mais fraco.') } } },
  { n: 'Quarto sem Lâmpada', t: 'Aqui somem a cura, os efeitos bons e até as passivas. Vença no dano, não na espera.', o: [
    'ninja_escuridao bruxinha_escuridao panda_escuridao | campeao_escuridao fada_escuridao ninja_escuridao', 'fada_escuridao bruxinha_escuridao ninja_luz | lampiao_escuridao ninja_escuridao bruxinha_escuridao', 'bruxinha_escuridao ninja_escuridao fada_agua | dancarina_escuridao campeao_escuridao panda_escuridao',
    'panda_escuridao ninja_escuridao bruxinha_vento | samurai_escuridao anubis_vento fada_escuridao', 'lampiao_escuridao bruxinha_fogo fada_luz | dancarina_escuridao samurai_escuridao anubis_luz', 'campeao_agua ninja_escuridao bruxinha_escuridao | lampiao_escuridao anubis_escuridao campeao_escuridao',
    'dancarina_escuridao ninja_fogo panda_escuridao | samurai_escuridao lampiao_agua lampiao_escuridao', 'fada_escuridao campeao_escuridao bruxinha_luz | dancarina_escuridao lampiao_escuridao anubis_fogo', 'lampiao_escuridao samurai_escuridao bruxinha_escuridao | samurai_escuridao dancarina_escuridao campeao_escuridao'],
    c: { o: 'ninja_escuridao bruxinha_escuridao panda_escuridao | dancarina_escuridao ancestral_escuridao* campeao_escuridao', t: 'Ele rouba o que protege a equipe. Espere o aviso e só então dê escudo.', boss: { t: 'Quem Apagou a Luz', tam: 1.25, hab: [1, 1],
      pas: { n: 'Mão Leve', g: 'aoAtacar', para: 'alvo', ch: .5, tira: 1, d: 'Depois de atacar, tem 50% de chance de tirar 1 efeito bom de cada alvo.' },
      golpe: pzGolpe('Breu', 'protege', 0, { m: 2.3, fx: 'explosao' }, 'Quem tiver um efeito bom na hora leva metade.', 'Avisa em uma vez e solta na próxima: ataca todos com 230% do ataque. Não dá para interromper, mas quem tiver um efeito bom leva metade. Proteja a equipe depois do aviso, porque o ataque comum dele pode tirar a proteção.') } } },
  { n: 'Degraus da Lanterna', t: 'Quem cai pode voltar. Derrube primeiro quem revive os outros.', o: [
    'fada_luz ninja_luz samurai_escuridao | lampiao_luz samurai_fogo ninja_luz', 'bruxinha_agua ninja_vento panda_luz | anubis_luz campeao_vento fada_vento', 'ninja_fogo bruxinha_vento fada_agua | samurai_luz anubis_agua dancarina_fogo',
    'lampiao_agua ninja_luz bruxinha_escuridao | lampiao_luz anubis_escuridao campeao_fogo', 'samurai_vento panda_fogo dancarina_vento | anubis_luz samurai_vento lampiao_escuridao', 'samurai_agua bruxinha_fogo samurai_luz | samurai_luz campeao_agua lampiao_fogo',
    'campeao_escuridao dancarina_luz ninja_fogo | lampiao_luz samurai_escuridao dancarina_escuridao', 'anubis_luz ninja_luz anubis_vento | samurai_luz campeao_luz samurai_fogo', 'lampiao_luz campeao_vento bruxinha_escuridao | anubis_luz lampiao_luz samurai_escuridao'],
    c: { o: 'ninja_luz bruxinha_luz samurai_luz | lampiao_luz valquiria_luz* samurai_fogo', t: 'O Lampião pode até trazer a chefe de volta: ele cai primeiro. Guarde força para o fim.', boss: { t: 'a Guarda da Última Porta', tam: 1.3, hab: [2, 2],
      pas: { n: 'Último Degrau', g: 'turno', para: 'si', se: { vida: '<0.4' }, ef: [{ k: 'ataque', t: 1, ch: 1, em: 'si' }, { k: 'pressa', t: 1, ch: 1, em: 'si' }], d: 'No começo do próprio turno, se a vida estiver abaixo de 40%, ganha 35% de ataque e 30% de velocidade por 1 turno.' },
      golpe: pzGolpe('Facho da Lanterna', 'dano', .15, { m: 2, fx: 'explosao' }, 'Tire 15% da vida dela antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 200% do ataque e cura a equipe dela em 10% da vida. Tire 15% da vida dela antes disso para interromper.', { cura: .1 }) } } }
];
/* força de cada andar, achada com ajusta-torre-normal.js: times diferentes rendem diferente, então o número oscila,
   mas a força que a equipe precisa sobe por igual. Mudou inimigo, habilidade ou combate.js: rode de novo */
const TN_FORCA = [
  1.78, 1.87, 3.12, 1.75, 2.93, 2.34, 1.81, 2.23, 1.67, 1.96, 2.46, 1.96, 2.3, 2.2, 2.06, 2.06, 1.93, 2.2, 1.62, 1.7,
  3.27, 3.02, 2.97, 3.02, 2.84, 3.22, 2.58, 2.79, 2.42, 2.62, 4.3, 3.49, 3.27, 3.84, 3.72, 2.66, 3.66, 4.81, 4.66, 2.49,
  5.82, 4.73, 4.73, 5.04, 4.51, 3.72, 3.55, 2.97, 2.75, 3.17, 4.73, 4.88, 4.51, 4.58, 4.66, 4.81, 4.58, 4.37, 3.44, 3.78,
  8.02, 7.64, 6.72, 6.41, 6.94, 6.62, 5.12, 5.64, 5.82, 4.37, 7.06, 6.11, 6.41, 6.01, 6.72, 6.41, 5.46, 6.41, 6.41, 4.66,
  6.31, 7.17, 6.31, 6.41, 6.21, 5.38, 5.73, 5.46, 5.04, 4.81, 7.06, 7.28, 6.72, 5.73, 5.12, 6.51, 6.31, 6.72, 6.41, 6.51];
/* prêmio da primeira vitória do mês. nv: nível do andar; c: número do chefe, ou -1 */
const tnPremio = (a, nv, c) => {
  const alto = Math.max(0, a - 60), cent = pzC(100 + nv * 10 + alto * 5);
  if (c >= 0) return [
    [{ t: 'energia', k: '', n: 50 }], [pzE(20)], [pzP('mistico', 2)], [{ t: 'runa', e: 5, r: 3 }], [pzP('mistico', 3)], [{ t: 'arte', e: 6, r: 3 }, pzE(20)],
    [pzL(1)], [pzK(300)], [pzP('luzesc')], [pzP('total'), { t: 'runa', e: 6, r: 3 }]][c].concat(c === 7 ? [] : pzK(100), pzF(3));
  const pr = a === 75 ? [pzL(1), cent] : a % 5 === 0 ? [{ t: 'runa', e: a < 40 ? 4 : a < 80 ? 5 : 6, r: 2 }, cent] : a % 2 ? [pzC(40 + nv * 8 + alto * 4)] : [pzE(1 + (nv >> 3) + (a > 60) + (a > 80))];
  if (a % 20 === 15 && a !== 75) pr.push(pzR(1));
  return pr;
};
function tnAndar(k, forca) {
  const a = k + 1, F = TN_FAIXAS[Math.floor(k / 10)], c = a % 10 ? -1 : a / 10 - 1, nv = NIVEIS.tfacil[k], o = (c < 0 ? F.o[k % 10] : F.c.o).split(' | ');
  return pzFase('tfacil', k, 'facil-' + a + 'a', { modo: 'escada', sub: 'facil', n: 'Andar ' + a, t: F.n + '. ' + (c < 0 ? F.t : F.c.t), cena: 'topo', passo: 2, forca, boss: c < 0 ? null : F.c.boss },
    o, Math.round(10 + nv * 2), [], tnPremio(a, nv, c));
}
TN_FORCA.forEach((x, k) => { ESCADA.facil[k] = tnAndar(k, x); });
