<script>
  import { saudePorNivel, clicar, nivelSaude } from './regras.js'

  // bloco de Saúde da ficha original; usado na ficha e na aba Saúde do painel
  let { ficha = $bindable() } = $props()

  const porNivel = $derived(saudePorNivel(ficha))

  // dano novo anula o tratamento médico (pág. 52)
  function marcar(k, dano) {
    if (dano > ficha.dano[k]) ficha.tratamento = 0
    ficha.dano[k] = dano
  }

  // os 6 níveis de Saúde em pares, com os avisos impressos na ficha
  const SAUDE = [
    {
      aviso: 'Ativa Recuperação após cada repouso completo',
      niveis: ['Saudável', 'Escoriação'],
      cor: '#7c7a5c',
      gota: '#4f8a92'
    },
    {
      aviso: 'Ativa a Recuperação após uma semana',
      niveis: ['Laceração', 'Ferimentos'],
      cor: '#b4683b',
      gota: '#2b65a6',
      efeitos: ['Menos *A em todos os testes']
    },
    {
      aviso: 'Dano dessa gravidade não regenera naturalmente. Será necessário tratamento médico',
      niveis: ['Debilitação', 'Incapacitação'],
      cor: '#6e2222',
      gota: '#1d2f6e',
      efeitos: [
        'Incapaz de agir, mas mantém a consciência. Menos *A*A em todos os testes.',
        'Inconsciente. Qualquer Ação com teste exige *B*B para ativar.'
      ]
    }
  ]

  // *A, *B, *C nos textos viram os ícones de Sucesso, Adaptação e Pressão (os mesmos da rolagem)
  const SIMBOLO = { A: ['sucesso', 'Sucesso', '✸'], B: ['adaptacao', 'Adaptação', '⟲'], C: ['pressao', 'Pressão', '✖'] }
  let icones = $state(true)
</script>

{#snippet texto(t)}
  {#each t.split(/\*([ABC])/) as parte, i}
    {#if i % 2 === 0}{parte}{:else if icones}<img class="icone" src="./simbolos/{SIMBOLO[parte][0]}.svg" alt={SIMBOLO[parte][1]} title={SIMBOLO[parte][1]} onerror={() => (icones = false)} />{:else}<span title={SIMBOLO[parte][1]}>{SIMBOLO[parte][2]}</span>{/if}
  {/each}
{/snippet}

<div class="saude-topo">
  <span class="total" title="Pontos de Saúde por nível">{porNivel}</span>
  <div>
    <h2>Saúde</h2>
    <small>1 + Potência + Resolução por nível · {porNivel * 6} no total · <b>Nível atual: {nivelSaude(ficha)}</b></small>
  </div>
</div>
{#each SAUDE as g, gi}
  <p class="aviso">{g.aviso}</p>
  <div class="niveis" style:--cor={g.cor} style:--gota={g.gota}>
    {#each g.niveis as nome, ni}
      {@const k = gi * 2 + ni}
      <div class="nivel">
        <h4><b>{6 - k}</b>{nome}</h4>
        <div class="gotas" role="group" aria-label={nome}>
          <!-- dano marca da direita para a esquerda; a gota grande é a última (pág. 82) -->
          {#each { length: 11 }, j}
            {@const ferida = j < porNivel && j >= porNivel - ficha.dano[k]}
            <button
              type="button"
              class="gota"
              class:ferida
              class:fora={j >= porNivel}
              disabled={j >= porNivel}
              aria-label="{nome}: ponto {j + 1}"
              aria-pressed={ferida}
              onclick={() => marcar(k, clicar(ficha.dano[k], porNivel - j))}
            ></button>
          {/each}
        </div>
      </div>
    {/each}
    {#each g.efeitos ?? [] as efeito}
      <p class="efeito">{@render texto(efeito)}</p>
    {/each}
  </div>
{/each}

<style>
  .saude-topo {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  h2 {
    font-size: 2.2rem;
    color: var(--titulo-cor, #5a4a42);
  }
  .saude-topo small {
    color: var(--fraco, #6b5d50);
  }
  .total {
    width: 46px;
    height: 46px;
    display: grid;
    place-items: center;
    border: 3px solid var(--borda-circulo, var(--vermelho));
    border-radius: 50%;
    background: var(--circulo, #fff);
    font-size: 1.4rem;
    font-weight: 700;
  }
  .aviso {
    text-align: center;
    font-size: 0.78rem;
    border: 1px solid var(--aviso-borda, #7a6a5a);
    background: var(--aviso, #fffa);
    margin: 12px 0 4px;
    padding: 3px;
  }
  .niveis {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
  }
  .nivel h4 {
    display: flex;
    gap: 8px;
    align-items: center;
    background: var(--cor);
    color: #fff;
    padding: 4px 8px;
    font-size: 1.15rem;
  }
  .nivel b {
    width: 1.4em;
    height: 1.4em;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #fff;
    color: var(--cor);
  }
  .gotas {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 5px;
    padding: 12px 6px 8px;
  }
  .gota {
    width: 11px;
    height: 11px;
    padding: 0;
    border: 1.5px solid var(--gota);
    background: var(--gota);
    border-radius: 0 50% 50% 50%;
    transform: rotate(45deg);
  }
  .gota:first-child {
    width: 18px;
    height: 18px;
  }
  /* no painel escuro as gotas azuis-escuras somem: o painel clareia elas */
  .gota:not(.ferida, .fora) {
    filter: var(--gota-filtro, none);
  }
  .gota.ferida {
    background: #b3261e;
    border-color: #b3261e;
  }
  .gota.fora {
    background: none;
    border-color: var(--vazia, #c4b8a8);
    cursor: default;
  }
  .efeito {
    background: var(--cor);
    color: #fff;
    text-align: center;
    font-size: 0.78rem;
    margin: 0;
    padding: 4px;
  }
  .icone {
    width: 1.35em;
    height: 1.35em;
    padding: 2px;
    margin: 0 1px;
    vertical-align: -0.4em;
    /* fundo escuro: o azul da Adaptação some no vermelho dos avisos */
    background: #0008;
    border-radius: 50%;
  }
  .efeito:only-of-type {
    grid-column: span 2;
  }
  @media (max-width: 760px) {
    /* gotas maiores para o dedo; só as que existem, para caber */
    .gotas {
      gap: 10px;
    }
    .gota {
      position: relative;
      width: 16px;
      height: 16px;
    }
    .gota:first-child {
      width: 20px;
      height: 20px;
    }
    .gota::after {
      content: '';
      position: absolute;
      inset: -6px;
      border-radius: 50%;
    }
    .gota.fora {
      display: none;
    }
  }
</style>
