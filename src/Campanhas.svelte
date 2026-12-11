<script>
  import Painel from './Painel.svelte'
  import { atualizar } from './regras.js'
  import * as banco from './banco.js'

  // rota: campanhas | campanhas/<id> | campanhas/<id>/<ficha> (o mestre lendo a ficha de um jogador)
  // fichas = as fichas desta conta (para escolher qual levar para a mesa)
  let { usuario, fichas, rota } = $props()
  const partes = $derived(rota.split('/'))
  const eu = usuario.id

  let lista = $state([])
  let carregando = $state(true)
  let erro = $state('')
  let ocupado = $state(false)

  // só fichas salvas e já no banco podem ir para a mesa
  const minhas = $derived(fichas.filter((f) => f.nuvem))
  const nomeFicha = (id, de = fichas) => de.find((f) => f.id === id)?.nome || 'Sem nome'

  async function carregar() {
    try {
      lista = await banco.campanhas()
      erro = ''
    } catch (e) {
      erro = banco.traduzir(e)
    } finally {
      carregando = false
    }
  }
  // recarrega ao trocar de tela (alguém pode ter entrado na mesa nesse meio tempo)
  $effect(() => {
    partes[1]
    carregar()
  })

  // devolve o resultado, ou undefined se falhou (as ações sem retorno devolvem null do banco)
  async function fazer(acao) {
    ocupado = true
    erro = ''
    try {
      return await acao()
    } catch (e) {
      erro = banco.traduzir(e)
    } finally {
      ocupado = false
    }
  }

  let nomeNova = $state('')
  async function criar(e) {
    e.preventDefault()
    const c = await fazer(() => banco.criarCampanha(nomeNova.trim(), banco.nomeDe(usuario)))
    if (c) location.hash = '/campanhas/' + c.id
  }

  let codigo = $state('')
  let fichaEntrar = $state('')
  async function entrar(e) {
    e.preventDefault()
    const id = await fazer(() => banco.entrarCampanha(codigo, banco.nomeDe(usuario), fichaEntrar))
    if (id) location.hash = '/campanhas/' + id
  }

  // tela da campanha aberta
  const aberta = $derived(lista.find((c) => c.id === partes[1]))
  const souMestre = $derived(aberta?.mestre === eu)
  const jogadores = $derived(aberta?.campanha_jogadores ?? [])
  const minhaVaga = $derived(jogadores.find((j) => j.jogador === eu))

  // o mestre lê as fichas da mesa (o banco só entrega a ele)
  let daMesa = $state([])
  $effect(() => {
    const ids = souMestre ? jogadores.map((j) => j.ficha).filter(Boolean) : []
    banco.fichasDaMesa(ids).then(
      (f) => (daMesa = f.map(atualizar)),
      (e) => (erro = banco.traduzir(e))
    )
  })
  // cópia para ler no painel: mexer nela não muda a ficha do jogador
  let vista = $state(null)
  $effect(() => {
    const f = daMesa.find((x) => x.id === partes[2])
    vista = f ? { ...$state.snapshot(f), travada: true } : null
  })
  const donoVista = $derived(jogadores.find((j) => j.ficha === partes[2])?.nome || 'jogador')

  async function trocarFicha(ficha) {
    if ((await fazer(() => banco.escolherFicha(aberta.id, eu, ficha))) !== undefined) carregar()
  }
  async function tirar(j) {
    const sair = j.jogador === eu
    if (!confirm(sair ? `Sair da campanha "${aberta.nome}"?` : `Tirar ${j.nome || 'este jogador'} da campanha?`)) return
    if ((await fazer(() => banco.tirarDaMesa(aberta.id, j.jogador))) === undefined) return
    if (sair) location.hash = '/campanhas'
    else carregar()
  }
  async function apagar() {
    if (!confirm(`Apagar a campanha "${aberta.nome}"? Os jogadores saem dela; as fichas deles continuam.`)) return
    if ((await fazer(() => banco.apagarCampanha(aberta.id))) !== undefined) location.hash = '/campanhas'
  }

  let copiado = $state(false)
  async function copiar() {
    await navigator.clipboard.writeText(aberta.codigo)
    copiado = true
    setTimeout(() => (copiado = false), 1500)
  }
</script>

{#if partes[2]}
  <!-- ficha de um jogador, só para ler -->
  <nav class="barra">
    <span><a href="#/" title="Ir para o Início">⌂ Início</a> · <a href="#/campanhas/{partes[1]}">← {aberta?.nome ?? 'Campanha'}</a></span>
    <small>Ficha de {donoVista} · só leitura: o que mudar aqui não é salvo</small>
  </nav>
  {#if vista}
    {#key vista.id}<Painel bind:ficha={vista} editando={false} />{/key}
  {:else}
    <p class="pagina fraco">{carregando ? 'Carregando…' : 'Essa ficha não está mais nesta campanha.'}</p>
  {/if}
{:else if partes[1]}
  <main class="pagina">
    <a class="voltar" href="#/campanhas">← Campanhas</a>
    {#if aberta}
      <h1>{aberta.nome}</h1>
      <p class="fraco">Mestre: {souMestre ? 'você' : aberta.mestre_nome || '—'}</p>

      {#if souMestre}
        <section class="cartao">
          <h2>Convite</h2>
          <p class="fraco">Passe este código para os jogadores. Eles entram em Campanhas → Entrar numa campanha.</p>
          <div class="linha">
            <span class="codigo">{aberta.codigo}</span>
            <button class="secundario" onclick={copiar}>{copiado ? 'Copiado!' : 'Copiar código'}</button>
          </div>
        </section>
      {:else if minhaVaga}
        <section class="cartao">
          <h2>Sua ficha nesta campanha</h2>
          <label>
            Ficha
            <select class="campo" value={minhaVaga.ficha ?? ''} onchange={(e) => trocarFicha(e.currentTarget.value)} disabled={ocupado}>
              <option value="">— nenhuma —</option>
              {#each minhas as f (f.id)}<option value={f.id}>{f.nome || 'Sem nome'}</option>{/each}
            </select>
          </label>
          <p class="fraco">O mestre vê a versão salva dessa ficha, sem poder mudar nada.</p>
        </section>
      {/if}

      <section class="cartao">
        <h2>Jogadores ({jogadores.length})</h2>
        {#each jogadores as j (j.jogador)}
          <div class="jogador">
            <span>
              <strong>{j.nome || 'Sem nome'}{j.jogador === eu ? ' (você)' : ''}</strong>
              <small>
                {#if !j.ficha}sem ficha escolhida
                {:else if souMestre}<a href="#/campanhas/{aberta.id}/{j.ficha}">{nomeFicha(j.ficha, daMesa)} →</a>
                {:else if j.jogador === eu}{nomeFicha(j.ficha)}
                {:else}com ficha{/if}
              </small>
            </span>
            {#if souMestre && j.jogador !== eu}
              <button class="secundario" onclick={() => tirar(j)} disabled={ocupado}>Tirar</button>
            {/if}
          </div>
        {:else}
          <p class="fraco">Ninguém entrou ainda.</p>
        {/each}
      </section>

      <div class="linha">
        {#if souMestre}
          <button class="perigo" onclick={apagar} disabled={ocupado}>Apagar campanha</button>
        {:else if minhaVaga}
          <button class="perigo" onclick={() => tirar(minhaVaga)} disabled={ocupado}>Sair da campanha</button>
        {/if}
      </div>
    {:else}
      <p class="fraco">{carregando ? 'Carregando…' : 'Campanha não encontrada (ou você não faz parte dela).'}</p>
    {/if}
    {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
  </main>
{:else}
  <main class="pagina">
    <h1>Campanhas</h1>
    <div class="dois">
      <form class="cartao" onsubmit={criar}>
        <h2>Nova campanha</h2>
        <p class="fraco">Você é o mestre e recebe um código para convidar os jogadores.</p>
        <label>
          Nome da campanha
          <input class="campo" maxlength="80" required bind:value={nomeNova} />
        </label>
        <button class="principal" disabled={ocupado}>Criar campanha</button>
      </form>
      <form class="cartao" onsubmit={entrar}>
        <h2>Entrar numa campanha</h2>
        <label>
          Código do mestre
          <input class="campo codigo-campo" maxlength="6" required bind:value={codigo} autocomplete="off" />
        </label>
        <label>
          Sua ficha
          <select class="campo" bind:value={fichaEntrar}>
            <option value="">— escolher depois —</option>
            {#each minhas as f (f.id)}<option value={f.id}>{f.nome || 'Sem nome'}</option>{/each}
          </select>
        </label>
        <button class="principal" disabled={ocupado}>Entrar</button>
      </form>
    </div>
    {#if erro}<p class="erro" role="alert">{erro}</p>{/if}

    {#if carregando}
      <p class="fraco">Carregando…</p>
    {:else}
      {#each [['Você mestra', lista.filter((c) => c.mestre === eu)], ['Você joga', lista.filter((c) => c.mestre !== eu)]] as [titulo, grupo]}
        {#if grupo.length}
          <h2>{titulo}</h2>
          {#each grupo as c (c.id)}
            {@const vaga = c.campanha_jogadores.find((j) => j.jogador === eu)}
            <a class="cartao item" href="#/campanhas/{c.id}">
              <strong>{c.nome}</strong>
              <small>
                {#if c.mestre === eu}{c.campanha_jogadores.length} jogador(es) · código {c.codigo}
                {:else}Mestre: {c.mestre_nome || '—'} · {vaga?.ficha ? nomeFicha(vaga.ficha) : 'sem ficha escolhida'}{/if}
              </small>
            </a>
          {/each}
        {/if}
      {:else}
        <p class="fraco">Nenhuma campanha ainda. Crie uma ou entre com o código do seu mestre.</p>
      {/each}
    {/if}
  </main>
{/if}

<style>
  .dois {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    align-items: start;
  }
  @media (max-width: 640px) {
    .dois {
      grid-template-columns: 1fr;
    }
  }
  .dois .principal {
    justify-self: start;
  }
  .item {
    color: inherit;
    text-decoration: none;
    gap: 2px;
  }
  .item:hover {
    border-color: #d9a066;
  }
  small {
    color: #9a8f85;
  }
  .voltar,
  .barra a {
    color: #ece6df;
    font-weight: 600;
  }
  .barra {
    max-width: 1240px;
    margin: 0 auto;
    padding: 14px 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    justify-content: space-between;
    align-items: baseline;
  }
  .barra small {
    color: #d9a066;
  }
  .codigo {
    font: 700 1.6rem var(--titulo);
    letter-spacing: 0.2em;
    color: #d9a066;
  }
  .codigo-campo {
    text-transform: uppercase;
    letter-spacing: 0.2em;
  }
  .jogador {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    border-top: 1px solid #3a3532;
    padding-top: 8px;
  }
  .jogador span {
    display: grid;
  }
  .jogador a {
    color: #d9a066;
  }
</style>
