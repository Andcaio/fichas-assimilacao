<script>
  import * as banco from './banco.js'
  import ConflitoJogo from './ConflitoJogo.svelte'
  import CampoTexto from './CampoTexto.svelte'
  import { completar, todasAtivacoes, novoConflito, novoObjetivo, novaAtivacao, novaAmeaca, novaCondicionante, valorDados, valorTotal, balanceamento, NIVEIS } from './conflito.js'

  // Conflito salvo abre no modo de ativação; Editar conflito abre a partitura para mudar.
  // Só o Assimilador chega aqui (o banco também só entrega a ele). id = 'novo' ou o id salvo
  let { campanha, id } = $props()
  const voltar = `#/campanhas/${campanha.id}/conflitos`

  let c = $state(null)
  let original = $state('') // o que o banco tem, para saber se há mudanças não salvas
  let modo = $state(id === 'novo' ? 'editar' : 'jogo')
  let erro = $state('')
  let salvando = $state(false)
  let salvo = $state(false)

  if (id === 'novo') {
    c = novoConflito()
    original = JSON.stringify(c)
  } else {
    banco.listarMaterial('conflitos', campanha.id).then(
      (lista) => {
        const achado = lista.find((x) => x.id === id)
        c = achado ? completar({ ...novoConflito(), ...achado.dados }) : false
        original = JSON.stringify(c)
      },
      (e) => (erro = banco.traduzir(e))
    )
  }
  const mudou = $derived(c && JSON.stringify(c) !== original)
  // balanceamento pelo livro: quantos Infectados na cena (vazio = os jogadores da campanha)
  const nCampanha = campanha.campanha_jogadores?.length || 1
  const nCena = $derived((c && c.infectados) || nCampanha)
  const problemas = $derived(c ? balanceamento(c, nCena) : [])
  const em = (alvo) => problemas.some((p) => p.alvo === alvo)
  const erros = $derived(problemas.filter((p) => p.tipo === 'erro').length)

  async function salvar(e) {
    e?.preventDefault()
    salvando = true
    erro = ''
    try {
      const novoId = id === 'novo' ? crypto.randomUUID() : id
      const dados = $state.snapshot(c)
      await banco.salvarMaterial('conflitos', campanha.id, novoId, dados)
      original = JSON.stringify(dados) // cliques durante o envio continuam como mudança e salvam em seguida
      modo = 'jogo'
      salvo = true
      setTimeout(() => (salvo = false), 1500)
      if (id === 'novo') location.hash = `/campanhas/${campanha.id}/conflitos/${novoId}`
    } catch (falha) {
      erro = banco.traduzir(falha)
    } finally {
      salvando = false
    }
  }
  async function apagar() {
    if (!confirm(`Apagar o Conflito "${c.nome || 'Sem nome'}"? Não dá para desfazer.`)) return
    try {
      if (id !== 'novo') await banco.apagarMaterial('conflitos', id)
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
  function cancelarEdicao() {
    if (mudou && !confirm('Descartar as alterações feitas na partitura?')) return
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
  {#each problemas.filter((p) => p.alvo === alvo) as p}
    <p class="problema {p.tipo}">{p.tipo === 'erro' ? '✖' : '⚠'} {p.texto} <span class="pag">Livro, pág. {p.pag}</span></p>
  {/each}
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
    <h3>{titulo}</h3>
    {#each lista as at, i}
      <div class="linha-item">
        <div class="topo-item">
          <input class="campo nome" placeholder="Nome (ex.: Tiro de pistola)" bind:value={at.nome} />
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

{#snippet ligacoes(at)}
  {@const ligada = !!(at.depois || at.acumula.alvo || at.objetivo.alvo)}
  <details class="ligacoes" open={ligada}>
    <summary>Ligar a outra ativação ou a um objetivo{ligada ? ' · ligada' : ''}</summary>
    <label class="liga">
      Só pode ser ativada depois de
      {@render escolherAtivacao(at.depois, (v) => (at.depois = v), 'qualquer hora (sem trava)', at)}
    </label>
    <div class="liga">
      Ao ativar, acumula
      <input class="campo n" type="number" min="0" max="30" bind:value={at.acumula.n} aria-label="Quantos pontos acumula" />
      <select class="campo" bind:value={at.acumula.k} aria-label="Tipo de ponto">
        <option value="A">Sucesso</option>
        <option value="B">Adaptação</option>
        <option value="C">Pressão</option>
      </select>
      em
      {@render escolherAtivacao(at.acumula.alvo, (v) => (at.acumula.alvo = v), 'nenhuma', at)}
    </div>
    <div class="liga">
      Ao ativar,
      <select class="campo" bind:value={at.objetivo.modo} aria-label="Atrapalha ou auxilia">
        <option value="atrapalha">atrapalha: aumenta</option>
        <option value="auxilia">auxilia: diminui</option>
      </select>
      em
      <input class="campo n" type="number" min="0" max="30" bind:value={at.objetivo.n} aria-label="Quantos Sucessos muda" />
      <img class="icone-liga" src="./simbolos/sucesso.svg" alt="Sucessos" title="Sucessos" />
      o custo de
      <select class="campo" bind:value={at.objetivo.alvo} aria-label="Objetivo">
        <option value="">nenhum objetivo</option>
        {#each [['Principal', c.principais], ['Secundário', c.secundarios]] as [tipo, lista]}
          {#each lista as ob}<option value={ob.id}>{ob.nome || 'Objetivo sem nome'} ({tipo})</option>{/each}
        {/each}
        {#if at.objetivo.alvo && ![...c.principais, ...c.secundarios].some((ob) => ob.id === at.objetivo.alvo)}<option value={at.objetivo.alvo}>(objetivo apagado)</option>{/if}
      </select>
    </div>
  </details>
{/snippet}

{#snippet objetivos(lista, titulo, dica, alvo)}
  <section class="cartao" class:atencao={alvo && problemas.some((p) => p.alvo.startsWith(alvo))}>
    <h2>{titulo}</h2>
    <p class="fraco">{dica}</p>
    {#if alvo}{@render marca(alvo)}{/if}
    {#each lista as ob, i}
      <div class="linha-item">
        <div class="topo-item">
          <input class="campo nome" placeholder="Nome do objetivo" bind:value={ob.nome} />
          <label class="num" title="Sucessos necessários"><img src="./simbolos/sucesso.svg" alt="Sucessos" /><input class="campo" type="number" min="0" max="99" bind:value={ob.sucessos} aria-label="Sucessos necessários" /></label>
          <label class="num extra" title="Sucessos a mais por Infectado além do primeiro">+<input class="campo" type="number" min="0" max="20" bind:value={ob.porInfectado} aria-label="Sucessos a mais por Infectado além do primeiro" /><small>por Infectado extra</small></label>
          <button type="button" class="x" aria-label="Remover objetivo" onclick={() => tirar(lista, i)}>×</button>
        </div>
        <CampoTexto rows={2} placeholder="O que acontece ao concluir" bind:value={ob.efeito} />
        {#if alvo}{@render marca(`principal-${i}`)}{/if}
      </div>
    {/each}
    <button type="button" class="mais" onclick={() => lista.push(novoObjetivo())}>+ Objetivo</button>
  </section>
{/snippet}

<div class="topo-conflito">
  <a class="voltar" href={voltar}>← Conflitos de {campanha.nome}</a>
  {#if c && modo === 'jogo'}
    <span class="acoes-topo">
      <small>{salvando ? 'Salvando…' : mudou ? 'Salvando em instantes…' : '✓ Salvo'}</small>
      <button class="secundario" onclick={() => (modo = 'editar')}>Editar conflito</button>
    </span>
  {/if}
</div>

{#if c === null}
  <p class="fraco">{erro || 'Carregando…'}</p>
{:else if c === false}
  <p class="fraco">Esse Conflito não existe mais.</p>
{:else if modo === 'jogo'}
  <ConflitoJogo bind:c infectados={nCena} onmudou={guardar} />
  {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
{:else}
  <form class="editor" onsubmit={salvar}>
    <section class="cartao">
      <div class="cabeca">
        <label class="grande">
          Conflito
          <input class="campo titulo" required maxlength="80" placeholder="Ex.: Bloqueio na estrada" bind:value={c.nome} />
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
    </section>

    <section class="cartao balanco" class:atencao={problemas.length}>
      <h2>Balanceamento</h2>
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
      {#if problemas.length}
        <p class="resumo">
          {erros ? `${erros} regra(s) do livro não cumprida(s)` : ''}{erros && problemas.length > erros ? ' e ' : ''}{problemas.length > erros ? `${problemas.length - erros} valor(es) fora do indicado` : ''}
          para {NIVEIS[c.nivel]?.nome ?? 'Iniciantes'} com {nCena} Infectado(s). Os pontos marcados abaixo dizem o que mudar e a página do livro.
        </p>
        <ul class="lista-problemas">
          {#each problemas as p}<li class={p.tipo}>{p.tipo === 'erro' ? '✖' : '⚠'} {p.texto} <span class="pag">pág. {p.pag}</span></li>{/each}
        </ul>
      {:else}
        <p class="tudo-certo">✓ Dentro do balanceamento do livro para {NIVEIS[c.nivel]?.nome} com {nCena} Infectado(s) (págs. 206 a 209).</p>
      {/if}
    </section>

    {@render objetivos(c.principais, 'Objetivos Principais', 'Encerram o Conflito ao juntar os Sucessos. Cada forma de resolver é um objetivo. A Fuga pode fugir da média.', 'principa')}
    {@render objetivos(c.secundarios, 'Objetivos Secundários', 'Dão vantagens ou recompensas, mas não encerram a cena.')}

    <section class="cartao" class:atencao={em('ativacoes')}>
      <h2>Ativações do Conflito</h2>
      <p class="fraco">Onde o Assimilador gasta os pontos da rolagem. Tenha ao menos uma só de Pressões e uma só de Sucessos.</p>
      {@render marca('ativacoes')}
      {@render ativacoes(c.ativacoes, '')}
    </section>

    <section class="cartao">
      <h2>Ameaças</h2>
      <p class="fraco">Elementos com intenção própria: rolam os próprios dados e agem depois do Conflito.</p>
      {#each c.ameacas as am, i}
        <div class="ameaca" class:atencao={em(`ameaca-${i}`)}>
          <div class="topo-item">
            <input class="campo nome" placeholder="Nome da Ameaça" bind:value={am.nome} />
            <label class="num" title="Sucessos para Neutralizar"><small>Neutralizar</small><img src="./simbolos/sucesso.svg" alt="Sucessos" /><input class="campo" type="number" min="0" max="99" bind:value={am.neutralizacao} aria-label="Sucessos para Neutralizar" /></label>
            <button type="button" class="x" aria-label="Remover Ameaça" onclick={() => tirar(c.ameacas, i)}>×</button>
          </div>
          <CampoTexto rows={2} placeholder="Quem ou o que é, e o que quer" bind:value={am.descricao} />
          {@render dados(am)}
          {@render marca(`ameaca-${i}`)}
          {@render ativacoes(am.ativacoes, 'Ativações da Ameaça')}
        </div>
      {/each}
      <button type="button" class="mais" onclick={() => c.ameacas.push(novaAmeaca())}>+ Ameaça</button>
    </section>

    <section class="cartao">
      <h2>Condicionantes</h2>
      <p class="fraco">Regras especiais da cena (ex.: local fechado, área contaminada).</p>
      {#each c.condicionantes as co, i}
        <div class="linha-item">
          <div class="topo-item">
            <input class="campo nome" placeholder="Nome" bind:value={co.nome} />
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
      {/each}
      <button type="button" class="mais" onclick={() => c.condicionantes.push(novaCondicionante())}>+ Condicionante</button>
    </section>

    <section class="cartao">
      <label>
        Anotações
        <textarea class="campo" rows="3" placeholder="Recompensas, ganchos, o que acontece depois…" bind:value={c.notas}></textarea>
      </label>
    </section>

    <div class="acoes">
      <button class="principal" disabled={salvando || (!mudou && id !== 'novo')}>{salvando ? 'Salvando…' : salvo ? 'Salvo!' : 'Salvar conflito'}</button>
      {#if id !== 'novo'}<button type="button" class="secundario" onclick={cancelarEdicao}>Cancelar</button>{/if}
      <button type="button" class="perigo" onclick={apagar}>Apagar</button>
      {#if mudou}<small class="pendente">Alterações não salvas</small>{/if}
      {#if problemas.length}<small class="fora">{erros ? '✖' : '⚠'} {problemas.length} ponto(s) fora do livro: veja Balanceamento</small>{/if}
      {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
    </div>
  </form>
{/if}

<style>
  .ligacoes summary {
    cursor: pointer;
    color: #9a8f85;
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
    color: #c9bfb5;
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
  .voltar {
    color: #ece6df;
    font-weight: 600;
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
    color: #9a8f85;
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
    color: #9a8f85;
    font-size: 0.85rem;
  }
  .total b {
    color: #d9a066;
    font-size: 1.2rem;
  }
  h3 {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #9a8f85;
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
    color: #9a8f85;
  }
  .valor {
    color: #9a8f85;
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
    border-top: 1px solid #3a3532;
    padding-top: 10px;
  }
  .ameaca {
    border: 1px solid #3a3532;
    border-radius: 6px;
    padding: 10px;
    background: #1f1c1b;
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
    color: #9a8f85;
    font-size: 1.2rem;
    padding: 0 6px;
  }
  .x:hover {
    color: #e05d52;
  }
  .mais {
    justify-self: start;
    background: none;
    border: 1px dashed #3a3532;
    border-radius: 4px;
    color: #d9a066;
    padding: 5px 12px;
  }
  .mais:hover {
    border-color: #d9a066;
  }
  .acoes {
    position: sticky;
    bottom: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    padding: 10px 0;
    background: #1b1918;
    border-top: 1px solid #3a3532;
  }
  .pendente {
    color: #d9a066;
  }
  .fora {
    color: #e05d52;
  }
  .editor .atencao {
    border-color: #a8742f;
  }
  .problema {
    margin: 0;
    padding: 6px 10px;
    border-radius: 4px;
    font-size: 0.88rem;
    background: #d9a0661a;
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
