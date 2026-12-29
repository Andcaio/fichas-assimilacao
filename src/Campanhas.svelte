<script>
  import Painel from './Painel.svelte'
  import Campanha from './Campanha.svelte'
  import Grupo from './Grupo.svelte'
  import Material from './Material.svelte'
  import Conflito from './Conflito.svelte'
  import Itens from './Itens.svelte'
  import Refugio from './Refugio.svelte'
  import RefugiosMesa from './RefugiosMesa.svelte'
  import Npc from './Npc.svelte'
  import ChatMesa from './ChatMesa.svelte'
  import Anotacoes from './Anotacoes.svelte'
  import OpcoesDados from './OpcoesDados.svelte'
  import { atualizar, perdido } from './regras.js'
  import * as banco from './banco.js'

  // rota: campanhas | campanhas/<id> | campanhas/<id>/<ficha> (o mestre lendo a ficha de um jogador)
  //       campanhas/<id>/grupo (estado de todos os Infectados, só do Assimilador)
  //       campanhas/<id>/itens (criar e entregar itens, só do Assimilador)
  //       campanhas/<id>/refugios[/<item>|/novo] (o Assimilador edita; os jogadores leem os que ele mostra)
  //       campanhas/<id>/conflitos|npcs[/<item>|/novo] (material só do Assimilador)
  // fichas = as fichas desta conta (para escolher qual levar para a mesa)
  // oncriar(campanha) = cria uma ficha que entra nela ao salvar
  let { usuario, fichas, rota, oncriar } = $props()
  const partes = $derived(rota.split('/'))
  const sub = $derived(['grupo', 'conflitos', 'npcs', 'itens', 'refugios', 'anotacoes'].includes(partes[2]) ? partes[2] : '')
  const fichaVista = $derived(sub ? '' : partes[2])
  const eu = usuario.id
  const nick = banco.nomeDe(usuario)

  let lista = $state([])
  let chatAberto = $state(false) // fica aberto ao trocar de aba dentro da campanha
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

  // o mestre lê as fichas da mesa (o banco só entrega a ele)
  let daMesa = $state([])
  let mesaPronta = $state(false)
  $effect(() => {
    const ids = souMestre && fichaVista ? jogadores.map((j) => j.ficha).filter(Boolean) : []
    mesaPronta = false
    banco.fichasDaMesa(ids).then(
      (f) => ((daMesa = f.map(atualizar)), (mesaPronta = true)),
      (e) => ((erro = banco.traduzir(e)), (mesaPronta = true))
    )
  })
  // cópia para ler no painel: mexer nela não muda a ficha do jogador
  let vista = $state(null)
  $effect(() => {
    const f = daMesa.find((x) => x.id === fichaVista)
    vista = f ? { ...$state.snapshot(f), travada: true } : null
  })
  // Infectado perdido vira personagem do Assimilador (pág. 124): uma cópia vai para os NPCs, onde dá para
  // salvar mudanças. origem = id da ficha, para o segundo clique abrir o NPC em vez de duplicar
  async function virarNpc() {
    const { id: origem, ...ficha } = banco.paraBanco($state.snapshot(vista))
    const npc = await fazer(async () => {
      const ja = (await banco.listarMaterial('npcs', aberta.id)).find((x) => x.dados.origem === origem)
      if (ja) return ja.id
      const novo = crypto.randomUUID()
      await banco.salvarMaterial('npcs', aberta.id, novo, { ...ficha, id: novo, origem })
      return novo
    })
    if (npc) location.hash = `/campanhas/${aberta.id}/npcs/${npc}`
  }
  // manda uma rolagem ao chat desta campanha em nome de um personagem (ficha vista, NPC, Conflito)
  const enviarComo = (personagem) => async (rolagem) => {
    try {
      await banco.enviarRolagem(aberta.id, personagem || 'Sem nome', nick, rolagem)
    } catch (e) {
      throw new Error(banco.traduzir(e))
    }
    if (matchMedia('(min-width: 1100px)').matches) chatAberto = true // em tela menor o chat cobriria a rolagem
  }
  // quem rola pela caixa do chat: o Assimilador, ou o jogador com a ficha que levou para a mesa
  const quemRolaNoChat = $derived.by(() => {
    if (souMestre) return 'Assimilador'
    const vaga = jogadores.find((j) => j.jogador === eu)
    return fichas.find((f) => f.id === vaga?.ficha)?.nome || nick
  })
  const donoVista = $derived(jogadores.find((j) => j.ficha === fichaVista)?.nome || 'jogador')

</script>

{#snippet abas()}
  <nav class="abas">
    <a class="ir" href="#/campanhas"><span class="seta" aria-hidden="true">←</span> Campanhas</a>
    <span class="lista-abas" aria-label="Partes da campanha">
      <!-- Conflitos e NPCs só para o Assimilador; Anotações para todos (cada um vê só as suas) -->
      {#each souMestre ? [['', 'Campanha'], ['grupo', 'Grupo'], ['conflitos', 'Conflitos'], ['npcs', 'NPCs'], ['itens', 'Itens'], ['refugios', 'Refúgios'], ['anotacoes', 'Anotações']] : [['', 'Campanha'], ['refugios', 'Refúgios'], ['anotacoes', 'Anotações']] as [s, rotulo]}
        <a href="#/campanhas/{aberta.id}{s ? '/' + s : ''}" class:atual={sub === s} aria-current={sub === s ? 'page' : undefined}>{rotulo}</a>
      {/each}
      <button class="chat-botao" class:atual={chatAberto} aria-pressed={chatAberto} onclick={() => (chatAberto = !chatAberto)}>Chat de rolagens</button>
      <OpcoesDados campanha={aberta.id} mestre={souMestre} />
      {#if souMestre}<small>Grupo, Conflitos, NPCs e Itens: só você vê</small>{/if}
    </span>
  </nav>
{/snippet}

{#if fichaVista}
  <!-- ficha de um jogador, só para ler -->
  <nav class="barra">
    <span><a class="ir campanha" href="#/campanhas/{partes[1]}"><span class="seta" aria-hidden="true">←</span> {aberta?.nome ?? 'Campanha'}</a>
      {#if aberta}· <button class="chat-botao" class:atual={chatAberto} aria-pressed={chatAberto} onclick={() => (chatAberto = !chatAberto)}>Chat de rolagens</button> <OpcoesDados campanha={aberta.id} mestre={souMestre} />{/if}</span>
    <small>Ficha de {donoVista} · só leitura: o que mudar aqui não é salvo</small>
    {#if vista && souMestre && perdido(vista)}
      <span class="botoes"><button class="principal" onclick={virarNpc} disabled={ocupado} title="Copia o personagem para os seus NPCs; a ficha do jogador continua com ele">{ocupado ? 'Abrindo…' : 'Virar NPC'}</button></span>
    {/if}
  </nav>
  {#if erro}<div class="pagina"><p class="erro" role="alert">{erro}</p></div>{/if}
  {#if vista}
    {#key vista.id}<Painel bind:ficha={vista} mestre={souMestre} editando={false} onenviar={aberta ? enviarComo(vista.nome) : null} mesa={aberta?.nome} />{/key}
  {:else}
    <p class="pagina fraco">{carregando || !mesaPronta ? 'Carregando…' : 'Essa ficha não está mais nesta campanha.'}</p>
  {/if}
{:else if ['conflitos', 'npcs', 'refugios'].includes(sub) && partes[3] && aberta && souMestre}
  {#key partes[3]}
    {#if sub === 'npcs'}
      <div class="faixa">{@render abas()}</div>
      <Npc campanha={aberta} id={partes[3]} enviar={enviarComo} />
    {:else if sub === 'refugios'}
      <main class="pagina">{@render abas()}<Refugio campanha={aberta} id={partes[3]} enviar={enviarComo('Assimilador')} /></main>
    {:else}
      <main class="pagina">{@render abas()}<Conflito campanha={aberta} id={partes[3]} enviar={enviarComo} /></main>
    {/if}
  {/key}
{:else if partes[1]}
  <main class="pagina">
    {#if aberta}
      {@render abas()}
      {#if !sub}
        <Campanha campanha={aberta} {usuario} {minhas} onmudou={carregar} {oncriar} />
      {:else if sub === 'anotacoes'}
        {#key aberta.id}<Anotacoes campanha={aberta} {usuario} />{/key}
      {:else if souMestre && sub === 'grupo'}
        <Grupo campanha={aberta} />
      {:else if souMestre && sub === 'itens'}
        {#key aberta.id}<Itens campanha={aberta} enviar={enviarComo('Assimilador')} />{/key}
      {:else if sub === 'refugios' && !souMestre}
        <RefugiosMesa campanha={aberta} />
      {:else if souMestre}
        <Material campanha={aberta} tabela={sub} />
      {:else}
        <p class="fraco">Esta parte é só do Assimilador da campanha.</p>
      {/if}
    {:else}
      <a class="ir" href="#/campanhas"><span class="seta" aria-hidden="true">←</span> Campanhas</a>
      <p class="fraco">{carregando ? 'Carregando…' : 'Campanha não encontrada (ou você não faz parte dela).'}</p>
      {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
    {/if}
  </main>
{:else}
  <main class="pagina">
    <h1>Campanhas</h1>
    <div class="dois">
      <form class="cartao" onsubmit={criar}>
        <h2>Nova campanha</h2>
        <p class="fraco">Você é o Assimilador e recebe um código para convidar os jogadores.</p>
        <label>
          Nome da campanha
          <input class="campo" maxlength="80" required bind:value={nomeNova} />
        </label>
        <button class="principal" disabled={ocupado}>Criar campanha</button>
      </form>
      <form class="cartao" onsubmit={entrar}>
        <h2>Entrar numa campanha</h2>
        <label>
          Código do Assimilador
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
      {#each [['Como Assimilador', lista.filter((c) => c.mestre === eu)], ['Como jogador', lista.filter((c) => c.mestre !== eu)]] as [titulo, grupo]}
        {#if grupo.length}
          <h2>{titulo}</h2>
          {#each grupo as c (c.id)}
            {@const vaga = c.campanha_jogadores.find((j) => j.jogador === eu)}
            <a class="cartao item" href="#/campanhas/{c.id}">
              <strong>{c.nome}</strong>
              <small>
                {#if c.mestre === eu}{c.campanha_jogadores.length} jogador(es) · código {c.codigo}
                {:else}Assimilador: {c.mestre_nome || '—'} · {vaga?.ficha ? nomeFicha(vaga.ficha) : 'sem ficha escolhida'}{/if}
              </small>
            </a>
          {/each}
        {/if}
      {:else}
        <p class="fraco">Nenhuma campanha ainda. Crie uma ou entre com o código do seu Assimilador.</p>
      {/each}
    {/if}
  </main>
{/if}

{#if chatAberto && aberta && partes[1]}<ChatMesa campanha={aberta} mestre={souMestre} {nick} personagem={quemRolaNoChat} onfechar={() => (chatAberto = false)} />{/if}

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
    border-color: var(--destaque);
  }
  small {
    color: var(--apagado);
  }
  .abas {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 20px;
    align-items: center;
    justify-content: space-between;
  }
  .lista-abas {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
  }
  .lista-abas a {
    padding: 5px 14px;
    border: 1px solid var(--borda);
    border-radius: 9px 0;
    corner-shape: bevel; /* placa, igual aos outros botões (app.css) */
    font-family: var(--titulo);
    font-size: 1.05em;
    letter-spacing: 0.03em;
    color: var(--texto-2);
    text-decoration: none;
  }
  /* abas em placa, como os outros botões: no hover, o mesmo brilho roxo */
  .lista-abas a,
  .chat-botao {
    transition: box-shadow 0.15s, border-color 0.15s;
  }
  .lista-abas a:hover,
  .chat-botao:hover {
    border-color: var(--roxo);
    box-shadow: var(--brilho-roxo);
  }
  .chat-botao {
    padding: 5px 14px;
    border: 1px solid var(--borda);
    border-radius: 9px 0;
    corner-shape: bevel; /* placa, igual aos outros botões (app.css) */
    font-family: var(--titulo);
    font-size: 1.05em;
    letter-spacing: 0.03em;
    background: none;
    color: var(--texto-2);
  }
  .chat-botao.atual {
    border-color: var(--destaque);
    color: var(--destaque);
  }
  .barra .chat-botao {
    padding: 2px 10px;
  }
  .faixa {
    max-width: 1240px;
    margin: 0 auto;
    padding: 14px 16px 0;
  }
  .lista-abas a.atual {
    background: var(--destaque);
    border-color: var(--destaque);
    color: var(--fundo);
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
    align-items: center;
  }
  .barra small {
    color: var(--destaque);
  }
  .codigo-campo {
    text-transform: uppercase;
    letter-spacing: 0.2em;
  }
</style>
