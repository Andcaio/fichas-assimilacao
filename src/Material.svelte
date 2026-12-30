<script>
  import * as banco from './banco.js'
  import { perdido } from './regras.js'
  import { valorTotal, balanceamento, avisosLigados, novoConflito } from './conflito.js'

  // Lista do material do Assimilador: tabela = 'conflitos' | 'npcs' | 'refugios'
  let { campanha, tabela } = $props()
  const TEXTO = {
    conflitos: { novo: '+ Novo Conflito', vazio: 'Nenhum Conflito ainda. Monte a partitura da próxima cena de clímax.' },
    npcs: { novo: '+ Novo NPC', vazio: 'Nenhum NPC ainda. Cada um tem uma ficha completa, como a dos Infectados.' },
    refugios: { novo: '+ Novo Refúgio', vazio: 'Nenhum Refúgio ainda. Pode ser o lar do grupo ou uma comunidade vizinha.' }
  }

  const nCampanha = campanha.campanha_jogadores?.length || 1
  const fora = (d) => avisosLigados() && balanceamento({ ...novoConflito(), ...d }, d.infectados || nCampanha).length
  let lista = $state(null)
  let erro = $state('')
  $effect(() => {
    const t = tabela
    lista = null
    banco.listarMaterial(t, campanha.id).then(
      (l) => (lista = l),
      (e) => (erro = banco.traduzir(e))
    )
  })
</script>

<a class="principal novo" href="#/campanhas/{campanha.id}/{tabela}/novo">{TEXTO[tabela].novo}</a>

{#if lista === null}
  <p class="fraco">{erro || 'Carregando…'}</p>
{:else}
  <div class="grade">
    {#each lista as { id, dados: d } (id)}
      <a class="cartao item" href="#/campanhas/{campanha.id}/{tabela}/{id}">
        {#if tabela === 'npcs'}
          <span class="retrato">{#if d.foto}<img src={d.foto} alt="" />{:else}{(d.nome || '?').trim()[0]}{/if}</span>
          <span class="texto"><strong>{d.nome || 'Sem nome'}</strong>{#if d.ocupacao}<small>{d.ocupacao}</small>{/if}{#if perdido(d)}<small class="fora">Infectado perdido</small>{/if}</span>
        {:else if tabela === 'refugios'}
          <span class="texto">
            <strong>{d.nome || 'Sem nome'}</strong>
            <small>População {d.populacao ?? 0} · Moral {d.moral} · semana {d.semana}</small>
            <small>{d.visivel ? 'Os jogadores veem' : 'Só você vê'}</small>
          </span>
        {:else}
          <span class="texto">
            <strong>{d.nome || 'Sem nome'}</strong>
            {#if d.conceito}<small class="conceito">{d.conceito}</small>{/if}
            <small>{d.principais?.length ?? 0} objetivo(s) principal(is) · {d.ameacas?.length ?? 0} Ameaça(s) · valor {valorTotal({ ameacas: [], ...d })}</small>
            {#if fora(d)}<small class="fora">⚠ {fora(d)} ponto(s) fora do balanceamento do livro</small>{/if}
          </span>
        {/if}
      </a>
    {:else}
      <p class="fraco">{TEXTO[tabela].vazio}</p>
    {/each}
  </div>
{/if}

<style>
  .novo {
    justify-self: start;
    text-decoration: none;
  }
  .grade {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 12px;
  }
  .item {
    display: flex;
    flex-direction: row;
    gap: 12px;
    align-items: center;
    color: inherit;
    text-decoration: none;
  }
  .item:hover {
    border-color: var(--destaque);
  }
  .texto {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  small {
    color: var(--apagado);
  }
  .fora {
    color: #e8c48f;
  }
  .conceito {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .retrato {
    flex: none;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    overflow: hidden;
    display: grid;
    place-items: center;
    background: #2a2624;
    font: 600 1.3rem var(--titulo);
    color: var(--destaque);
  }
  .retrato img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
</style>
