<script>
  import { fade } from 'svelte/transition'

  // Veias roxas que crescem dos cantos da tela (desenho próprio). Somem com um fade quando ativa vira false.
  let { ativa = false } = $props()

  // [traço, espessura, atraso em s]: troncos saem do canto, galhos e capilares saem dos troncos
  const VEIAS = [
    ['M0 22C34 26 62 42 94 46S152 70 192 74 244 92 300 88', 4, 0],
    ['M22 0C26 32 42 62 46 96S70 158 74 200 92 250 88 306', 4, 0],
    ['M0 0C34 34 62 58 102 88S142 140 156 170', 3.2, 0.1],
    ['M94 46C104 66 108 92 132 112S162 150 176 172', 2.2, 0.45],
    ['M46 96C66 106 92 112 118 136', 2.2, 0.45],
    ['M192 74C204 58 218 54 236 38', 1.4, 0.8],
    ['M74 200C58 212 54 228 38 236', 1.4, 0.8],
    ['M244 92C252 104 266 110 282 112', 1.1, 0.9],
    ['M88 250C100 256 106 270 108 288', 1.1, 0.9],
    ['M132 112C150 102 166 106 184 98', 1.4, 0.7],
    ['M102 88C118 76 126 60 128 40', 1.2, 0.75],
    ['M156 170C170 186 172 204 186 214', 1.2, 0.85]
  ]
  const CANTOS = ['tl', 'tr', 'bl', 'br']
</script>

{#if ativa}
  <div class="veias" aria-hidden="true" transition:fade={{ duration: 900 }}>
    {#each CANTOS as canto}
      <svg class={canto} viewBox="0 0 320 320">
        {#each VEIAS as [d, largura, atraso]}
          <path {d} pathLength="1" stroke-width={largura * 0.7} style:animation-delay="{atraso}s" />
        {/each}
      </svg>
    {/each}
  </div>
{/if}

<style>
  .veias {
    position: fixed;
    inset: 0;
    z-index: 9; /* acima do painel, abaixo da caixa de rolagem */
    pointer-events: none;
    box-shadow: inset 0 0 90px #7a3fd066;
    animation: pulsar 2.4s ease-in-out infinite;
  }
  svg {
    position: absolute;
    width: min(24vw, 240px);
    height: auto;
    overflow: visible;
    opacity: 0.75;
    filter: drop-shadow(0 0 3px var(--roxo));
  }
  .tl {
    top: 0;
    left: 0;
  }
  .tr {
    top: 0;
    right: 0;
    scale: -1 1;
  }
  .bl {
    bottom: 0;
    left: 0;
    scale: 1 -1;
  }
  .br {
    bottom: 0;
    right: 0;
    scale: -1 -1;
  }
  path {
    fill: none;
    stroke: #a46ef0;
    stroke-linecap: round;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: crescer 1.4s ease-out forwards;
  }
  @keyframes crescer {
    to {
      stroke-dashoffset: 0;
    }
  }
  @keyframes pulsar {
    50% {
      box-shadow: inset 0 0 130px #7a3fd099;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .veias,
    path {
      animation: none;
      stroke-dashoffset: 0;
    }
  }
</style>
