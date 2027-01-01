# Guerra de Monstros

RPG de navegador de colecionar monstros, só contra a máquina. Monstros, nomes, textos e artes são próprios do jogo.

## Como abrir

Precisa de um servidor local e de internet (a Three.js vem de um CDN). Na pasta do jogo:

    python -m http.server 8000

Depois abra http://localhost:8000

## Onde fica cada coisa

| Arquivo | O que tem |
|---|---|
| `bestiario.js` | Os 80 monstros: nomes, atributos, habilidades, passivas e lideranças |
| `mais-habilidades.js` | Ajustes das habilidades, por cima do bestiário |
| `combate.js` | Regras da luta |
| `luta.js`, `visual-luta.js` | Tela da luta, posição e direção dos monstros |
| `arena3d.js`, `arena-guerra.js` | Arena e câmera |
| `figura2d.js`, `familias.js` | Monstros em 2D |
| `fera3d.js`, `campeao3d.js`, `fada3d.js`, `cavaleiro3d.js`, `m3d/` | Monstros em 3D |
| `equip.js`, `premios.js` | Runas, prêmios, fases e progresso |
| `familias-novas.js` | Quatro famílias escondidas, à espera de arte |
| `img/f`, `img/c` | Figuras e cartas dos monstros |

## Tarefa aberta: equipe de costas

Com a tela deitada, a equipe do jogador deve ficar de costas para ele e de frente para os inimigos.

- A direção é definida em `const virar`, em `visual-luta.js`.
- Dragão, Campeão, Fada e Cavaleiro são 3D: basta acertar o ângulo.
- As outras 12 famílias são 2D e precisam de arte de costas. O jogo procura `img/f/<id>_costas.webp` para os ids listados em `VLUTA.COSTAS`. Exemplo de id: `nv_rainha_agua`.

## Regras para quem for mexer

- Mudar só o necessário; não reescrever o jogo.
- Não apagar nem quebrar o progresso salvo.
- Manter arte, nomes e textos próprios. Não copiar de outros jogos.
- Jogar uma luta até o fim antes de entregar.

## Créditos

Cenários de artistas do Pixabay (Licença de Conteúdo do Pixabay) e texturas do Poly Haven (CC0). Os demais créditos estão em Opções, dentro do jogo.