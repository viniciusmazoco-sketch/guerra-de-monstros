/* Regras de runa que não cabem em equip.js. Nada aqui mexe na tela.
   Campo no progresso: runa.rv = [{ a, v, g }], os secundários novos de uma reavaliação já paga e ainda sem escolha (ver pzItemLimpo) */

/* Paga 1 Pedra do Recomeço e devolve a runa nova, sem mexer na atual. Se já havia uma esperando escolha, devolve essa e não gasta nada.
   null (e nada muda): runa que não pode ou falta de pedra. Quem chama salva logo depois */
function rnReavPaga(S, x, rnd = Math.random) {
  if (podeReavaliar(x)) return null;
  if (!x.rv) {
    if (S.recomeco < 1) return null;
    const y = reavalia(x, rnd); S.recomeco--; x.rv = y.sub;
  }
  const nova = JSON.parse(JSON.stringify(x)); nova.sub = nova.rv; delete nova.rv;
  return nova;
}
/* fim da escolha: aceita troca os secundários; sem aceitar, tudo fica como estava. false se não havia nada esperando */
function rnReavFecha(x, aceita) {
  if (!x.rv) return false;
  if (aceita) x.sub = x.rv;
  delete x.rv;
  return true;
}

/* A nota, aberta em partes, na mesma conta de nota() em equip.js:
   principal: até 35 pontos, o valor atual dividido pelo maior possível (6 estrelas, +15).
   secundários: até 65 pontos. Cada um conta em "sorteios cheios" (valor com grind dividido pelo maior de um sorteio); 8 sorteios cheios = 65.
   Devolve { total, principal, secundarios, sorteios } */
function rnNotaPartes(x) {
  const max = ATRS[x.m[0]].max * (x.t ? .5 : 1), cheio = (a, v) => v / ATRS[a].sub[1];
  const sorteios = (x.x ? cheio(...x.x) : 0) + x.sub.reduce((t, s) => t + cheio(s.a, s.v + (s.g || 0)), 0);
  const total = nota(x), principal = Math.min(total, Math.round(35 * x.m[1] / max));
  return { total, principal, secundarios: total - principal, sorteios: Math.round(sorteios * 10) / 10 };
}
function rnNotaTexto(x) {
  const p = rnNotaPartes(x);
  return `<b>Nota ${p.total} de 100.</b> Principal: ${p.principal} de 35, cresce com estrelas e nível. Secundários: ${p.secundarios} de 65, somam ${String(p.sorteios).replace('.', ',')} sorteios no valor máximo (8 ou mais valem os 65), já com grind e gema. A nota mede a força da runa, não se ela combina com a fera.`;
}
