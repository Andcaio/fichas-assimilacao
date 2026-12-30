<script>
  import { confirmar } from './aviso.svelte.js'
  import { rolarConflito } from './regras.js'
  import { mostrar } from './tela.svelte.js'
  import Texto from './Texto.svelte'
  import AmeacaNpc from './AmeacaNpc.svelte'
  import * as banco from './banco.js'
  import { rolarElemento, somarPonto, investir, devolver, completa, falta, zerar, marcar, disparar as dispararAt, acionar, liberada, vale, acharAtivacao, acharObjetivo, custoObjetivo, etapasDaVez, quandoTexto, trocado, pressoesDaRolagem, usarPressoes, porObjetivo, concluido } from './conflito.js'

  // Modo de ativação: rola os dados do Conflito e de cada Ameaça e investe os pontos nas ativações.
  // infectados = quantos estão na cena (para os Sucessos dos objetivos); onmudou = salvar
  // enviar(personagem) devolve a função que manda a rolagem ao chat da campanha (mesa = nome dela)
  // campanha/mestre = ids, para ler as rolagens dos Infectados no chat
  let { c = $bindable(), infectados = 1, onmudou, enviar = null, mesa = '', campanha = '', mestre = '' } = $props()
  const NOME = { A: 'Sucesso', B: 'Adaptação', C: 'Pressão' }
  const ICONE = { A: 'sucesso', B: 'adaptacao', C: 'pressao' }
  const TIPOS = ['A', 'B', 'C']

  const n = $derived(infectados)
  // o mesmo campo do editor; vazio volta a ser o número de jogadores da campanha
  function mudarInfectados(e) {
    const v = e.currentTarget.valueAsNumber
    c.infectados = v ? Math.max(1, Math.min(12, Math.round(v))) : null
    e.currentTarget.value = n
    onmudou()
  }
  // Ameaça neutralizada: os dados e as Ativações dela somem (pág. 205)
  const neutralizada = (el) => el.neutralizacao > 0 && (el.neutralizado || 0) >= el.neutralizacao
  const feito = (deu) => deu && onmudou()
  async function aoChat(el, titulo, quem) {
    const marca = (v) => (envios = new Map(envios).set(el, v))
    marca('enviando')
    try {
      await enviar(quem)({
        tipo: 'mestre',
        uso: `${titulo}: ${quem}`,
        dados: el.rolagem.map(({ dado, simbolos, face }) => ({ dado, simbolos, face })),
        mantidos: el.rolagem.map((_, i) => i)
      })
      marca('enviado')
    } catch (e) {
      marca(e?.message || 'Não deu para enviar.')
    }
  }
  // estado do envio de cada rolagem: '' | 'enviando' | 'enviado' | erro (some ao rolar de novo)
  let envios = $state(new Map())
  function rolar(el) {
    envios.delete(el)
    envios = new Map(envios)
    rolarElemento(el, rolarConflito)
    mostrar(el.rolagem, { quem: 'Assimilador' })
    onmudou()
  }
  function disparar(quem, at) {
    const efeitos = []
    if (dispararAt(c, at, (e) => efeitos.push(e)) === false) return
    const extra = efeitos
      .map((e) =>
        e.tipo === 'acumula'
          ? ` (+${e.n} ${NOME[e.k]} em ${e.alvo.nome || 'ativação sem nome'})`
          : e.modo === 'acumula' || e.modo === 'tira'
            ? ` (${e.modo === 'tira' ? '−' : '+'}${e.n} ${e.n > 1 ? 'Sucessos marcados' : 'Sucesso marcado'} em ${e.ob.nome || 'objetivo'})`
            : ` (custo de ${e.ob.nome || 'objetivo'} ${e.modo === 'auxilia' ? '−' : '+'}${e.n} ${e.n > 1 ? 'Sucessos' : 'Sucesso'})`
      )
      .join('')
    const vez = at.disparos > 1 ? ` · ${at.disparos}ª vez` : ''
    const etapas = etapasDaVez(at)
      .filter((e) => e.texto)
      .map((e) => `  ⚡ ${quandoTexto(e)}: ${e.texto}`)
    c.registro = [...etapas.reverse(), `${quem}: ${at.nome || 'ativação sem nome'}${vez}${extra}`, ...(c.registro ?? [])].slice(0, 16)
    onmudou()
  }
  // "na 2ª vez" etc., só quando a regra não é "toda vez"
  const quandoSe = (regra) => (regra?.quando && regra.quando !== 'sempre' ? ` (${quandoTexto(regra)})` : '')
  // a condição de uma condicionante aconteceu: põe os pontos e anota no registro
  function acionarCo(co) {
    const entrou = acionar(c, co)
    if (entrou === false) return
    const alvo = acharAtivacao(c, co.gatilho.alvo)
    c.registro = [`${co.nome || 'Condicionante'}: +${entrou} ${NOME[co.gatilho.k]} ${alvo ? 'em ' + (alvo.nome || 'ativação sem nome') : 'para investir'}`, ...(c.registro ?? [])].slice(0, 12)
    onmudou()
  }
  const nomeDe = (id) => acharAtivacao(c, id)?.nome || 'ativação sem nome'
  const nomeAlvo = (id) => acharAtivacao(c, id)?.nome || c.condicionantes.find((co) => co.id === id)?.nome || 'item apagado'

  // objetivo concluído (pelos Infectados na cena): marca, para valerem os efeitos "ao concluir", e anota
  $effect(() => {
    for (const ob of [...c.principais, ...c.secundarios]) {
      const agora = concluido(ob, n || 1)
      if (!!ob.concluido === agora) continue
      ob.concluido = agora
      const efeitos = (ob.aoConcluir ?? []).filter((e) => e.alvo)
      if (agora && efeitos.length) {
        const lista = efeitos.map((e) => `${e.acao === 'desativa' ? 'desativa' : 'ativa'} ${nomeAlvo(e.alvo)}`).join(', ')
        c.registro = [`Objetivo ${ob.nome || 'sem nome'} concluído: ${lista}`, ...(c.registro ?? [])].slice(0, 16)
      }
    }
  })

  // Pressões dos Infectados: rolagens do chat (de quem não é o Assimilador) com Pressões nos dados mantidos
  let chat = $state([])
  $effect(() => {
    if (!campanha) return
    const junta = (l) => (chat = [...new Map([...chat, ...l].map((r) => [r.id, r])).values()].sort((a, b) => (a.criada < b.criada ? 1 : -1)))
    const carregar = () => banco.rolagens(campanha).then(junta, () => {})
    const parar = banco.ouvirRolagens(campanha, (r) => junta([r]), carregar, (id) => (chat = chat.filter((r) => r.id !== id)))
    carregar()
    return parar
  })
  const comPressao = $derived(
    chat
      .filter((r) => r.autor !== mestre)
      .map((r) => ({ ...r, pressoes: pressoesDaRolagem(r.dados) }))
      .filter((r) => r.pressoes > 0)
      .slice(0, 8)
  )
  let destino = $state(0) // 0 = Conflito; 1.. = Ameaça
  const elDestino = $derived.by(() => {
    const am = c.ameacas[destino - 1]
    return am && !neutralizada(am) ? am : c
  })
  const nomeEl = (el) => (el === c ? c.nome || 'Conflito' : el.nome || 'Ameaça sem nome')
  function pressoes(n, r = null) {
    const el = elDestino
    if (n < 0) {
      if (!el.pontos?.C) return
      el.pontos.C--
    } else if (usarPressoes(c, el, n, r?.id ?? null) === false) return
    const de = r ? ` (${r.personagem || 'Infectado'})` : ''
    c.registro = [`Pressões dos Infectados: ${n > 0 ? '+' : '−'}${Math.abs(n)} ${Math.abs(n) > 1 ? 'Pressões' : 'Pressão'} em ${nomeEl(el)}${de}`, ...(c.registro ?? [])].slice(0, 16)
    onmudou()
  }
  // leva até a ativação ligada (e pisca, para achar na tela)
  function irPara(id) {
    const el = document.getElementById('at-' + id)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el?.animate([{ outline: '2px solid #d3b062' }, { outline: '2px solid transparent' }], { duration: 1400 })
  }
  // anotações abertas ou fechadas: lembra neste navegador
  const CHAVE_NOTAS = 'fichas-assimilacao:notas-conflito'
  let notasAbertas = $state(localStorage.getItem(CHAVE_NOTAS) !== 'fechadas')
  async function encerrar() {
    if (!(await confirmar('Zerar o Conflito?', 'Rolagens, pontos soltos, Sucessos marcados e tudo o que foi investido nas ativações voltam ao começo.', { sim: 'Zerar', perigo: true }))) return
    zerar(c)
    onmudou()
  }
  function contar(alvo, campo, d) {
    marcar(alvo, campo, d)
    onmudou()
  }
  const soltos = (el) => TIPOS.reduce((s, k) => s + (el.pontos?.[k] || 0), 0)
</script>

{#snippet icone(k)}<img class="icone" src="./simbolos/{ICONE[k]}.svg" alt={NOME[k]} title={NOME[k]} />{/snippet}

<!-- o que uma regra de objetivo e de acúmulo faz (efeito normal ou de uma vez) -->
{#snippet regras(rOb, rAc, rotulo)}
  {@const ob = rOb?.n > 0 ? acharObjetivo(c, rOb.alvo) : null}
  {@const alvo = rAc?.n > 0 ? acharAtivacao(c, rAc.alvo) : null}
  {#if alvo}
    <button class="link" onclick={() => irPara(rAc.alvo)}>{rotulo}{rotulo ? quandoSe(rAc) + ': ' : '· '}+{rAc.n} {@render icone(rAc.k)} em {alvo.nome || 'ativação sem nome'}</button>
  {/if}
  {#if ob}
    {@const m = rOb.modo}
    <span class="no-objetivo" class:auxilia={m === 'auxilia' || m === 'acumula'}>
      {rotulo}{rotulo ? quandoSe(rOb) + ': ' : '· '}
      {#if m === 'acumula'}marca +{rOb.n} {@render icone('A')} em {ob.nome || 'objetivo'}
      {:else if m === 'tira'}tira {rOb.n} {@render icone('A')} de {ob.nome || 'objetivo'}
      {:else}{m === 'auxilia' ? 'auxilia' : 'atrapalha'} {ob.nome || 'objetivo'} ({m === 'auxilia' ? '−' : '+'}{rOb.n} {@render icone('A')} no custo){/if}
    </span>
  {/if}
{/snippet}

{#snippet contador(alvo, campo, total, nome)}
  {@const feito = (alvo[campo] || 0) >= total && total > 0}
  <span class="contador" class:feito>
    <button onclick={() => contar(alvo, campo, -1)} disabled={!alvo[campo]} aria-label="Tirar 1 Sucesso de {nome}">−</button>
    <b>{alvo[campo] || 0}/{total}</b> {@render icone('A')}
    <button onclick={() => contar(alvo, campo, 1)} aria-label="Marcar 1 Sucesso em {nome}">+</button>
  </span>
{/snippet}

{#snippet elemento(el, titulo, quem)}
  <section class="cartao elemento">
    <header>
      <div>
        <small class="tipo">{titulo}</small>
        <h2>{quem}</h2>
        {#if el.descricao}<Texto texto={el.descricao} classe="fraco" />{/if}
        {#if el.neutralizacao}
          <p class="neutralizar">
            Neutralizar {@render contador(el, 'neutralizado', el.neutralizacao, `Neutralizar ${quem}`)}
            {#if neutralizada(el)}<span class="ok-tag">Neutralizada</span>{/if}
          </p>
        {/if}
      </div>
      {#if !neutralizada(el)}
        <button class="principal" onclick={() => rolar(el)} disabled={!(el.d6 || el.d10 || el.d12)}>
          Rolar {[['d6', el.d6], ['d10', el.d10], ['d12', el.d12]].filter(([, q]) => q).map(([d, q]) => q + d).join(' + ') || 'sem dados'}
        </button>
      {/if}
    </header>

    {#if !neutralizada(el)}

    {#if el.rolagem?.length}
      <div class="dados" aria-label="Dados rolados">
        {#each el.rolagem as d}
          <span class="dado {d.dado}" title={d.dado}>
            <small>{d.dado}</small>
            {#each [...d.simbolos] as k}{@render icone(k)}{:else}<span class="vazio">—</span>{/each}
          </span>
        {/each}
      </div>
      {#if enviar}
        {@const envio = envios.get(el) ?? ''}
        <p class="ao-chat">
          <button class="secundario" onclick={() => aoChat(el, titulo, quem)} disabled={envio === 'enviando' || envio === 'enviado'}>
            {envio === 'enviado' ? '✓ Enviado ao chat' : envio === 'enviando' ? 'Enviando…' : `Enviar ao chat · ${mesa}`}
          </button>
          {#if envio && envio !== 'enviando' && envio !== 'enviado'}<small class="falhou">{envio}</small>{/if}
        </p>
      {/if}
    {/if}
    <p class="pontos" class:sobra={soltos(el) > 0}>
      Pontos para investir:
      {#each TIPOS as k}
        <span class="ponto contador">
          <button onclick={() => feito(somarPonto(el, k, -1))} disabled={!el.pontos?.[k]} aria-label="Tirar 1 {NOME[k]} de {quem}">−</button>
          {@render icone(k)} {el.pontos?.[k] || 0}
          <button onclick={() => feito(somarPonto(el, k, 1))} aria-label="Somar 1 {NOME[k]} em {quem}">+</button>
        </span>
      {/each}
      {#if soltos(el) > 0}<small>clique nos custos abaixo para investir</small>{:else}<small>rolou dados físicos? some os pontos com +</small>{/if}
    </p>

    <div class="ativacoes">
      {#each el.ativacoes as at}
        {@const solta = liberada(c, at)}
        {@const porOb = porObjetivo(c, at.id)}
        {@const pronta = solta && completa(at)}
        {@const obLigado = at.objetivo?.n > 0 ? acharObjetivo(c, at.objetivo.alvo) : null}
        {@const temAc = at.acumula?.n > 0 && !!acharAtivacao(c, at.acumula.alvo)}
        {@const proxima = (at.disparos || 0) + 1}
        {@const troca = trocado(at, proxima)}
        {@const etapas = (at.etapas ?? []).filter((e) => e.texto || e.troca || (e.objetivo?.alvo && e.objetivo.n > 0) || (e.acumula?.alvo && e.acumula.n > 0))}
        <div class="ativacao" class:pronta class:travada={!solta} id="at-{at.id}">
          <div class="linha-at">
            <strong>{at.nome || 'Ativação sem nome'}</strong>
            <span class="custos">
              {#each TIPOS as k}
                {#if at[k]}
                  <span class="custo">
                    <button class="menos" disabled={!at.investido?.[k]} onclick={() => feito(devolver(el, at, k))} aria-label="Devolver 1 {NOME[k]} de {at.nome}">−</button>
                    <button class="investir" disabled={!solta || !el.pontos?.[k] || !falta(at, k)} onclick={() => feito(investir(el, at, k))} aria-label="Investir 1 {NOME[k]} em {at.nome}">
                      {@render icone(k)} {at.investido?.[k] || 0}/{at[k]}
                    </button>
                  </span>
                {/if}
              {/each}
            </span>
            {#if pronta}<button class="ativar" onclick={() => disparar(quem, at)}>Ativar</button>{/if}
          </div>
          {#if at.efeito}<div class:trocado={troca}><Texto texto={at.efeito} classe="efeito" /></div>{/if}
          {#if etapas.length}
            {@const agora = etapasDaVez(at, proxima)}
            {#if troca}<p class="aviso-troca">Nesta ativação ({proxima}ª vez) vale o efeito abaixo, no lugar do normal:</p>{/if}
            <ul class="etapas">
              {#each etapas as e}
                {@const passou = e.quando === 'na' && (e.vez || 1) < proxima}
                {@const antes = (e.vez || 1) - proxima}
                <li class:agora={agora.includes(e)} class:passou>
                  <b>{quandoTexto(e)}:</b>
                  {#if e.texto}<Texto texto={e.texto} tag="span" />{/if}
                  {@render regras(e.objetivo, e.acumula, '')}
                  {#if e.troca}<small>(no lugar do efeito normal)</small>{/if}
                  {#if agora.includes(e)}<span class="ok-tag">Nesta ativação</span>
                  {:else if passou}<small>já passou</small>
                  {:else}<small>depois de mais {antes} ativaç{antes > 1 ? 'ões' : 'ão'}</small>{/if}
                </li>
              {/each}
            </ul>
          {/if}
          {#if acharAtivacao(c, at.depois) || (!troca && (temAc || obLigado)) || at.disparos || porOb}
            <p class="ligado">
              {#if porOb}
                <span class="por-objetivo" class:ativa={porOb.acao === 'ativa'}>
                  {porOb.acao === 'ativa' ? '🔓 Liberada' : '⛔ Desativada'}: objetivo {porOb.ob.nome || 'sem nome'} concluído
                </span>
              {/if}
              {#if acharAtivacao(c, at.depois)}
                <button class="link" onclick={() => irPara(at.depois)}>{solta ? '🔓 Liberada por' : '🔒 Só depois de'} {nomeDe(at.depois)}{#if (at.depoisVezes || 1) > 1}
                    {' '}({Math.min(acharAtivacao(c, at.depois).disparos || 0, at.depoisVezes)}/{at.depoisVezes} vezes){/if}</button>
              {/if}
              {#if !troca}{@render regras(at.objetivo, at.acumula, 'Ao ativar')}{/if}
              {#if at.disparos}<small>Ativada {at.disparos}× · próxima: {proxima}ª vez</small>{/if}
            </p>
          {/if}
        </div>
      {:else}
        <p class="fraco">Sem ativações. Use Editar conflito para criar.</p>
      {/each}
    </div>
    {/if}
  </section>
{/snippet}

<!-- anotações no topo: dá para escrever sem descer a página -->
<details class="cartao notas" bind:open={notasAbertas} ontoggle={(e) => localStorage.setItem(CHAVE_NOTAS, e.currentTarget.open ? 'abertas' : 'fechadas')}>
  <summary><h2>Anotações do conflito</h2></summary>
  <textarea class="campo" rows="4" maxlength="20000" bind:value={c.notas} oninput={onmudou} placeholder="O que aconteceu, ideias, recompensas…" aria-label="Anotações do conflito"></textarea>
</details>

<div class="jogo">
  <div class="coluna">
    {#if c.conceito}<Texto texto={c.conceito} classe="conceito" />{/if}
    {@render elemento(c, 'Conflito', c.nome || 'Conflito sem nome')}
    {#each c.ameacas as am}
      {#if am.npc}<AmeacaNpc {campanha} npc={am.npc} nome={am.nome} />
      {:else}{@render elemento(am, 'Ameaça', am.nome || 'Ameaça sem nome')}{/if}
    {/each}
  </div>

  <aside class="coluna">
    <section class="cartao pressoes">
      <h2>Pressões dos Infectados</h2>
      <p class="fraco dica">Use as Pressões que os Infectados tiraram para pagar ativações: elas entram nos pontos para investir. Role o Conflito antes, porque uma rolagem nova troca os pontos soltos.</p>
      {#if c.ameacas.some((am) => !am.npc)}
        <label class="n">Colocar em
          <select class="campo" bind:value={destino}>
            <option value={0}>{c.nome || 'Conflito'} (Conflito)</option>
            {#each c.ameacas as am, i}{#if !am.npc}<option value={i + 1} disabled={neutralizada(am)}>{am.nome || 'Ameaça sem nome'}</option>{/if}{/each}
          </select>
        </label>
      {/if}
      <div class="avulsa">
        <span>{@render icone('C')} {elDestino.pontos?.C || 0} para investir</span>
        <button class="secundario" onclick={() => pressoes(-1)} disabled={!elDestino.pontos?.C} aria-label="Tirar 1 Pressão">−1</button>
        <button class="secundario" onclick={() => pressoes(1)} aria-label="Somar 1 Pressão">+1 {@render icone('C')}</button>
      </div>
      {#if campanha}
        <h3>Do chat</h3>
        {#each comPressao as r (r.id)}
          {@const usada = (c.pressoesUsadas ?? []).includes(r.id)}
          <div class="do-chat" class:usada>
            <span><b>{r.personagem || 'Infectado'}</b> <small>{r.dados.uso}</small></span>
            <button class="secundario" disabled={usada} onclick={() => pressoes(r.pressoes, r)}>
              {usada ? '✓ Usada' : `Usar ${r.pressoes}`} {@render icone('C')}
            </button>
          </div>
        {:else}
          <p class="fraco">Nenhuma rolagem com Pressão no chat ainda.</p>
        {/each}
      {/if}
    </section>

    <section class="cartao">
      <h2>Objetivos</h2>
      <p class="fraco dica">Marque aqui os Sucessos que os Infectados investem em cada objetivo.</p>
      <label class="n">Infectados na cena <input class="campo" type="number" min="1" max="12" value={n} onchange={mudarInfectados} /></label>
      {#each [['Principais', c.principais], ['Secundários', c.secundarios]] as [rotulo, lista]}
        {#if lista.length}
          <h3>{rotulo}</h3>
          <ul>
            {#each lista as ob}
              {@const total = custoObjetivo(ob, n || 1)}
              <li class:concluido={(ob.progresso || 0) >= total && total > 0}>
                <span>{ob.nome || 'Sem nome'}{#if (ob.progresso || 0) >= total && total > 0} <span class="ok-tag">Concluído</span>{/if}</span>
                {@render contador(ob, 'progresso', total, ob.nome || 'objetivo')}
                {#if ob.extra}<small class="mudou" class:auxilia={ob.extra < 0}>{ob.extra > 0 ? '+' : '−'}{Math.abs(ob.extra)} pelas ativações</small>{/if}
                {#if ob.efeito}<Texto texto={ob.efeito} tag="small" />{/if}
                {#if ob.aoConcluir?.some((e) => e.alvo)}
                  <small class="ao-concluir">Ao concluir: {ob.aoConcluir.filter((e) => e.alvo).map((e) => `${e.acao === 'desativa' ? 'desativa' : 'ativa'} ${nomeAlvo(e.alvo)}`).join(', ')}</small>
                {/if}
              </li>
            {/each}
          </ul>
        {/if}
      {/each}
    </section>

    {#if c.condicionantes.length}
      <section class="cartao">
        <h2>Condicionantes</h2>
        <ul>
          {#each c.condicionantes as co}
            {@const valendo = vale(c, co)}
            {@const ligada = acharAtivacao(c, co.ligada)}
            {@const porOb = porObjetivo(c, co.id)}
            <li class:encerrada={!valendo}>
              <span>{co.nome || 'Sem nome'}
                {#if porOb}<span class="estado" class:valendo>{valendo ? 'Valendo' : 'Encerrada'}: objetivo {porOb.ob.nome || 'sem nome'} concluído</span>
                {:else if ligada}<span class="estado" class:valendo>{valendo ? 'Valendo' : co.modo === 'desde' ? 'Ainda não vale' : 'Encerrada'}</span>{/if}
              </span>
              {#if co.efeito}<Texto texto={co.efeito} tag="small" />{/if}
              {#if co.gatilho?.n > 0}
                <span class="gatilho">
                  <button class="secundario" disabled={!valendo} onclick={() => acionarCo(co)} title={valendo ? 'Aconteceu: acionar a condicionante' : 'A condicionante não vale agora'}>
                    Aconteceu: +{co.gatilho.n} {@render icone(co.gatilho.k)} {acharAtivacao(c, co.gatilho.alvo) ? 'em ' + nomeDe(co.gatilho.alvo) : 'para investir'}
                  </button>
                  {#if co.acionada}<small>{co.acionada}×</small>{/if}
                </span>
              {/if}
              {#if ligada}
                <button class="link" onclick={() => irPara(co.ligada)}>
                  {co.modo === 'desde' ? 'Começa a valer quando ativar' : 'Vale até ativar'} {nomeDe(co.ligada)}{(co.vezes || 1) > 1 ? ` ${co.vezes} vezes (${Math.min(ligada.disparos || 0, co.vezes)}/${co.vezes})` : ''}
                </button>
              {/if}
            </li>
          {/each}
        </ul>
      </section>
    {/if}


    <section class="cartao">
      <h2>Ativações disparadas</h2>
      {#each c.registro ?? [] as r}<p class="registro" class:etapa-reg={r.startsWith('  ⚡')}><Texto texto={r.trim()} tag="span" /></p>{:else}<p class="fraco">Nenhuma ainda.</p>{/each}
      <button class="secundario" onclick={encerrar}>Zerar o Conflito</button>
    </section>
  </aside>
</div>

<style>
  .etapas {
    margin: 6px 0 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 3px;
    font-size: 0.85rem;
    color: var(--apagado);
  }
  .etapas li {
    display: block;
  }
  .avulsa,
  .do-chat {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .avulsa span,
  .do-chat span {
    flex: 1;
    min-width: 0;
  }
  .do-chat {
    padding: 5px 0;
    border-top: 1px solid var(--borda);
  }
  .do-chat small {
    display: block;
    color: var(--apagado);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .do-chat.usada {
    opacity: 0.55;
  }
  .pressoes button {
    padding: 3px 10px;
    white-space: nowrap;
  }
  .por-objetivo {
    color: var(--perigo);
    font-size: 0.82rem;
  }
  .por-objetivo.ativa {
    color: #7fbf7f;
  }
  .ao-concluir {
    flex-basis: 100%;
    color: #d9a066;
  }
  .ao-chat {
    margin: 6px 0 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .ao-chat button {
    padding: 4px 12px;
    background: none;
    border: 1px solid var(--borda);
    color: var(--texto-2);
    font-size: 0.95em;
  }
  .ao-chat button:disabled {
    opacity: 0.7;
  }
  .falhou {
    color: var(--perigo);
  }
  .trocado {
    opacity: 0.45;
    text-decoration: line-through;
  }
  .aviso-troca {
    margin: 4px 0 0;
    color: var(--destaque);
    font-size: 0.82rem;
  }
  .etapas li.agora {
    color: var(--texto);
  }
  .etapas li.agora b {
    color: var(--destaque);
  }
  .etapas li.passou {
    opacity: 0.5;
  }
  .etapas small {
    margin-left: 4px;
  }
  .gatilho {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 4px;
  }
  .gatilho button {
    padding: 3px 10px;
    font-size: 0.82rem;
    text-transform: none;
  }
  .gatilho small {
    flex-basis: auto;
    margin: 0;
    color: var(--apagado);
  }
  .no-objetivo {
    color: #e0806f;
  }
  .no-objetivo.auxilia,
  .mudou.auxilia {
    color: #8fc28a;
  }
  li .mudou {
    color: #e0806f;
  }
  .ativacao.travada {
    opacity: 0.6;
  }
  .ligado {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    margin: 4px 0 0;
    font-size: 0.82rem;
  }
  .ligado small {
    color: var(--apagado);
  }
  .link {
    padding: 0;
    border: 0;
    background: none;
    color: var(--destaque);
    font: inherit;
    font-size: 0.82rem;
    text-align: left;
    cursor: pointer;
  }
  .link:hover {
    text-decoration: underline;
  }
  .estado {
    margin-left: 6px;
    padding: 0 7px;
    border-radius: 999px;
    border: 1px solid var(--borda);
    color: var(--apagado);
    font-size: 0.7rem;
  }
  .estado.valendo {
    border-color: var(--destaque);
    color: var(--destaque);
  }
  li.encerrada > span:first-child {
    text-decoration: line-through;
    color: #8a8079;
  }
  li.encerrada :global(small) {
    opacity: 0.6;
  }
  .notas {
    margin: 0 0 14px;
  }
  .notas summary {
    cursor: pointer;
    list-style: none;
  }
  .notas summary::-webkit-details-marker {
    display: none;
  }
  .notas summary h2 {
    display: inline;
  }
  .notas summary h2::after {
    content: ' ▾';
    color: var(--apagado);
  }
  .notas:not([open]) summary h2::after {
    content: ' ▸';
  }
  .notas textarea {
    box-sizing: border-box;
    width: 100%;
    margin-top: 8px;
    resize: vertical;
  }
  .jogo {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 300px;
    gap: 14px;
    align-items: start;
  }
  @media (max-width: 860px) {
    .jogo {
      grid-template-columns: 1fr;
    }
  }
  .coluna {
    display: grid;
    gap: 14px;
  }
  .jogo :global(.conceito) {
    margin: 0;
    white-space: pre-line;
    color: var(--texto-2);
  }
  .elemento header {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    justify-content: space-between;
    align-items: start;
  }
  .elemento h2 {
    margin: 0;
  }
  .tipo {
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--destaque);
  }
  .icone {
    width: 18px;
    height: 18px;
    vertical-align: -4px;
  }
  .dados {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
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
    background: var(--fundo-2);
  }
  .dado.d10 {
    border-radius: 12px;
  }
  .dado.d12 {
    border-radius: 50%;
    width: 50px;
    height: 50px;
    padding: 11px 7px 4px;
  }
  .dado .icone {
    width: 15px;
    height: 15px;
    vertical-align: 0;
  }
  .dado.d12 small {
    left: 50%;
    transform: translateX(-50%);
  }
  .dado small {
    position: absolute;
    top: 1px;
    left: 4px;
    font-size: 0.55rem;
    color: var(--apagado);
  }
  .vazio {
    color: #6b625b;
  }
  .pontos {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 12px;
    align-items: center;
    margin: 0;
    color: var(--apagado);
  }
  .pontos.sobra {
    color: var(--texto);
  }
  .ponto {
    font-weight: 700;
    font-size: 1.05rem;
  }
  .pontos small {
    color: var(--destaque);
  }
  .ativacoes {
    display: grid;
    gap: 8px;
  }
  .ativacao {
    border: 1px solid var(--borda);
    border-radius: 6px;
    padding: 8px 10px;
  }
  .ativacao.pronta {
    border-color: var(--destaque);
    background: color-mix(in srgb, var(--destaque) 10%, transparent);
  }
  .linha-at {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 10px;
    align-items: center;
  }
  .linha-at strong {
    flex: 1 1 140px;
  }
  .custos {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .custo {
    display: inline-flex;
    border: 1px solid var(--borda);
    border-radius: 4px;
    overflow: hidden;
  }
  .custo button {
    background: none;
    border: 0;
    color: var(--texto);
    padding: 4px 8px;
    font-weight: 600;
  }
  .custo .menos {
    border-right: 1px solid var(--borda);
    color: var(--apagado);
  }
  .custo button:not(:disabled):hover {
    background: color-mix(in srgb, var(--destaque) 20%, transparent);
  }
  .custo button:disabled {
    opacity: 0.45;
  }
  .ativar {
    background: var(--destaque);
    color: var(--fundo);
    border: 0;
    border-radius: 4px;
    padding: 5px 14px;
    font-weight: 700;
  }
  .jogo :global(.efeito) {
    margin: 4px 0 0;
    font-size: 0.88rem;
    color: var(--texto-2);
    white-space: pre-line;
  }
  h3 {
    margin: 4px 0;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--apagado);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2px 8px;
  }
  li :global(small) {
    flex-basis: 100%;
    color: var(--apagado);
  }
  .contador {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
  }
  .contador button {
    width: 26px;
    height: 26px;
    border: 1px solid var(--borda);
    border-radius: 4px;
    background: none;
    color: var(--texto);
    font-weight: 700;
    line-height: 1;
  }
  .contador button:not(:disabled):hover {
    border-color: var(--destaque);
  }
  .contador button:disabled {
    opacity: 0.4;
  }
  .contador.feito b {
    color: #8cc084;
  }
  li.concluido > span {
    color: #8cc084;
  }
  .ok-tag {
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    border: 1px solid #8cc084;
    color: #8cc084;
    border-radius: 3px;
    padding: 0 4px;
    margin-left: 4px;
  }
  .neutralizar {
    margin: 4px 0 0;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    color: var(--texto-2);
  }
  .dica {
    margin: 0;
    font-size: 0.82rem;
  }
  .n {
    flex-direction: row;
    align-items: center;
    gap: 8px;
  }
  .n input {
    width: 4em;
  }
  .registro.etapa-reg {
    padding-left: 14px;
    color: var(--destaque);
  }
  .registro {
    margin: 0;
    padding: 4px 0;
    border-bottom: 1px solid var(--borda);
    font-size: 0.9rem;
  }
  .cartao > .secundario {
    justify-self: start;
  }
</style>
