<script>
  import { confirmar } from './aviso.svelte.js'
  import { onDestroy, tick } from 'svelte'
  import * as banco from './banco.js'
  import { tela } from './tela.svelte.js'
  import ConflitoJogo from './ConflitoJogo.svelte'
  import Grupo from './Grupo.svelte'
  import CampoTexto from './CampoTexto.svelte'
  import { perdido } from './regras.js'
  import { completar, todasAtivacoes, novaEtapa, novoConflito, novoObjetivo, novaAtivacao, novaAmeaca, ameacaDoNpc, novaCondicionante, valorDados, valorTotal, balanceamento, avisosLigados, CHAVE_AVISOS, NIVEIS, novoAoConcluir } from './conflito.js'

  // Conflito salvo abre no modo de ativação; Editar conflito abre a partitura para mudar.
  // Só o Assimilador chega aqui (o banco também só entrega a ele). id = 'novo' ou o id salvo
  const { campanha, id: rota, enviar = null } = $props()
  const id = rota // ao sair, a rota já mudou, e o último salvamento ainda precisa dele
  const cid = campanha.id
  const voltar = `#/campanhas/${campanha.id}/conflitos`

  let c = $state(null)
  let original = $state('') // o que o banco tem, para saber se há mudanças não salvas
  let modo = $state(id === 'novo' ? 'editar' : 'jogo')
  let erro = $state('')
  let salvando = $state(false)

  if (id === 'novo') {
    c = novoConflito()
    original = JSON.stringify(c)
  } else {
    banco.abrirMaterial('conflitos', cid, id).then(
      (dados) => {
        c = dados ? completar({ ...novoConflito(), ...dados }) : false
        original = JSON.stringify(c)
      },
      (e) => (erro = banco.traduzir(e))
    )
  }
  const mudou = $derived(c && JSON.stringify(c) !== original)
  // balanceamento pelo livro: quantos Infectados na cena (vazio = os jogadores da campanha)
  const nCampanha = campanha.campanha_jogadores?.length || 1
  const nCena = $derived((c && c.infectados) || nCampanha)
  let avisos = $state(avisosLigados()) // desligados: nada é apontado em lugar nenhum
  const problemas = $derived(c && avisos ? balanceamento(c, nCena) : [])
  const em = (alvo) => problemas.some((p) => p.alvo === alvo)
  const erros = $derived(problemas.filter((p) => p.tipo === 'erro').length)

  // editor em abas; a ajuda de balanceamento fica escondida até pedir
  const ABAS = [['cena', 'Cena'], ['objetivos', 'Objetivos'], ['ativacoes', 'Ativações'], ['ameacas', 'Ameaças'], ['condicionantes', 'Condicionantes'], ['notas', 'Anotações']]
  let aba = $state('cena')
  let ajuda = $state(false)
  const mudarAvisos = (v) => {
    avisos = v
    localStorage.setItem(CHAVE_AVISOS, v ? 'ligados' : 'desligados')
  }
  let campoNome = $state()
  // NPCs que podem entrar como Ameaça; os Infectados perdidos vêm primeiro
  let npcs = $state.raw([])
  $effect(() => {
    if (aba !== 'ameacas') return
    banco.listarMaterial('npcs', cid).then(
      (l) => (npcs = l.map(({ id, dados }) => ({ id, nome: dados.nome || 'Sem nome', perdido: perdido(dados) })).sort((a, b) => b.perdido - a.perdido)),
      () => {} // sem a lista, só não dá para trazer um NPC agora
    )
  })
  const abaDo = (alvo) => (alvo === 'dados' ? 'cena' : alvo.startsWith('princip') ? 'objetivos' : alvo === 'ativacoes' ? 'ativacoes' : 'ameacas')
  const contagem = $derived(
    c ? { objetivos: c.principais.length + c.secundarios.length, ativacoes: c.ativacoes.length, ameacas: c.ameacas.length, condicionantes: c.condicionantes.length } : {}
  )

  async function salvar(e) {
    e?.preventDefault()
    if (!c.nome?.trim()) {
      aba = 'cena'
      erro = 'Dê um nome ao Conflito antes de salvar.'
      await tick()
      campoNome?.focus()
      return
    }
    const editava = modo === 'editar' // o salvamento automático não fecha uma edição aberta depois dele
    salvando = true
    erro = ''
    try {
      const novoId = id === 'novo' ? crypto.randomUUID() : id
      const dados = $state.snapshot(c)
      await banco.salvarMaterial('conflitos', cid, novoId, dados)
      original = JSON.stringify(dados) // cliques durante o envio continuam como mudança e salvam em seguida
      if (editava) modo = 'jogo'
      if (id === 'novo') location.hash = `/campanhas/${campanha.id}/conflitos/${novoId}`
    } catch (falha) {
      erro = banco.traduzir(falha)
    } finally {
      salvando = false
    }
  }
  async function apagar() {
    if (!(await confirmar('Apagar o Conflito?', `"${c.nome || 'Sem nome'}" será apagado. Não dá para desfazer.`, { sim: 'Apagar', perigo: true }))) return
    clearTimeout(espera)
    try {
      if (id !== 'novo') await banco.apagarMaterial('conflitos', id)
      original = JSON.stringify(c) // nada mais a salvar
      location.hash = voltar.slice(1)
    } catch (falha) {
      erro = banco.traduzir(falha)
    }
  }
  const tirar = (lista, i) => lista.splice(i, 1)

  // no modo de ativação cada clique salva sozinho; a espera junta cliques seguidos num envio só
  let espera
  function guardar() {
    clearTimeout(espera)
    espera = setTimeout(() => (salvando ? guardar() : salvar()), 600)
  }
  // saiu da tela com um clique por salvar: salva já. Edição aberta sem Salvar continua descartada
  onDestroy(() => {
    clearTimeout(espera)
    if (mudou && modo === 'jogo' && id !== 'novo') salvar()
  })
  function editar() {
    clearTimeout(espera)
    if (mudou) salvar() // o último clique antes do Editar ainda não tinha ido
    modo = 'editar'
  }
  async function cancelarEdicao() {
    if (mudou && !(await confirmar('Descartar alterações?', 'O que você mudou na partitura desde o último Salvar será perdido.', { sim: 'Descartar', nao: 'Continuar editando', perigo: true }))) return
    c = JSON.parse(original)
    modo = 'jogo'
  }
</script>

<svelte:window onbeforeunload={(e) => mudou && e.preventDefault()} />

{#snippet dados(alvo)}
  <div class="dados">
    {#each [['d6', 'd6'], ['d10', 'd10'], ['d12', 'd12']] as [k, rotulo]}
      <label class="num">{rotulo}<input class="campo" type="number" min="0" max="20" bind:value={alvo[k]} /></label>
    {/each}
    <span class="valor" title="Valor dos dados para balancear: d6 = 1, d10 = 2, d12 = 3 (pág. 206)">valor {valorDados(alvo)}</span>
  </div>
{/snippet}

{#snippet marca(alvo)}
  {#if ajuda}
    {#each problemas.filter((p) => p.alvo === alvo) as p}
      <p class="problema {p.tipo}">{p.tipo === 'erro' ? '✖' : '⚠'} {p.texto} <span class="pag">Livro, pág. {p.pag}</span></p>
    {/each}
  {/if}
{/snippet}

{#snippet custo(alvo)}
  <span class="custo">
    {#each [['A', 'sucesso', 'Sucessos'], ['B', 'adaptacao', 'Adaptações'], ['C', 'pressao', 'Pressões']] as [k, icone, nome]}
      <label class="num" title={nome}>
        <img src="./simbolos/{icone}.svg" alt={nome} />
        <input class="campo" type="number" min="0" max="30" bind:value={alvo[k]} aria-label={nome} />
      </label>
    {/each}
  </span>
{/snippet}

{#snippet ativacoes(lista, titulo)}
  <div class="bloco">
    {#if titulo}<h3>{titulo}</h3>{/if}
    {#each lista as at, i}
      <div class="linha-item">
        <div class="topo-item">
          <input class="campo nome" placeholder="Nome (ex.: Tiro de pistola)" bind:value={at.nome} aria-label="Nome da ativação" />
          {@render custo(at)}
          <button type="button" class="x" aria-label="Remover ativação" onclick={() => tirar(lista, i)}>×</button>
        </div>
        <CampoTexto rows={2} placeholder="Efeito ao completar o custo" bind:value={at.efeito} />
        {@render ligacoes(at)}
      </div>
    {/each}
    <button type="button" class="mais" onclick={() => lista.push(novaAtivacao())}>+ Ativação</button>
  </div>
{/snippet}

<!-- escolha de outra ativação (do Conflito ou de uma Ameaça) para ligar -->
{#snippet escolherAtivacao(valor, mudar, sem, exceto)}
  <select class="campo" value={valor} onchange={(e) => mudar(e.currentTarget.value)}>
    <option value="">{sem}</option>
    {#each todasAtivacoes(c).filter((x) => x.at !== exceto) as { at: o, quem }}
      <option value={o.id}>{o.nome || 'Ativação sem nome'} ({quem})</option>
    {/each}
    {#if valor && !todasAtivacoes(c).some((x) => x.at.id === valor)}<option value={valor}>(ativação apagada)</option>{/if}
  </select>
{/snippet}

<!-- quando uma regra vale, pelo número de vezes que a ativação já disparou -->
{#snippet quando(regra, comSempre = true)}
  <select class="campo" bind:value={regra.quando} aria-label="Em qual vez vale">
    {#if comSempre}<option value="sempre">toda vez</option>{/if}
    <option value="na">só na</option>
    <option value="desde">a partir da</option>
  </select>
  {#if regra.quando !== 'sempre'}
    <input class="campo n" type="number" min="1" max="30" bind:value={regra.vez} aria-label="Número da vez" /><span>ª vez</span>
  {/if}
{/snippet}

<!-- regras de "ao ativar": usadas no efeito normal e em cada efeito por vez -->
{#snippet regraAcumula(r, at)}
  Acumula
  <input class="campo n" type="number" min="0" max="30" bind:value={r.n} aria-label="Quantos pontos acumula" />
  <select class="campo" bind:value={r.k} aria-label="Tipo de ponto">
    <option value="A">Sucesso</option>
    <option value="B">Adaptação</option>
    <option value="C">Pressão</option>
  </select>
  em
  {@render escolherAtivacao(r.alvo, (v) => (r.alvo = v), 'nenhuma ativação', at)}
{/snippet}

{#snippet regraObjetivo(r)}
  <select class="campo" bind:value={r.modo} aria-label="O que faz no objetivo">
    <option value="acumula">Acumula: marca</option>
    <option value="tira">Desfaz: tira dos marcados</option>
    <option value="atrapalha">Atrapalha: aumenta o custo em</option>
    <option value="auxilia">Auxilia: diminui o custo em</option>
  </select>
  <input class="campo n" type="number" min="0" max="30" bind:value={r.n} aria-label="Quantos Sucessos" />
  <img class="icone-liga" src="./simbolos/sucesso.svg" alt="Sucessos" title="Sucessos" />
  {r.modo === 'acumula' ? 'em' : r.modo === 'tira' ? 'de' : 'no objetivo'}
  <select class="campo" bind:value={r.alvo} aria-label="Objetivo">
    <option value="">nenhum objetivo</option>
    {#each [['Principal', c.principais], ['Secundário', c.secundarios]] as [tipo, lista]}
      {#each lista as ob}<option value={ob.id}>{ob.nome || 'Objetivo sem nome'} ({tipo})</option>{/each}
    {/each}
    {#if r.alvo && ![...c.principais, ...c.secundarios].some((ob) => ob.id === r.alvo)}<option value={r.alvo}>(objetivo apagado)</option>{/if}
  </select>
{/snippet}

{#snippet ligacoes(at)}
  {@const nLig = [at.depois, at.acumula.alvo && at.acumula.n, at.objetivo.alvo && at.objetivo.n].filter(Boolean).length + at.etapas.length}
  <details class="ligacoes" open={nLig > 0}>
    <summary>Ligações e efeitos por vez{nLig ? ` · ${nLig}` : ''}</summary>
    <div class="grupo-liga">
      <h4>Trava</h4>
      <div class="liga">
        Só pode ser ativada depois de
        {@render escolherAtivacao(at.depois, (v) => (at.depois = v), 'qualquer hora (sem trava)', at)}
        {#if at.depois}
          ter disparado
          <input class="campo n" type="number" min="1" max="30" bind:value={at.depoisVezes} aria-label="Quantas vezes" /> vez(es)
        {/if}
      </div>
    </div>
    <div class="grupo-liga">
      <h4>Ao ativar (efeito normal)</h4>
      <div class="liga">
        {@render regraAcumula(at.acumula, at)}
        {#if at.acumula.alvo}{@render quando(at.acumula)}{/if}
      </div>
      <div class="liga">
        {@render regraObjetivo(at.objetivo)}
        {#if at.objetivo.alvo}{@render quando(at.objetivo)}{/if}
      </div>
    </div>
    <div class="grupo-liga">
      <h4>Efeitos por número de ativações</h4>
      <p class="fraco dica">Para quando a ativação faz algo diferente ao se repetir. Marque "substitui o efeito normal" para que, nessas vezes, valha só este efeito (ex.: da 3ª vez em diante, +3 Sucessos em vez de +1).</p>
      {#each at.etapas as etapa, j}
        <div class="etapa">
          <div class="liga">
            {@render quando(etapa, false)}
            <label class="troca"><input type="checkbox" bind:checked={etapa.troca} /> substitui o efeito normal</label>
            <button type="button" class="x" aria-label="Remover efeito" onclick={() => tirar(at.etapas, j)}>×</button>
          </div>
          <CampoTexto rows={1} placeholder="O que acontece nessa vez" bind:value={etapa.texto} />
          <div class="liga">{@render regraObjetivo(etapa.objetivo)}</div>
          <div class="liga">{@render regraAcumula(etapa.acumula, at)}</div>
        </div>
      {/each}
      <button type="button" class="mais" onclick={() => at.etapas.push(novaEtapa())}>+ Efeito por vez</button>
    </div>
  </details>
{/snippet}

{#snippet objetivos(lista, titulo, dica, alvo)}
  <section class="cartao" class:atencao={ajuda && alvo && problemas.some((p) => p.alvo.startsWith(alvo))}>
    <h2>{titulo}</h2>
    <p class="fraco">{dica}</p>
    {#if alvo}{@render marca(alvo)}{/if}
    {#each lista as ob, i}
      <div class="linha-item">
        <div class="topo-item">
          <input class="campo nome" placeholder="Nome do objetivo" bind:value={ob.nome} aria-label="Nome do objetivo" />
          <label class="num" title="Sucessos necessários"><img src="./simbolos/sucesso.svg" alt="Sucessos" /><input class="campo" type="number" min="0" max="99" bind:value={ob.sucessos} aria-label="Sucessos necessários" /></label>
          <label class="num extra" title="Sucessos a mais por Infectado além do primeiro">+<input class="campo" type="number" min="0" max="20" bind:value={ob.porInfectado} aria-label="Sucessos a mais por Infectado além do primeiro" /><small>por Infectado extra</small></label>
          <button type="button" class="x" aria-label="Remover objetivo" onclick={() => tirar(lista, i)}>×</button>
        </div>
        <CampoTexto rows={2} placeholder="O que acontece ao concluir" bind:value={ob.efeito} />
        {#if alvo}{@render marca(`principal-${i}`)}{/if}
        {#if lista === c.secundarios}
          <!-- ao concluir, mexe em ativações e condicionantes -->
          {#each ob.aoConcluir as e, j}
            <div class="liga">
              Ao concluir,
              <select class="campo" bind:value={e.acao} aria-label="O que faz ao concluir">
                <option value="desativa">desativa</option>
                <option value="ativa">ativa / libera</option>
              </select>
              <select class="campo" bind:value={e.alvo} aria-label="Em qual ativação ou condicionante">
                <option value="">escolha…</option>
                <optgroup label="Ativações">
                  {#each todasAtivacoes(c) as { at: o, quem }}<option value={o.id}>{o.nome || 'Ativação sem nome'} ({quem})</option>{/each}
                </optgroup>
                {#if c.condicionantes.length}
                  <optgroup label="Condicionantes">
                    {#each c.condicionantes as co}<option value={co.id}>{co.nome || 'Condicionante sem nome'}</option>{/each}
                  </optgroup>
                {/if}
                {#if e.alvo && !todasAtivacoes(c).some((x) => x.at.id === e.alvo) && !c.condicionantes.some((co) => co.id === e.alvo)}<option value={e.alvo}>(apagado)</option>{/if}
              </select>
              <button type="button" class="x" aria-label="Remover efeito ao concluir" onclick={() => tirar(ob.aoConcluir, j)}>×</button>
            </div>
          {/each}
          <button type="button" class="mais" onclick={() => (ob.aoConcluir ??= []).push(novoAoConcluir())}>+ Ao concluir: desativar ou ativar</button>
          <p class="fraco dica">Desativar: a ativação não pode mais ser ativada, ou a condicionante deixa de valer. Ativar: libera a ativação travada, ou faz a condicionante valer.</p>
        {/if}
      </div>
    {/each}
    <button type="button" class="mais" onclick={() => lista.push(novoObjetivo())}>+ Objetivo</button>
  </section>
{/snippet}

<div class="topo-conflito">
  <a class="ir campanha" href={voltar}><span class="seta" aria-hidden="true">←</span> Conflitos de {campanha.nome}</a>
  {#if c && modo === 'jogo'}
    <span class="acoes-topo">
      <small>{salvando ? 'Salvando…' : erro ? 'Não salvo ainda' : mudou ? 'Salvando em instantes…' : tela.esperando ? 'Guardado neste navegador' : '✓ Salvo'}</small>
      <button class="secundario" onclick={editar} disabled={salvando}>Editar conflito</button>
    </span>
  {/if}
</div>

{#if c === null}
  <p class="fraco">{erro || 'Carregando…'}</p>
{:else if c === false}
  <p class="fraco">Esse Conflito não existe mais.</p>
{:else if modo === 'jogo'}
  <Grupo {campanha} resumo />
  <ConflitoJogo bind:c infectados={nCena} onmudou={guardar} {enviar} mesa={campanha.nome} campanha={campanha.id} mestre={campanha.mestre} />
  {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
{:else}
  <form class="editor" onsubmit={salvar} novalidate>
    <div class="faixa-abas">
      <div class="abas-editor" role="tablist" aria-label="Partes do Conflito">
        {#each ABAS as [k, rotulo]}
          {@const ps = problemas.filter((p) => abaDo(p.alvo) === k)}
          <button type="button" role="tab" aria-selected={aba === k} class:atual={aba === k} onclick={() => (aba = k)}>
            {rotulo}
            {#if contagem[k] !== undefined}<span class="qtd">{contagem[k]}</span>{/if}
            {#if ps.length}<span class="alerta" class:erro={ps.some((p) => p.tipo === 'erro')} title="{ps.length} ponto(s) fora do livro">!</span>{/if}
          </button>
        {/each}
      </div>
      <button type="button" class="ajuda-botao" aria-pressed={ajuda} aria-expanded={ajuda} onclick={() => (ajuda = !ajuda)}>
        ? Ajuda de balanceamento{#if problemas.length} <span class="alerta" class:erro={erros}>{problemas.length}</span>{/if}
      </button>
    </div>

    {#if ajuda}
      {@const nv = NIVEIS[c.nivel] ?? NIVEIS.iniciantes}
      {@const [bo, po] = nv[c.cena === 'climax' ? 'climax' : 'simples']}
      <section class="cartao balanco" aria-label="Ajuda de balanceamento">
        <div class="cabeca-ajuda">
          <h2>Ajuda de balanceamento</h2>
          <button type="button" class="x" aria-label="Fechar a ajuda" onclick={() => (ajuda = false)}>×</button>
        </div>
        <label class="avisos">
          <input type="checkbox" checked={avisos} onchange={(e) => mudarAvisos(e.currentTarget.checked)} />
          Avisar pontos fora do balanceamento (nas abas, nos campos, ao lado do Salvar e na lista de Conflitos)
        </label>
        {#if problemas.length}
          <p class="resumo">
            {erros ? `${erros} regra(s) do livro não cumprida(s)` : ''}{erros && problemas.length > erros ? ' e ' : ''}{problemas.length > erros ? `${problemas.length - erros} valor(es) fora do indicado` : ''}
            para {NIVEIS[c.nivel]?.nome ?? 'Iniciantes'} com {nCena} Infectado(s). Clique para ir até o ponto.
          </p>
          <ul class="lista-problemas">
            {#each problemas as p}
              <li class={p.tipo}>
                <button type="button" onclick={() => (aba = abaDo(p.alvo))}>{p.tipo === 'erro' ? '✖' : '⚠'} {p.texto}</button>
                <span class="pag">pág. {p.pag}</span>
              </li>
            {/each}
          </ul>
        {:else if avisos}
          <p class="tudo-certo">✓ Dentro do balanceamento do livro para {NIVEIS[c.nivel]?.nome} com {nCena} Infectado(s) (págs. 206 a 209).</p>
        {/if}
        <h3>Valores indicados para {nv.nome} com {nCena} Infectado(s)</h3>
        <ul class="indicados">
          <li>Dados do Conflito: valor <b>{nv.conflito[0] + nv.conflito[1] * nCena}</b> <span class="pag">pág. 207</span></li>
          <li>Dados de cada Ameaça: valor <b>{nv.ameaca[0] + nv.ameaca[1] * nCena}</b> <span class="pag">pág. 209</span></li>
          <li>Objetivo Principal em cena {c.cena === 'climax' ? 'Clímax' : 'Simples'}: <b>{bo}</b> Sucessos + <b>{po}</b> por Infectado extra (a Fuga pode fugir disso) <span class="pag">pág. 208</span></li>
          <li>Valor dos dados: d6 = 1, d10 = 2, d12 = 3 <span class="pag">pág. 206</span></li>
          <li>O Conflito e cada Ameaça precisam de uma ativação paga só com Sucessos e outra só com Pressões <span class="pag">pág. 207</span></li>
          <li>Toda ativação precisa de algum custo <span class="pag">pág. 203</span></li>
        </ul>
        {#if avisos}<p class="fraco dica">Os pontos fora do livro também aparecem marcados dentro de cada aba enquanto esta ajuda estiver aberta.</p>{/if}
      </section>
    {/if}

    {#if aba === 'cena'}
      <section class="cartao" class:atencao={ajuda && em('dados')}>
        <div class="cabeca">
          <label class="grande">
            Conflito
            <input class="campo titulo" maxlength="80" placeholder="Ex.: Bloqueio na estrada" bind:value={c.nome} bind:this={campoNome} />
          </label>
          <span class="total" title="Conflito + Ameaças, pelo valor dos dados (pág. 206)">Valor total <b>{valorTotal(c)}</b></span>
        </div>
        <label>
          Conceito
          <CampoTexto rows={3} placeholder="A situação, as forças presentes e a intenção de cada uma" bind:value={c.conceito} />
        </label>
        <div>
          <h3>Dados do Conflito</h3>
          {@render dados(c)}
          {@render marca('dados')}
        </div>
        <div class="opcoes">
          <label>
            Nível do grupo
            <select class="campo" bind:value={c.nivel}>
              {#each Object.entries(NIVEIS) as [k, nv]}<option value={k}>{nv.nome} ({nv.grupo})</option>{/each}
            </select>
          </label>
          <label>
            Cena
            <select class="campo" bind:value={c.cena}>
              <option value="simples">Simples</option>
              <option value="climax">Clímax</option>
            </select>
          </label>
          <label>
            Infectados na cena
            <input class="campo" type="number" min="0" max="12" bind:value={c.infectados} placeholder={String(nCampanha)} title="Vazio = os {nCampanha} jogador(es) da campanha" />
          </label>
        </div>
      </section>
    {:else if aba === 'objetivos'}
      {@render objetivos(c.principais, 'Objetivos Principais', 'Encerram o Conflito ao juntar os Sucessos. Cada forma de resolver é um objetivo. A Fuga pode fugir da média.', 'principa')}
      {@render objetivos(c.secundarios, 'Objetivos Secundários', 'Dão vantagens ou recompensas, mas não encerram a cena.')}
    {:else if aba === 'ativacoes'}
      <section class="cartao" class:atencao={ajuda && em('ativacoes')}>
        <h2>Ativações do Conflito</h2>
        <p class="fraco">Onde o Assimilador gasta os pontos da rolagem. Abra "Ligações e efeitos por vez" para travar, acumular, mexer nos objetivos ou mudar o efeito quando ela se repete.</p>
        {@render marca('ativacoes')}
        {@render ativacoes(c.ativacoes, '')}
      </section>
    {:else if aba === 'ameacas'}
      <section class="cartao">
        <h2>Ameaças</h2>
        <p class="fraco">Elementos com intenção própria: rolam os próprios dados e agem depois do Conflito.</p>
        {#each c.ameacas as am, i}
          <div class="ameaca" class:atencao={ajuda && em(`ameaca-${i}`)}>
            <div class="topo-item">
              <input class="campo nome" placeholder="Nome da Ameaça" bind:value={am.nome} aria-label="Nome da Ameaça" />
              {#if !am.npc}
              <label class="num" title="Sucessos para Neutralizar"><small>Neutralizar</small><img src="./simbolos/sucesso.svg" alt="Sucessos" /><input class="campo" type="number" min="0" max="99" bind:value={am.neutralizacao} aria-label="Sucessos para Neutralizar" /></label>
              {/if}
              <button type="button" class="x" aria-label="Remover Ameaça" onclick={() => tirar(c.ameacas, i)}>×</button>
            </div>
            {#if am.npc}
              <p class="fraco">Age pela própria ficha, então não tem dados nem ativações aqui, e fica fora da conta de balanceamento (pág. 223).</p>
            {:else}
            <CampoTexto rows={2} placeholder="Quem ou o que é, e o que quer" bind:value={am.descricao} />
            {@render dados(am)}
            {@render marca(`ameaca-${i}`)}
            {@render ativacoes(am.ativacoes, 'Ativações da Ameaça')}
            {/if}
          </div>
        {:else}
          <p class="fraco">Nenhuma Ameaça ainda.</p>
        {/each}
        <button type="button" class="mais" onclick={() => c.ameacas.push(novaAmeaca())}>+ Ameaça</button>
        {#if npcs.length}
          <select
            class="campo"
            aria-label="Trazer um NPC como Ameaça"
            onchange={(e) => {
              const npc = npcs.find((x) => x.id === e.currentTarget.value)
              if (npc) c.ameacas.push(ameacaDoNpc(npc.id, npc.nome))
              e.currentTarget.value = ''
            }}
          >
            <option value="">+ Trazer um NPC como Ameaça…</option>
            {#each npcs as x (x.id)}
              <option value={x.id} disabled={c.ameacas.some((am) => am.npc === x.id)}>{x.nome}{x.perdido ? ' · Infectado perdido' : ''}</option>
            {/each}
          </select>
        {/if}
      </section>
    {:else if aba === 'condicionantes'}
      <section class="cartao">
        <h2>Condicionantes</h2>
        <p class="fraco">Regras especiais da cena (ex.: local fechado, área contaminada).</p>
        {#each c.condicionantes as co, i}
          <div class="linha-item">
            <div class="topo-item">
              <input class="campo nome" placeholder="Nome" bind:value={co.nome} aria-label="Nome da condicionante" />
              <button type="button" class="x" aria-label="Remover condicionante" onclick={() => tirar(c.condicionantes, i)}>×</button>
            </div>
            <CampoTexto rows={2} placeholder="O que muda nas regras" bind:value={co.efeito} />
            <div class="liga">
              Ligada à ativação
              {@render escolherAtivacao(co.ligada, (v) => (co.ligada = v), 'nenhuma (vale a cena toda)')}
              {#if co.ligada}
                <select class="campo" bind:value={co.modo} aria-label="Como a ligação funciona">
                  <option value="ate">vale até ela ser ativada</option>
                  <option value="desde">só vale depois que ela for ativada</option>
                </select>
                <input class="campo n" type="number" min="1" max="30" bind:value={co.vezes} aria-label="Quantas vezes" /> vez(es)
              {/if}
            </div>
            <div class="liga">
              Botão no jogo: cada vez que acontecer, +
              <input class="campo n" type="number" min="0" max="30" bind:value={co.gatilho.n} aria-label="Quantos pontos o botão dá" />
              <select class="campo" bind:value={co.gatilho.k} aria-label="Tipo de ponto do botão">
                <option value="A">Sucesso</option>
                <option value="B">Adaptação</option>
                <option value="C">Pressão</option>
              </select>
              em
              {@render escolherAtivacao(co.gatilho.alvo, (v) => (co.gatilho.alvo = v), 'pontos para investir do Conflito')}
            </div>
          </div>
        {:else}
          <p class="fraco">Nenhuma condicionante ainda.</p>
        {/each}
        <button type="button" class="mais" onclick={() => c.condicionantes.push(novaCondicionante())}>+ Condicionante</button>
      </section>
    {:else}
      <section class="cartao">
        <label>
          Anotações
          <textarea class="campo" rows="8" placeholder="Recompensas, ganchos, o que acontece depois…" bind:value={c.notas}></textarea>
        </label>
      </section>
    {/if}

    <div class="acoes">
      <button class="principal" disabled={salvando || (!mudou && id !== 'novo')}>{salvando ? 'Salvando…' : 'Salvar conflito'}</button>
      {#if id !== 'novo'}<button type="button" class="secundario" onclick={cancelarEdicao}>Cancelar</button>{/if}
      <button type="button" class="perigo" onclick={apagar}>Apagar</button>
      {#if mudou}<small class="pendente">Alterações não salvas</small>{/if}
      {#if problemas.length}<button type="button" class="fora" onclick={() => (ajuda = true)}>{erros ? '✖' : '⚠'} {problemas.length} ponto(s) fora do livro: ver ajuda</button>{/if}
      {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
    </div>
  </form>
{/if}

<style>
  .faixa-abas {
    position: sticky;
    top: 0;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    background: var(--fundo, var(--fundo));
  }
  .abas-editor {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .abas-editor button,
  .ajuda-botao {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border: 1px solid var(--borda);
    border-radius: 999px;
    background: none;
    color: var(--texto-2);
    font: inherit;
    font-size: 0.9rem;
    cursor: pointer;
  }
  .abas-editor button:hover,
  .ajuda-botao:hover {
    border-color: var(--destaque);
  }
  .abas-editor button.atual {
    background: var(--destaque);
    border-color: var(--destaque);
    color: var(--fundo);
  }
  .ajuda-botao[aria-pressed='true'] {
    border-color: var(--destaque);
    color: var(--destaque);
  }
  .qtd {
    min-width: 1.4em;
    padding: 0 5px;
    border-radius: 999px;
    background: #ffffff1a;
    font-size: 0.75rem;
    text-align: center;
  }
  .alerta {
    display: inline-grid;
    place-items: center;
    min-width: 1.3em;
    height: 1.3em;
    padding: 0 4px;
    border-radius: 999px;
    background: var(--destaque);
    color: var(--fundo);
    font-size: 0.72rem;
    font-weight: 700;
  }
  .alerta.erro {
    background: var(--perigo);
    color: #fff;
  }
  .atual .alerta:not(.erro) {
    background: var(--fundo);
    color: var(--destaque);
  }
  .avisos {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0 0 10px;
    text-transform: none;
    letter-spacing: 0;
    font-size: 0.88rem;
    color: #c9bfb5;
  }
  .cabeca-ajuda {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .cabeca-ajuda h2 {
    margin: 0;
  }
  .lista-problemas button {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .lista-problemas button:hover {
    text-decoration: underline;
  }
  .indicados {
    margin: 0;
    padding-left: 18px;
    display: grid;
    gap: 4px;
    color: var(--texto-2);
    font-size: 0.9rem;
  }
  .indicados b {
    color: var(--destaque);
  }
  .dica {
    font-size: 0.82rem;
  }
  .grupo-liga {
    margin: 8px 0;
    padding: 8px 10px;
    border-left: 2px solid var(--borda);
  }
  .grupo-liga h4 {
    margin: 0 0 4px;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--apagado);
  }
  .etapa {
    display: grid;
    gap: 4px;
    margin: 6px 0;
    padding: 6px 8px;
    border: 1px dashed var(--borda);
    border-radius: 6px;
  }
  .troca {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    text-transform: none;
    letter-spacing: 0;
    font-size: 0.85rem;
    color: var(--texto-2);
  }
  button.fora {
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    cursor: pointer;
  }
  button.fora:hover {
    text-decoration: underline;
  }
  .ligacoes summary {
    cursor: pointer;
    color: var(--apagado);
    font-size: 0.85rem;
  }
  .ligacoes[open] summary {
    margin-bottom: 6px;
  }
  .liga {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: 4px 0;
    color: var(--texto-2);
    font-size: 0.85rem;
    text-transform: none;
    letter-spacing: 0;
  }
  .liga select {
    width: auto;
    max-width: 100%;
  }
  .liga .n {
    width: 4.5em;
  }
  .icone-liga {
    width: 18px;
    height: 18px;
  }
  .topo-conflito {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    justify-content: space-between;
    align-items: center;
  }
  .acoes-topo {
    display: flex;
    gap: 10px;
    align-items: center;
  }
  .acoes-topo small {
    color: var(--apagado);
  }
  .editor {
    display: grid;
    gap: 14px;
  }
  .cabeca {
    display: flex;
    gap: 12px;
    align-items: end;
    flex-wrap: wrap;
  }
  .grande {
    flex: 1 1 260px;
  }
  .titulo {
    font: 600 1.4rem var(--titulo);
  }
  .total {
    color: var(--apagado);
    font-size: 0.85rem;
  }
  .total b {
    color: var(--destaque);
    font-size: 1.2rem;
  }
  h3 {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--apagado);
    margin: 4px 0;
  }
  h3:empty {
    display: none;
  }
  .dados,
  .custo,
  .topo-item {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 10px;
    align-items: center;
  }
  .num {
    display: inline-flex;
    flex-direction: row;
    align-items: center;
    gap: 4px;
    font-size: 0.8rem;
    letter-spacing: 0;
    text-transform: none;
  }
  .num input {
    width: 3.6em;
    padding: 4px 6px;
  }
  .num img {
    width: 18px;
    height: 18px;
  }
  .num small {
    color: var(--apagado);
  }
  .valor {
    color: var(--apagado);
    font-size: 0.8rem;
  }
  .nome {
    flex: 1 1 180px;
    min-width: 0;
    font-weight: 600;
  }
  .linha-item,
  .ameaca {
    display: grid;
    gap: 6px;
    border-top: 1px solid var(--borda);
    padding-top: 10px;
  }
  .ameaca {
    border: 1px solid var(--borda);
    border-radius: 6px;
    padding: 10px;
    background: var(--fundo-2);
  }
  .ameaca .bloco {
    display: grid;
    gap: 6px;
  }
  textarea {
    resize: vertical;
  }
  .x {
    background: none;
    border: 0;
    color: var(--apagado);
    font-size: 1.2rem;
    padding: 0 6px;
  }
  .x:hover {
    color: var(--perigo);
  }
  .mais {
    justify-self: start;
    background: none;
    border: 1px dashed var(--borda);
    border-radius: 4px;
    color: var(--destaque);
    padding: 5px 12px;
  }
  .mais:hover {
    border-color: var(--destaque);
  }
  .acoes {
    position: sticky;
    bottom: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    padding: 10px 0;
    background: var(--fundo);
    border-top: 1px solid var(--borda);
  }
  .pendente {
    color: var(--destaque);
  }
  .fora {
    color: var(--perigo);
  }
  .editor .atencao {
    border-color: #a8742f;
  }
  .problema {
    margin: 0;
    padding: 6px 10px;
    border-radius: 4px;
    font-size: 0.88rem;
    background: color-mix(in srgb, var(--destaque) 10%, transparent);
    color: #e8c48f;
  }
  .problema.erro {
    background: #e05d521f;
    color: #f0a59e;
  }
  .pag {
    white-space: nowrap;
    font-weight: 700;
  }
  .opcoes {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 14px;
  }
  .opcoes label {
    flex: 1 1 160px;
  }
  .resumo,
  .tudo-certo {
    margin: 0;
  }
  .tudo-certo {
    color: #8cc084;
  }
  .lista-problemas {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 4px;
    font-size: 0.88rem;
  }
  .lista-problemas .erro {
    color: #f0a59e;
  }
  .lista-problemas .aviso {
    color: #e8c48f;
  }
</style>
