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
    {#if usuario}
      <a class="secundario" href="#/campanhas">Criar ou entrar em campanha</a>
    {/if}
  </div>

  <div class="grade" class:solo={!usuario}>
    <section>
      <header><h2>Fichas recentes</h2><a class="ir pequeno" href="#/fichas">Ver todas <span class="seta" aria-hidden="true">→</span></a></header>
      {#each minhasFichas as f (f.id)}
        <a class="item" href="#/{f.id}">
          <span class="retrato">{#if f.foto}<img src={f.foto} alt="" />{:else}{(f.nome || '?').trim()[0]}{/if}</span>
          <span class="texto">
            <strong>{f.nome || 'Sem nome'}</strong>
            <small>{f.nova ? 'Em criação' : [f.ocupacao, f.geracao].filter(Boolean).join(' · ') || 'Sem ocupação'}</small>
          </span>
        </a>
      {:else}
        <p class="vazio">Nenhuma ficha ainda.</p>
        <button class="principal" onclick={oncriar}>Criar a primeira ficha</button>
      {/each}
    </section>

    {#if usuario}
      <section>
        <header><h2>Assimilando</h2><a class="ir pequeno campanha" href="#/campanhas">Ver todas <span class="seta" aria-hidden="true">→</span></a></header>
        {#each mestrando as c (c.id)}{@render campanha(c)}{:else}{@render vazioCampanhas('Você não é Assimilador de nenhuma campanha.')}{/each}
      </section>

      <section>
        <header><h2>Participando</h2><a class="ir pequeno" href="#/campanhas">Ver todas <span class="seta" aria-hidden="true">→</span></a></header>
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
    color: var(--texto);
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
    font-size: clamp(2rem, 5vw, 3rem);
    line-height: 1;
    color: var(--texto);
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
    border: 1px solid var(--borda);
    color: var(--texto);
  }
  .secundario:hover {
    border-color: var(--destaque);
  }
  .grade {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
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
    background: var(--cartao);
    border: 1px solid var(--borda);
    border-top: 3px solid var(--destaque);
    border-radius: 2px 2px 8px 8px;
    padding: 12px 14px;
    display: grid;
    gap: 6px;
    align-content: start;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 2px;
  }
  h2 {
    font-size: 1.3rem;
    color: var(--destaque);
  }
  .item {
    min-height: 52px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 8px;
    /* cada item com a própria borda, para ficar claro que dá para clicar */
    border: 1px solid color-mix(in srgb, var(--texto) 22%, transparent);
    border-radius: 6px;
    background: color-mix(in srgb, var(--fundo) 45%, transparent);
    color: inherit;
    text-decoration: none;
    transition: box-shadow 0.15s, border-color 0.15s;
  }
  .item:is(:hover, :focus-visible) {
    border-color: var(--roxo);
    box-shadow: var(--brilho-roxo);
    background: var(--fundo-2);
  }
  .retrato {
    flex: none;
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: var(--fundo);
    border: 1px solid var(--borda);
    font: 600 1.1rem var(--titulo);
    color: var(--apagado);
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
    color: var(--apagado);
    font-size: 0.85rem;
  }
  .vazio {
    margin: 4px 0;
  }
  section .principal {
    justify-self: start;
  }
  /* campanhas que o usuário assimila (mestra) levam a marca roxa */
  section:nth-of-type(2) {
    border-top-color: var(--roxo);
  }
  section:nth-of-type(2) h2 {
    color: var(--roxo-claro);
  }
</style>
