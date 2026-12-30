<script>
  import * as banco from './banco.js'
  import ComoAmeaca from './ComoAmeaca.svelte'
  import { atualizar, nivelSaude, saudePorNivel, perdido } from './regras.js'

  // Ameaça que é um NPC com ficha: aqui só o estado dele; rolar e marcar dano é na ficha, que abre em outra aba
  let { campanha, npc, nome } = $props()
  let f = $state.raw(null) // null = carregando, false = apagado
  let erro = $state('')
  const buscar = () =>
    banco.abrirMaterial('npcs', campanha, npc).then(
      (dados) => ((f = dados ? atualizar(dados) : false), (erro = '')),
      (e) => (erro = banco.traduzir(e))
    )
  buscar()
  const nivel = $derived(f ? nivelSaude(f) : 0)
</script>

<!-- voltou da aba da ficha: pega o dano que marcou lá -->
<svelte:window onfocus={buscar} />

<section class="cartao">
  <header>
    <div>
      <small class="tipo">Ameaça · {f && perdido(f) ? 'Infectado perdido' : 'NPC com ficha'}</small>
      <h2>{(f && f.nome) || nome || 'NPC sem nome'}</h2>
    </div>
    {#if f}<a class="principal" href="#/campanhas/{campanha}/npcs/{npc}" target="_blank" title="Abre a ficha em outra aba">Abrir ficha e rolar</a>{/if}
  </header>
  {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
  {#if f === false}
    <p class="fraco">Esse NPC foi apagado. Use Editar conflito para tirar a Ameaça.</p>
  {:else if f}
    <p>
      {#if nivel}Saúde: Nível <b>{nivel}</b>, {saudePorNivel(f) - f.dano[6 - nivel]}/{saudePorNivel(f)} pontos{:else}<b>Sem Pontos de Saúde</b>{/if}
      · Determinação <b>{f.det ?? 0}/{10 - (f.ass ?? 0)}</b>{f.det === 0 && f.ass < 10 ? ' (Estado Suscetível)' : ''}
    </p>
  {:else if !erro}
    <p class="fraco">Carregando…</p>
  {/if}
  <details>
    <summary>Como ele age no Conflito <small>pág. 223</small></summary>
    <ComoAmeaca />
  </details>
</section>

<style>
  header {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: space-between;
    align-items: start;
  }
  h2 {
    margin: 0;
  }
  p {
    margin: 0;
  }
  a {
    text-decoration: none;
  }
  small {
    color: var(--apagado);
  }
  .tipo {
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  summary {
    cursor: pointer;
  }
</style>
