<script>
  import { fade } from 'svelte/transition'
  import { tela } from './tela.svelte.js'
  import { FORMAS, faceDe, matrizFace, matrizFinal, recorte, simbolosDaFace } from './dados3d.js'

  // Dados 3D que caem girando e param com a face sorteada de frente; somem sozinhos (tela.svelte.js).
  const ICONE = { A: 'sucesso', B: 'adaptacao', C: 'pressao' }
  const NOME = { A: 'Sucesso', B: 'Adaptação', C: 'Pressão' }
  const INCLINA = 'rotateX(-16deg) rotateY(12deg)' // enquanto gira, um pouco de lado, para ver que é 3D
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches

  const giro = () => (Math.random() < 0.5 ? -1 : 1) * (540 + Math.floor(Math.random() * 3) * 180)
  const duracao = (i) => (parado ? 0 : 1300 + i * 90)
  // o dado gira várias voltas e termina de frente, com a face sorteada para cima
  function girar(no, { i, final }) {
    if (parado) return
    no.animate(
      [
        { transform: `${INCLINA} rotateX(${giro()}deg) rotateY(${giro()}deg) rotateZ(${giro() / 3}deg) ${final}` },
        { transform: `rotateX(0deg) rotateY(0deg) rotateZ(0deg) ${final}` }
      ],
      { duration: duracao(i), easing: 'cubic-bezier(.15,.6,.25,1)' }
    )
  }
  // e é jogado de cima, de um lado qualquer da tela, até o lugar dele, com um quique no fim
  function cair(no, i) {
    if (parado) return
    const x = Math.round((Math.random() - 0.5) * 60)
    no.animate(
      [
        { transform: `translate(${x}vw, -70vh) scale(.6)`, opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { transform: 'translate(0, 0) scale(1)', offset: 0.7 },
        { transform: 'translate(0, -14px) scale(1)', offset: 0.85 },
        { transform: 'translate(0, 0) scale(1)' }
      ],
      { duration: duracao(i), easing: 'ease-out' }
    )
  }
</script>

<div class="tela" aria-hidden="true">
  {#each tela.rolagens as r (r.id)}
    {@const S = r.S}
    <div class="grupo" class:roxo={r.roxo} transition:fade={{ duration: 350 }}>
      {#if r.quem}<p class="quem"><b>{r.quem}</b> rolou</p>{/if}
      {#each r.dados as d, i}
        {@const faces = FORMAS[d.dado]}
        {@const cima = faceDe(d.dado, d.simbolos, d.face) - 1}
        {@const final = matrizFinal(faces[cima])}
        {@const [x, y] = r.posicoes[i]}
        <div
          class="lugar"
          class:mantido={r.mantidos?.includes(i)}
          style="--s: {S}px; --fim: {duracao(i)}ms; left: calc(50% + {x - S}px); top: calc(54% + {y - S}px)"
          use:cair={i}
        >
          <div class="dado {d.dado}" style="transform: {final}" use:girar={{ i, final }}>
            {#each faces as face, k}
              <div class="face" class:cima={k === cima} style="transform: {matrizFace(face, S)}; clip-path: {recorte(face.pontos, S)}; --luz: {k === cima ? 1 : 0.78 + (k % 4) * 0.07}">
                <div class="miolo" style="clip-path: {recorte(face.pontos, S, 0.86)}">
                  {#each [...simbolosDaFace(k)] as l}<img src="./simbolos/{ICONE[l]}.svg" alt={NOME[l]} />{/each}
                </div>
              </div>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  {/each}
</div>

<style>
  .tela {
    position: fixed;
    inset: 0;
    z-index: 60;
    pointer-events: none; /* só aparece: não atrapalha cliques */
  }
  .grupo {
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse at 50% 54%, #0008, #0000 65%);
  }
  .quem {
    position: absolute;
    top: max(12px, calc(54% - min(31vh, 310px) - 44px));
    left: 50%;
    translate: -50% 0;
    margin: 0;
    padding: 3px 12px;
    border-radius: 999px;
    background: #1b1918e6;
    border: 1px solid var(--borda);
    color: var(--texto);
    font: 0.9rem system-ui, sans-serif;
    white-space: nowrap;
  }
  .roxo .quem {
    border-color: var(--roxo);
    color: var(--roxo-claro);
  }
  .lugar {
    position: absolute;
    width: calc(var(--s) * 2);
    height: calc(var(--s) * 2);
    perspective: 900px;
  }
  .lugar.mantido {
    animation: brilho 0.4s var(--fim) both;
  }
  .roxo .lugar.mantido {
    animation-name: brilho-roxo;
  }
  @keyframes brilho {
    to {
      filter: drop-shadow(0 0 8px var(--destaque)) drop-shadow(0 0 3px var(--destaque));
    }
  }
  @keyframes brilho-roxo {
    to {
      filter: drop-shadow(0 0 8px var(--roxo)) drop-shadow(0 0 3px var(--roxo-claro));
    }
  }
  .dado {
    position: relative;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
  }
  .face {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
    background: #0d0b0a; /* a borda do dado */
  }
  .miolo {
    position: absolute;
    inset: 0;
    display: flex;
    flex-wrap: wrap;
    align-content: center;
    justify-content: center;
    gap: 1px;
    filter: brightness(var(--luz));
  }
  /* quando o dado para, só a face de cima fica em destaque: as outras escurecem */
  .face:not(.cima) {
    animation: some 0.45s var(--fim) both;
  }
  @keyframes some {
    to {
      opacity: 0.18;
    }
  }
  .d6 .miolo {
    padding: 0 calc(var(--s) * 0.56);
    background: linear-gradient(145deg, #4a403a, #2b2421);
  }
  .d10 .miolo {
    padding: 0 calc(var(--s) * 0.62);
    background: linear-gradient(145deg, #5a3a30, #321e19);
  }
  .d12 .miolo {
    padding: 0 calc(var(--s) * 0.6);
    background: linear-gradient(145deg, #3a3f4e, #20232c);
  }
  .roxo .miolo {
    background: linear-gradient(145deg, var(--roxo-escuro), #2e1650);
  }
  .miolo img {
    width: calc(var(--s) * 0.42);
    height: calc(var(--s) * 0.42);
  }
  .d10 .miolo img,
  .d12 .miolo img {
    width: calc(var(--s) * 0.33);
    height: calc(var(--s) * 0.33);
  }
</style>
