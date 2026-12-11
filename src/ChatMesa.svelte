<script>
  import { tick } from 'svelte'
  import * as banco from './banco.js'
  import { contar } from './conflito.js'

  // Chat de rolagens da campanha, num painel à direita. campanha = { id, nome }
  let { campanha, onfechar } = $props()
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
    const parar = banco.ouvirRolagens(id, (r) => (msgs = juntar(msgs ?? [], [r])), carregar)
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

  const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  const quantos = (dados) => {
    const n = ['d6', 'd10', 'd12'].map((t) => [t, dados.filter((d) => d.dado === t).length]).filter(([, q]) => q)
    return `${n.map(([t, q]) => q + t).join(' + ')} (${dados.length} dado${dados.length > 1 ? 's' : ''})`
  }
  const resumo = (d) => {
    const total = contar((d.mantidos ?? []).map((i) => d.dados[i]).filter(Boolean))
    const partes = Object.entries(total).filter(([, q]) => q).map(([k, q]) => `${q} ${NOME[k][q > 1 ? 1 : 0]}`)
    return partes.join(', ') || 'só faces vazias'
  }
</script>

<aside class="chat" aria-label="Chat de rolagens de {campanha.nome}">
  <header>
    <div>
      <small>Chat de rolagens</small>
      <strong>{campanha.nome}</strong>
    </div>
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
          <p class="qtd">{quantos(d.dados)} · {d.tipo === 'teste' ? 'todos contam' : `manteve ${d.mantidos.length}`}</p>
          <div class="dados">
            {#each d.dados as dado, i}
              {@const mantido = d.mantidos.includes(i)}
              <span class="dado {dado.dado}" class:mantido title="{dado.dado}{mantido ? ' · mantido' : ''}">
                <small>{dado.dado}</small>
                {#each [...dado.simbolos] as k}<img src="./simbolos/{ICONE[k]}.svg" alt={NOME[k][0]} />{:else}<span class="nada">—</span>{/each}
              </span>
            {/each}
          </div>
          <p class="total">Resultado: <b>{resumo(d)}</b></p>
        </article>
      {:else}
        <p class="vazio">Nenhuma rolagem ainda. Os jogadores mandam as rolagens pela própria ficha, no botão "Enviar ao chat".</p>
      {/each}
    {/if}
  </div>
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
    background: #1f1c1b;
    border-left: 1px solid #3a3532;
    box-shadow: -6px 0 24px #0008;
    color: #ece6df;
    font-family: system-ui, sans-serif;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-bottom: 1px solid #3a3532;
  }
  header div {
    display: grid;
  }
  header small {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #d9a066;
  }
  .fechar {
    background: none;
    border: 0;
    color: #9a8f85;
    font-size: 1.5rem;
    line-height: 1;
    padding: 2px 8px;
  }
  .fechar:hover {
    color: #ece6df;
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
    color: #9a8f85;
    font-size: 0.9rem;
  }
  .msg {
    border: 1px solid #3a3532;
    border-radius: 8px;
    padding: 8px 10px;
    background: #262220;
    display: grid;
    gap: 4px;
  }
  .msg p {
    margin: 0;
  }
  .quem small,
  .qtd {
    color: #9a8f85;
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
    color: #cfa8ff;
    border: 1px solid #9b5de5;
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
    border: 2px solid #3a3532;
    border-radius: 6px;
    background: #1b1918;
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
    border-color: #d9a066;
    background: #d9a06626;
  }
  .dado small {
    position: absolute;
    top: 0;
    left: 4px;
    font-size: 0.5rem;
    color: #9a8f85;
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
    color: #d9a066;
  }
  /* rolagem assimilada e Teste de Assimilação: tema roxo */
  .msg.roxa {
    border-color: #6a35b0;
    background: linear-gradient(160deg, #9b5de52b, #262220 70%);
    box-shadow: 0 0 12px #9b5de533;
  }
  .msg.roxa .dado.mantido {
    border-color: #9b5de5;
    background: #9b5de52e;
  }
  .msg.roxa .total b {
    color: #cfa8ff;
  }
</style>
