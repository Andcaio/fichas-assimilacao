<script>
  import {
    INSTINTOS, CONHECIMENTOS, PRATICAS, GERACOES, CARACTERISTICAS, buscarCaracteristica, custo, RESUMOS, PACOTES,
    rolar, rolarAssimilada, liberarInstintos, podeMarcar, clicar, criacao, xpTotal, bloqueio, atende, escolherPacote,
    NAIPES, ASSIMILACOES, descreverCusto, mudarAssimilacao, rolarTesteAssimilacao,
    linhaMutacao, mutacoesDe, pressoesInoportunas, clarezaDeterminacao, inoportunas, anularPressao,
    custoAssimilada, pagarAssimilada, devolverAssimilada, guardarTeste, perdido, totalPressoes,
    assimilando, nivelSaude, penalidadeSaude, contarMantidos
  } from './regras.js'
  import Saude from './Saude.svelte'
  import ComoAmeaca from './ComoAmeaca.svelte'
  import Inventario from './Inventario.svelte'
  import Tempo from './Tempo.svelte'
  import CaboDeGuerra from './CaboDeGuerra.svelte'
  import Criacao from './Criacao.svelte'
  import Mutacao from './Mutacao.svelte'
  import Veias from './Veias.svelte'
  import { lerFoto } from './foto.js'
  import { mostrar } from './tela.svelte.js'

  // salva = modo de jogo (rolagem, Saúde, pontos do Cabo de Guerra e Anotações);
  // editando = o mesmo painel com todos os campos abertos, dentro dos limites do livro
  // onenviar(rolagem) manda a rolagem ao chat da campanha (mesa = nome dela); sem campanha, não aparece
  let { ficha = $bindable(), editando = false, onenviar = null, mesa = '', mestre = false, trocar = '' } = $props()
  // trocar = página da campanha, onde o jogador põe outro personagem no lugar do perdido
  // Infectado perdido: o jogador só vê a ficha; o Assimilador (mestre) segue rolando. Editar continua aberto, para corrigir enganos
  const perdeu = $derived(perdido(ficha))
  const travado = $derived(perdeu && !mestre && !editando)
  const regras = $derived(criacao(ficha))

  // cada mutação escolhida vira uma linha no texto do naipe, que continua editável à mão
  const temMutacao = (n, linha) => (ficha.assimilacoes[n] ?? '').split('\n').some((l) => l.trim() === linha)
  function adicionarMutacao(n, linha) {
    const atual = ficha.assimilacoes[n]?.trim()
    if (linha) ficha.assimilacoes[n] = atual ? `${atual}\n${linha}` : linha
  }

  const caracteristicas = $derived(ficha.caracteristicas.filter((c) => c.nome?.trim()))
  const temAssimilacao = $derived(ficha.assimilacoes.some((t) => t?.trim()))
  const pressoes = $derived(pressoesInoportunas(ficha))
  let detalhes = $state(false) // mostra o resumo do efeito de cada mutação possuída
  const inops = $derived(inoportunas(ficha))
  const anuladasTotal = $derived(inops.reduce((s, m) => s + m.anuladas, 0) + (ficha.pressoesAnuladas || 0))
  let clareza = $state(false) // false | 'escolher' | 'pressao' (escolhendo a Inoportuna)
  function usarClareza(opcao, linha) {
    if (opcao === 'determinacao') clarezaDeterminacao(ficha)
    else anularPressao(ficha, linha)
    clareza = false
  }

  const ABAS = ['Saúde', 'Características', 'Assimilações', 'Inventário', 'Propósitos']
  let aba = $state(ABAS[0])

  // rolagem: um Instinto (d6) e, se quiser, um Conhecimento ou Prática (d10); clique de novo desmarca
  let instinto = $state(null)
  let aptidao = $state(null) // [chave, nome]
  let resultado = $state(null)
  let mantidos = $state([])
  const nInstinto = $derived(instinto ? ficha.instintos[instinto] : 0)
  const nAptidao = $derived(aptidao ? (ficha[aptidao[0]][aptidao[1]] ?? 0) : 0)

  // rolagem assimilada: null | 'paga' (pontos gastos, escolhendo dois Instintos) | 'rolada'
  let assimilada = $state(null)
  let instinto2 = $state(null)
  const custoAss = $derived(custoAssimilada(ficha)) // 'ass' | 'det' | null (não dá para pagar)
  let pago = $state(null) // o que foi gasto, para devolver ao cancelar

  // Antes de rolar (págs. 41, 59, 63 e 67): Empenho e cada Origem mantêm um dado a mais; Perseverança ignora a
  // penalidade da Saúde. Nos Níveis 2 e 1, agir já custa 1 de Determinação. Tudo é cobrado ao rolar
  const ORIGENS = [['evento', 'Evento Marcante'], ['ocupacao', 'Ocupação']]
  let empenho = $state(false)
  let perseveranca = $state(false)
  let origens = $state([]) // chaves de ORIGENS escolhidas para esta rolagem
  const usadas = $derived(ficha.origensUsadas ?? [])
  const nivel = $derived(nivelSaude(ficha))
  const detLivre = $derived(assimilando(ficha) ? 0 : (ficha.det ?? 0))
  const custoAgir = $derived(nivel <= 2 ? 1 : 0)
  const custoDet = $derived(custoAgir + empenho + (perseveranca && penalidadeSaude(nivel) === 1))
  const impede = $derived(
    teste ? ''
    : !nivel ? 'Sem Pontos de Saúde: não pode agir (pág. 66).'
    : custoDet > detLivre ? (assimilando(ficha) ? 'Conclua a Assimilação para gastar Determinação (pág. 59).' : 'Faltam Pontos de Determinação para esta rolagem.')
    : ''
  )
  const alternarOrigem = (k) => (origens = origens.includes(k) ? origens.filter((o) => o !== k) : [...origens, k])
  function soltarExtras() {
    empenho = perseveranca = false
    origens = []
  }

  // o que valia na hora de rolar: quantos dados manter e a penalidade
  let regra = $state(null) // { min, max, nivel, ignorada }
  let adaptou = $state(false) // gastou Adaptação para ignorar a penalidade

  // o botão gasta os pontos na hora; cancelar antes de rolar devolve
  function modoAssimilado() {
    if (assimilada === 'paga') {
      devolverAssimilada(ficha, pago)
      assimilada = null
    } else {
      pago = pagarAssimilada(ficha)
      if (!pago) return
      assimilada = 'paga'
    }
    instinto = instinto2 = aptidao = resultado = null
    fechada = false
  }

  // Teste de Assimilação: liberado na ficha nova e ao descer a Determinação (ficha.assimilar guarda o teste pendente);
  // o botão Assimilar arma o cervo, e todos os dados rolados contam
  let teste = $state(false)
  let resultadoTeste = $state(false)
  function assimilar() {
    if (assimilada === 'paga') modoAssimilado() // devolve os pontos da rolagem assimilada em andamento
    teste = !teste
    assimilada = instinto = instinto2 = aptidao = resultado = null
    fechada = false
  }
  function descer() {
    mudarAssimilacao(ficha, (ficha.ass ?? 0) + 1)
    ficha.assimilar = true
  }

  let lado = $state()
  function abrirMutacao() {
    aba = 'Assimilações'
    lado.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  let seletorFoto = $state()
  async function escolherFoto(e) {
    const arquivo = e.currentTarget.files[0]
    e.currentTarget.value = '' // permite escolher o mesmo arquivo de novo
    if (arquivo) ficha.foto = (await lerFoto(arquivo)) ?? ficha.foto
  }
  let fechada = $state(false) // caixa de rolagem recolhida num botão no canto
  const temAlgo = $derived(!!(resultado || instinto || aptidao || teste || assimilada))
  // × primeiro limpa escolha e resultados; com a caixa vazia, fecha
  function limparOuFechar() {
    if (!temAlgo) return (fechada = true)
    if (assimilada === 'paga') modoAssimilado() // devolve os pontos
    teste = false // o teste pendente continua liberado no botão Assimilar
    assimilada = instinto = instinto2 = aptidao = resultado = null
    mantidos = []
    soltarExtras()
  }
  function escolher(chave, nome) {
    if (travado) return
    fechada = false
    if (teste) return
    if (assimilada === 'paga') {
      // dois Instintos, podendo repetir o mesmo; um terceiro clique recomeça a escolha
      if (chave !== 'instintos') return
      if (!instinto || instinto2) [instinto, instinto2] = [nome, null]
      else instinto2 = nome
      return
    }
    if (assimilada === 'rolada') [assimilada, instinto, instinto2] = [null, null, null]
    if (chave === 'instintos') instinto = instinto === nome ? null : nome
    else aptidao = aptidao?.[1] === nome ? null : [chave, nome]
    resultado = null
  }
  // oficina do inventário (pág. 95): deixa Instinto + Manufaturas prontos na caixa, falta só rolar
  function prepararOficina(nome) {
    if (assimilada === 'paga') modoAssimilado() // devolve os pontos
    teste = fechada = false
    assimilada = instinto2 = resultado = null
    instinto = nome
    aptidao = ['praticas', 'Manufaturas']
  }
  const escolhida = (chave, nome) =>
    chave === 'instintos' ? instinto === nome || instinto2 === nome : aptidao?.[1] === nome

  // o que foi usado na rolagem, para o chat (guardado na hora de rolar)
  let usado = $state(null)
  let envio = $state('') // '' | 'enviando' | 'enviado' | mensagem de erro
  async function enviarChat() {
    envio = 'enviando'
    try {
      await onenviar({ ...usado, dados: resultado.map(({ dado, simbolos, face }) => ({ dado, simbolos, face })), mantidos: [...mantidos].sort((a, b) => a - b), ...ajuste })
      envio = 'enviado'
    } catch (e) {
      envio = e?.message || 'Não deu para enviar.'
    }
  }

  function rolarDados() {
    resultadoTeste = teste
    envio = ''
    adaptou = false
    if (teste) usado = { tipo: 'teste', uso: `Nível de Assimilação ${ficha.ass}: 1d10 + ${ficha.ass}d12` }
    else if (assimilada === 'paga') usado = { tipo: 'assimilada', uso: `${instinto} + ${instinto2} (${nInstinto + ficha.instintos[instinto2]}d12)` }
    else usado = { tipo: 'normal', uso: `${instinto} (${nInstinto}d6)` + (aptidao ? ` + ${aptidao[1]} (${nAptidao}d10)` : '') }
    if (!teste) {
      const n = 1 + empenho + (assimilada === 'paga') // só o dado da Origem pode ser descartado (pág. 64)
      regra = { min: n, max: n + origens.length, nivel, ignorada: perseveranca && penalidadeSaude(nivel) === 1 }
      const extras = [
        empenho && 'Empenho',
        ...ORIGENS.filter(([k]) => origens.includes(k)).map(([k]) => `Origem: ${ficha[k]}`),
        regra.ignorada && 'Perseverança'
      ].filter(Boolean)
      if (extras.length) usado.uso += ` · ${extras.join(' · ')}`
      if (custoDet) ficha.det -= custoDet
      if (origens.length) ficha.origensUsadas = [...usadas, ...origens]
      soltarExtras()
    }
    if (teste) {
      resultado = rolarTesteAssimilacao(ficha.ass)
      // passou pela mutação em jogo: Instintos podem subir com Experiência (pág. 248); o teste inicial não conta
      if (ficha.assimilar !== 'inicial') liberarInstintos(ficha)
      mantidos = resultado.map((_, i) => i)
      teste = false
      guardarTeste(ficha, resultado) // os pontos ficam na ficha até escolher as mutações
      aba = 'Assimilações'
      mostrar(resultado, { roxo: true, quem: ficha.nome || 'Infectado' })
      return
    }
    if (assimilada === 'paga') {
      resultado = rolarAssimilada(nInstinto + ficha.instintos[instinto2])
      assimilada = 'rolada'
    } else resultado = rolar(nInstinto, nAptidao)
    mantidos = []
    mostrar(resultado, { roxo: usado.tipo !== 'normal', quem: ficha.nome || 'Infectado' })
  }
  const manter = (i) => (mantidos = mantidos.includes(i) ? mantidos.filter((m) => m !== i) : [...mantidos, i])

  const SIMBOLO = { A: ['✸', 'Sucesso', 'Sucessos'], B: ['⟲', 'Adaptação', 'Adaptações'], C: ['✖', 'Pressão', 'Pressões'] }
  // ícones dos dados em public/simbolos/ (desenho próprio, inspirado no livro mas sem copiar a arte);
  // se algum faltar, volta para os símbolos de texto acima
  const ICONE = { A: 'sucesso', B: 'adaptacao', C: 'pressao' }
  let icones = $state(true)
  // Penalidade da Saúde no resultado: no Nível 1 o teste só dá certo gastando 2 Adaptações (pág. 67)
  const brutos = $derived(contarMantidos(resultado ?? [], mantidos))
  const custoAdaptar = $derived(regra?.nivel === 1 ? 2 : 1)
  const penalizado = $derived(!!resultado && !resultadoTeste && !!regra && !regra.ignorada && penalidadeSaude(regra.nivel) > 0)
  const ignorou = $derived(adaptou && brutos.B >= custoAdaptar) // trocar os dados mantidos pode tirar a Adaptação
  const ajuste = $derived(
    !penalizado ? {} : ignorou ? { adaptou: custoAdaptar } : { penalidade: regra.nivel === 1 ? Math.max(2, brutos.A) : penalidadeSaude(regra.nivel) }
  )
  // "2 Sucessos, 1 Pressão" dos dados mantidos
  const soma = $derived.by(() => {
    const total = contarMantidos(resultado ?? [], mantidos, ajuste)
    return Object.entries(SIMBOLO)
      .map(([l, [, um, varios]]) => [total[l], um, varios])
      .filter(([n]) => n)
      .map(([n, um, varios]) => `${n} ${n > 1 ? varios : um}`)
      .join(', ')
  })
</script>

{#snippet simbolo(l)}
  {#if icones}
    <img class="icone" src="./simbolos/{ICONE[l]}.svg" alt={SIMBOLO[l][1]} title={SIMBOLO[l][1]} onerror={() => (icones = false)} />
  {:else}
    <span class="s{l}" title={SIMBOLO[l][1]}>{SIMBOLO[l][0]}</span>
  {/if}
{/snippet}

<!-- Pressões acumuladas nas Assimilações Inoportunas (♠); Clareza de Propósito anula uma por vez -->
{#snippet contadorPressoes()}
  <section class="pressoes" class:perigo={pressoes >= 7} class:perdido={pressoes >= 10} aria-label="Pressões das Assimilações Inoportunas">
    <div class="pressoes-topo">
      <span>{@render simbolo('C')} Pressões das Inoportunas</span>
      <b>{pressoes}/10</b>
    </div>
    <div class="barra" aria-hidden="true">
      {#each { length: 10 }, i}<i class:on={i < pressoes}></i>{/each}
    </div>
    <small>
      {#if pressoes >= 10}Chegou a 10: o Infectado se perde para a Assimilação (pág. 124).{:else}Somadas às Pressões de um
        Teste de Assimilação, chegar a 10 faz o Infectado se perder (pág. 124).{/if}
    </small>
    <!-- anular é pela Clareza de Propósito, na aba Propósitos. pressoesAnuladas é o contador da versão
         antiga (sem escolher a mutação): só aparece no editar se a ficha tiver algum, para poder zerar -->
    {#if editando && ficha.pressoesAnuladas}
      <label class="anular">
        <small>Anuladas na versão antiga do site, sem mutação escolhida (zere se não usar)</small>
        <input class="campo" type="number" min="0" bind:value={ficha.pressoesAnuladas} />
      </label>
    {:else}
      <small>
        {anuladasTotal
          ? `${anuladasTotal} anulada${anuladasTotal > 1 ? 's' : ''} por Clareza de Propósito.`
          : 'Clareza de Propósito pode anular uma por vez (aba Propósitos).'}
      </small>
    {/if}
  </section>
{/snippet}

{#snippet aptidoes(titulo, nomes, chave, quadrado = false)}
  <h3 class="grupo">{titulo}</h3>
  <ul class="lista">
    {#each nomes as nome}
      {@const v = ficha[chave][nome] ?? 0}
      <li>
        {#if editando}
          <div class="item" class:treinada={v > 0}>
            <span>{nome}</span>
            <span class="losangos" class:quadrado role="group" aria-label={nome}>
              {#each { length: 5 }, j}
                <!-- o 1º ponto de cada Instinto já vem na ficha -->
                {@const fixo = chave === 'instintos' && j === 0}
                {@const pode = podeMarcar(ficha, chave, nome, j + 1)}
                <button
                  class:on={j < v}
                  disabled={fixo || !pode}
                  title={pode
                    ? ''
                    : chave === 'instintos'
                      ? ficha.criacao
                        ? 'Sem pontos livres (máx. 3 cada)'
                        : ficha.instintoLiberado
                          ? 'Experiência insuficiente (3× o nível)'
                          : 'Só sobe depois de um Teste de Assimilação'
                      : ficha.criacao && j >= 2
                        ? 'Máx. 2 na criação'
                        : 'Experiência insuficiente'}
                  aria-label="{nome} {j + 1}"
                  aria-pressed={j < v}
                  onclick={() => (ficha[chave][nome] = clicar(v, j + 1))}
                ></button>
              {/each}
            </span>
            <b>{v}</b>
          </div>
        {:else}
          <button
            class="item"
            class:treinada={v > 0}
            class:escolhida={escolhida(chave, nome)}
            aria-pressed={escolhida(chave, nome)}
            title="Escolher para a rolagem"
            onclick={() => escolher(chave, nome)}
          >
            <span>{nome}</span>
            <span class="losangos" class:quadrado aria-label="nível {v}">
              {#each { length: 5 }, j}<i class:on={j < v}></i>{/each}
            </span>
            <b>{v}</b>
          </button>
        {/if}
      </li>
    {/each}
  </ul>
{/snippet}

{#if editando && !ficha.livre}
  <Criacao {ficha} {regras} />
{/if}

<!-- veias roxas nas bordas enquanto a rolagem assimilada espera os dados; somem ao rolar -->
<Veias ativa={assimilada === 'paga' || teste} />

{#snippet rosto()}
  {#if ficha.foto}<img src={ficha.foto} alt="" />{:else}{(ficha.nome || '?').trim()[0]}{/if}
{/snippet}

<div class="painel" class:perdeu>
  {#if perdeu && mestre}
    <!-- na mão do Assimilador, só uma linha: o resto abre se ele quiser -->
    <details class="perda-mestre">
      <summary>Infectado perdido · age como Ameaça{ficha.perdeu ? '' : ' · perda ainda não confirmada'}</summary>
      <p>
        As Pressões chegaram a {totalPressoes(ficha)}: este personagem é seu e segue só os instintos (pág. 124).
        {#if !ficha.perdeu && pressoes < 10 && ficha.mutacao && !ficha.mutacao.cartas}Só uma Clareza de Propósito antes do fim da cena evita a perda.{/if}
        Para pôr num Conflito: Editar conflito, aba Ameaças, Trazer um NPC.
      </p>
      <ComoAmeaca />
      {#if editando && ficha.perdeu}<button class="assimilada" onclick={() => (ficha.perdeu = 0)}>Confirmou por engano? Desfazer a perda</button>{/if}
    </details>
  {:else if perdeu}
    <section class="aviso-perda" role="status">
      <h2>Perdido para a Assimilação</h2>
      <p>
        As Pressões chegaram a {totalPressoes(ficha)}.
        Você não controla mais este personagem: ele agora é do Assimilador, que decide o destino dele (pág. 124).
        {#if !ficha.perdeu && pressoes < 10 && ficha.mutacao && !ficha.mutacao.cartas}Só uma Clareza de Propósito antes do fim da cena evita a perda.{/if}
        {#if travado}{ficha.mutacao && !ficha.perdeu ? 'Resolva na aba Assimilações.' : trocar ? 'Para continuar jogando, ponha outro personagem no lugar dele.' : ''}{/if}
      </p>
      {#if travado && ficha.mutacao && !ficha.perdeu}<button class="assimilada" onclick={abrirMutacao}>Ir para a aba Assimilações</button>{/if}
      {#if travado && trocar && (ficha.perdeu || !ficha.mutacao)}<a class="assimilada" href={trocar}>Trocar de personagem em {mesa}</a>{/if}
      {#if editando && ficha.perdeu}<button class="assimilada" onclick={() => (ficha.perdeu = 0)}>Confirmou por engano? Desfazer a perda</button>{/if}
    </section>
  {/if}
  <!-- coluna 1: quem é, Instintos e recursos -->
  <section class="quem">
    <header class="identidade">
      {#if editando}
        <div class="foto">
          <button class="retrato" onclick={() => seletorFoto.click()} title="Escolher foto" aria-label="Escolher foto do personagem">
            {@render rosto()}
          </button>
          {#if ficha.foto}
            <button class="tirar-foto" onclick={() => (ficha.foto = '')}>Remover</button>
          {:else}
            <small>+ foto</small>
          {/if}
          <input bind:this={seletorFoto} type="file" accept="image/*" hidden onchange={escolherFoto} />
        </div>
        <div class="campos">
          <label>Infectado <input class="campo" bind:value={ficha.nome} placeholder="Como ele é chamado" /></label>
          <label>Ocupação <input class="campo" bind:value={ficha.ocupacao} placeholder="O que faz para sobreviver" /></label>
          <label>Evento Marcante <input class="campo" bind:value={ficha.evento} placeholder="Algo que marcou o passado" /></label>
          <label>
            Geração
            <select class="campo" bind:value={ficha.geracao}>
              <option value="">—</option>
              {#each GERACOES as g}<option>{g}</option>{/each}
            </select>
          </label>
        </div>
      {:else}
        <div class="retrato" aria-hidden="true">{@render rosto()}</div>
        <dl>
          <dt>Infectado</dt><dd>{ficha.nome || 'Sem nome'}</dd>
          <dt>Ocupação</dt><dd>{ficha.ocupacao || '—'}</dd>
          <dt>Evento Marcante</dt><dd>{ficha.evento || '—'}</dd>
          <dt>Geração</dt><dd>{ficha.geracao || '—'}</dd>
          {#if !ficha.livre}
          <dt>Experiência</dt>
          <dd class="xp-linha">
            <span>Sobra <b>{xpTotal(ficha) - regras.xp}</b> · Total {xpTotal(ficha)}</span>
            <button
              aria-label="Tirar 1 de Experiência ganha"
              disabled={!ficha.xpJogo || regras.xp >= xpTotal(ficha)}
              onclick={() => ficha.xpJogo--}>−</button>
            <button aria-label="Ganhar 1 de Experiência" onclick={() => (ficha.xpJogo = (ficha.xpJogo || 0) + 1)}>+</button>
          </dd>
          {#if ficha.instintoLiberado}<dd class="liberado">✦ Instintos podem subir (Editar)</dd>{/if}
          {/if}
        </dl>
      {/if}
    </header>

    {@render aptidoes('Instintos', INSTINTOS, 'instintos', true)}
    {#if ficha.livre}
      <!-- sem contas: nada limita -->
    {:else if editando && ficha.criacao}
      <p class="conta">Pontos livres: <b>{regras.instintosLivres}/3</b> · máx. 3 em cada</p>
    {:else if editando}
      <p class="conta">
        Subir custa 3× o nível novo em Experiência ·
        {#if ficha.instintoLiberado}<b class="liberado">liberado pela última Assimilação</b>{:else}só depois de um Teste de Assimilação{/if}
      </p>
    {/if}
  </section>

  <!-- ainda na coluna 1; no celular desce para baixo das Aptidões -->
  <section class="cabo-area">
    <!-- Cabo de Guerra igual ao da ficha: os Níveis se digitam no círculo, os pontos se gastam com um clique -->
    <h3 class="grupo">Cabo de Guerra</h3>
    <div class="papel cabo" inert={travado}><CaboDeGuerra bind:ficha livre={editando} /></div>
    {#if !travado}
    <!-- sem Pontos de Determinação, a Assimilação avança um Nível e a Determinação recua (pág. 124) -->
    {#if ficha.det === 0 && (ficha.ass ?? 0) < 10}
      <div class="descer">
        <strong>Estado Suscetível</strong>
        <button onclick={descer}>Descer Determinação</button>
        <small>Determinação {10 - ficha.ass} → {9 - ficha.ass}, Assimilação {ficha.ass} → {ficha.ass + 1}: use na próxima perda de Determinação. Depois, faça o Teste de Assimilação (pág. 124).</small>
      </div>
    {/if}
    {#if ficha.mutacao && !editando}
      <div class="assimilar">
        <button class="assimilada" onclick={abrirMutacao}>Mutação em andamento · ver pontos e cartas</button>
        <small>Até concluir, não dá para gastar Determinação (pág. 59).</small>
      </div>
    {:else if ficha.assimilar && ficha.ass && !editando}
      <div class="assimilar">
        <button class="assimilada" class:ativa={teste} aria-pressed={teste} onclick={assimilar}>Assimilar</button>
        <small>
          Teste de Assimilação{ficha.assimilar === 'inicial' ? ' inicial' : ''}: 1d10 + {ficha.ass}d12.
          {teste ? 'Clique no cervo para rolar.' : 'Clique em Assimilar para liberar a rolagem.'}
          Até concluir, não dá para gastar Determinação (pág. 59).
        </small>
      </div>
    {/if}
    {#if !editando}
      <button
        class="assimilada"
        class:ativa={assimilada === 'paga'}
        disabled={assimilada !== 'paga' && !custoAss}
        title={!custoAss && assimilada !== 'paga' ? 'Sem Pontos de Assimilação nem 2 de Determinação para gastar' : ''}
        onclick={modoAssimilado}
      >
        {#if assimilada === 'paga'}Cancelar rolagem assimilada (devolve os pontos){:else}Rolagem assimilada · gasta {custoAss === 'det' ? '2 Pontos de Determinação' : '1 Ponto de Assimilação'}{/if}
      </button>
    {/if}
    {/if}

  </section>

  <!-- coluna 2: Aptidões aprendidas -->
  <section class="apt">
    <h2>Aptidões</h2>
    {#if editando && !ficha.livre}
      <p class="conta">
        {#if ficha.criacao}Pontos: <b>{regras.aptidoes}/7</b> (máx. 2 cada na criação) ·{/if}
        Experiência: <b>{regras.xp}/{xpTotal(ficha)}</b>
        <small>(subir acima disso custa 2× o nível)</small>
      </p>
      <label class="conta">
        Experiência ganha no jogo
        <input class="campo xp" type="number" min="0" bind:value={ficha.xpJogo} />
      </label>
      {#if regras.avisos.length}
        <ul class="avisos">
          {#each regras.avisos as aviso}<li>{aviso}</li>{/each}
        </ul>
      {/if}
    {/if}
    {@render aptidoes('Conhecimentos', CONHECIMENTOS, 'conhecimentos')}
    {@render aptidoes('Práticas', PRATICAS, 'praticas')}
  </section>

  <!-- coluna 3: abas -->
  <section class="lado" bind:this={lado}>
    <div class="abas" role="tablist">
      {#each ABAS as a}
        <button role="tab" aria-selected={aba === a} class:ativa={aba === a} onclick={() => (aba = a)}>{a}</button>
      {/each}
    </div>

    {#if aba === 'Saúde'}
      <!-- bloco de Saúde igual ao da ficha: clique nas gotas para marcar dano -->
      <div class="papel"><Saude bind:ficha /></div>
      {#if !editando && !travado}<Tempo bind:ficha />{/if}
    {:else if aba === 'Características' && editando}
      {#if !ficha.livre}
        <p class="conta">
          Experiência: <b>{regras.xp}/{xpTotal(ficha)}</b>
          (Características {regras.xpCaracteristicas} + Conhecimentos e Práticas {regras.xpAptidoes})
        </p>
      {/if}
      {#each ficha.caracteristicas as c, n}
        {@const k = buscarCaracteristica(c.nome)}
        <article class="cartao">
          <!-- só dá para escolher o que tem requisito, XP e ainda não foi escolhido -->
          <select class="campo" aria-label="Característica {n + 1}" bind:value={c.nome}>
            <option value="">— nenhuma —</option>
            {#if c.nome && !k}<option value={c.nome}>{c.nome}</option>{/if}
            {#each [1, 2, 3, 4, 5] as pts}
              <optgroup label="{pts} XP">
                {#each CARACTERISTICAS.filter((x) => x[1] === pts) as x}
                  {@const motivo = bloqueio(ficha, n, x, regras.xp)}
                  <option value={x[0]} disabled={!!motivo}>{x[0]}{motivo ? ` (${motivo})` : ''}</option>
                {/each}
              </optgroup>
            {/each}
          </select>
          {#if c.nome?.trim()}
            <small class="info" class:erro={k && !ficha.livre && !atende(ficha, k[2])}>
              {[`${custo(c.nome) ?? '?'} XP`, k && (k[2] ? `exige ${k[2]}` : 'sem requisito'), k && `pág. ${k[3]}`]
                .filter(Boolean)
                .join(' · ')}
            </small>
          {/if}
          {#if k}<p>{RESUMOS[k[0]]}</p>{/if}
          <!-- anotação livre: para nomes fora do livro, ou se já havia texto escrito -->
          {#if (c.nome?.trim() && !k) || c.desc}
            <textarea class="campo" rows="3" placeholder="Descreva o efeito" aria-label="Descrição da característica {n + 1}" bind:value={c.desc}></textarea>
          {/if}
        </article>
      {/each}
    {:else if aba === 'Características'}
      {#each caracteristicas as c}
        {@const k = buscarCaracteristica(c.nome)}
        <article class="cartao">
          <h4>{k?.[0] ?? c.nome} <small>{custo(c.nome) ?? '?'} XP{k ? ` · pág. ${k[3]}` : ''}</small></h4>
          {#if k}<p>{RESUMOS[k[0]]}</p>{/if}
          {#if c.desc?.trim()}<p class="nota">{c.desc}</p>{/if}
        </article>
      {:else}
        <p class="vazio">Nenhuma Característica.</p>
      {/each}
    {:else if aba === 'Assimilações' && editando}
      {@render contadorPressoes()}
      {#each NAIPES as [naipe, categoria, baralho, origem], n}
        <div class="cartao assim">
          <span class="naipe">{naipe}</span>
          <div class="assim-corpo">
            <h4>Assimilações {categoria} <small>{baralho} · {origem}</small></h4>
            <!-- só libera o que o Nível de Assimilação atual permite e o que ainda não está anotado -->
            <select
              class="campo"
              aria-label="Adicionar Assimilação {categoria}"
              onchange={(e) => {
                adicionarMutacao(n, e.currentTarget.value)
                e.currentTarget.value = ''
              }}
            >
              <option value="">+ Adicionar mutação…</option>
              {#each ASSIMILACOES[naipe] as [aspecto, carta, pag, mutacoes]}
                <optgroup label="{aspecto} ({carta}{naipe}, pág. {pag})">
                  {#each mutacoes as [custo, nome, req]}
                    {@const linha = linhaMutacao(aspecto, nome, custo)}
                    {@const falta = !ficha.livre && req > (ficha.ass ?? 0)}
                    <option value={linha} disabled={falta || temMutacao(n, linha)}>
                      {nome} — {descreverCusto(custo)}{req ? ` · Assimilação ${req}+` : ''}{temMutacao(n, linha) ? ' (já tem)' : ''}
                    </option>
                  {/each}
                </optgroup>
              {/each}
            </select>
            <textarea
              class="campo"
              rows="4"
              aria-label="Assimilações {categoria}"
              placeholder="Escolha acima ou escreva aqui"
              bind:value={ficha.assimilacoes[n]}
            ></textarea>
          </div>
        </div>
      {/each}
    {:else if aba === 'Assimilações'}
      {#if ficha.mutacao && !(travado && ficha.perdeu)}<Mutacao bind:ficha {travado} />{/if}
      {@render contadorPressoes()}
      {#if temAssimilacao}
        <button class="detalhes" aria-pressed={detalhes} onclick={() => (detalhes = !detalhes)}>
          {detalhes ? 'Esconder detalhes' : 'Mostrar detalhes'}
        </button>
        {#if detalhes}<p class="siglas">PD = Ponto de Determinação · PA = Ponto de Assimilação · PS = Ponto de Saúde</p>{/if}
      {:else}
        <p class="vazio">Nenhuma Assimilação ainda.</p>
      {/if}
      {#each NAIPES as [naipe, categoria], n}
        {@const mutacoes = mutacoesDe(naipe, ficha.assimilacoes[n])}
        {#if mutacoes.length}
          <article class="cartao assim">
            <span class="naipe">{naipe}</span>
            <div class="assim-corpo">
              <h4>Assimilações {categoria}</h4>
              <ul class="mutacoes">
                {#each mutacoes as m}
                  <li>
                    {#if m.nome}
                      <div class="mut-topo">
                        <b>{m.nome}</b>
                        <span class="custo" title={descreverCusto(m.custo)}>{#each [...m.custo] as l}{@render simbolo(l)}{/each}</span>
                      </div>
                      <small>{m.aspecto} · {m.carta}{naipe} · pág. {m.pag}{m.req ? ` · exige Assimilação ${m.req}+` : ''}{ficha.anuladas?.[m.linha] ? ` · ${ficha.anuladas[m.linha]} Pressão(ões) anulada(s)` : ''}</small>
                      {#if detalhes}<p>{m.resumo}</p>{/if}
                    {:else}
                      <p class="nota">{m.linha}</p>
                    {/if}
                  </li>
                {/each}
              </ul>
            </div>
          </article>
        {/if}
      {/each}
    {:else if aba === 'Inventário'}
      <Inventario bind:ficha {travado} onrolar={editando ? null : prepararOficina} />
      {#if editando}
        <label class="cartao anotacoes">
          <h4>Equipamento inicial</h4>
          <!-- trocar o pacote troca os itens dele no inventário -->
          <select class="campo" bind:value={() => ficha.pacote ?? '', (v) => escolherPacote(ficha, v)}>
            <option value="">nenhum pacote</option>
            {#each Object.entries(PACOTES) as [p, itens]}<option value={p}>{p} — {itens.map(([item]) => item).join(', ')}</option>{/each}
          </select>
        </label>
      {/if}
      <!-- as Anotações seguem editáveis com a ficha salva, para anotar durante o jogo -->
      <label class="cartao anotacoes">
        <h4>Anotações</h4>
        <textarea rows="10" bind:value={ficha.notas} placeholder="Escreva aqui durante o jogo"></textarea>
      </label>
    {:else if editando}
      <div class="campos">
        <label>Propósito Pessoal 1 <input class="campo" bind:value={ficha.proposito1} placeholder="Um objetivo dele, em frase curta (pág. 79)" /></label>
        <label>Propósito Pessoal 2 <input class="campo" bind:value={ficha.proposito2} placeholder="Outro objetivo dele" /></label>
        <label>Propósito Coletivo 1 <input class="campo" bind:value={ficha.propositoColetivo} placeholder="Um objetivo escolhido com o grupo (pág. 79)" /></label>
        <label>Propósito Coletivo 2 <input class="campo" bind:value={ficha.propositoColetivo2} placeholder="Outro objetivo do grupo" /></label>
        <div class="inertes">
          <small>Marque como Inerte o que nenhum outro jogador escolheu: ele não dá Clareza de Propósito até alguém aderir (pág. 61).</small>
          <label><input type="checkbox" bind:checked={ficha.coletivoInerte} /> Coletivo 1 Inerte</label>
          <label><input type="checkbox" bind:checked={ficha.coletivoInerte2} /> Coletivo 2 Inerte</label>
        </div>
      </div>
    {:else}
      <dl class="descricao">
        <dt>Propósito Pessoal 1</dt><dd>{ficha.proposito1 || '—'}</dd>
        <dt>Propósito Pessoal 2</dt><dd>{ficha.proposito2 || '—'}</dd>
        {#each [[ficha.propositoColetivo, ficha.coletivoInerte], [ficha.propositoColetivo2, ficha.coletivoInerte2]] as [texto, inerte], i}
          <dt>Propósito Coletivo {i + 1}</dt>
          <dd class:inerte={texto && inerte}>
            {texto || '—'}
            {#if texto && inerte}<small>Inerte: não dá Clareza até alguém aderir (pág. 61)</small>{/if}
          </dd>
        {/each}
      </dl>
      <!-- alcançar um Propósito, fechar um arco ou algo maravilhoso acontecer dá uma Clareza (pág. 62) -->
      <!-- a perda confirmada é para sempre: não há mais Clareza -->
      {#if !travado && !ficha.perdeu}
      <section class="clareza">
        {#if clareza === 'pressao'}
          <h4>Anular 1 Pressão de qual Inoportuna?</h4>
          {#each inops.filter((m) => m.restantes) as m}
            <button onclick={() => usarClareza('pressao', m.linha)}>
              {m.nome ?? m.linha}
              <small>
                {m.restantes} de {m.total} Pressão(ões) restante(s){m.restantes === 1 ? ' — zerando, a mutação sai da ficha' : ''}
              </small>
            </button>
          {/each}
          <button class="cancelar" onclick={() => (clareza = 'escolher')}>Voltar</button>
        {:else if clareza}
          <h4>Clareza de Propósito: escolha uma</h4>
          <button disabled={(ficha.ass ?? 0) < 1} onclick={() => usarClareza('determinacao')}>
            Subir a Determinação
            <small>Determinação {10 - ficha.ass} → {Math.min(10, 11 - ficha.ass)}, com todos os pontos restaurados</small>
          </button>
          <button disabled={!inops.some((m) => m.restantes)} onclick={() => (clareza = 'pressao')}>
            Anular 1 Pressão de Assimilação Inoportuna
            <small>{pressoes ? `Pressões ${pressoes}/10 → escolha de qual mutação` : 'Nenhuma Pressão de Inoportuna para anular'}</small>
          </button>
          <button class="cancelar" onclick={() => (clareza = false)}>Cancelar</button>
          <p>Anular uma Pressão tira ela da conta dos 10, mas o efeito da mutação só some quando todas as Pressões dela forem anuladas (pág. 62).</p>
        {:else}
          <button class="abrir" onclick={() => (clareza = 'escolher')}>✦ Clareza de Propósito</button>
          <p>Use quando um Propósito for alcançado, um arco terminar bem ou algo maravilhoso acontecer (pág. 62).</p>
        {/if}
      </section>
      {/if}
    {/if}
  </section>

  <!-- caixa de rolagem: escolha nas listas, clique no cervo para rolar -->
  <!-- perdido: some, mas espera o resultado do teste ser visto e enviado ao chat -->
  {#if travado && !resultado}
  {:else if !editando && fechada}
  <button class="rolagem reabrir" onclick={() => (fechada = false)} aria-label="Abrir a caixa de rolagem" title="Abrir a caixa de rolagem">
    🎲
  </button>
  {:else if !editando}
  <aside class="rolagem" aria-live="polite">
    <button
      class="fechar"
      onclick={limparOuFechar}
      aria-label={temAlgo ? 'Limpar a rolagem' : 'Fechar a caixa de rolagem'}
      title={temAlgo ? 'Limpar' : 'Fechar'}
    >{temAlgo ? '↺' : '×'}</button>
    <div class="topo">
      <p>
        {#if teste}
          <span class="tag">Teste de Assimilação</span> 1d10 + {ficha.ass}d12
        {:else if assimilada}
          <span class="tag">Assimilada</span>
          {#if instinto}<b>{instinto}</b>{:else}Clique em dois <b>Instintos</b>{/if}
          + {#if instinto2}<b>{instinto2}</b>{:else}<span class="apagado">outro Instinto (pode repetir)</span>{/if}
          {#if instinto2}· {nInstinto + ficha.instintos[instinto2]}d12{/if}
        {:else}
          {#if instinto}<b>{instinto}</b> {nInstinto}d6{:else}Clique num <b>Instinto</b>{/if}
          +
          {#if aptidao}<b>{aptidao[1]}</b> {nAptidao}d10{:else}<span class="apagado">Conhecimento ou Prática</span>{/if}
        {/if}
      </p>
      <button
        class="cervo"
        disabled={travado || !!impede || !teste && (!instinto || (assimilada === 'paga' && !instinto2) || assimilada === 'rolada')}
        onclick={rolarDados}
        aria-label="Rolar os dados"
        title="Rolar os dados"
      >
        <!-- cervo desenhado para o site (não é a arte do livro) -->
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
            <path d="M20 21C18 14 14 10 9 5M15.5 12.5 9 11.5M18 16 14.5 8.5" />
            <path d="M28 21C30 14 34 10 39 5M32.5 12.5 39 11.5M30 16 33.5 8.5" />
          </g>
          <path fill="currentColor" d="M24 19c-5 0-7.5 4-6 9.5l4 12.5q2 3.5 4 0l4-12.5c1.5-5.5-1-9.5-6-9.5Z" />
          <path fill="currentColor" d="M18.5 23 10.5 19.5l6 6.5ZM29.5 23l8-3.5-6 6.5Z" />
        </svg>
      </button>
    </div>
    {#if !teste && instinto && assimilada !== 'rolada'}
      <div class="extras" role="group" aria-label="Antes de rolar">
        <button aria-pressed={empenho} disabled={!empenho && custoDet + 1 > detLivre} onclick={() => (empenho = !empenho)} title="Mantém um dado a mais, uma vez por rodada (pág. 59)">
          Empenho <small>1 Determinação · +1 dado</small>
        </button>
        {#if penalidadeSaude(nivel) === 1}
          <button aria-pressed={perseveranca} disabled={!perseveranca && custoDet + 1 > detLivre} onclick={() => (perseveranca = !perseveranca)} title="Ignora a penalidade da Saúde, uma vez por rodada (pág. 59)">
            Perseverança <small>1 Determinação · sem penalidade</small>
          </button>
        {/if}
        {#each ORIGENS as [k, rotulo]}
          {#if ficha[k]?.trim()}
            <button aria-pressed={origens.includes(k)} disabled={usadas.includes(k)} onclick={() => alternarOrigem(k)} title="{rotulo}: mantém um dado a mais, uma vez por sessão (pág. 63)">
              {ficha[k]} <small>{usadas.includes(k) ? 'já usada nesta sessão' : `${rotulo} · +1 dado`}</small>
            </button>
          {/if}
        {/each}
      </div>
    {/if}
    {#if !teste && nivel < 5 && !resultado}
      <p class="penal" class:grave={!!impede}>
        {#if nivel}Saúde {nivel}: {nivel === 1 ? 'o teste só dá certo gastando 2 Adaptações' : `−${penalidadeSaude(nivel)} Sucesso${penalidadeSaude(nivel) > 1 ? 's' : ''}`}{custoAgir ? ' e agir gasta 1 de Determinação' : ''} (pág. 67).{/if}
        {impede}
      </p>
    {:else if impede}<p class="penal grave">{impede}</p>{/if}
    {#if resultado}
      <div class="dados">
        {#each resultado as d, i}
          <button
            class="dado {d.dado}"
            class:mantido={mantidos.includes(i)}
            aria-pressed={mantidos.includes(i)}
            aria-label="{d.dado}: {[...d.simbolos].map((l) => SIMBOLO[l][1]).join(', ') || 'vazio'}"
            onclick={() => manter(i)}
          >
            <small>{d.dado}</small>
            {#each [...d.simbolos] as l}{@render simbolo(l)}{:else}<span class="vazio-dado">—</span>{/each}
          </button>
        {/each}
      </div>
      <p class="legenda">
        {#if resultadoTeste}
          Teste de Assimilação: {soma || 'só faces vazias'}. Cada Sucesso puxa uma carta ♥, cada Adaptação uma ♦ e
          cada Pressão uma ♠ (pág. 124).
          Os pontos ficaram guardados na aba Assimilações.
        {:else if mantidos.length}Mantidos: {soma || 'nenhum símbolo'}{:else}Clique nos dados que vai manter.{/if}
        {#if !resultadoTeste && regra}
          {@const max = Math.min(regra.max, resultado.length)}
          {@const min = Math.min(regra.min, resultado.length)}
          <br />Mantenha {min === max ? min : `de ${min} a ${max}`} dado{max > 1 ? 's' : ''}{min < max ? ' (o da Origem é opcional)' : ''}.
          {#if mantidos.length > max}<b>Está mantendo {mantidos.length}: só com uma Característica ou mutação que permita.</b>{/if}
        {/if}
        <br />
        {#each Object.keys(SIMBOLO) as l, i}<span class="item-legenda">{@render simbolo(l)} {SIMBOLO[l][1]}</span>{i < 2 ? ' · ' : ''}{/each}
      </p>
      {#if penalizado}
        <p class="penal">
          {#if ignorou}Penalidade da Saúde ignorada com {custoAdaptar} Adaptaç{custoAdaptar > 1 ? 'ões' : 'ão'}.
          {:else if regra.nivel === 1}Saúde 1: sem gastar 2 Adaptações, o teste não tem Sucesso.
          {:else}Já com a penalidade da Saúde {regra.nivel}: −{penalidadeSaude(regra.nivel)} Sucesso{penalidadeSaude(regra.nivel) > 1 ? 's' : ''}.{/if}
          {#if brutos.B >= custoAdaptar}
            <button onclick={() => (adaptou = !ignorou)}>{ignorou ? 'Voltar atrás' : `Gastar ${custoAdaptar} Adaptaç${custoAdaptar > 1 ? 'ões' : 'ão'} para ignorar`}</button>
          {/if}
        </p>
      {/if}
      {#if onenviar}
        <div class="enviar" class:roxo={usado?.tipo !== 'normal'}>
          <button onclick={enviarChat} disabled={!mantidos.length || envio === 'enviando' || envio === 'enviado'}>
            {envio === 'enviado' ? '✓ Enviado ao chat' : envio === 'enviando' ? 'Enviando…' : `Enviar ao chat · ${mesa}`}
          </button>
          {#if !mantidos.length}<small>Escolha os dados que vai manter antes de enviar.</small>
          {:else if envio && envio !== 'enviando' && envio !== 'enviado'}<small class="falhou">{envio}</small>{/if}
        </div>
      {/if}
    {/if}
  </aside>
  {/if}
</div>


<style>
  .painel {
    color-scheme: dark; /* selects e campos nativos no tema escuro */
    max-width: 1240px;
    margin: 0 auto;
    padding: 8px 16px 40px;
    display: grid;
    grid-template-columns: 400px 1fr 1.3fr;
    /* coluna 1 em duas partes (quem + cabo); a 2ª linha fica com a sobra, para o cabo colar logo abaixo */
    grid-template-rows: auto 1fr;
    grid-template-areas:
      'quem apt lado'
      'cabo apt lado';
    gap: 0 28px;
    color: var(--texto);
  }
  .painel.perdeu {
    --destaque: var(--perigo);
    grid-template-rows: auto auto 1fr;
    grid-template-areas:
      'perda perda perda'
      'quem apt lado'
      'cabo apt lado';
  }
  .perdeu .retrato img {
    filter: grayscale(1) contrast(1.2);
  }
  .perda-mestre {
    grid-area: perda;
    margin-bottom: 12px;
    font-size: 0.88rem;
  }
  .perda-mestre summary {
    cursor: pointer;
    color: var(--perigo);
  }
  .perda-mestre p {
    margin: 6px 0 0;
  }
  .aviso-perda {
    grid-area: perda;
    margin-bottom: 20px;
    padding: 14px 18px;
    border: 2px solid var(--perigo);
    border-radius: 6px;
    background: color-mix(in srgb, var(--perigo) 14%, var(--fundo));
    text-align: center;
  }
  .aviso-perda a {
    display: block;
    box-sizing: border-box;
    text-decoration: none;
  }
  .aviso-perda h2 {
    font-size: 1.7rem;
    color: var(--perigo);
  }
  .aviso-perda p {
    margin: 0;
  }
  .quem {
    grid-area: quem;
  }
  .cabo-area {
    grid-area: cabo;
  }
  .apt {
    grid-area: apt;
  }
  .lado {
    grid-area: lado;
  }
  section {
    min-width: 0;
  }
  h2 {
    font-size: 1.3rem;
    text-align: center;
    letter-spacing: 0.05em;
    margin-bottom: 8px;
  }
  /* identidade */
  .identidade {
    display: flex;
    gap: 14px;
    align-items: center;
  }
  .retrato {
    flex: none;
    width: 72px;
    height: 72px;
    display: grid;
    place-items: center;
    background: var(--cartao);
    border: 1px solid var(--borda);
    font: 600 2rem var(--titulo);
    color: var(--apagado);
    padding: 0;
    overflow: hidden;
  }
  .retrato img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .foto {
    display: grid;
    justify-items: center;
    gap: 4px;
  }
  .foto small {
    color: var(--apagado);
    font-size: 0.7rem;
  }
  button.retrato {
    cursor: pointer;
  }
  button.retrato:hover {
    border-color: var(--destaque);
  }
  .tirar-foto {
    background: none;
    border: 0;
    padding: 0;
    color: var(--apagado);
    font-size: 0.7rem;
    text-decoration: underline;
    cursor: pointer;
  }
  dl {
    margin: 0;
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 2px 10px;
    align-items: baseline;
  }
  dt {
    font-size: 0.65rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--apagado);
  }
  dd {
    margin: 0;
    border-bottom: 1px solid var(--borda);
    padding-bottom: 1px;
  }
  .xp-linha {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .xp-linha span {
    flex: 1;
  }
  .xp-linha b {
    color: var(--destaque);
  }
  .xp-linha button {
    width: 22px;
    height: 22px;
    padding: 0;
    border: 1px solid var(--borda);
    border-radius: 4px;
    background: var(--fundo);
    color: var(--texto);
    line-height: 1;
  }
  .xp-linha button:not(:disabled):hover {
    border-color: var(--destaque);
  }
  .xp-linha button:disabled {
    opacity: 0.35;
  }
  .liberado {
    color: var(--roxo-claro);
  }
  dd.liberado {
    grid-column: 2;
    border: 0;
    font-size: 0.8rem;
  }
  /* Saúde e Cabo de Guerra da ficha original, com as cores do painel */
  .papel {
    --titulo-cor: var(--texto);
    --fraco: var(--apagado);
    --circulo: var(--fundo);
    --borda-circulo: #b3261e;
    --aviso: transparent;
    --aviso-borda: var(--borda);
    --vazia: #4a4440;
    --gota-filtro: brightness(1.9) saturate(1.2);
    --rotulo-cabo: var(--destaque);
    --cor-det: #5a70d6;
    --cor-ass: var(--roxo);
    --linha-ass: var(--roxo-escuro);
    --borda-ass: var(--roxo);
    --rotulo-ass: var(--roxo-claro);
    background: var(--cartao);
    color: var(--texto);
    border-radius: 6px;
    padding: 12px 14px;
  }
  .cabo {
    padding: 2px 12px;
    font-size: 0.8rem;
  }
  /* Aptidões */
  .grupo {
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--apagado);
    margin: 14px 0 4px;
  }
  .lista {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .lista li {
    border-bottom: 1px solid var(--borda);
  }
  .item {
    box-sizing: border-box; /* no Editar é um div: sem isto, o espaçamento passa da tela */
    width: 100%;
    display: grid;
    grid-template-columns: 1fr auto 2ch;
    gap: 12px;
    align-items: center;
    padding: 6px 8px;
    background: none;
    border: 0;
    border-left: 3px solid transparent;
    font: inherit;
    text-align: left;
    color: var(--apagado);
  }
  .item:hover {
    background: #ffffff0d;
  }
  .item.escolhida {
    background: #d9a06622;
    border-left-color: var(--destaque);
  }
  .item.treinada {
    color: var(--texto);
  }
  .item.treinada span:first-child {
    color: var(--destaque);
    font-weight: 600;
  }
  .losangos {
    display: flex;
    gap: 5px;
  }
  .losangos :is(i, button) {
    width: 9px;
    height: 9px;
    padding: 0;
    rotate: 45deg;
    background: none;
    border: 1px solid var(--apagado);
  }
  .losangos button {
    width: 12px;
    height: 12px;
  }
  .losangos button:not(:disabled):hover {
    border-color: var(--destaque);
    box-shadow: 0 0 0 2px #d9a06655;
  }
  .losangos button:disabled:not(.on) {
    opacity: 0.3;
    cursor: not-allowed;
  }
  .losangos.quadrado :is(i, button) {
    rotate: none;
    width: 11px;
    height: 11px;
  }
  .losangos.quadrado button {
    width: 14px;
    height: 14px;
  }
  .losangos :is(i, button).on {
    background: var(--destaque);
    border-color: var(--destaque);
  }
  .lista b {
    text-align: right;
  }
  /* abas */
  .abas {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 18px;
    border-bottom: 1px solid var(--borda);
    margin-bottom: 14px;
  }
  .abas button {
    background: none;
    border: 0;
    border-bottom: 2px solid transparent;
    color: var(--apagado);
    font: 600 0.85rem var(--titulo);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 6px 0;
  }
  .abas button.ativa {
    color: var(--texto);
    border-color: var(--destaque);
  }
  .cartao {
    background: var(--cartao);
    border-radius: 6px;
    padding: 12px 14px;
    margin-bottom: 10px;
  }
  .cartao h4 {
    font-size: 1.05rem;
    color: var(--destaque);
  }
  .cartao h4 small {
    font: 400 0.75rem system-ui, sans-serif;
    color: var(--apagado);
  }
  .cartao p {
    margin: 6px 0 0;
    font-size: 0.92rem;
    line-height: 1.4;
  }
  .anotacoes {
    display: block;
  }
  .anotacoes textarea {
    box-sizing: border-box;
    width: 100%;
    margin-top: 8px;
    resize: vertical;
    background: var(--fundo);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: 4px;
    padding: 8px 10px;
    line-height: 1.45;
  }
  .anotacoes textarea:focus {
    outline: 2px solid var(--destaque);
    outline-offset: -1px;
  }
  .nota {
    white-space: pre-wrap;
  }
  .assim {
    display: flex;
    gap: 12px;
  }
  .clareza {
    margin-top: 18px;
    padding: 12px 14px;
    background: var(--cartao);
    border: 1px solid var(--destaque);
    border-radius: 6px;
    display: grid;
    gap: 8px;
  }
  .clareza h4 {
    color: var(--destaque);
  }
  .clareza button {
    text-align: left;
    padding: 8px 12px;
    border-radius: 4px;
    border: 1px solid var(--borda);
    background: var(--fundo);
    color: var(--texto);
    font: 600 0.9rem system-ui, sans-serif;
  }
  .clareza button small {
    display: block;
    font-weight: 400;
    font-size: 0.75rem;
    color: var(--apagado);
  }
  .clareza button:not(:disabled):hover {
    border-color: var(--destaque);
  }
  .clareza button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .clareza .abrir {
    text-align: center;
    background: var(--destaque);
    border-color: var(--destaque);
    color: var(--fundo);
  }
  .clareza .cancelar {
    justify-self: start;
    background: none;
    font-weight: 400;
  }
  .clareza p {
    margin: 0;
    font-size: 0.75rem;
    color: var(--apagado);
  }
  .anular .campo {
    width: 70px;
  }
  .pressoes {
    background: var(--cartao);
    border: 1px solid var(--roxo-escuro);
    border-radius: 6px;
    padding: 10px 14px;
    margin-bottom: 12px;
  }
  .pressoes.perigo {
    border-color: var(--perigo);
  }
  .pressoes.perdido {
    background: #e05d5226;
  }
  .pressoes-topo {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    color: var(--roxo-claro);
  }
  .pressoes-topo b {
    font-size: 1.2rem;
    color: var(--texto);
  }
  .pressoes.perigo .pressoes-topo b {
    color: var(--perigo);
  }
  .barra {
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 3px;
    margin: 8px 0 6px;
  }
  .barra i {
    height: 8px;
    border-radius: 2px;
    background: var(--borda);
  }
  .barra i.on {
    background: var(--perigo);
  }
  .pressoes small {
    display: block;
    font-size: 0.75rem;
    color: var(--apagado);
  }
  .anular {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
  }
  .anular small {
    flex: 1;
  }
  .detalhes {
    background: none;
    border: 1px solid var(--roxo);
    border-radius: 4px;
    color: var(--roxo-claro);
    padding: 3px 10px;
    font: 600 0.75rem system-ui, sans-serif;
  }
  .detalhes {
    margin-bottom: 8px;
    padding: 5px 12px;
    font-size: 0.82rem;
  }
  .detalhes[aria-pressed='true'],
  .detalhes:hover {
    background: color-mix(in srgb, var(--roxo) 17%, transparent);
  }
  .siglas {
    margin: 0 0 10px;
    font-size: 0.72rem;
    color: var(--apagado);
  }
  .mutacoes {
    list-style: none;
    margin: 4px 0 0;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .mutacoes li + li {
    border-top: 1px solid var(--borda);
    padding-top: 8px;
  }
  .mut-topo {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    align-items: center;
  }
  .custo {
    display: inline-flex;
    gap: 1px;
    flex: none;
  }
  .mutacoes small {
    font-size: 0.75rem;
    color: var(--apagado);
  }
  .mutacoes p {
    margin: 4px 0 0;
    font-size: 0.88rem;
  }
  .assim-corpo {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 6px;
  }
  .assim-corpo h4 {
    color: var(--roxo-claro);
  }
  .assim-corpo .campo + .campo {
    margin-top: 0;
  }
  .naipe {
    font-size: 1.5rem;
    color: var(--roxo-claro);
  }
  .assim .nota {
    margin: 0;
  }
  .descricao {
    gap: 10px 14px;
  }
  .inerte,
  .inertes small {
    color: var(--apagado);
  }
  .inerte small {
    display: block;
    font-size: 0.78rem;
    color: var(--destaque);
  }
  .inertes {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 18px;
  }
  .inertes small {
    flex-basis: 100%;
    font-size: 0.8rem;
  }
  .campos .inertes label {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 28px;
  }
  .vazio {
    color: var(--apagado);
  }
  /* modo editar */
  .campo {
    box-sizing: border-box;
    width: 100%;
    background: var(--fundo);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: 4px;
    padding: 5px 8px;
    font: inherit;
  }
  .campo:focus {
    outline: 2px solid var(--destaque);
    outline-offset: -1px;
  }
  textarea.campo {
    resize: vertical;
    line-height: 1.4;
  }
  .cartao .campo + * {
    margin-top: 6px;
  }
  .campos {
    flex: 1;
    display: grid;
    gap: 6px;
  }
  .campos label,
  .conta {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--apagado);
  }
  .campos .campo {
    margin-top: 2px;
    font-size: 0.95rem;
    text-transform: none;
    letter-spacing: 0;
  }
  .conta {
    display: block;
    margin: 8px 0 0;
    text-transform: none;
    letter-spacing: 0;
    font-size: 0.82rem;
  }
  .conta b {
    color: var(--destaque);
  }
  .conta .xp {
    width: 70px;
    margin-left: 6px;
  }
  .info {
    display: block;
    margin-top: 4px;
    font-size: 0.78rem;
    color: var(--apagado);
  }
  .info.erro {
    color: var(--perigo);
    font-weight: 600;
  }
  .avisos {
    margin: 10px 0 0;
    padding: 8px 12px 8px 26px;
    font-size: 0.82rem;
    background: #e05d5222;
    color: #f0a39c;
    border-radius: 4px;
  }
  /* rolagem */
  .rolagem {
    position: fixed;
    right: 20px;
    bottom: 20px;
    z-index: 10;
    width: min(380px, calc(100vw - 40px));
    box-sizing: border-box;
    background: var(--cartao);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: 10px;
    padding: 10px 12px;
    box-shadow: 0 6px 24px #000a;
  }
  .enviar {
    margin-top: 8px;
    display: grid;
    gap: 4px;
  }
  .enviar button {
    padding: 7px 10px;
    border-radius: 6px;
    border: 1px solid var(--destaque);
    background: color-mix(in srgb, var(--destaque) 15%, transparent);
    color: var(--texto);
    font: 600 0.85rem system-ui, sans-serif;
  }
  .enviar.roxo button {
    border-color: var(--roxo);
    background: color-mix(in srgb, var(--roxo) 17%, transparent);
    color: var(--roxo-claro);
  }
  .enviar button:disabled {
    opacity: 0.55;
  }
  .enviar small {
    font-size: 0.75rem;
    color: var(--apagado);
  }
  .enviar .falhou {
    color: var(--perigo);
  }
  .rolagem.reabrir {
    width: 52px;
    height: 52px;
    padding: 0;
    border-radius: 50%;
    font-size: 1.5rem;
  }
  .fechar {
    position: absolute;
    top: -10px;
    right: -10px;
    width: 26px;
    height: 26px;
    padding: 0;
    border-radius: 50%;
    border: 1px solid var(--borda);
    background: var(--cartao);
    color: var(--texto);
    line-height: 1;
  }
  .fechar:hover {
    border-color: var(--destaque);
    color: var(--destaque);
  }
  .topo {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .topo p {
    flex: 1;
    margin: 0;
    font-size: 0.9rem;
  }
  .topo b {
    color: var(--destaque);
  }
  .apagado {
    color: var(--apagado);
  }
  .cervo {
    flex: none;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    border: 2px solid var(--destaque);
    background: var(--fundo);
    color: var(--destaque);
    padding: 6px;
  }
  .cervo:not(:disabled):hover {
    background: var(--destaque);
    color: var(--fundo);
  }
  .cervo:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  .extras {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 8px;
  }
  .extras button {
    flex: 1 1 45%;
    min-width: 0;
    padding: 5px 8px;
    border: 1px solid var(--borda);
    border-radius: 6px;
    background: var(--fundo);
    color: var(--texto);
    font: 600 0.8rem system-ui, sans-serif;
    text-align: left;
    overflow-wrap: anywhere;
  }
  .extras small {
    display: block;
    font-weight: 400;
    font-size: 0.68rem;
    color: var(--apagado);
  }
  .extras button[aria-pressed='true'] {
    border-color: var(--destaque);
    background: color-mix(in srgb, var(--destaque) 20%, transparent);
  }
  .extras button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .penal {
    margin: 8px 0 0;
    font-size: 0.78rem;
    color: var(--destaque);
  }
  .penal.grave {
    color: var(--perigo);
  }
  .penal button {
    margin-left: 4px;
    padding: 4px 8px;
    border: 1px solid var(--destaque);
    border-radius: 4px;
    background: none;
    color: var(--texto);
    font: 600 0.75rem system-ui, sans-serif;
  }
  .dados {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 10px;
  }
  .dado {
    min-width: 44px;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 1px;
    position: relative;
    padding: 10px 6px 2px;
    border-radius: 6px;
    border: 2px solid var(--borda);
    background: var(--fundo);
    color: var(--texto);
    font-size: 1.05rem;
  }
  .dado.d10 {
    border-radius: 12px;
  }
  .assimilar {
    margin-top: 10px;
  }
  .assimilar .assimilada {
    margin-top: 0;
    font-size: 1rem;
  }
  .assimilar small {
    display: block;
    margin-top: 6px;
    font-size: 0.75rem;
    color: var(--roxo-claro);
  }
  .descer {
    margin-top: 10px;
    padding: 8px 10px;
    border: 1px solid #b3261e;
    border-radius: 6px;
    background: #b3261e1f;
  }
  .descer strong {
    display: block;
    margin-bottom: 6px;
  }
  .descer button {
    width: 100%;
    padding: 8px 10px;
    border: 0;
    border-radius: 4px;
    background: #b3261e;
    color: #fff;
    font: 600 0.85rem system-ui, sans-serif;
  }
  .descer button:hover {
    background: #cf3a30;
  }
  .descer small {
    display: block;
    margin-top: 6px;
    font-size: 0.75rem;
    color: var(--apagado);
  }
  .assimilada {
    width: 100%;
    margin-top: 10px;
    padding: 8px 10px;
    border-radius: 6px;
    border: 1px solid var(--roxo);
    background: none;
    color: var(--roxo-claro);
    font: 600 0.85rem system-ui, sans-serif;
  }
  .assimilada:not(:disabled):hover,
  .assimilada.ativa {
    background: color-mix(in srgb, var(--roxo) 17%, transparent);
    box-shadow: 0 0 12px #9b5de555;
  }
  .assimilada:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .tag {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--roxo-claro);
    border: 1px solid var(--roxo);
    border-radius: 3px;
    padding: 0 4px;
    margin-right: 4px;
  }
  .dado small {
    position: absolute;
    top: 1px;
    left: 4px;
    font-size: 0.55rem;
    color: var(--apagado);
  }
  .dado.mantido {
    border-color: var(--destaque);
    background: color-mix(in srgb, var(--destaque) 20%, transparent);
  }
  .sA {
    color: #e9c46a;
  }
  .sB {
    color: #6fa8dc;
  }
  .sC {
    color: var(--perigo);
  }
  .icone {
    width: 1.1em;
    height: 1.1em;
    object-fit: contain;
    vertical-align: -0.15em;
  }
  .dado .icone {
    width: 22px;
    height: 22px;
  }
  .dado {
    min-width: 48px;
    height: 48px;
  }
  .dado.d12 {
    width: 60px;
    height: 60px;
    min-width: 0;
    padding: 14px 8px 6px;
    flex-wrap: wrap;
    align-content: center;
    gap: 1px;
    border-radius: 50%;
    border-color: var(--roxo-escuro);
    background: radial-gradient(circle at 35% 30%, #3b2557, var(--fundo) 72%);
    box-shadow: inset 0 0 0 3px var(--fundo), inset 0 0 0 4px #9b5de566, 0 0 10px #9b5de544;
  }
  .dado.d12 .icone {
    width: 17px;
    height: 17px;
  }
  .dado.d12 small {
    left: 50%;
    top: 5px;
    translate: -50%;
    color: var(--roxo-claro);
  }
  .dado.d12.mantido {
    border-color: var(--destaque);
    box-shadow: inset 0 0 0 3px var(--fundo), inset 0 0 0 4px #d9a06688, 0 0 12px #d9a06666;
  }
  .item-legenda {
    white-space: nowrap;
  }
  .vazio-dado {
    color: var(--apagado);
  }
  .legenda {
    font-size: 0.75rem;
    color: var(--apagado);
    margin: 8px 0 0;
  }
  @media (max-width: 980px) {
    /* uma coluna: o Cabo de Guerra vem depois das Aptidões */
    .painel {
      grid-template-columns: 1fr;
      grid-template-rows: none;
      grid-template-areas: 'quem' 'apt' 'cabo' 'lado';
      gap: 28px;
    }
    .painel.perdeu {
      grid-template-rows: none;
      grid-template-areas: 'perda' 'quem' 'apt' 'cabo' 'lado';
    }
    .aviso-perda {
      margin-bottom: 0;
    }
  }
</style>
