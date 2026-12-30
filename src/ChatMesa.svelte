<script>
  import { confirmar } from './aviso.svelte.js'
  import { tick } from 'svelte'
  import * as banco from './banco.js'
  import { rolarConflito, contarMantidos } from './regras.js'
  import { mostrar } from './tela.svelte.js'

  // Chat de rolagens da campanha, num painel à direita. campanha = { id, nome }
  // mestre: pode limpar o chat; nick = nome de quem está usando; personagem = em nome de quem rola pela caixa
  let { campanha, onfechar, mestre = false, nick = '', personagem = '' } = $props()
  const NOME = { A: ['Sucesso', 'Sucessos'], B: ['Adaptação', 'Adaptações'], C: ['Pressão', 'Pressões'] }
  const ICONE = { A: 'sucesso', B: 'adaptacao', C: 'pressao' }

  let msgs = $state(null)
  let erro = $state('')
  let lista = $state()

  // junta sem repetir (a mesma rolagem pode chegar pela lista e pelo aviso em tempo real)
  const campanhaId = $derived(campanha.id) // a lista de campanhas recarrega com objetos novos: só reabre se o id mudar
  const juntar = (a, b) => [...new Map([...a, ...b].map((m) => [m.id, m])).values()].sort((x, y) => (x.criada < y.criada ? -1 : 1))
  $effect(() => {
    const id = campanhaId
    msgs = null
    erro = ''
    const carregar = () =>
      banco.rolagens(id).then(
        (l) => (msgs = juntar(l, msgs ?? [])),
        (e) => (erro = banco.traduzir(e))
      )
    const parar = banco.ouvirRolagens(
      id,
      (r) => (msgs = juntar(msgs ?? [], [r])),
      carregar,
      (apagada) => msgs && (msgs = msgs.filter((m) => m.id !== apagada))
    )
    carregar()
    return parar
  })
  // rolagem nova: desce até ela
  $effect(() => {
    if (!msgs?.length) return
    tick().then(() => lista && (lista.scrollTop = lista.scrollHeight))
  })
  // em tela larga o site abre espaço para o painel (app.css, html.com-chat)
  $effect(() => {
    document.documentElement.classList.add('com-chat')
    return () => document.documentElement.classList.remove('com-chat')
  })

  // rolagem pela caixa do chat (todos da mesa): escolhe quantos dados de cada; todos contam
  let qtd = $state({ d6: 0, d10: 0, d12: 0 })
  let uso = $state('')
  let ocupado = $state(false)
  const total = $derived(qtd.d6 + qtd.d10 + qtd.d12)
  async function rolarAqui() {
    if (!total || ocupado) return
    ocupado = true
    erro = ''
    const dados = rolarConflito(qtd.d6, qtd.d10, qtd.d12)
    const quem = personagem || nick || 'Sem nome'
    mostrar(dados, { quem })
    try {
      await banco.enviarRolagem(campanha.id, quem, nick, {
        tipo: 'mestre',
        uso: uso.trim() || 'Rolagem livre',
        dados: dados.map(({ dado, simbolos, face }) => ({ dado, simbolos, face })),
        mantidos: dados.map((_, i) => i)
      })
      uso = ''
    } catch (e) {
      erro = banco.traduzir(e)
    }
    ocupado = false
  }
  async function limpar() {
    if (!(await confirmar('Limpar o chat?', `Todas as rolagens de "${campanha.nome}" somem para todos da mesa. Não dá para desfazer.`, { sim: 'Limpar', perigo: true }))) return
    erro = ''
    try {
      await banco.limparChat(campanha.id)
      msgs = []
    } catch (e) {
      erro = banco.traduzir(e)
    }
  }

  const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  const quantos = (dados) => {
    const n = ['d6', 'd10', 'd12'].map((t) => [t, dados.filter((d) => d.dado === t).length]).filter(([, q]) => q)
    return `${n.map(([t, q]) => q + t).join(' + ')} (${dados.length} dado${dados.length > 1 ? 's' : ''})`
  }
  const resumo = (d) => {
    const total = contarMantidos(d.dados, d.mantidos ?? [], d)
    const partes = Object.entries(total).filter(([, q]) => q).map(([k, q]) => `${q} ${NOME[k][q > 1 ? 1 : 0]}`)
    return partes.join(', ') || 'nenhum símbolo'
  }
</script>

<aside class="chat" aria-label="Chat de rolagens de {campanha.nome}">
  <header>
    <div>
      <small>Chat de rolagens</small>
      <strong>{campanha.nome}</strong>
    </div>
    {#if mestre && msgs?.length}<button class="perigo limpar" onclick={limpar} title="Apagar todas as rolagens deste chat">Limpar</button>{/if}
    <button class="fechar" onclick={onfechar} aria-label="Fechar o chat de rolagens" title="Fechar">×</button>
  </header>

  <div class="lista" bind:this={lista} aria-live="polite">
    {#if msgs === null}
      <p class="vazio">{erro || 'Carregando…'}</p>
    {:else}
      {#each msgs as m (m.id)}
        {@const d = m.dados}
        <article class="msg" class:roxa={d.tipo !== 'normal'}>
          <p class="quem"><strong>{m.personagem || 'Sem nome'}</strong> <small>@{m.nick || 'jogador'} · {hora(m.criada)}</small></p>
          <p class="uso">
            {#if d.tipo === 'assimilada'}<span class="tag">Assimilada</span>{:else if d.tipo === 'teste'}<span class="tag">Teste de Assimilação</span>{/if}
            {d.uso}
          </p>
          {#if d.dados.length}<!-- sem dados = só um aviso (item entregue) -->
          <p class="qtd">{quantos(d.dados)} · {d.tipo === 'teste' || d.tipo === 'mestre' ? 'todos contam' : `manteve ${d.mantidos.length}`}</p>
          <div class="dados">
            {#each d.dados as dado, i}
              {@const mantido = d.mantidos.includes(i)}
              <span class="dado {dado.dado}" class:mantido title="{dado.dado}{mantido ? ' · mantido' : ''}">
                <small>{dado.dado}</small>
                {#each [...dado.simbolos] as k}<img src="./simbolos/{ICONE[k]}.svg" alt={NOME[k][0]} />{:else}<span class="nada">—</span>{/each}
              </span>
            {/each}
          </div>
          <p class="total">Resultado: <b>{resumo(d)}</b>{#if d.penalidade}<small>{' '}· com a penalidade da Saúde</small>{:else if d.adaptou}<small>{' '}· gastou {d.adaptou} Adaptaç{d.adaptou > 1 ? 'ões' : 'ão'} contra a penalidade</small>{/if}</p>
          {/if}
        </article>
      {:else}
        <p class="vazio">Nenhuma rolagem ainda. Os jogadores mandam as rolagens pela própria ficha, no botão "Enviar ao chat".</p>
      {/each}
    {/if}
  </div>
  {#if msgs !== null && erro}<p class="erro" role="alert">{erro}</p>{/if}

  {#if msgs !== null}
    <form class="rolar" onsubmit={(e) => (e.preventDefault(), rolarAqui())}>
      <div class="qtds">
        {#each ['d6', 'd10', 'd12'] as t}
          <label>{t} <input type="number" min="0" max="20" bind:value={qtd[t]} onfocus={(e) => e.currentTarget.select()} /></label>
        {/each}
      </div>
      <input class="uso-campo" maxlength="120" bind:value={uso} placeholder="O que é a rolagem (opcional)" aria-label="O que é a rolagem" />
      <button class="principal rolar-botao" disabled={!total || ocupado}>{ocupado ? 'Enviando…' : `Rolar ${total || ''} e enviar`}</button>
    </form>
  {/if}
</aside>

<style>
  .chat {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    z-index: 40;
    width: min(340px, 100vw);
    display: flex;
    flex-direction: column;
    background: var(--fundo-2);
    border-left: 1px solid var(--borda);
    box-shadow: -6px 0 24px #0008;
    color: var(--texto);
    font-family: system-ui, sans-serif;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-bottom: 1px solid var(--borda);
  }
  header div {
    display: grid;
  }
  header small {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--destaque);
  }
  .fechar {
    background: none;
    border: 0;
    color: var(--apagado);
    font-size: 1.5rem;
    line-height: 1;
    padding: 2px 8px;
  }
  .fechar:hover {
    color: var(--texto);
  }
  .limpar {
    margin-left: auto;
    background: none;
    border: 1px solid var(--borda);
    border-radius: 6px;
    color: var(--apagado);
    font-size: 0.8rem;
    padding: 3px 8px;
  }
  .limpar:hover {
    border-color: var(--perigo);
    color: var(--perigo);
  }
  .erro {
    margin: 0;
    padding: 6px 12px;
    color: var(--perigo);
    font-size: 0.85rem;
  }
  .rolar {
    display: grid;
    gap: 6px;
    padding: 10px 12px;
    border-top: 1px solid var(--borda);
  }
  .qtds {
    display: flex;
    gap: 8px;
  }
  .qtds label {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 0.85rem;
    color: var(--apagado);
  }
  .qtds input {
    width: 48px;
  }
  .rolar input {
    box-sizing: border-box;
    padding: 4px 6px;
    border: 1px solid var(--borda);
    border-radius: 5px;
    background: var(--fundo);
    color: var(--texto);
    font: inherit;
    font-size: 0.9rem;
  }
  .rolar-botao {
    padding: 7px 12px;
    border: 0;
    background: var(--vermelho);
    color: #fff;
    font-weight: 600;
  }
  .rolar-botao:disabled {
    opacity: 0.5;
  }
  .lista {
    flex: 1;
    overflow-y: auto;
    padding: 12px;
    display: grid;
    align-content: start;
    gap: 10px;
  }
  .vazio {
    color: var(--apagado);
    font-size: 0.9rem;
  }
  .msg {
    border: 1px solid var(--borda);
    border-radius: 8px;
    padding: 8px 10px;
    background: var(--cartao);
    display: grid;
    gap: 4px;
  }
  .msg p {
    margin: 0;
  }
  .quem small,
  .qtd {
    color: var(--apagado);
    font-size: 0.8rem;
  }
  .uso {
    font-size: 0.9rem;
  }
  .tag {
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    border-radius: 3px;
    padding: 0 4px;
    margin-right: 4px;
    color: var(--roxo-claro);
    border: 1px solid var(--roxo);
  }
  .dados {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }
  .dado {
    position: relative;
    box-sizing: border-box;
    width: 44px;
    height: 44px;
    display: inline-flex;
    flex-wrap: wrap;
    align-content: center;
    align-items: center;
    justify-content: center;
    gap: 1px;
    padding: 9px 3px 2px;
    border: 2px solid var(--borda);
    border-radius: 6px;
    background: var(--fundo);
    opacity: 0.45;
  }
  .dado.d10 {
    border-radius: 11px;
  }
  .dado.d12 {
    border-radius: 50%;
    width: 50px;
    height: 50px;
    padding: 11px 7px 4px;
  }
  .dado.mantido {
    opacity: 1;
    border-color: var(--destaque);
    background: color-mix(in srgb, var(--destaque) 15%, transparent);
  }
  .dado small {
    position: absolute;
    top: 0;
    left: 4px;
    font-size: 0.5rem;
    color: var(--apagado);
  }
  .dado.d12 small {
    left: 50%;
    transform: translateX(-50%);
  }
  .dado img {
    width: 15px;
    height: 15px;
  }
  .nada {
    color: #6b625b;
  }
  .total {
    font-size: 0.88rem;
  }
  .total b {
    color: var(--destaque);
  }
  /* rolagem assimilada e Teste de Assimilação: tema roxo */
  .msg.roxa {
    border-color: var(--roxo-escuro);
    background: linear-gradient(160deg, color-mix(in srgb, var(--roxo) 17%, transparent), var(--cartao) 70%);
    box-shadow: 0 0 12px #9b5de533;
  }
  .msg.roxa .dado.mantido {
    border-color: var(--roxo);
    background: #9b5de52e;
  }
  .msg.roxa .total b {
    color: var(--roxo-claro);
  }
</style>
