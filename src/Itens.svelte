<script>
  import * as banco from './banco.js'
  import { QUALIDADES, ESCASSEZ, ARTEFATOS, novoArtefato, CARACTERISTICAS_DE_ITEM, impedida, montarItem, custoCriar } from './regras.js'
  import { repetir } from './tela.svelte.js'

  // O Assimilador monta um item (págs. 95 a 98) e manda para um jogador, que pega pela ficha dele.
  // enviar(rolagem) = mandar ao chat da campanha em nome do Assimilador
  let { campanha, enviar } = $props()

  let base = $state('') // '' = montar; senão, o nome do Artefato do livro
  const novo = () => ({ nome: '', escolhidas: {}, escassez: 2, qualidade: 3 })
  let rascunho = $state(novo())
  const doLivro = $derived(ARTEFATOS.find(([n]) => n === base))
  const item = $derived(
    doLivro
      ? { ...novoArtefato(doLivro), qualidade: rascunho.qualidade }
      : montarItem(rascunho.nome, rascunho.escolhidas, rascunho.escassez, rascunho.qualidade)
  )
  const temCaracteristica = $derived(Object.values(rascunho.escolhidas).some(Boolean))
  const soma = $derived(CARACTERISTICAS_DE_ITEM.reduce((t, [n, c]) => t + c * (rascunho.escolhidas[n] || 0), 0))
  const custo = $derived.by(() => {
    const { A, B } = custoCriar(item.escassez)
    if (!A) return 'sem mínimo sugerido'
    return `${A} Sucesso${A > 1 ? 's' : ''}${B ? ` e ${B} ${B > 1 ? 'Adaptações' : 'Adaptação'}` : ''}`
  })

  const jogadores = $derived(campanha.campanha_jogadores)
  let gente = $state([]) // nomes dos personagens
  banco.personagens(campanha.id).then((p) => (gente = p), () => {}) // falhou: ficam só os nomes dos jogadores
  const quem = (id) => {
    const nick = jogadores.find((j) => j.jogador === id)?.nome || 'jogador'
    const nome = gente.find((p) => p.jogador === id)?.nome
    return nome ? `${nome} (@${nick})` : `@${nick}`
  }
  let para = $state('')
  let avisar = $state(false)

  let esperando = $state(null) // entregas que ninguém pegou ainda
  let erro = $state('')
  let feito = $state('')
  let ocupado = $state(false)
  let erroBusca = $state('') // some sozinho quando a lista volta a chegar
  const buscar = () => banco.entregas([campanha.id]).then((l) => ((esperando = l), (erroBusca = '')), (e) => (erroBusca = banco.traduzir(e)))
  $effect(() => repetir(buscar))

  async function mandar(e) {
    e.preventDefault()
    ocupado = true
    erro = feito = ''
    const { id, onde, ...dados } = item // o jogador recebe na mochila, com o id da entrega
    const destino = quem(para)
    try {
      await banco.entregar(campanha.id, para, dados)
      feito = `"${dados.nome}" enviado para ${destino}.`
      base = ''
      rascunho = novo()
      if (avisar) await enviar({ tipo: 'mestre', uso: `Entregou "${dados.nome}" para ${destino}.`, dados: [], mantidos: [] })
    } catch (x) {
      erro = feito ? 'O item foi enviado, mas o aviso no chat falhou.' : banco.traduzir(x)
    }
    if (feito) await buscar()
    ocupado = false
  }
  async function cancelar(e) {
    ocupado = true
    erro = feito = ''
    try {
      feito = (await banco.tirarEntrega(e.id)) ? `Entrega de "${e.item.nome}" cancelada.` : `"${e.item.nome}" já tinha sido pego.`
      await buscar()
    } catch (x) {
      erro = banco.traduzir(x)
    }
    ocupado = false
  }
</script>

<form class="cartao" onsubmit={mandar}>
  <h2>Entregar um item</h2>
  <label>
    Item
    <select class="campo" bind:value={base}>
      <option value="">Criar um novo</option>
      <optgroup label="Artefatos do livro (págs. 96 e 97)">
        {#each ARTEFATOS as [nome, escassez]}<option value={nome}>{nome} · Escassez {escassez}</option>{/each}
      </optgroup>
    </select>
  </label>
  {#if !doLivro}
    <label>Nome <input class="campo" maxlength="80" required pattern=".*\S.*" title="Dê um nome ao item" bind:value={rascunho.nome} placeholder="Ex.: Coquetel molotov" /></label>
    <div role="group" aria-labelledby="caracteristicas">
      <p class="fraco" id="caracteristicas">Características (págs. 97 e 98). Sem nenhuma, é um item comum.</p>
      <div class="linha fichas">
        {#each CARACTERISTICAS_DE_ITEM as [nome, categoria, efeito]}
          {@const contra = impedida(nome, rascunho.escolhidas)}
          <button
            type="button"
            class="ficha"
            aria-pressed={!!rascunho.escolhidas[nome]}
            disabled={!!contra}
            title={contra ? `Não combina com ${contra}` : efeito}
            onclick={() => (rascunho.escolhidas[nome] = rascunho.escolhidas[nome] ? 0 : 1)}
          >{nome} <small>{categoria > 0 ? '+' : '−'}{Math.abs(categoria)}</small></button>
        {/each}
      </div>
    </div>
    {#if rascunho.escolhidas['Espaçoso']}
      <label>
        Espaços a mais na mochila
        <select class="campo" bind:value={rascunho.escolhidas['Espaçoso']}>
          {#each [1, 2, 3, 4, 5, 6] as n}<option value={n}>+{2 * n} (Espaçoso {n}×)</option>{/each}
        </select>
      </label>
    {/if}
  {/if}
  {#if item.nota}<p class="nota">{item.nota}</p>{/if}
  <div class="linha">
    {#if doLivro || temCaracteristica}
      <p class="escassez">Escassez <b>{item.escassez} · {ESCASSEZ[item.escassez]}</b></p>
    {:else}
      <label>
        Escassez
        <select class="campo" bind:value={rascunho.escassez}>
          {#each ESCASSEZ as e, n}<option value={n}>{n} · {e}</option>{/each}
        </select>
      </label>
    {/if}
    <label>
      Qualidade
      <select class="campo" bind:value={rascunho.qualidade}>
        {#each QUALIDADES as q, n}<option value={n}>{n} · {q}</option>{/each}
      </select>
    </label>
  </div>
  {#if !doLivro && soma > 6}<p class="erro">As Características somam {soma}, e a escala do livro vai só até 6.</p>{/if}
  <p class="fraco">Se o jogador for fabricar: teste com Manufaturas, {custo}. Cada Sucesso a mais sobe 1 de Qualidade (pág. 95).</p>
  <label>
    Para
    <select class="campo" required bind:value={para}>
      <option value="" disabled>{jogadores.length ? 'Escolha o jogador' : 'Ninguém entrou na campanha ainda'}</option>
      {#each jogadores as j (j.jogador)}<option value={j.jogador}>{quem(j.jogador)}</option>{/each}
    </select>
  </label>
  <label class="avisar"><input type="checkbox" bind:checked={avisar} /> Avisar a mesa no chat (sem marcar, só o jogador vê)</label>
  <div class="linha"><button class="principal" disabled={ocupado}>{ocupado ? 'Enviando…' : 'Enviar'}</button></div>
  {#if feito}<p class="ok" role="status">{feito}</p>{/if}
  {#if erro || erroBusca}<p class="erro" role="alert">{erro || erroBusca}</p>{/if}
</form>

{#if esperando?.length}
  <section class="cartao">
    <h2>Esperando o jogador pegar</h2>
    {#each esperando as e (e.id)}
      <div class="espera">
        <span><b>{e.item.nome}</b> <small>para {quem(e.jogador)}</small></span>
        <button class="perigo" onclick={() => cancelar(e)} disabled={ocupado}>Cancelar</button>
      </div>
    {/each}
  </section>
{/if}

<style>
  form {
    min-width: 0; /* os nomes longos dos selects não alargam a página no celular */
    grid-template-columns: minmax(0, 1fr);
  }
  form label,
  .campo {
    min-width: 0;
  }
  .fichas {
    margin-top: 8px;
  }
  .ficha {
    min-height: 36px;
    padding: 4px 10px;
    background: none;
    border: 1px solid var(--borda);
    border-radius: 6px;
    font-size: 0.9rem;
  }
  .ficha:hover:not(:disabled) {
    border-color: var(--destaque);
  }
  .ficha[aria-pressed='true'] {
    border-color: var(--destaque);
    background: var(--fundo-2);
    color: var(--destaque);
  }
  small {
    color: var(--apagado);
  }
  .nota,
  .escassez {
    margin: 0;
    font-size: 0.88rem;
  }
  .nota {
    color: var(--texto-2);
  }
  .escassez {
    flex: 1 1 160px;
    align-self: center;
  }
  form .avisar {
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 0.9rem;
    text-transform: none;
    letter-spacing: 0;
    color: var(--texto);
  }
  .espera {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
  }
  .espera span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
</style>
