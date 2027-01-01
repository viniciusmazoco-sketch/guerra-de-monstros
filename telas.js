/* Farol das Feras: composição das telas "torre e maré".
   Não troca regra nem ação: só embrulha as funções de tela que já existem (principal.js, fera.js) para somar cena e classes.
   Carregado por último, depois de principal.js. O visual fica em tema.css. */
(() => {
  /* embrulha uma função global; quem a chama pelo nome passa a usar a nova */
  const embrulha = (nome, f) => { const a = globalThis[nome]; if (typeof a === 'function') globalThis[nome] = function (...x) { return f.call(this, a, ...x); }; };

  /* ---- o mar de noite atrás das telas: céu, farol ao longe e três ondas em distâncias diferentes ---- */
  const mare = document.createElement('div'); mare.id = 'mare'; mare.setAttribute('aria-hidden', 'true');
  mare.innerHTML = `<i class="m-ceu"></i><i class="m-estrelas"></i><i class="m-raio"></i>
  <svg class="m-torre" viewBox="0 0 120 200"><path class="rocha" d="M0 200C10 178 26 172 34 158C42 150 50 150 58 148H72C82 150 88 160 96 170C106 180 114 188 120 200Z"/><path class="corpo" d="M52 150L56 62H74L78 150Z"/><path class="faixa" d="M54.500 96L55.300 80H74.800L75.500 96ZM53 128L53.800 112H76.300L77 128Z"/><path class="corpo" d="M50 62V57H80V62ZM54 36L65 24L76 36Z"/><path class="luzT" d="M57 37H73V56H57Z"/></svg>
  <i class="m-onda a"></i><i class="m-onda b"></i><i class="m-onda c"></i>`;
  document.body.prepend(mare);

  /* ---- a tela atual vira marca no corpo da página, para o tema compor cada uma ---- */
  const marca = () => { document.body.dataset.tela = tela; document.body.dataset.aba = tela === 'mapa' ? aba : ''; };
  embrulha('desenha', (a, sobe) => { marca(); a(sobe); marca(); });

  /* ---- coleção: a equipe de pé no convés, antes das cartas ---- */
  embrulha('tFeras', a => {
    const time = S.time.map(acha).filter(Boolean);
    const conves = `<div class="conves" style="--n:${time.length || 1}"><img class="conF" src="img/bg_topo.jpg" alt=""><h2>Sua equipe</h2><div class="conL">${time.map((f, i) => `<button data-a="ficha ${f.i} status" aria-label="${FERAS[f.id].n}, nível ${f.lv}, na equipe">${recorte(f.id)}<span><b>${FERAS[f.id].n}</b><small>${i ? '' : 'Líder, '}${i ? 'Nível' : 'nível'} ${f.lv}</small></span></button>`).join('')}</div></div>`;
    return a().replace('<div class="pag">', `<div class="pag comConves">${conves}`);
  });

  /* ---- folhas: cada uma diz o que é; o preparo ganha a balança de poder e o cenário da fase ---- */
  const numero = e => +(e ? e.textContent : '').replace(/\D/g, '') || 0;
  embrulha('folha', (a, h) => {
    a(h); const d = $('#folha'), t = d.querySelector('.ficha') ? 'ficha' : d.querySelector('.prep .vagas') ? 'preparo' : d.querySelector('.missao.of') ? 'loja' : d.querySelector('.trocaL') ? 'troca' : d.querySelector('.prep') ? 'sombra' : d.querySelector('.placar') ? 'placar' : d.querySelector('.missao') ? 'missoes' : ''; d.dataset.tipo = t;
    if (t === 'preparo') {
      const q = d.querySelector('.duelo'), [eu, eles] = [...q.querySelectorAll('b')].map(numero), img = d.querySelector('.prepT>img');
      q.style.setProperty('--k', eu + eles ? Math.max(.06, Math.min(.94, eu / (eu + eles))).toFixed(3) : .5);
      /* fera fraca: o aviso curto e o botão sobem para antes das vagas; a explicação fica embaixo */
      const fr = d.querySelector('.fraca'), vg = d.querySelector('.vagasT');
      if (fr && vg) { const s = document.createElement('div'), nomes = fr.querySelector('b').textContent, nv = (fr.textContent.match(/nível (\d+) desta luta/) || [])[1], bt = fr.querySelector('.bt'); s.className = 'fraco1'; s.innerHTML = `<p><b></b> bem abaixo do nível ${nv || 'da luta'}</p>`; s.querySelector('b').textContent = nomes; if (bt) s.append(bt); vg.before(s); }
      if (img) d.querySelector('.prep').style.setProperty('--lugar', `url("${img.getAttribute('src')}")`);
    }
  });

  /* ---- farol: a fera fica entre o caminho e as flores, maior, com as lanternas de um lado e a torre do outro ---- */
  embrulha('tFarol', (a, t) => {
    a(t); const c = t.querySelector('.casa'), br = t.querySelector('.casaT br'); if (br) br.before(' '); if (c && !c.querySelector('.frente')) c.querySelector('.base').insertAdjacentHTML('beforebegin', '<div class="frente" aria-hidden="true"><img src="img/bg_farol.jpg" alt=""></div><i class="orvalho" aria-hidden="true"></i>');
  });
  globalThis.enquadraCasa = function (ar, alt) {
    const mede = Object.getPrototypeOf(ar).mede;
    ar.mede = function () {
      mede.call(this); const w = this.alvo.clientWidth || 1, h = this.alvo.clientHeight || 1, r = this.retrato, tan = Math.tan(this.base.f * Math.PI / 360), larg = alt * 1.2;
      const g = this.alvo.closest('.casa'), base = g && g.querySelector('.guia'), livre = r && base ? Math.min(.42, (base.offsetHeight + 62) / h) : .17;
      const vis = Math.max(alt / (r ? Math.min(.42, .86 - livre - .1) : .66), larg / (r ? .82 : .46) * h / w), pe = livre, d = vis / 2 / tan, y = vis * (.5 - pe);
      this.base.p.set(0, y + .25, d); this.base.o.set(0, y, 0); this.camP.copy(this.base.p); this.camO.copy(this.base.o);
      this.cam.setViewOffset(w, h, r ? -w * .1 : -w * .1, 0, w, h);
    };
    ar.mede();
  };

  marca(); if (casa) fechaCasa(); $('#tela').innerHTML = ''; desenha(true);
})();
