/* Farol das Feras: como cada figura da prancha do usuário se mexe, e o cenário claro.
   Daqui saem para um quadro de 1000 x 1000. */
const { FAMILIAS } = (() => {
  /* medidas em pontos da imagem, na figura de água. cx: centro, chao e topo: pés e cabeça, s: lado do recorte, vira: espelha para olhar à direita,
     rosto: [x, y, largura], partes em volta dos pivôs, cobre: o que há do corpo atrás da arma */
  const monta = (fam, { cx, chao, topo, s, vira, rosto, partes = [], golpe, pano = .3, sombra = .6, voa = 0 }) => {
    const k = 1000 / s, P = ([x, y]) => [500 + (x - cx) * k * (vira ? -1 : 1), 970 - (chao - y) * k];
    return { prancha: fam, cx, pe: chao, s, vira, chao: 970, topo: P([0, topo])[1], eixo: 500, pano, sombra, voa, golpe: { arco: 0, magia: 0, outro: 0, curva: .8, ...golpe }, rosto: [...P(rosto), rosto[2] * k],
      partes: partes.map(q => ({ ...q, pol: q.pol.map(P), cobre: q.cobre && q.cobre.map(P), piv: P(q.piv), junta: (q.junta || 0) * k })) };
  };
  const FAMILIAS = {
    campeao: monta('campeao', { cx: 155, chao: 846, topo: 285, s: 600, rosto: [175, 400, 200], golpe: { arco: 1.45, magia: 1.1, curva: .7 }, pano: .5, sombra: .5,
      partes: [{ n: 'arma', pol: [[22, 556], [42, 558], [66, 590], [84, 604], [104, 606], [122, 590], [138, 590], [136, 616], [154, 630], [228, 700], [298, 770], [294, 788], [240, 772], [188, 747], [140, 702], [118, 668], [98, 660], [84, 672], [76, 640], [86, 627], [60, 622], [22, 588]], piv: [80, 615], cobre: [[80, 600], [230, 600], [240, 690], [214, 745], [214, 780], [185, 780], [150, 750], [100, 700]] }] }),
    dragao: monta('dragao', { cx: 160, chao: 770, topo: 290, s: 500, vira: 1, rosto: [104, 452, 200], golpe: { curva: .95 }, sombra: .6, voa: .05,
      partes: [{ n: 'asa', s: 1, pol: [[154, 370], [180, 342], [225, 296], [296, 280], [296, 420], [270, 502], [226, 548], [212, 533], [196, 529], [180, 545], [168, 560], [158, 545], [150, 520], [172, 480], [172, 440], [154, 425]], piv: [162, 532], junta: 14 }] }),
    cavaleiro: monta('cavaleiro', { cx: 158, chao: 790, topo: 284, s: 540, rosto: [160, 478, 190], golpe: { arco: 1.4, magia: 1, curva: .6 }, sombra: .5,
      partes: [{ n: 'asa', s: -1, atras: 1, pol: [[-10, 268], [128, 268], [131, 395], [123, 430], [121, 468], [104, 482], [92, 500], [60, 502], [30, 514], [-10, 420]], piv: [120, 474], junta: 12 }, { n: 'asa', s: 1, atras: 1, pol: [[190, 268], [292, 268], [292, 514], [226, 502], [214, 480], [201, 472], [190, 445], [190, 395]], piv: [198, 474], junta: 12 },
        { n: 'arma', pol: [[36, 578], [56, 580], [80, 600], [100, 606], [118, 597], [137, 592], [137, 614], [144, 631], [224, 684], [288, 734], [278, 748], [198, 717], [150, 680], [126, 657], [111, 657], [98, 670], [89, 646], [96, 632], [74, 627], [36, 606]], piv: [92, 616], cobre: [[90, 600], [222, 600], [228, 690], [215, 716], [195, 745], [150, 720], [110, 690]] }] }),
    lampiao: monta('lampiao', { cx: 160, chao: 804, topo: 337, s: 540, vira: 1, rosto: [160, 470, 240], golpe: { outro: -.55, curva: .9 }, sombra: .5,
      partes: [{ n: 'outro', pol: [[30, 470], [92, 470], [92, 552], [76, 574], [48, 574], [30, 552]], piv: [70, 640] }] }),
    fada: monta('fada', { cx: 160, chao: 712, topo: 372, s: 380, rosto: [166, 446, 170], golpe: { arco: -.4, magia: .2 }, sombra: .4, voa: .07,
      partes: [{ n: 'arma', pol: [[212, 424], [282, 424], [280, 482], [252, 500], [241, 512], [239, 540], [223, 590], [207, 660], [199, 694], [183, 692], [187, 650], [209, 575], [218, 540], [220, 520], [225, 500], [212, 470]], piv: [228, 526], cobre: [[196, 495], [238, 495], [238, 580], [205, 605]] }] }),
    bruxinha: monta('bruxinha', { cx: 150, chao: 733, topo: 370, s: 400, rosto: [148, 466, 220], golpe: { arco: -.5, magia: .22, curva: .6 }, pano: .2, sombra: .5,
      partes: [{ n: 'arma', pol: [[217, 454], [272, 440], [272, 532], [250, 536], [238, 530], [236, 576], [223, 622], [209, 674], [199, 692], [193, 690], [203, 630], [213, 575], [221, 535], [236, 508], [217, 490]], piv: [223, 565], cobre: [[190, 560], [240, 560], [230, 640], [206, 692], [190, 692]] }] })
  };

  /* esqueleto, já no quadro de 1000 x 1000. j: articulações da ponta para o tronco, [x, y, ângulo, suavidade]; E = lado esquerdo da tela, D = direito */
  const perna = (l, pol, sobe, tampa, quadril, joelho, pe) => ({ n: 'perna' + l, meio: 1, pol, sobe, tampa, j: [[...pe, 'pe' + l, 14], [...joelho, 'joelho' + l, 34], [...quadril, 'quadril' + l, 0]] });
  const braco = (l, pol, ombro, cot) => ({ n: 'braco' + l, pol, j: [[...cot, 'cot' + l, 26], [...ombro, 'ombro' + l, 34]] });
  const segura = (F, cot, ombro) => { F.partes.find(q => q.n === 'arma').j = [[...cot, 'cotE', 0], [...ombro, 'ombroE', 0]]; };
  const { campeao, cavaleiro, lampiao, bruxinha, fada } = FAMILIAS;
  campeao.ossos = { corte: 690, limpa: 885, partes: [
    perna('D', [[536, 740], [610, 690], [622, 760], [604, 830], [606, 878], [668, 938], [662, 952], [590, 950], [545, 930], [543, 880], [552, 850], [538, 800]], [545, 610, 620, 745], 790, [565, 625], [575, 748], [575, 893]),
    perna('E', [[392, 690], [482, 690], [480, 760], [464, 800], [432, 880], [434, 905], [426, 980], [354, 984], [350, 930], [368, 890], [380, 800]], [396, 478, 615, 692], 800, [438, 625], [425, 760], [398, 893]),
    braco('D', [[588, 400], [645, 395], [668, 500], [672, 570], [652, 602], [622, 592], [622, 540], [610, 480]], [610, 385], [614, 440]),
    braco('E', [[335, 405], [425, 400], [420, 470], [408, 540], [402, 575], [395, 615], [365, 612], [345, 570], [330, 480]], [390, 385], [392, 440])] };
  segura(campeao, [392, 440], [390, 385]);
  cavaleiro.ossos = { corte: 700, limpa: 898, partes: [
    perna('D', [[524, 800], [590, 700], [600, 790], [594, 850], [602, 890], [640, 935], [640, 966], [612, 982], [570, 975], [534, 928], [536, 890], [540, 860], [524, 815]], [532, 588, 640, 802], 850, [552, 645], [560, 800], [570, 905]),
    perna('E', [[396, 700], [472, 700], [474, 770], [466, 810], [458, 850], [446, 895], [446, 940], [418, 978], [380, 978], [356, 955], [358, 945], [392, 890], [404, 830], [398, 780]], [400, 470, 640, 702], 850, [440, 645], [434, 800], [418, 905]),
    braco('D', [[572, 505], [642, 495], [652, 560], [646, 692], [596, 692], [598, 640], [584, 590], [576, 545]], [602, 480], [612, 560]),
    braco('E', [[362, 505], [446, 505], [434, 545], [420, 580], [412, 640], [404, 690], [352, 690], [338, 640], [336, 510]], [404, 480], [390, 560])] };
  segura(cavaleiro, [390, 560], [404, 480]);
  lampiao.ossos = { corte: 712, partes: [
    perna('D', [[513, 705], [568, 705], [588, 780], [580, 850], [582, 892], [562, 902], [566, 930], [612, 950], [614, 974], [560, 976], [518, 958], [518, 900], [508, 862], [510, 846], [518, 800], [513, 750]], [518, 566, 640, 708], 820, [545, 650], [548, 832], [538, 940]),
    perna('E', [[482, 705], [515, 705], [513, 750], [500, 800], [478, 850], [474, 892], [452, 930], [448, 988], [388, 988], [390, 945], [410, 895], [432, 860], [430, 850], [455, 765]], [484, 514, 640, 708], 830, [490, 650], [455, 832], [422, 940])] };
  /* a bruxa é uma peça, o caldeirão é outra e fica no chão */
  bruxinha.caldeirao = 1; bruxinha.ossos = { desce: [388, 582, 640, 800], partes: [{ n: 'caldeirao', frente: 1, fixo: 1,
    pol: [[345, 690], [352, 665], [372, 642], [585, 642], [602, 665], [606, 715], [634, 745], [638, 800], [628, 830], [790, 830], [790, 1000], [210, 1000], [210, 830], [318, 830], [312, 790], [314, 745], [345, 720]] }] };
  /* ---- as 13 famílias das pranchas novas. Medidas em pontos da célula ampliada. Quase todas são espelhadas, para a arma ficar do lado do inimigo */
  const N = (fam, o, gr) => {
    const F = FAMILIAS[fam] = monta(fam, o); if (o.ginga) F.ginga = o.ginga; if (!gr) return;
    const k = 1000 / o.s, P = ([x, y]) => [500 + (x - o.cx) * k * (o.vira ? -1 : 1), 970 - (o.chao - y) * k], c = P([0, gr.corte])[1];
    F.ossos = { corte: c, limpa: gr.limpa && P([0, gr.limpa])[1], partes: gr.p.map(([l, pol, q, jo, pe]) => { const Q = pol.map(P), topo = Q.filter(v => v[1] < c + 8).map(v => v[0]); return perna(l, Q, [Math.min(...topo), Math.max(...topo), c - 60, c + 3], c, P(q), P(jo), P(pe)); }) };
  };
  /* as grades foram lidas numa tela em escala e: converte para a célula */
  const E = (e, x0, l) => l.map(([x, y]) => [x0 + x / e, y / e]), a = .968, A8 = l => E(a, 80, l), A1 = p => A8([p])[0];
  N('ninja', { cx: 292, chao: 387, topo: 23, s: 470, vira: 1, rosto: [282, 110, 210], golpe: { arco: 1.5, baixo: 3, magia: .9, outro: -.7, curva: .8, deita: .5 }, pano: .5, sombra: .6, partes: [
    { n: 'arma', pol: A8([[0, 312], [0, 180], [95, 145], [104, 190], [122, 176], [138, 192], [126, 224], [118, 242], [80, 264], [20, 305]]), piv: A1([126, 196]) },
    { n: 'outro', pol: A8([[284, 172], [306, 165], [332, 205], [372, 195], [425, 298], [418, 310], [330, 264], [284, 238], [278, 222], [298, 218]]), piv: A1([292, 190]) }] },
  { corte: 271, p: [['D', A8([[98, 262], [170, 262], [178, 285], [150, 325], [142, 345], [150, 378], [82, 378], [95, 345], [102, 330], [98, 300]]), A1([165, 250]), A1([122, 295]), A1([122, 345])],
    ['E', A8([[225, 262], [292, 262], [302, 300], [312, 340], [330, 380], [284, 380], [275, 345], [262, 325], [228, 285]]), A1([238, 250]), A1([282, 295]), A1([298, 345])]] });
  N('samurai', { cx: 300, chao: 391, topo: 19, s: 430, vira: 1, rosto: [287, 140, 200], golpe: { arco: .75, baixo: 6, magia: .5, curva: .8, deita: -1.2 }, pano: .3, sombra: .5, partes: [
    { n: 'arma', pol: A8([[8, 6], [75, 6], [95, 110], [105, 175], [122, 210], [122, 240], [137, 268], [130, 290], [112, 282], [98, 238], [66, 236], [66, 200], [40, 130], [8, 60]]), piv: A1([108, 228]) }] },
  { corte: 322, p: [['D', A8([[128, 312], [180, 312], [178, 345], [182, 382], [122, 382], [128, 355], [130, 330]]), A1([155, 285]), A1([153, 332]), A1([152, 360])],
    ['E', A8([[222, 312], [275, 312], [272, 340], [288, 382], [226, 382], [232, 350], [225, 330]]), A1([250, 285]), A1([252, 332]), A1([258, 360])]] });
  N('valquiria', { cx: 278, chao: 399, topo: 23, s: 450, vira: 1, rosto: [278, 125, 200], golpe: { arco: .55, baixo: 5, magia: .4, curva: .7, deita: -1.35 }, pano: .3, sombra: .5, partes: [
    { n: 'asa', s: -1, atras: 1, pol: A8([[258, 168], [286, 120], [330, 80], [412, 20], [418, 60], [392, 150], [345, 192], [325, 178], [300, 172], [272, 186]]), piv: A1([260, 168]), junta: 10 },
    { n: 'arma', pol: A8([[8, 16], [50, 16], [85, 60], [96, 150], [88, 180], [95, 218], [108, 222], [112, 252], [104, 258], [130, 335], [146, 372], [136, 394], [108, 394], [98, 340], [72, 228], [60, 184], [28, 184], [8, 110]]), piv: A1([95, 238]) }] },
  { corte: 333, limpa: 352, p: [['D', A8([[143, 322], [182, 322], [180, 350], [180, 392], [136, 392], [142, 350]]), A1([162, 292]), A1([160, 332]), A1([160, 368])],
    ['E', A8([[224, 322], [258, 322], [262, 350], [274, 392], [226, 392], [226, 350]]), A1([240, 292]), A1([243, 332]), A1([246, 368])]] });
  N('anubis', { cx: 302, chao: 401, topo: 10, s: 440, vira: 1, rosto: [292, 105, 220], golpe: { arco: .6, baixo: 5, magia: .4, curva: .7, deita: -1.4 }, pano: .25, sombra: .5, partes: [
    { n: 'arma', pol: A8([[8, 20], [100, 20], [112, 75], [92, 150], [98, 200], [125, 205], [122, 232], [108, 238], [142, 356], [140, 374], [120, 374], [88, 238], [82, 212], [25, 212], [8, 110]]), piv: A1([104, 222]) }] },
  { corte: 328, p: [['D', A8([[152, 318], [190, 318], [188, 345], [192, 392], [130, 392], [150, 350]]), A1([172, 285]), A1([170, 328]), A1([166, 364])],
    ['E', A8([[232, 318], [275, 318], [285, 345], [302, 392], [252, 392], [250, 350], [232, 330]]), A1([250, 285]), A1([262, 328]), A1([276, 364])]] });
  N('rainha', { cx: 276, chao: 388, topo: 10, s: 430, vira: 1, rosto: [280, 105, 200], golpe: { arco: .5, baixo: 2.4, magia: .35, curva: .7, deita: -1.4 }, pano: .5, sombra: .5, voa: .025, partes: [
    { n: 'arma', pol: A8([[8, 12], [85, 12], [107, 80], [102, 140], [82, 165], [80, 205], [105, 210], [105, 238], [92, 242], [127, 360], [120, 376], [105, 370], [72, 240], [58, 180], [8, 145]]), piv: A1([90, 222]) }] });
  const C = l => E(.761, 20, l);
  N('arcanjo', { cx: 292, chao: 389, topo: 42, s: 560, vira: 1, rosto: [292, 120, 210], golpe: { arco: 1.35, baixo: 1.5, magia: 1, curva: .6, deita: .55 }, pano: .5, sombra: .45, voa: .08, partes: [
    { n: 'asa', s: 1, atras: 1, pol: C([[5, 5], [100, 45], [158, 100], [160, 130], [145, 152], [112, 158], [106, 200], [50, 205], [5, 150]]), piv: C([[160, 134]])[0], junta: 12 },
    { n: 'asa', s: -1, atras: 1, pol: C([[258, 100], [300, 45], [412, 5], [412, 170], [360, 205], [310, 200], [302, 158], [272, 152], [256, 130]]), piv: C([[256, 134]])[0], junta: 12 },
    { n: 'arma', pol: C([[2, 292], [2, 262], [50, 212], [84, 184], [118, 188], [136, 206], [134, 234], [120, 240], [100, 262], [40, 292]]), piv: C([[126, 220]])[0] }] });
  const S = l => E(.71, 90, l);
  N('sucubo', { cx: 393, chao: 353, topo: 28, s: 580, vira: 1, rosto: [398, 120, 220], golpe: { arco: .5, baixo: 2.4, magia: .4, curva: .7, deita: -1.3 }, pano: .4, sombra: .45, voa: .07, partes: [
    { n: 'asa', s: -1, atras: 1, pol: S([[284, 142], [304, 60], [348, 62], [430, 160], [428, 182], [300, 184], [284, 166]]), piv: S([[285, 152]])[0], junta: 10 },
    { n: 'arma', pol: S([[60, 10], [132, 10], [134, 95], [140, 140], [166, 145], [168, 168], [150, 180], [155, 232], [164, 256], [144, 256], [130, 172], [116, 100], [62, 96]]), piv: S([[146, 162]])[0] }] });
  const B = l => E(.5757, 20, l);
  N('barbaro', { cx: 380, chao: 359, topo: 5, s: 720, vira: 1, ginga: .12, rosto: [380, 88, 240], golpe: { arco: 1, baixo: 4, magia: .8, outro: -.9, curva: .7, deita: -.9 }, pano: .2, sombra: .7, partes: [
    { n: 'arma', pol: B([[4, 45], [108, 45], [110, 108], [124, 125], [126, 146], [152, 170], [146, 192], [128, 188], [104, 158], [85, 152], [4, 156]]), piv: B([[112, 138]])[0] },
    { n: 'outro', pol: B([[304, 45], [410, 45], [410, 156], [330, 157], [292, 192], [262, 190], [262, 170], [284, 148], [288, 125], [302, 112]]), piv: B([[304, 138]])[0] }] });
  const D = l => E(.7245, 0, l);
  N('ancestral', { cx: 290, chao: 384, topo: 30, s: 600, vira: 1, rosto: [186, 105, 230], golpe: { curva: .6 }, pano: .3, sombra: .75, voa: .015, partes: [
    { n: 'asa', s: -1, atras: 1, pol: D([[250, 62], [300, 15], [424, 0], [424, 60], [380, 112], [332, 132], [302, 182], [262, 160], [244, 152], [240, 120]]), piv: D([[252, 162]])[0], junta: 14 }] });
  N('dancarina', { cx: 280, chao: 394, topo: 13, s: 440, vira: 1, rosto: [280, 92, 200], golpe: { curva: .9 }, pano: 1, sombra: .45, voa: .035 });
  N('quimera', { cx: 393, chao: 358, topo: 22, s: 560, vira: 1, ginga: .17, rosto: [256, 125, 250], golpe: { curva: .6 }, pano: .3, sombra: .8 });
  N('panda', { cx: 299, chao: 380, topo: 32, s: 450, vira: 1, ginga: .15, rosto: [299, 92, 230], golpe: { curva: .9 }, pano: .3, sombra: .65 });
  N('macaco', { cx: 381, chao: 356, topo: 6, s: 560, ginga: .2, rosto: [372, 118, 230], golpe: { curva: .9 }, pano: .3, sombra: .6 });
  /* em algumas cores a arma está desenhada em outro lugar */
  const difere = (fam, els, pol, piv) => { const q = FAMILIAS[fam].partes.find(x => x.n === 'arma'); q.por = q.por || {}; for (const e of els) q.por[e] = piv ? { pol, piv } : { pol }; };
  difere('valquiria', ['agua', 'vento', 'luz', 'escuridao'], [[850, 95], [890, 250], [872, 380], [805, 480], [778, 520], [745, 640], [705, 800], [668, 965], [612, 965], [662, 760], [682, 665], [676, 640], [686, 585], [722, 590], [742, 500], [725, 440], [740, 330], [790, 200]]);
  difere('sucubo', ['agua', 'vento', 'luz', 'escuridao'], [[740, 385], [995, 385], [995, 640], [880, 665], [832, 645], [805, 700], [792, 780], [755, 830], [738, 975], [664, 975], [692, 830], [712, 780], [705, 720], [750, 700], [778, 620], [735, 560]], [745, 755]);
  /* no arcanjo de água e de escuridão as asas caem para baixo */
  { const [e, d, m] = FAMILIAS.arcanjo.partes, E2 = ['agua', 'escuridao'], poe = (q, pol) => { q.por = q.por || {}; E2.forEach(x => { q.por[x] = { pol }; }); }, esq = [[60, 290], [300, 330], [370, 400], [388, 590], [300, 622], [285, 680], [215, 765], [150, 870], [60, 870]], dir = [[950, 290], [710, 330], [640, 400], [622, 590], [712, 622], [728, 680], [800, 765], [880, 880], [955, 870]];
    poe(e, e.piv[0] < 500 ? esq : dir); poe(d, d.piv[0] < 500 ? esq : dir); poe(m, [[676, 790], [670, 740], [700, 710], [742, 703], [764, 738], [965, 922], [962, 955], [900, 948], [700, 835]]); }
  /* tipo de corpo: decide peso, ritmo e gestos (TIPO em figura2d.js) */
  for (const [t, l] of Object.entries({ leve: 'ninja lampiao dancarina', armado: 'campeao cavaleiro samurai valquiria anubis', manto: 'rainha bruxinha sucubo', voador: 'fada arcanjo', serpe: 'dragao', quadru: 'ancestral quimera', pesado: 'panda macaco barbaro' })) for (const f of l.split(' ')) FAMILIAS[f].tipo = t;
  /* patas de quem não tem osso cortado: [x do pé, altura onde a perna começa, meia largura, vez no passo]. A malha se deforma, nada é recortado */
  Object.assign(FAMILIAS.panda, { passos: [[300, 740, 190, 0], [690, 740, 190, .5]] }); delete FAMILIAS.panda.ginga;
  Object.assign(FAMILIAS.ancestral, { passos: [[335, 760, 72, 0], [450, 800, 50, .5], [545, 790, 60, .25], [730, 790, 90, .75]], cauda: [0, .02], voa: 0 });
  Object.assign(FAMILIAS.rainha, { passos: [[400, 600, 120, 0], [570, 600, 120, .5]], voa: 0 });
  Object.assign(FAMILIAS.dancarina, { passos: [[440, 740, 62, 0], [542, 740, 70, .5]], voa: 0 });
  /* arcanjo: as duas mangas saem do tronco e giram no ombro; a espada acompanha a da direita; o manto arrasta */
  { const A = FAMILIAS.arcanjo, D = [632, 648, 'ombroA', 0], arma = A.partes.find(q => q.n === 'arma'), [dir, esq] = A.partes; arma.j = [D]; /* a asa sai inteira, até o capuz */ dir.pol = [[974, 287], [730, 345], [652, 410], [616, 510], ...dir.pol.slice(3)]; esq.pol = [[388, 510], [372, 420], [300, 345], ...esq.pol.slice(2)]; A.cauda = [.026, 0]; A.bate = 2.6;
    const manga = (pol, j) => ({ n: 'manga', pol, piv: j, j: [j], junta: 24 }); A.partes.splice(A.partes.indexOf(arma), 0, manga([[606, 634], [640, 630], [674, 652], [702, 698], [714, 732], [704, 792], [655, 796], [628, 758], [612, 700]], D), manga([[396, 634], [360, 630], [326, 652], [300, 695], [278, 738], [286, 768], [338, 794], [376, 760], [392, 700]], [370, 648, 'ombroB', 0])); }
  FAMILIAS.ninja.rastro = 1; FAMILIAS.dragao.cauda = [.022, 0]; FAMILIAS.arcanjo.migalha = FAMILIAS.ancestral.migalha = 1; FAMILIAS.valquiria.solta = ['arma', 'asa']; FAMILIAS.fada.solta = ['arma'];
  /* cavaleiro e campeão: zona = onde cada membro está na folha _membros. Ordem dos ossos: perna D, perna E, braço D, braço E */
  { const solta = ['membros', 'capa', 'arma'], M = FAMILIAS.samurai, N = FAMILIAS.anubis, C = FAMILIAS.cavaleiro, H = FAMILIAS.campeao, zonas = (F, l, s = solta) => { F.solta = s; F.ossos.partes.forEach((q, i) => { q.zona = l[i]; }); };
    zonas(C, [[[496, 666], [592, 666], [601, 690], [1000, 690], [1000, 1000], [496, 1000]], [[0, 690], [399, 690], [408, 666], [496, 666], [496, 1000], [0, 1000]], [[500, 470], [580, 470], [600, 485], [1000, 500], [1000, 690], [601, 690], [592, 666], [500, 666]], [[500, 470], [420, 470], [400, 485], [0, 500], [0, 690], [399, 690], [408, 666], [500, 666]]]);
    zonas(H, [[[508, 580], [612, 580], [618, 608], [1000, 608], [1000, 1000], [508, 1000]], [[508, 580], [411, 587], [404, 606], [0, 606], [0, 1000], [508, 1000]], [[520, 340], [1000, 340], [1000, 608], [616, 608], [612, 575], [520, 500]], [[520, 340], [0, 340], [0, 606], [404, 606], [411, 587], [520, 500]]]);
    const sem = ['membros', 'capa'], racha = l => [[...l, [1050, 1050], [1050, 500]], [...l, [-50, 1050], [-50, 500]]]; /* a arma destes dois continua sendo recortada do corpo */
    zonas(M, racha([[575, 500], [567, 652], [539, 756], [539, 819], [527, 1050]]), sem); M.ossos.anda = { agua: -13, vento: -14, luz: 1, escuridao: -13 };
    zonas(N, racha([[546, 500], [546, 1050]]), sem); N.ossos.anda = { agua: -16, vento: -14, luz: -10, escuridao: -16 };
    H.topo = 84;
    /* dragão: asas e braço de trás numa folha, cabeça e braço da frente noutra; a cauda fica no corpo e ondula com ele */
    const G = FAMILIAS.dragao, B = FAMILIAS.bruxinha, L = FAMILIAS.lampiao, q4 = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; G.solta = ['asas', 'frente'];
    G.partes = [{ n: 'asa', s: -1, folha: 'asas', atras: 1, pol: [], piv: [668, 332], zona: q4(545, -20, 1020, 400) }, { n: 'bracoL', folha: 'asas', atras: 1, pol: [], piv: [500, 970], j: [[655, 596, 'ombroB', 26]], zona: q4(610, 430, 1020, 1020) },
      { n: 'asa', s: 1, folha: 'asas', atras: 1, pol: [], piv: [530, 492], zona: [[-20, -20], [545, -20], [545, 400], [605, 400], [605, 600], [-20, 600]] },
      { n: 'bracoA', folha: 'frente', pol: [], piv: [500, 970], j: [[566, 548, 'ombroA', 40]], zona: q4(-20, 443, 1020, 1020) }, { n: 'cabeca', folha: 'frente', pol: [], piv: [596, 366], zona: q4(-20, -20, 1020, 443) }];
    /* bruxa: corpo, cajado com a mão e caldeirão, cada um na sua folha. O caldeirão não deforma */
    B.solta = ['arma', 'caldeirao']; B.ossos = null; B.partes = [{ n: 'arma', pol: [], piv: [676, 562] }, { n: 'caldeirao', fixo: 1, pol: [], piv: [474, 960] }];
    zonas(L, racha([[516, 500], [513, 760], [508, 812], [504, 870], [500, 1050]]), ['membros', 'capa', 'mao']); L.partes = [{ n: 'bengala', folha: 'mao', fixo: 1, preso: [344, 664], pol: [], piv: [342, 680], zona: q4(-20, 540, 500, 1020) }, { n: 'outro', folha: 'mao', pol: [], piv: [676, 590], zona: q4(500, -20, 1020, 540) }];
    const [E, D] = C.partes; E.folha = D.folha = 'membros'; E.zona = [[0, 0], [500, 0], [500, 470], [420, 470], [400, 485], [0, 500]]; D.zona = [[1000, 0], [500, 0], [500, 470], [580, 470], [600, 485], [1000, 500]]; }
  /* pernas da valquíria em HD, medidas na de fogo; nas outras o desenho anda para o lado */
  { const O = FAMILIAS.valquiria.ossos, [D, E] = O.partes; O.anda = { agua: -15, vento: -19, luz: 2, escuridao: -15 };
    D.pol = [[546, 823], [546, 838], [528, 856], [528, 900], [532, 985], [642, 985], [640, 940], [606, 910], [600, 885], [604, 823]];
    E.pol = [[350, 823], [346, 900], [330, 915], [316, 940], [316, 985], [410, 985], [410, 915], [406, 895], [436, 835], [434, 823]]; }
  /* ---- fogo, água, vento, luz e sombra vivos (elementos.js) ----
     Por família e elemento. emissores: o que nasce do corpo; apaga: onde a chama pintada some; queima: onde a tinta quente ondula.
     Campos em formato-figura.md. Chegou desenho novo? Mude só as coordenadas e tire apaga e queima. */
  const caixa = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  /* c: chama num ponto; r: chama numa linha (fio, borda, barra). m: o que mais houver */
  const c = (em, x, y, w, h, m) => ({ t: 'chama', em, p: [x, y], tam: [w, h], ...m }), r = (em, l, w, h, m) => ({ t: 'chama', em, l, tam: [w, h], ...m }), FR = { onde: 'frente' };
  const VIVO = {
    panda: { fogo: { apaga: [caixa(60, 270, 318, 720), caixa(745, 290, 990, 720)], limpa: [caixa(190, 850, 250, 910)], queima: [caixa(400, 570, 640, 715), caixa(420, 830, 640, 960)],
      emissores: [c('corpo', 196, 590, 250, 360, { abraca: 1 }), c('corpo', 868, 580, 250, 360, { abraca: 1 })] } },
    fada: { fogo: { apaga: [caixa(655, 150, 790, 310)], limpa: [caixa(280, 680, 408, 850), caixa(640, 650, 740, 800), caixa(350, 60, 395, 130), caixa(585, 60, 640, 120), caixa(235, 440, 285, 500)], queima: [[[430, 20], [590, 20], [620, 240], [400, 260]], [[220, 60], [420, 230], [440, 420], [360, 560], [230, 560]], [[620, 230], [740, 60], [760, 160], [650, 400]], caixa(350, 560, 650, 700)],
      emissores: [c('arma', 718, 300, 120, 220), r('corpo', [[430, 130], [500, 90], [570, 130]], 60, 170, { f: .8 }), r('corpo', [[245, 90], [262, 260], [330, 420]], 40, 130, { f: .7, luz: .5 }), c('corpo', 435, 860, 60, 110, { f: .8, luz: .4 }), c('corpo', 512, 900, 60, 110, { f: .8, luz: .4 })] } },
    ancestral: { fogo: { apaga: [caixa(110, 600, 235, 722)], queima: [caixa(505, 370, 690, 610), [[90, 390], [430, 420], [470, 640], [200, 620]], [[930, 380], [740, 480], [740, 690], [860, 580]]],
      emissores: [c('corpo', 190, 715, 120, 210), r('corpo', [[535, 590], [548, 480], [600, 420]], 40, 160, { f: .9 }), c('corpo', 735, 640, 60, 90, { ...FR, f: .5, dir: 70 })] } },
    anubis: { fogo: { vaza: [[[385, 520], [450, 520], [450, 690], [345, 690]]], apaga: [caixa(755, 190, 885, 420), caixa(150, 460, 335, 910), caixa(400, 815, 700, 915), caixa(630, 630, 880, 930)],
      emissores: [c('arma', 822, 420, 110, 230), r('corpo', [[280, 915], [420, 935], [560, 935], [740, 915]], 60, 250, { f: .95 })] } },
    arcanjo: { fogo: { queima: [caixa(60, 280, 420, 680), caixa(590, 280, 970, 680), caixa(720, 720, 975, 950)],
      emissores: [r('arma', [[765, 775], [850, 850], [935, 925]], 40, 150), r('asa', [[925, 330], [780, 420], [655, 530]], 45, 150, { f: .8 }), r('asa', [[100, 330], [230, 430], [370, 530]], 45, 150, { f: .8 })] } },
    barbaro: { fogo: { queima: [caixa(0, 580, 245, 850), caixa(715, 570, 950, 850), caixa(280, 560, 420, 680), caixa(560, 560, 700, 680)],
      emissores: [c('arma', 860, 735, 190, 270), c('outro', 95, 735, 190, 270)] } },
    bruxinha: { fogo: { apaga: [caixa(680, 185, 790, 392), caixa(255, 395, 340, 522)], queima: [caixa(355, 90, 660, 300), caixa(340, 790, 660, 935), caixa(370, 625, 610, 750), caixa(220, 640, 340, 860), caixa(640, 640, 770, 860)],
      emissores: [c('arma', 722, 400, 110, 220), r('caldeirao', [[395, 700], [435, 720], [485, 727], [540, 720], [580, 700]], 30, 200, FR), r('corpo', [[385, 270], [500, 285], [640, 265]], 30, 150, { ...FR, f: .85, luz: .5 }), c('corpo', 300, 520, 80, 140, { f: .9 }), r('caldeirao', [[370, 915], [480, 935], [610, 915]], 30, 120, { ...FR, f: .8, luz: .4 })] } },
    campeao: { fogo: { apaga: [caixa(335, 215, 408, 330), caixa(603, 215, 670, 330), caixa(300, 370, 362, 500), caixa(645, 370, 695, 480)], queima: [caixa(380, 10, 630, 170), [[390, 580], [440, 570], [740, 840], [720, 870], [560, 770], [400, 660]]],
      emissores: [r('arma', [[455, 640], [590, 745], [712, 848]], 40, 105, FR), r('corpo', [[420, 130], [500, 75], [590, 130]], 50, 150), c('corpo', 385, 335, 80, 170, { f: .9 }), c('corpo', 625, 335, 80, 170, { f: .9 }), c('bracoE', 338, 480, 70, 130, { f: .8, luz: .4 }), c('bracoD', 668, 470, 70, 130, { f: .8, luz: .4 })] } },
    cavaleiro: { fogo: { queima: [caixa(395, 640, 730, 885), caixa(260, 40, 440, 420), caixa(550, 40, 740, 420)],
      emissores: [r('arma', [[455, 690], [580, 780], [705, 865]], 40, 110, FR), r('asa', [[275, 70], [310, 160], [410, 260]], 35, 120, { f: .75 }), r('asa', [[722, 60], [680, 160], [585, 260]], 35, 120, { f: .75 })] } },
    dancarina: { fogo: { queima: [[[100, 110], [390, 110], [390, 260], [330, 500], [120, 420]], [[620, 180], [850, 200], [830, 500], [650, 500]], [[50, 520], [400, 540], [420, 660], [250, 720], [150, 830], [50, 780]], [[670, 560], [920, 580], [930, 800], [780, 800]], caixa(240, 700, 360, 910), caixa(700, 700, 790, 900), caixa(600, 90, 700, 240)],
      emissores: [r('corpo', [[70, 640], [95, 735], [190, 770]], 45, 160), r('corpo', [[810, 770], [885, 720], [900, 600]], 45, 160, { lado: 1 }), r('corpo', [[125, 330], [165, 200], [300, 145]], 40, 140, { f: .8 }), r('corpo', [[650, 215], [780, 260], [825, 400]], 40, 130, { f: .75, lado: 1 }), c('corpo', 650, 210, 70, 130, { f: .7, luz: .4 })] } },
    dragao: { fogo: { apaga: [caixa(290, 470, 395, 650), caixa(690, 575, 738, 700)], queima: [caixa(490, 110, 700, 350), caixa(260, 20, 500, 480), caixa(490, 810, 670, 970)],
      emissores: [c('corpo', 622, 935, 120, 230), r('corpo', [[318, 655], [372, 590], [420, 540]], 40, 170), c('corpo', 712, 690, 70, 130, { f: .8, luz: .5 }), r('corpo', [[545, 330], [545, 230], [600, 160]], 40, 130, { f: .75, luz: .5 })] } },
    lampiao: { fogo: { apaga: [caixa(665, 290, 735, 385)], limpa: [caixa(380, 50, 450, 110)], queima: [caixa(340, 140, 640, 320), caixa(360, 700, 440, 900), caixa(590, 700, 680, 900), caixa(425, 410, 650, 545), caixa(320, 500, 420, 700), caixa(660, 400, 740, 520)],
      emissores: [c('outro', 700, 470, 80, 190, { abraca: 1 }), r('corpo', [[365, 300], [480, 312], [610, 288]], 30, 150, FR), r('saia', [[368, 850], [430, 875]], 40, 130, { luz: .4 }), r('saia', [[600, 875], [655, 850]], 40, 130, { luz: .4 }), c('corpo', 345, 700, 60, 120, { f: .8, luz: .4 })] } },
    macaco: { fogo: { apaga: [caixa(45, 660, 270, 950), caixa(775, 345, 1000, 610)], queima: [caixa(385, 335, 720, 520)],
      emissores: [c('corpo', 925, 500, 210, 330, { abraca: 1 }), c('corpo', 125, 845, 210, 330, { abraca: 1 }), r('corpo', [[410, 440], [500, 385], [600, 385], [690, 440]], 50, 160)] } },
    ninja: { fogo: { apaga: [[[40, 755], [195, 672], [205, 560], [40, 560]], [[740, 450], [740, 625], [985, 785], [985, 450]]], queima: [[[40, 760], [190, 680], [200, 740], [50, 810]], [[770, 640], [980, 780], [970, 815], [780, 740]]],
      emissores: [r('arma', [[800, 705], [880, 750], [962, 797]], 40, 180), r('outro', [[180, 705], [115, 745], [50, 788]], 40, 180)] } },
    quimera: { fogo: { apaga: [caixa(50, 355, 238, 555)], queima: [[[415, 360], [840, 360], [900, 600], [820, 860], [600, 840], [440, 620]], caixa(110, 870, 260, 970), caixa(550, 880, 900, 970), caixa(350, 640, 470, 720)],
      emissores: [c('corpo', 160, 560, 190, 330), r('corpo', [[430, 560], [470, 430], [600, 380], [780, 385]], 50, 190), r('corpo', [[520, 760], [600, 840], [700, 800]], 30, 110, { ...FR, f: .6, luz: .4 })] } },
    rainha: { fogo: { apaga: [caixa(712, 100, 930, 405), caixa(70, 470, 178, 790)], limpa: [caixa(735, 160, 765, 260)], queima: [[[100, 320], [310, 320], [360, 580], [130, 560]], caixa(110, 640, 360, 880), caixa(620, 700, 850, 900)],
      emissores: [c('arma', 812, 375, 200, 340), r('corpo', [[105, 760], [190, 830], [310, 850]], 50, 220), r('corpo', [[715, 870], [790, 850], [835, 780]], 40, 150, { f: .8, lado: 1 })] } },
    samurai: { fogo: { apaga: [caixa(140, 500, 345, 905), caixa(335, 800, 690, 925), caixa(665, 700, 880, 930)], queima: [[[780, 600], [860, 300], [900, 120], [990, 130], [960, 330], [850, 620]]],
      emissores: [r('arma', [[822, 560], [885, 380], [950, 165]], 40, 170), r('corpo', [[230, 915], [400, 935], [600, 935], [790, 915]], 60, 270, { f: .95 })] } },
    sucubo: { fogo: { apaga: [caixa(712, 385, 872, 592)], queima: [caixa(0, 560, 340, 790), caixa(640, 560, 960, 790)], emissores: [c('arma', 792, 575, 150, 270, { abraca: 1 })] } },
    valquiria: { fogo: { queima: [caixa(215, 530, 370, 735), [[0, 140], [380, 330], [370, 500], [150, 520]], [[720, 420], [860, 120], [920, 240], [860, 500], [740, 520]]],
      emissores: [r('arma', [[770, 470], [815, 330], [860, 190]], 50, 200), r('asa', [[20, 190], [150, 270], [330, 350]], 40, 130, { f: .7 }), c('corpo', 292, 690, 90, 150, { ...FR, f: .6, luz: .4 })] } }
  };
  /* água, vento, luz e escuridão: [peça, x, y, largura] ou [peça, linha, largura, altura]. A escuridão usa o desenho da água, então usa os pontos dela.
     quarto campo m: { f, ... } */
  const LACO = l => [['corpo', [[115, 340], [165, 205], [300, 150]], 60, 90], ['corpo', [[660, 190], [790, 240], [820, 380]], 60, 90], ['corpo', [[240, 690], [130, 720], [70, 780]], 60, 90], ['corpo', [[730, 640], [820, 690], [870, 770]], 60, 90]], ESPADA = l => [['arma', l, 60, 120]];
  const PONTO = {
    panda: { agua: [['corpo', 240, 515, 250], ['corpo', 925, 270, 170, { f: .7 }]], vento: [['corpo', 930, 790, 220], ['corpo', 70, 345, 200]], luz: [['corpo', 883, 266, 330], ['corpo', 219, 566, 210, { f: .7 }]] },
    fada: { agua: [['arma', 723, 275, 170]], vento: [['arma', 760, 245, 190], ['corpo', 500, 900, 260, { f: .7 }]], luz: [['arma', 750, 293, 260], ['corpo', 515, 110, 210, { f: .6 }]] },
    ancestral: { agua: [['corpo', 165, 690, 180], ['corpo', 735, 560, 130, { f: .6 }]], vento: [['corpo', 152, 660, 200], ['corpo', 560, 900, 520, { f: .6 }]], luz: [['corpo', 164, 660, 230], ['corpo', 600, 480, 260, { f: .7 }]] },
    anubis: { agua: [['arma', 880, 330, 230], ['corpo', 310, 700, 170, { f: .7 }]], vento: [['arma', 852, 246, 230], ['corpo', 300, 690, 170, { f: .7 }]], luz: [['arma', [[860, 160], [930, 290], [860, 440]], 60, 220]] },
    arcanjo: { agua: [['arma', [[690, 760], [820, 845], [940, 925]], 60, 130], ['corpo', 500, 320, 220, { f: .6 }]], vento: [['arma', [[690, 734], [815, 828], [937, 922]], 60, 130], ['corpo', 500, 900, 380, { f: .7 }]], luz: [['arma', [[700, 720], [830, 825], [950, 930]], 60, 220], ['corpo', 500, 440, 330, { f: .6 }]] },
    barbaro: { agua: [['arma', 880, 720, 230], ['outro', 130, 710, 230]], vento: [['arma', 880, 722, 240], ['outro', 137, 722, 240]], luz: [['arma', 860, 710, 270], ['outro', 120, 719, 270]] },
    bruxinha: { agua: [['arma', 735, 310, 160], ['caldeirao', 474, 696, 250, { f: .9 }], ['corpo', 315, 470, 130, { f: .7 }]], vento: [['arma', 719, 340, 180], ['caldeirao', 474, 690, 270]], luz: [['arma', 723, 352, 240], ['caldeirao', 474, 700, 220, { onde: 'frente', f: .45 }]] },
    campeao: { agua: ESPADA([[430, 610], [580, 735], [720, 855]]), vento: ESPADA([[425, 595], [570, 718], [712, 838]]), luz: [['arma', [[430, 610], [560, 720], [688, 828]], 60, 230]] },
    cavaleiro: { agua: ESPADA([[425, 685], [575, 785], [715, 880]]), vento: ESPADA([[420, 665], [570, 765], [708, 850]]), luz: [['arma', [[420, 675], [560, 775], [698, 868]], 60, 230], ['corpo', 488, 258, 280, { f: .8 }]] },
    dancarina: { agua: LACO(), vento: LACO(), luz: [['corpo', [[115, 340], [165, 205], [300, 150]], 60, 150], ['corpo', [[660, 190], [790, 240], [820, 380]], 60, 150], ['corpo', 480, 120, 220, { f: .7 }]] },
    dragao: { agua: [['corpo', 625, 905, 200], ['cabeca', 700, 385, 110, { f: .6 }]], vento: [['corpo', 582, 905, 210], ['corpo', 440, 620, 330, { f: .7 }]], luz: [['corpo', 566, 925, 230], ['cabeca', 590, 200, 190, { f: .3 }]] },
    lampiao: { agua: [['outro', 676, 453, 170], ['corpo', 328, 688, 110, { f: .7 }]], vento: [['outro', 684, 445, 180], ['corpo', 330, 690, 130, { f: .7 }]], luz: [['outro', 680, 461, 280], ['corpo', 508, 190, 200, { f: .6 }]] },
    macaco: { agua: [['corpo', 867, 508, 250], ['corpo', 117, 840, 230]], vento: [['corpo', 906, 504, 220], ['corpo', 86, 887, 200]], luz: [['corpo', 890, 508, 330], ['corpo', 110, 880, 220, { f: .7 }]] },
    ninja: { agua: [['arma', [[730, 660], [820, 725], [905, 788]], 50, 110], ['outro', [[225, 660], [135, 725], [52, 788]], 50, 110]], vento: [['arma', [[750, 625], [840, 705], [928, 790]], 50, 110], ['outro', [[240, 625], [150, 705], [62, 790]], 50, 110]], luz: [['arma', [[740, 655], [840, 725], [940, 797]], 50, 200], ['outro', [[235, 655], [150, 725], [70, 797]], 50, 200]] },
    quimera: { agua: [['corpo', 100, 490, 200], ['corpo', 620, 900, 520, { f: .6 }]], vento: [['corpo', 172, 461, 230], ['corpo', 560, 900, 560, { f: .7 }]], luz: [['corpo', 148, 492, 270], ['corpo', 660, 480, 420, { f: .6 }]] },
    rainha: { agua: [['arma', 808, 290, 210], ['corpo', [[200, 380], [130, 520], [220, 660], [120, 830]], 60, 90]], vento: [['arma', 820, 285, 230], ['corpo', 440, 900, 440, { f: .6 }]], luz: [['arma', 809, 309, 330], ['corpo', 465, 113, 240, { f: .7 }]] },
    samurai: { agua: ESPADA([[812, 560], [895, 360], [930, 165]]), vento: ESPADA([[775, 595], [875, 390], [933, 172]]), luz: [['arma', [[795, 565], [895, 380], [942, 172]], 60, 230]] },
    sucubo: { agua: [['arma', 815, 500, 200]], vento: [['arma', 840, 508, 220]], luz: [['arma', 816, 484, 280]] },
    valquiria: { agua: [['arma', 795, 310, 210], ['corpo', 293, 633, 260, { f: .6 }]], vento: [['arma', 777, 293, 210], ['corpo', 293, 633, 260, { f: .6 }]], luz: [['arma', 800, 344, 280], ['corpo', 293, 625, 230, { f: .3, luz: .5, onde: 'frente' }]] }
  };
  for (const f in PONTO) for (const [el, de] of [['agua', 'agua'], ['vento', 'vento'], ['luz', 'luz'], ['escuridao', 'agua']]) {
    const t = el === 'escuridao' ? 'sombra' : el, V = VIVO[f][el] = {}; V.emissores = PONTO[f][de].map(q => { const linha = Array.isArray(q[1]), m = linha ? q[4] : q[4]; if (linha) return { t, em: q[0], l: q[1], tam: t === 'sombra' ? [50, 190] : [q[2], q[3]], onde: t === 'agua' || t === 'vento' || t === 'sombra' && /campeao|cavaleiro/.test(f) ? 'frente' : 'tras', ...m }; return t === 'sombra' ? { t, em: q[0], p: [q[1], q[2] + q[3] * .18], tam: [Math.min(260, q[3]) * 1.02, Math.min(260, q[3]) * 1.6], ...m } : { t, em: q[0], p: [q[1], q[2]], tam: [q[3], q[3] * .8], ...m }; });
  }
  VIVO.fada.vento.limpa = [caixa(550, 20, 625, 85), caixa(375, 95, 425, 150)];
  VIVO.bruxinha.escuridao.emissores[1] = { t: 'sombra', em: 'caldeirao', l: [[380, 690], [480, 700], [585, 690]], tam: [30, 230], onde: 'frente' }; for (const e of VIVO.dancarina.escuridao.emissores) e.f = .75;
  for (const el of ['agua', 'escuridao']) { VIVO.bruxinha[el].queima = [caixa(225, 640, 350, 985), caixa(620, 640, 740, 985), caixa(340, 900, 640, 985), caixa(360, 630, 620, 720)]; }
  for (const el of ['agua', 'vento', 'luz', 'escuridao']) { VIVO.dancarina[el].queima = VIVO.dancarina.fogo.queima.slice(0, 4); VIVO.dancarina[el].qz = VIVO.bruxinha[el].qz = [.55, .02, .3]; }
  /* ---- famílias redesenhadas em HD (img/f com 1440 x 1440, sem fogo, água nem fumaça pintados) ----
     Para incluir outra: troque os 5 arquivos em img/f, ponha o nome aqui e acerte em AJUSTE só o que saiu do lugar.
     Os campos de limpar a pintura antiga saem sozinhos. AJUSTE: emissores que mudaram se preciso, queima (só emblema de fogo desenhado no corpo) e,
     em partes, o corte novo: { arma: { pol, piv, junta, anda: { elemento: pontos para a direita } } }. O corte passa por cima do contorno escuro; junta deixa um toco da peça no corpo, para o encaixe não abrir */
  const HD = 'samurai panda ninja rainha dancarina valquiria anubis arcanjo ancestral fada cavaleiro campeao dragao bruxinha lampiao'.split(' '), OUTROS = n => ({ agua: n, vento: n, luz: n, escuridao: n });
  const agua = (em, x, y, w, m) => ({ t: 'agua', em, p: [x, y], tam: [w, w * .8], ...m }), fita = (em, l, w, h, m) => ({ t: 'agua', em, l, tam: [w, h], onde: 'frente', ...m });
  const AJUSTE = {
    samurai: { fogo: { emissores: [r('arma', [[828, 555], [888, 370], [926, 160]], 40, 170), r('corpo', [[230, 915], [400, 935], [600, 935], [790, 915]], 60, 250, { f: .9 })] }, partes: { arma: { pol: [[742, 585], [756, 572], [745, 552], [760, 535], [785, 552], [800, 500], [826, 390], [850, 350], [905, 180], [912, 115], [935, 115], [1000, 200], [1000, 300], [960, 390], [870, 560], [862, 625], [828, 642], [812, 672], [778, 690], [735, 748], [698, 722], [722, 648], [737, 640]], piv: [748, 612], junta: 24, anda: { agua: -11, vento: -10, escuridao: -10 } } } },
    panda: { fogo: { queima: [caixa(395, 555, 650, 730), caixa(420, 850, 640, 960)], emissores: [c('corpo', 188, 580, 250, 360, { abraca: 1 }), c('corpo', 862, 575, 250, 360, { abraca: 1 })] } },
    ninja: { fogo: { emissores: [r('arma', [[790, 700], [880, 750], [968, 802]], 34, 135), r('outro', [[195, 700], [115, 750], [48, 800]], 34, 135)] }, partes: {
      arma: { pol: [[699, 527], [722, 520], [800, 620], [1000, 700], [1000, 835], [900, 830], [790, 765], [742, 737], [702, 692], [650, 664], [634, 625], [646, 604], [676, 607], [680, 590], [688, 562]], piv: [692, 572], junta: 26, anda: { agua: -11, vento: -15, luz: -11, escuridao: -11 } },
      outro: { pol: [[268, 518], [290, 524], [318, 556], [334, 590], [322, 604], [345, 606], [354, 628], [345, 652], [322, 680], [290, 727], [262, 737], [240, 732], [200, 748], [60, 832], [8, 835], [8, 790], [130, 690], [195, 625], [232, 590]], piv: [306, 562], junta: 26, anda: OUTROS(-8) } } },
    rainha: { fogo: { emissores: [c('arma', 814, 375, 190, 320), r('corpo', [[140, 850], [165, 765], [310, 730]], 45, 170, { f: .85 }), r('arma', [[715, 870], [790, 850], [835, 780]], 40, 140, { f: .75, lado: 1 })] },
      agua: { emissores: [agua('arma', 825, 330, 200), fita('corpo', [[165, 385], [120, 470], [280, 575], [330, 660], [180, 750], [135, 850]], 60, 90)] },
      partes: { arma: { pol: [[670, 95], [672, 330], [700, 392], [721, 420], [723, 545], [717, 578], [710, 608], [716, 634], [704, 648], [690, 700], [672, 800], [657, 868], [655, 930], [668, 965], [730, 965], [960, 900], [960, 95]], piv: [742, 606], junta: 33, anda: { agua: -4, vento: -10, luz: -7, escuridao: -4 } } } },
    valquiria: { fogo: { emissores: [r('arma', [[785, 400], [815, 300], [858, 150]], 50, 190), r('asa', [[20, 190], [150, 270], [290, 350]], 40, 130, { f: .7 }), c('corpo', 302, 655, 90, 150, { ...FR, f: .6, luz: .4 })] },
      partes: { arma: { pol: [], piv: [730, 628], anda: { agua: -15, vento: -19, luz: 2, escuridao: -15 } },
        asa: { pol: [[-10, 150], [20, 142], [190, 222], [283, 285], [314, 345], [320, 385], [345, 430], [359, 455], [346, 476], [330, 494], [314, 490], [285, 491], [250, 505], [222, 536], [185, 538], [130, 515], [90, 478], [50, 432], [5, 372], [-10, 260]], piv: [338, 470], junta: 14, anda: OUTROS(-8) } } },
    anubis: { fogo: { emissores: [r('arma', [[912, 150], [952, 280], [905, 440]], 45, 190), r('corpo', [[280, 915], [420, 935], [560, 935], [700, 915]], 60, 240, { f: .9 })] },
      partes: { arma: { pol: [[735, 100], [735, 520], [748, 546], [740, 575], [741, 600], [752, 618], [752, 640], [735, 730], [716, 800], [711, 850], [703, 862], [696, 897], [707, 915], [713, 936], [735, 950], [760, 900], [790, 700], [835, 622], [990, 560], [990, 100]], piv: [772, 580], junta: 34, anda: { agua: -18, vento: -20, luz: -11, escuridao: -18 } } } },
    arcanjo: { agua: { emissores: [fita('arma', [[690, 760], [820, 845], [940, 925]], 60, 130), fita('corpo', [[425, 322], [460, 336], [505, 341], [550, 336], [585, 322]], 22, 90, { f: .7 })] } /* linha presa ao halo: não deixa rastro no golpe */, partes: {
      arma: { pol: [[720, 724], [722, 710], [740, 703], [767, 712], [764, 746], [784, 762], [975, 888], [988, 945], [960, 950], [890, 940], [800, 890], [745, 845], [714, 802], [702, 816], [690, 832], [664, 824], [662, 802], [690, 782], [706, 766], [708, 745]], piv: [704, 772], anda: { agua: -15, vento: -13, luz: -7, escuridao: -15 } },
      asa0: { pol: [[985, 290], [740, 350], [668, 410], [655, 470], [632, 545], [629, 563], [652, 563], [668, 585], [673, 612], [667, 628], [680, 640], [692, 667], [720, 668], [985, 640]], piv: [640, 566], anda: { agua: 0, vento: -10, luz: -5, escuridao: 0 }, por: { escuridao: 'agua', agua: [[625, 345], [965, 330], [965, 800], [900, 862], [868, 848], [800, 785], [760, 745], [737, 692], [725, 674], [700, 652], [672, 642], [655, 632], [650, 604], [642, 588], [636, 572], [618, 562], [614, 545], [629, 500], [640, 440], [640, 380]] } },
      asa1: { pol: [[20, 290], [240, 350], [345, 405], [374, 440], [377, 490], [409, 550], [405, 563], [385, 570], [372, 595], [372, 622], [356, 640], [340, 664], [300, 667], [20, 700]], piv: [398, 566], anda: { agua: 0, vento: -5, luz: -11, escuridao: 0 }, por: { escuridao: 'agua', agua: [[50, 330], [330, 340], [356, 380], [364, 430], [366, 480], [392, 545], [392, 560], [372, 572], [362, 590], [362, 612], [368, 625], [352, 640], [330, 655], [300, 682], [262, 702], [240, 742], [190, 792], [130, 862], [50, 862]] } },
      manga0: { pol: [[610, 628], [640, 628], [676, 640], [700, 680], [717, 702], [718, 735], [708, 760], [690, 782], [655, 800], [640, 775], [624, 735], [612, 690]], anda: { agua: -14, vento: -14, luz: -10, escuridao: -14 } },
      manga1: { pol: [[396, 634], [362, 630], [335, 660], [305, 690], [288, 715], [282, 768], [335, 796], [384, 797], [390, 760], [395, 700]], anda: { agua: -13, vento: -13, luz: -8, escuridao: -13 } } } },
    ancestral: { fogo: { emissores: [c('corpo', 205, 700, 110, 220), r('corpo', [[535, 590], [548, 480], [600, 420]], 40, 160, { f: .9 }), c('corpo', 728, 640, 60, 90, { ...FR, f: .5, dir: 70 })] },
      agua: { emissores: [agua('corpo', 165, 690, 180), fita('corpo', [[535, 590], [548, 480], [600, 420]], 50, 110, { onde: 'tras', f: .7 })] }, /* na crina, longe do focinho */
      partes: { asa: { pol: [[0, 335], [100, 335], [250, 350], [300, 385], [385, 430], [398, 428], [430, 468], [445, 495], [432, 530], [432, 600], [436, 640], [415, 668], [392, 690], [330, 692], [285, 700], [268, 735], [240, 640], [200, 592], [105, 615], [95, 590], [150, 540], [150, 470], [120, 410], [20, 368]], piv: [412, 655], junta: 32, anda: { agua: -8, vento: 0, luz: 0, escuridao: -8 },
        por: { luz: 'vento', vento: [[60, 345], [110, 335], [250, 385], [350, 420], [395, 440], [430, 480], [425, 510], [418, 560], [418, 620], [428, 655], [385, 668], [370, 700], [396, 725], [380, 744], [340, 742], [300, 705], [242, 655], [170, 580], [90, 500], [55, 420]] } } } },
    fada: { fogo: { emissores: [c('arma', 718, 300, 120, 220)] }, partes: { arma: { pol: [], piv: [671, 483], anda: { agua: 6, vento: 0, luz: 27, escuridao: 6 }, alto: { luz: 21 } } } },
    cavaleiro: { partes: { arma: { pol: [], piv: [366, 656], anda: { agua: 10, vento: 10, luz: 0, escuridao: 10 } } } },
    dragao: { fogo: { emissores: [c('corpo', 625, 905, 110, 220), r('corpo', [[318, 640], [372, 575], [440, 548]], 40, 150)] } },
    bruxinha: { fogo: { emissores: [c('arma', 734, 392, 100, 190), r('caldeirao', [[385, 712], [430, 728], [474, 734], [520, 728], [565, 712]], 30, 170, FR), c('corpo', 300, 508, 60, 100, { f: .8 })] } },
    lampiao: { fogo: { emissores: [c('outro', 680, 500, 40, 52, { ...FR, preso: 1 })] }, agua: { emissores: [agua('outro', 680, 474, 62, { preso: 1 })] }, vento: { emissores: [{ t: 'vento', em: 'outro', p: [680, 474], tam: [66, 52], preso: 1 }] }, luz: { emissores: [{ t: 'luz', em: 'outro', p: [680, 474], tam: [150, 120], onde: 'frente', preso: 1 }] }, escuridao: { emissores: [{ t: 'sombra', em: 'outro', p: [680, 500], tam: [42, 56], onde: 'frente', preso: 1 }] } },
    campeao: { partes: { arma: { pol: [], piv: [380, 575], anda: OUTROS(0) } } },
    dancarina: { fogo: { emissores: [r('corpo', [[62, 690], [150, 615], [300, 575]], 40, 150), r('corpo', [[690, 600], [800, 640], [880, 750]], 40, 150, { lado: 1 }), r('corpo', [[112, 330], [160, 200], [330, 145]], 40, 140, { f: .8 }), r('corpo', [[690, 235], [780, 290], [802, 390]], 40, 130, { f: .75, lado: 1 }), c('corpo', 655, 200, 70, 130, { f: .6, luz: .4 })] },
      ...Object.fromEntries([['agua', 'agua'], ['vento', 'vento'], ['escuridao', 'sombra']].map(([el, t]) => [el, { emissores: [[[100, 330], [150, 200], [310, 150]], [[680, 235], [770, 290], [790, 385]], [[290, 580], [140, 620], [55, 695]], [[680, 605], [790, 640], [870, 750]]].map(l => t === 'sombra' ? { t, em: 'corpo', l, tam: [50, 190], onde: 'tras', f: .75 } : { t, em: 'corpo', l, tam: [60, 90], onde: 'frente' }) }])) }
  };
  for (const f of HD) { FAMILIAS[f].hd = 1; if (FAMILIAS[f].ossos) delete FAMILIAS[f].ossos.limpa; for (const el in VIVO[f]) { for (const c of ['apaga', 'limpa', 'vaza', 'queima', 'qz', 'min']) delete VIVO[f][el][c]; Object.assign(VIVO[f][el], AJUSTE[f] && AJUSTE[f][el]); }
    const P = AJUSTE[f] && AJUSTE[f].partes; for (const ch in P) {
      const { anda = {}, por = {}, eixo = {}, alto = {}, ...o } = P[ch], n = ch.replace(/\d/, ''), q = FAMILIAS[f].partes.filter(x => x.n === n)[+ch.slice(n.length) || 0], pol = el => typeof por[el] === 'string' ? por[por[el]] : por[el] || o.pol; delete q.por; delete q.cobre; o.piv = o.piv || q.piv; Object.assign(q, o);
      for (const el in anda) { const d = anda[el]; (q.por = q.por || {})[el] = { pol: pol(el).map(([x, y]) => [x + d, y]), piv: [o.piv[0] + d + (eixo[el] || 0), o.piv[1] + (alto[el] || 0)], ...(o.cobre ? { cobre: o.cobre } : {}) }; } } }
  /* ---- artes do dono em HD (01/01/2027): figura inteira numa folha, sem corte. Recorte em trabalho/macaco-hd/recorte.js ---- */
  { const arte = (f, o, pontos) => { const F = FAMILIAS[f]; for (const c of ['solta', 'ossos', 'migalha', 'bate', 'cauda', 'passos', 'ginga', 'vira']) delete F[c]; Object.assign(F, { hd: 1, pronta: 1, partes: [], eixo: 500, chao: 970 }, o);
      const V = VIVO[f] = VIVO[f] || {}; for (const el of ['fogo', 'agua', 'vento', 'luz', 'escuridao']) V[el] = { emissores: pontos.map(([x, y, w, m]) => el === 'fogo' ? c('corpo', x, y + w * .2, w, w * 1.5, m) : { t: el === 'escuridao' ? 'sombra' : el, em: 'corpo', p: [x, y], tam: el === 'escuridao' ? [w, w * 1.5] : [w, w * .85], ...m }) }; };
    arte('macaco', { topo: 172, rosto: [460, 385, 330], ginga: .12, pano: .3, sombra: .6 }, []);
    arte('valquiria', { topo: 134, rosto: [500, 350, 300], voa: 0, pano: 0, sombra: .5, golpe: { arco: 0, magia: 0, outro: 0, curva: .8 } }, []);
    arte('arcanjo', { topo: 95, rosto: [500, 340, 330], voa: 0, pano: 0, sombra: .5, golpe: { arco: 0, magia: 0, outro: 0, curva: .7 } }, []); }
  /* repintadas em 01/01/2027 (_ferramenta/): tinta = mostra a pintura como foi feita, sem a luz do cenário por cima, e mantém as partes que se mexem */
  for (const f of 'samurai panda ninja rainha dancarina anubis ancestral fada cavaleiro campeao dragao bruxinha lampiao'.split(' ')) FAMILIAS[f].tinta = 1;
  for (const f in VIVO) FAMILIAS[f].vivo = VIVO[f];
  fada.dobra = 1; campeao.vao = [436, 545, 832]; lampiao.vao = [480, 515, 835];  return { FAMILIAS };
})();
globalThis.FAMILIAS = FAMILIAS;
