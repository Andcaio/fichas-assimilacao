<script>
  import { temBanco, campanhas, nomeDe, traduzir } from './banco.js'
  import { porRecentes } from './recentes.js'

  // Tela inicial: atalhos para o que foi usado por último. Cabe numa tela, sem listas compridas.
  let { usuario = null, fichas, recentes, oncriar } = $props()
  const eu = usuario?.id

  let lista = $state([])
  let estado = $state(usuario && temBanco ? 'carregando' : 'sem') // 'ok' | 'erro'
  if (estado === 'carregando')
    campanhas().then(
      (c) => ((lista = c), (estado = 'ok')),
      (e) => (console.error(traduzir(e)), (estado = 'erro'))
    )

  const minhasFichas = $derived(porRecentes(fichas, recentes, 'f:').slice(0, 4))
  const mestrando = $derived(porRecentes(lista.filter((c) => c.mestre === eu), recentes, 'c:').slice(0, 3))
  const jogando = $derived(porRecentes(lista.filter((c) => c.mestre !== eu), recentes, 'c:').slice(0, 3))
  const nomeFicha = (id) => fichas.find((f) => f.id === id)?.nome || 'ficha'
</script>

{#snippet campanha(c)}
  {@const vaga = c.campanha_jogadores.find((j) => j.jogador === eu)}
  <a class="item" href="#/campanhas/{c.id}">
    <span class="texto">
      <strong>{c.nome}</strong>
      <small>
        {#if c.mestre === eu}{c.campanha_jogadores.length} jogador(es) · código {c.codigo}
        {:else}Assimilador {c.mestre_nome || '—'} · {vaga?.ficha ? nomeFicha(vaga.ficha) : 'sem ficha'}{/if}
      </small>
    </span>
  </a>
{/snippet}

{#snippet vazioCampanhas(texto)}
  {#if estado === 'carregando'}<p class="vazio">Carregando…</p>
  {:else if estado === 'erro'}<p class="vazio">Sem conexão com o banco agora.</p>
  {:else}<p class="vazio">{texto}</p>{/if}
{/snippet}

<main>
  <div class="cabeca">
    <h1>{usuario ? `Olá, ${nomeDe(usuario)}` : 'Início'}</h1>
    <div class="atalhos">
      <button class="principal" onclick={oncriar}>+ Nova ficha</button>
      {#if usuario}
        <a class="secundario" href="#/campanhas">Criar ou entrar em campanha</a>
      {/if}
    </div>
  </div>

  <div class="grade" class:solo={!usuario}>
    <section>
      <header><h2>Fichas recentes</h2><a href="#/fichas">Todas →</a></header>
      {#each minhasFichas as f (f.id)}
        <a class="item" href="#/{f.id}">
          <span class="retrato">{#if f.foto}<img src={f.foto} alt="" />{:else}{(f.nome || '?').trim()[0]}{/if}</span>
          <span class="texto">
            <strong>{f.nome || 'Sem nome'}</strong>
            <small>{f.nova ? 'Em criação' : [f.ocupacao, f.geracao].filter(Boolean).join(' · ') || 'Sem ocupação'}</small>
          </span>
        </a>
      {:else}
        <p class="vazio">Nenhuma ficha ainda. Crie a primeira!</p>
      {/each}
    </section>

    {#if usuario}
      <section>
        <header><h2>Assimilando</h2><a href="#/campanhas">Todas →</a></header>
        {#each mestrando as c (c.id)}{@render campanha(c)}{:else}{@render vazioCampanhas('Você não é Assimilador de nenhuma campanha.')}{/each}
      </section>

      <section>
        <header><h2>Participando</h2><a href="#/campanhas">Todas →</a></header>
        {#each jogando as c (c.id)}{@render campanha(c)}{:else}{@render vazioCampanhas('Entre numa campanha com o código do Assimilador.')}{/each}
      </section>
    {/if}
  </div>
</main>

<style>
  main {
    max-width: 1100px;
    margin: 0 auto;
    padding: 24px 16px;
    color: #ece6df;
    display: grid;
    gap: 18px;
  }
  .cabeca {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 20px;
    align-items: center;
    justify-content: space-between;
  }
  h1 {
    font-size: 1.8rem;
    color: #d9a066;
  }
  .atalhos {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .principal,
  .secundario {
    border-radius: 4px;
    padding: 8px 16px;
    font-weight: 600;
    text-decoration: none;
  }
  .principal {
    background: var(--vermelho);
    color: #fff;
    border: 0;
  }
  .secundario {
    border: 1px solid #3a3532;
    color: #ece6df;
  }
  .secundario:hover {
    border-color: #d9a066;
  }
  .grade {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
    align-items: start;
  }
  .grade.solo {
    grid-template-columns: minmax(0, 420px);
  }
  @media (max-width: 860px) {
    .grade {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  /* celular: 2 por bloco, para caber na tela sem rolar */
  @media (max-width: 560px) {
    .item:nth-of-type(n + 3) {
      display: none;
    }
  }
  section {
    background: #262322;
    border: 1px solid #3a3532;
    border-radius: 8px;
    padding: 12px 14px;
    display: grid;
    gap: 6px;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 2px;
  }
  h2 {
    font-size: 1.05rem;
    color: #d9a066;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  header a {
    font-size: 0.82rem;
    color: #9a8f85;
  }
  header a:hover {
    color: #d9a066;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 8px;
    border: 1px solid transparent;
    border-radius: 6px;
    color: inherit;
    text-decoration: none;
  }
  .item:hover {
    border-color: #d9a066;
    background: #1f1c1b;
  }
  .retrato {
    flex: none;
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: #1b1918;
    border: 1px solid #3a3532;
    font: 600 1.1rem var(--titulo);
    color: #9a8f85;
  }
  .retrato img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .texto {
    display: grid;
    min-width: 0;
  }
  .texto strong,
  .texto small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .texto small,
  .vazio {
    color: #9a8f85;
    font-size: 0.85rem;
  }
  .vazio {
    margin: 4px 0;
  }
</style>
