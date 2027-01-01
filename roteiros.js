/* Farol das Feras: roteiro visual de cada habilidade ativa, para o golpe parecer com o nome.
   Só dados: ROTEIRO['nv_<família>_<elemento>'].h1 / .h2 / .h3 = { prep, cores: [principal, clara], forma, n, forca, fim }.
   Cada linha: forma n fim prep cor-principal cor-clara. Em golpe múltiplo, n é o número de golpes.
   A força sai da regra: h1 = 1; h2 = 2, ou 3 nas famílias de 5 estrelas. */
(() => {
  const ELEMENTOS = ['agua', 'vento', 'fogo', 'luz', 'escuridao'];
  /* família: [estrelas, h1 e h2 de água, vento, fogo, luz e escuridão, nesta ordem] */
  const TABELA = {
    campeao: [4,
      'corte 1 brilho nenhum #3fa9e0 #e8fbff',        // Corte de Espuma
      'onda 2 estilhaco carga #1f86c9 #a8ecff',       // Maré na Lâmina
      'corte 2 nenhum nenhum #5fc46a #dcffd0',        // Talho Duplo
      'impacto 1 anel carga #3fae7a #d3ffe6',         // Salto do Mirante
      'corte 1 fumaca nenhum #f0662a #ffd08a',        // Corte em Brasa
      'corte 1 brilho aura #e8431f #ffb454',          // Meia-lua de Fogo
      'corte 1 brilho nenhum #f5b95c #fff1cf',        // Fio de Alvorada
      'halo 1 brilho selo #ffd24a #fffbe0',           // Facho do Farol
      'corte 1 fumaca nenhum #7d63c9 #d9ccff',        // Corte sem Lua
      'lanca 1 fumaca carga #9a6be0 #ffe2a6'],        // Última Vela
    dragao: [5,
      'garra 2 anel nenhum #2b8fd6 #c2f2ff',          // Mordida de Maré
      'onda 3 anel carga #1576c4 #8fe6ff',            // Vagalhão
      'garra 2 nenhum nenhum #58b98a #e0fff0',        // Mordida de Rajada
      'espiral 3 fumaca aura #3fa58a #c9fff0',        // Asas de Tufão
      'garra 2 fumaca nenhum #e8542a #ffc07a',        // Mordida de Brasa
      'chuva 5 estilhaco carga #f0401a #ffc13d',      // Chuva de Magma
      'garra 2 brilho nenhum #e8b52e #fff3b8',        // Mordida Dourada
      'raio 4 brilho selo #ffc93c #fffdea',           // Colunas de Sol
      'garra 3 fumaca nenhum #7a55c7 #c7b0ff',        // Mordida da Fossa
      'chuva 5 fumaca selo #6f58b8 #b9a8f0'],         // Chuva Negra
    cavaleiro: [5,
      'corte 1 estilhaco nenhum #6cc4ec #f0fcff',     // Lâmina Glacial
      'gelo 5 estilhaco selo #4aa6dc #e2f8ff',        // Muralha de Inverno
      'corte 2 nenhum nenhum #7cc860 #f0ffd0',        // Corte Rasante
      'garra 3 estilhaco carga #8aa84a #f5f0c0',      // Queda do Gavião
      'impacto 1 estilhaco nenhum #ee5a24 #ffe08a',   // Golpe de Forja
      'impacto 1 anel carga #d9361c #ffa53a',         // Bigorna do Inferno
      'lanca 1 brilho nenhum #ead27a #fffdf0',        // Justa Clara
      'halo 2 anel selo #f0d27a #ffffff',             // Voto de Proteção
      'corte 1 anel nenhum #8a7fb5 #dcd6f5',          // Lâmina Oca
      'halo 2 estilhaco selo #6a5fd0 #cfd4ff'],       // Meia-noite em Ponto
    lampiao: [4,
      'gelo 1 nenhum nenhum #6fc6f0 #f2fdff',         // Carta de Gelo
      'gelo 5 fumaca selo #58b4e6 #ffffff',           // Número da Nevasca
      'espiral 1 nenhum nenhum #7ebf3f #eaffb8',      // Pião de Folhas
      'halo 2 fumaca selo #4fbf8f #d8ffe9',           // Troca de Lugar
      'chamas 1 estilhaco nenhum #ff7a2e #ffe09a',    // Bola de Pavio
      'estrelas 5 estilhaco carga #ff4f3a #ffd84a',   // Grande Final
      'raio 1 brilho nenhum #ffd95a #ffffff',         // Lampejo
      'estrelas 4 brilho aura #ffcf4d #ffe9f3',       // Bis!
      'onda 1 fumaca nenhum #8b5fbf #e3c8ff',         // Lenço Preto
      'corte 1 estilhaco selo #9b5fd6 #f0e0ff'],      // Serrado ao Meio
    fada: [3,
      'bolhas 2 nenhum nenhum #55b8ea #e6fbff',       // Respingo
      'bolhas 5 brilho aura #7fd4ec #f4ffff',         // Banho de Orvalho
      'petalas 3 nenhum nenhum #57b84a #d6ffb0',      // Sopro de Trevo
      'petalas 5 anel aura #3f9f52 #e6ffb8',          // Ciranda do Bosque
      'estrelas 1 estilhaco nenhum #ff8a3a #fff0a0',  // Fagulha
      'estrelas 5 estilhaco selo #ff6a2a #ffe070',    // Dança das Faíscas
      'raio 1 anel nenhum #f0a81e #ffe9a0',           // Raio de Mel
      'halo 3 brilho selo #f2b01e #ffefb0',           // Favo Dourado
      'petalas 1 fumaca nenhum #a06a9c #ecc8e0',      // Pétala Murcha
      'petalas 5 fumaca aura #7f5fc0 #e8c8ff'],       // Sono de Jardim
    bruxinha: [3,
      'gelo 1 estilhaco nenhum #7accf0 #f5feff',      // Cubo de Gelo
      'bolhas 4 anel selo #5fb8d0 #fff3c0',           // Rodada para Todos
      'petalas 1 nenhum nenhum #6fc070 #e0ffd8',      // Folha ao Vento
      'onda 3 fumaca carga #3fb58a #c8ffe0',          // Caldeirão Desgovernado
      'bolhas 1 fumaca nenhum #f2683c #ffd2a8',       // Gota Fervente
      'chamas 3 fumaca carga #e0481e #ffb04a',        // Caldeirão no Talo
      'halo 1 brilho nenhum #f7c548 #fff6d0',         // Colher de Sol
      'halo 1 fumaca selo #e9b04e #fff0d2',           // Hora do Chá
      'chuva 2 nenhum nenhum #8f6a8a #dcc0d8',        // Borra no Fundo
      'chuva 4 fumaca selo #8c5cc8 #d8b8f5'],         // Chá das Três da Manhã
    panda: [3,
      'impacto 1 anel nenhum #3d9fd8 #d0f4ff',        // Palma de Rio
      'onda 2 anel aura #2f98b8 #c8ffe6',             // Onda do Bambuzal
      'impacto 2 nenhum nenhum #8bb84a #f0ffc0',      // Bastonada
      'espiral 2 anel carga #6fae3c #eaffb0',         // Giro de Taquara
      'impacto 1 fumaca nenhum #f04f2a #ffc890',      // Soco Ardido
      'impacto 3 estilhaco carga #dc2f22 #ffb03a',    // Mil Pimentas
      'impacto 1 brilho nenhum #f5c64a #fff8dc',      // Toque do Sol
      'bolhas 3 brilho aura #f0cf86 #fffaf0',         // Sesta Sagrada
      'impacto 1 anel nenhum #7a62c4 #d4c6ff',        // Palma Escura
      'fenda 2 fumaca carga #8468b0 #ddcff5'],        // Tombo do Mestre
    macaco: [3,
      'impacto 1 brilho nenhum #48aee4 #e4faff',      // Bastão Molhado
      'onda 1 brilho aura #62c0e8 #fff6b8',           // Escorregão Real
      'corte 2 anel nenhum #62c49a #e6fff2',          // Pirueta
      'impacto 1 fumaca carga #7cc8b0 #ffffff',       // Salto da Nuvem
      'impacto 1 estilhaco nenhum #f2702c #ffd79a',   // Bastão em Brasa
      'espiral 2 brilho aura #f0501e #ffc247',        // Roda de Fogo
      'impacto 1 anel nenhum #f7b733 #fff2c2',        // Bastão Solar
      'estrelas 5 brilho selo #ffd23f #fff5c8',       // Viva o Rei!
      'impacto 1 fumaca nenhum #8a6a9e #d9c4e6',      // Bastão Sujo
      'cruz 1 estilhaco carga #8d4fd0 #f0cfff'],      // Golpe de Estado
    ninja: [3,
      'corte 1 fumaca nenhum #7fb6d0 #edf8fc',        // Lâmina de Névoa
      'onda 2 fumaca aura #6aa8c8 #e2f4fa',           // Bruma Cortante
      'corte 2 brilho nenhum #3fb46a #c8ffd4',        // Corte Gêmeo
      'corte 4 nenhum carga #4fae3c #d8ff9c',         // Quatro Folhas
      'corte 1 brilho nenhum #ff6a2a #ffe2a0',        // Corte Aceso
      'cruz 2 fumaca carga #f04420 #ffb848',          // Cruz de Fogo
      'corte 1 nenhum nenhum #f0dc9a #ffffff',        // Fio Claro
      'raio 2 nenhum carga #ffe36a #ffffff',          // Relâmpago Mudo
      'lanca 1 nenhum nenhum #8878c8 #e0d8ff',        // Punhal Mudo
      'corte 5 fumaca selo #6c5cc0 #c0b4f0'],         // Mil Vultos
    barbaro: [3,
      'corte 1 anel nenhum #56b0de #e0f6ff',          // Machado Frio
      'impacto 1 estilhaco carga #4fb0e0 #f4feff',    // Quebra-gelo
      'corte 2 estilhaco nenhum #8aa84a #eef5b8',     // Machadada Dupla
      'espiral 3 nenhum aura #5fae5a #dcf5c0',        // Redemoinho de Machados
      'corte 1 estilhaco nenhum #d8382a #ffb08a',     // Machado Rubro
      'fenda 3 estilhaco carga #e8501c #ffb83a',      // Racha-chão
      'corte 1 anel nenhum #e8c860 #fffbe8',          // Machado Claro
      'halo 2 anel aura #e0a83c #fff0c8',             // Muro de Barbas
      'garra 1 nenhum nenhum #9058c0 #e8c4ff',        // Machado Faminto
      'corte 1 fumaca carga #7b54c8 #e2d2ff'],        // Sentença
    quimera: [3,
      'garra 1 estilhaco nenhum #5cb8e8 #f0fcff',     // Dentada Fria
      'onda 3 estilhaco carga #68bce4 #f0fbff',       // Rugido de Geada
      'garra 1 nenhum nenhum #88b83e #f2ffc0',        // Dentada Ligeira
      'garra 3 nenhum carga #5f9e3a #e0f59a',         // Caçada
      'garra 1 fumaca nenhum #f06a30 #ffd0a0',        // Dentada Quente
      'chamas 4 fumaca carga #f2561e #ffbe55',        // Rugido em Brasa
      'garra 1 brilho nenhum #f2ca58 #fffae0',        // Dentada Clara
      'halo 3 anel aura #f0a63a #ffe8b0',             // Rugido do Bando
      'garra 1 anel nenhum #7658b8 #d0b8f8',          // Dentada Escura
      'espiral 3 fumaca selo #8a4fc4 #e0a8ff'],       // Pesadelo
    samurai: [4,
      'corte 1 brilho nenhum #4a94d0 #d4ecff',        // Corte de Chuva
      'onda 1 anel carga #3888c0 #c4f0f0',            // Lâmina do Lago
      'corte 2 fumaca nenhum #94b83c #f4ffb4',        // Corte do Capim
      'corte 1 nenhum carga #6cc08a #ffffff',         // Corte Único
      'corte 1 nenhum nenhum #d02c2c #ffa890',        // Corte Rubro
      'corte 1 brilho aura #f05a3c #ffc890',          // Fio do Sol Poente
      'corte 1 estilhaco nenhum #f0c040 #ffffff',     // Corte Honrado
      'petalas 4 brilho selo #f0b840 #ffe0e0',        // Estandarte
      'corte 1 nenhum nenhum #7468a8 #cfc8ec',        // Corte Vazio
      'cruz 2 fumaca carga #6a54c4 #ccc0ff'],         // Dois Caminhos
    anubis: [4,
      'impacto 1 brilho nenhum #2f86b8 #b8ecf0',      // Golpe da Cheia
      'onda 4 brilho selo #2a94b4 #c0f5e4',           // Cheia Sagrada
      'impacto 1 fumaca nenhum #b0a850 #f5ecbc',      // Golpe de Areia
      'espiral 4 fumaca aura #a8b04c #f2ecb0',        // Tempestade Seca
      'lanca 1 estilhaco nenhum #ee6a2a #ffd490',     // Golpe de Brasa
      'fenda 2 brilho selo #f07818 #ffe070',          // Sol Enterrado
      'lanca 1 anel nenhum #e6b030 #fff0b0',          // Golpe Dourado
      'halo 2 brilho aura #f2c23a #fffbe6',           // Segunda Chance
      'impacto 1 estilhaco nenhum #7c68a8 #d4c8e8',   // Golpe da Cripta
      'halo 3 fumaca selo #7a5cc8 #e6cf90'],          // Sono dos Reis
    dancarina: [4,
      'onda 1 nenhum nenhum #4cb0d8 #d8f8ff',         // Fita Molhada
      'bolhas 5 anel aura #4aa8e0 #dcf6ff',           // Dança da Chuva
      'espiral 1 anel nenhum #66c890 #e4fff0',        // Fita Ligeira
      'petalas 5 brilho aura #58bc78 #ffe4f0',        // Roda de Fitas
      'espiral 1 fumaca nenhum #f5622e #ffcc88',      // Fita em Brasa
      'chamas 5 brilho aura #f04a28 #ffc860',         // Dança do Fogo
      'espiral 1 brilho nenhum #f5d878 #fffdf0',      // Fita Clara
      'halo 4 brilho selo #f7dc8c #ffffff',           // Véu de Luz
      'espiral 1 fumaca nenhum #8058b8 #dcb8f4',      // Fita Sombria
      'espiral 5 anel selo #a050d0 #ffc0f0'],         // Hipnose
    sucubo: [4,
      'bolhas 1 estilhaco nenhum #58b0f0 #f0e8ff',    // Bolha Marota
      'gelo 4 anel selo #5ab8e0 #eafcff',             // Poço Congelado
      'onda 2 anel nenhum #70c890 #f0ffe8',           // Assobio
      'espiral 4 nenhum carga #4cb880 #d8ffd0',       // Ventania Marota
      'chamas 1 fumaca nenhum #ff6838 #ffe0a8',       // Brasinha
      'chuva 5 brilho selo #ff5a28 #ffe468',          // Chuva de Faíscas
      'estrelas 1 brilho nenhum #ffd850 #fffff0',     // Estrelinha
      'estrelas 4 anel aura #f8c850 #ffe4f4',         // Travessura do Bem
      'halo 1 anel nenhum #9868c8 #f0d890',           // Badalada
      'halo 3 anel selo #7c58d0 #f0d088'],            // Sino das Três
    arcanjo: [5,
      'corte 1 estilhaco nenhum #80c8f0 #ffffff',     // Espada de Geada
      'gelo 5 brilho aura #70c0f0 #ffffff',           // Inverno Sagrado
      'corte 2 brilho nenhum #74c8a0 #f4fff8',        // Corte Alado
      'lanca 1 anel carga #48b890 #eafff6',           // Mergulho
      'corte 1 fumaca nenhum #f84c20 #ffc860',        // Espada Ardente
      'chamas 5 estilhaco selo #e83818 #ffcc50',      // Juízo de Fogo
      'cruz 1 brilho nenhum #f8c870 #ffecf0',         // Espada da Aurora
      'petalas 5 brilho aura #ffe08a #ffffff',        // Graça
      'corte 1 anel nenhum #6a58c8 #ffd890',          // Espada do Eclipse
      'raio 3 fumaca carga #7850d0 #dcc8ff'],         // Queda
    ancestral: [5,
      'garra 2 estilhaco nenhum #70b8e0 #f8feff',     // Mordida do Pico
      'onda 4 fumaca carga #88c8e8 #ffffff',          // Avalanche
      'garra 2 anel nenhum #4ca050 #ccf5a8',          // Mordida Verde
      'petalas 4 anel aura #58a860 #eaffc8',          // Sopro do Vale
      'garra 2 estilhaco nenhum #d84418 #ffb030',     // Mordida de Lava
      'fenda 4 fumaca carga #e83c14 #ffb828',         // Erupção
      'garra 2 anel nenhum #f5b020 #fff8c0',          // Mordida do Sol
      'raio 5 anel selo #f0b428 #fff4c0',             // Muralha Dourada
      'garra 2 fumaca nenhum #8868a8 #dccce8',        // Mordida da Gruta
      'chuva 5 estilhaco carga #8a70b0 #e0d4ee'],     // Desabamento
    valquiria: [5,
      'lanca 1 estilhaco nenhum #5cace0 #eaf8ff',     // Lança Fria
      'gelo 4 fumaca selo #80c4ec #ffffff',           // Parede de Neve
      'lanca 2 nenhum nenhum #5cc488 #e0ffe8',        // Lança Veloz
      'lanca 3 brilho carga #40b878 #d8fff0',         // Voo da Lança
      'lanca 1 fumaca nenhum #f85828 #ffd080',        // Lança Ardente
      'lanca 1 estilhaco carga #f03c1c #ffb440',      // Carga Flamejante
      'lanca 1 brilho nenhum #f0d068 #fffcec',        // Lança Clara
      'estrelas 5 anel aura #f8c068 #ffe6f4',         // Canto da Aurora
      'lanca 1 fumaca nenhum #7e5cc4 #d8c4fc',        // Lança Sombria
      'petalas 5 fumaca selo #6c60b8 #c8c0ec'],       // Revoada
    rainha: [5,
      'onda 1 brilho nenhum #30a8d8 #d0faff',         // Jato Real
      'bolhas 5 brilho selo #38b8c8 #e0fff0',         // Oásis
      'petalas 2 anel nenhum #5cac48 #e8f8a8',        // Folha Real
      'onda 4 brilho selo #88c070 #fff0c0',           // Miragem
      'chamas 2 brilho nenhum #fa6a20 #ffe068',       // Chama Real
      'raio 4 estilhaco selo #ff7a1a #fff0a0',        // Sol a Pino
      'raio 1 estilhaco nenhum #f5cc50 #ffffff',      // Cetro Claro
      'halo 5 brilho selo #ffcc38 #fff8d8',           // Coroação
      'raio 1 fumaca nenhum #9054d0 #ecc0ff',         // Cetro Sombrio
      'estrelas 5 fumaca aura #6c5cd0 #ffe8b0']       // Noite do Deserto
  };
  /* terceira habilidade, só das famílias de 4 e 5 estrelas: água, vento, fogo, luz e escuridão. Sempre com a força maior */
  const TERCEIRA = {
    campeao: ['raio 3 brilho selo #5cc4f0 #ffffff', 'corte 3 brilho carga #58c06a #eaffd0', 'cruz 2 estilhaco aura #f0461c #ffd070', 'raio 3 anel selo #ffd860 #ffffff', 'halo 4 fumaca selo #7a58d0 #ffdca0'],
    lampiao: ['gelo 5 estilhaco carga #60c0f0 #ffffff', 'estrelas 5 fumaca selo #58c890 #f0ffe0', 'chamas 4 estilhaco carga #ff5a24 #ffe080', 'petalas 5 brilho selo #ffc84a #ffd8ee', 'espiral 4 fumaca selo #8448c8 #f0c8ff'],
    samurai: ['halo 3 anel aura #4a9cd8 #e0f8ff', 'corte 4 brilho carga #7cc868 #ffffff', 'cruz 3 estilhaco carga #e03424 #ffb868', 'estrelas 4 anel selo #f4c448 #ffffff', 'onda 3 fumaca aura #7060c0 #d8ccff'],
    anubis: ['raio 4 anel selo #34a0c0 #d0fff0', 'fenda 4 fumaca carga #b8a448 #fff0b8', 'cruz 1 estilhaco carga #f46a20 #ffe090', 'raio 3 brilho selo #f4c840 #ffffff', 'chuva 5 fumaca selo #6c54b8 #dcd0a0'],
    dancarina: ['halo 4 brilho aura #50b8e8 #f0ffff', 'espiral 5 brilho carga #50c488 #ffe8f4', 'estrelas 5 estilhaco carga #f84c24 #ffd468', 'petalas 5 anel selo #ffe08c #ffffff', 'raio 4 fumaca selo #9048c8 #ffc8f4'],
    dragao: ['bolhas 5 anel aura #1c84d0 #a8f0ff', 'garra 5 estilhaco carga #40b498 #d8fff4', 'fenda 5 estilhaco selo #f83c14 #ffd050', 'halo 5 brilho selo #ffd040 #ffffff', 'espiral 5 fumaca selo #6448b0 #c8b0ff'],
    cavaleiro: ['impacto 1 estilhaco carga #58b4e8 #f4ffff', 'corte 5 anel carga #74c458 #f4ffd8', 'chamas 5 estilhaco selo #f04818 #ffc050', 'petalas 5 brilho selo #fff0c0 #ffffff', 'chuva 5 estilhaco selo #7460d8 #dcd8ff'],
    arcanjo: ['chuva 5 estilhaco selo #90d4f8 #ffffff', 'lanca 5 brilho carga #58c49c #f0fff8', 'cruz 3 fumaca carga #ff5020 #ffd868', 'onda 4 brilho selo #ffd878 #ffffff', 'impacto 1 fumaca carga #6848c8 #ffdc98'],
    ancestral: ['gelo 5 fumaca carga #7cc0ec #ffffff', 'halo 4 anel aura #64b46c #f0ffd0', 'fenda 3 estilhaco carga #f04410 #ffc030', 'halo 5 brilho selo #ffc030 #fffbe0', 'garra 5 fumaca carga #8060b8 #e8dcff'],
    valquiria: ['onda 4 estilhaco carga #70bcec #ffffff', 'corte 5 anel carga #48c080 #e4fff4', 'chamas 5 brilho aura #ff4c20 #ffcc58', 'halo 4 brilho selo #ffd070 #fff0fa', 'garra 5 fumaca selo #6050b0 #d0c8f4'],
    rainha: ['onda 5 anel selo #38b4d8 #e8ffff', 'espiral 5 brilho carga #70c058 #fff8c0', 'lanca 5 estilhaco carga #ff6414 #fff0a0', 'estrelas 5 anel selo #ffd848 #ffffff', 'bolhas 5 fumaca selo #7c50c8 #f0d0ff']
  };
  const monta = (linha, forca) => { const [forma, n, fim, prep, principal, clara] = linha.split(' '); return { prep, cores: [principal, clara], forma, n: +n, forca, fim }; };
  const R = {};
  for (const [fam, [estrelas, ...linhas]] of Object.entries(TABELA))
    ELEMENTOS.forEach((el, i) => { R[`nv_${fam}_${el}`] = { h1: monta(linhas[i * 2], 1), h2: monta(linhas[i * 2 + 1], estrelas === 5 ? 3 : 2), ...(TERCEIRA[fam] ? { h3: monta(TERCEIRA[fam][i], 3) } : {}) }; });
  globalThis.ROTEIRO = R;
})();
