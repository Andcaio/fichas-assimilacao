<script module>
  // o que ficou por salvar ao sair da tela, por Refúgio: { json, envio, parar }. Quem reabre continua daqui,
  // e a tela antiga para de tentar, senão ela gravaria a versão dela por cima
  const pendentes = new Map()
</script>

<script>
  import { onDestroy } from 'svelte'
  import * as banco from './banco.js'
  import { confirmar } from './aviso.svelte.js'
  import RefugioCartao from './RefugioCartao.svelte'
  import RefugioCrise from './RefugioCrise.svelte'
  import {
    MORAL, DEFESA, BELIGERANCIA, RECURSOS, COM_TIPO, CONSTRUCOES, NATURAIS, PORTES, novoRefugio, novaReserva, novaConstrucao, custoSugerido,
    pronta, tetoPopulacao, estocado, trabalhadores, passarSemana, avisos, juntar, num, totalDe, tarefasDe, emObras, deGuarda, livres, aplicarDesastre
  } from './refugio.js'

  // Um Refúgio, na mão do Assimilador: abre para ler e passar a semana; Editar abre os campos, que salvam sozinhos.
  // id = 'novo' (salva ao Criar) ou o id salvo
  let { campanha, id, enviar } = $props()
  const cid = campanha.id
  const rid = id // o salvamento atrasado ainda precisa deles depois de sair da tela
  const voltar = `#/campanhas/${cid}/refugios`

  let r = $state(null)
  let editando = $state(rid === 'novo')
  let original = $state('')
  let erro = $state('')
  let salvando = $state(false)
  const pendente = pendentes.get(rid)
  if (rid === 'novo') r = novoRefugio()
  else if (pendente) {
    pendente.parar()
    Promise.resolve(pendente.envio).then(() => (r = JSON.parse(pendente.json))) // original vazio: salva de novo
  } else
    banco.listarMaterial('refugios', cid).then(
      (l) => {
        const achado = l.find((x) => x.id === rid)
        r = achado ? { ...novoRefugio(), ...achado.dados } : false
        original = JSON.stringify(r)
      },
      (e) => (erro = banco.traduzir(e))
    )

  const agora = $derived(JSON.stringify(r))
  const mudou = $derived(!!r && agora !== original)
  let espera
  $effect(() => {
    if (r && agora !== original && rid !== 'novo') guardar()
  })
  let parado = false // outra tela assumiu, ou está sendo apagado
  function guardar(ms = 800) {
    clearTimeout(espera)
    if (parado) return
    espera = setTimeout(() => (salvando ? guardar() : salvar()), ms)
  }
  let envio = null // o salvamento em andamento; nunca rejeita
  const salvar = (novo = rid) => (envio = gravar(novo))
  async function gravar(novo) {
    salvando = true
    erro = ''
    const json = JSON.stringify(r)
    try {
      await banco.salvarMaterial('refugios', cid, novo, JSON.parse(json))
      original = json
      if (meu && meu === pendentes.get(rid) && meu.json === json) pendentes.delete(rid)
    } catch (e) {
      erro = banco.traduzir(e)
      if (rid !== 'novo') guardar(15000) // tenta de novo; mudança nova tenta antes
    }
    salvando = false
    return !erro
  }
  // saiu da tela com algo por salvar: salva já, para a lista e a próxima abertura não verem a versão velha
  let meu = null
  onDestroy(() => {
    if (rid === 'novo') return
    if (pendente && pendentes.get(rid) === pendente) pendentes.delete(rid) // esta tela já assumiu o que havia
    if (!r) return pendente && pendentes.set(rid, pendente) // saiu antes de assumir
    if (!mudou) return
    meu = { json: agora, get envio() { return envio }, parar: () => ((parado = true), clearTimeout(espera)) }
    pendentes.set(rid, meu)
    guardar(0)
  })
  async function criar(e) {
    e.preventDefault()
    const novo = crypto.randomUUID()
    if (await salvar(novo)) location.hash = `/campanhas/${cid}/refugios/${novo}`
  }
  async function apagar() {
    if (!(await confirmar('Apagar o Refúgio?', `"${r.nome || 'Sem nome'}" será apagado. Não dá para desfazer.`, { sim: 'Apagar', perigo: true }))) return
    parado = true
    clearTimeout(espera)
    await envio // senão ele chegaria depois e recriaria o Refúgio
    try {
      await banco.apagarMaterial('refugios', rid)
      original = agora // nada mais a salvar
      location.hash = voltar.slice(1)
    } catch (e) {
      parado = false
      erro = banco.traduzir(e)
      if (mudou) guardar()
    }
  }

  const previa = $derived(r ? passarSemana($state.snapshot(r)) : null)
  const mudancas = $derived(r ? RECURSOS.map((t) => [t, totalDe(r, t), totalDe(previa.r, t)]).filter(([, a, b]) => a || b) : [])
  const sobrando = $derived(r ? livres(r) : 0)
  // Desfazer só vale enquanto nada mais mudou
  let ultimaAcao = $state.raw(null) // { antes, depois, onde: 'semana' | 'crise', para o botão ficar perto do que se fez }
  function trocar(novo, onde) {
    const antes = $state.snapshot(r)
    r = novo
    ultimaAcao = { antes, depois: JSON.stringify(r), onde }
  }
  const dados = (c) => CONSTRUCOES.find(([n]) => n === c.nome) ?? ['', '']
  // o custo sugerido acompanha a mudança, mas o que o Assimilador digitou fica
  function mudarObra(c, campo, v) {
    const sugerido = num(c.custo) === custoSugerido(c)
    c[campo] = v
    if (sugerido) c.custo = custoSugerido(c)
  }
  const temQueima = $derived(r && (r.queimar || totalDe(r, 'Combustível') || totalDe(r, 'Biomassa')))
  const tirar = (lista, x) => (r[lista] = r[lista].filter((y) => y.id !== x.id))
</script>

<svelte:window onbeforeunload={(e) => mudou && e.preventDefault()} />

<div class="linha topo">
  <a class="ir campanha" href={voltar}><span class="seta" aria-hidden="true">←</span> Refúgios</a>
  {#if r && rid !== 'novo'}<small>{salvando ? 'Salvando…' : erro ? 'Não salvo ainda' : mudou ? 'Salvando em instantes…' : '✓ Salvo'}</small>
    <span class="botoes"><button type="button" class={editando ? 'principal' : 'secundario'} onclick={() => ((editando = !editando), scrollTo(0, 0))}>{editando ? 'Concluir edição' : 'Editar'}</button></span>
  {/if}
</div>
{#if erro}<p class="erro" role="alert">{erro}</p>{/if}

{#snippet desfazer(onde)}
  {#if ultimaAcao?.onde === onde && ultimaAcao.depois === agora}<button type="button" class="secundario" onclick={() => ((r = ultimaAcao.antes), (ultimaAcao = null))}>Desfazer</button>{/if}
{/snippet}
{#snippet numero(rotulo, campo)}
  <label>{rotulo} <input class="campo" type="number" min="0" max="999" bind:value={r[campo]} /></label>
{/snippet}
{#snippet nivel(rotulo, campo, nomes)}
  <label>
    {rotulo}
    <select class="campo" bind:value={r[campo]}>
      {#each nomes as n, i}<option value={i}>{i}{n ? ` · ${n}` : ''}</option>{/each}
    </select>
  </label>
{/snippet}

{#if r === null}
  <p class="fraco">{erro ? '' : 'Carregando…'}</p>
{:else if r === false}
  <p class="fraco">Esse Refúgio não existe mais.</p>
{:else if !editando}
  {#if avisos(r).length}
    <ul class="cartao avisos">{#each avisos(r) as a}<li>{a}</li>{/each}</ul>
  {/if}
  <RefugioCartao r={{ ...r, protegido: num(r.defesa) >= num(r.perigo) }} />

  <section class="cartao">
    <h2>Trabalho da semana {num(r.semana) || 1}</h2>
    <p class={sobrando < 0 ? 'erro' : 'fraco'} aria-live="polite">
      {sobrando < 0 ? `Há ${-sobrando} de População a mais nas tarefas do que pode trabalhar.` : `${sobrando} de ${trabalhadores(r)} de População sem tarefa.`}
      {#if deGuarda(r)}{deGuarda(r)} de guarda na Fortificação.{/if}
    </p>
    {#snippet tarefa(id, nome, rende, gasta)}
      <div class="tarefa" role="group" aria-label={nome}>
        <p>
          <b>{nome}</b> <small>{rende}</small>
          {#if num(r.trabalho[id])}<small class={previa.feito[id] ? 'ok' : 'cheio'}>{previa.feito[id] ? `Rende ${previa.feito[id]}` : 'Não rende nada: falta matéria-prima ou o teste falhou'}</small>{/if}
        </p>
        <div class="linha campos">
          {#if gasta && num(r.trabalho[id])}
            <label>Gastar até <input class="campo" type="number" min="0" max="999" placeholder="tudo" title="Máximo de {gasta}" bind:value={r.limite[id]} /></label>
          {/if}
          <label>População <input class="campo" type="number" min="0" max="999" placeholder="0" bind:value={r.trabalho[id]} /></label>
        </div>
      </div>
    {/snippet}
    {#each tarefasDe(r) as [id, nome, rende, , , gasta] (id)}{@render tarefa(id, nome, rende(r), gasta)}{/each}
    {#each emObras(r) as c (c.id)}
      {@render tarefa(c.id, `Construir ${c.nome === 'Outra' ? c.nota || 'outra' : c.nome}`, `${num(c.obra)} de ${num(c.custo)}; gasta 1 de Materiais de Construção cada`)}
    {/each}
    {#if emObras(r).some((c) => num(r.trabalho[c.id]))}
      <label class="marcar"><input type="checkbox" bind:checked={r.engenharia} /> O teste com Engenharia desta semana deu certo</label>
    {/if}
    {#if temQueima}
      <label class="marcar"><input type="checkbox" bind:checked={r.queimar} /> Se faltar Madeira, queimar Combustível ou Biomassa (1 vale 5)</label>
    {/if}
  </section>

  <section class="cartao">
    <h2>Fim da semana</h2>
    <ul class="mudancas">
      {#each mudancas as [t, antes, fica]}<li>{t} <b>{antes} → <span class:cheio={fica < antes} class:ok={fica > antes}>{fica}</span></b></li>{/each}
    </ul>
    <p class={previa.faltou.length ? 'erro' : 'ok'} aria-live="polite">
      {previa.faltou.length ? `Vai faltar ${juntar(previa.faltou)}: ativa uma Crise, e a Moral cai 1.` : 'Dá para passar a semana sem Crise.'}
      {#if previa.morreu.length}Perde {juntar(previa.morreu)} por falta de água ou comida.{/if}
      {#if estocado(previa.r) > num(r.reservasMax)}As Reservas vão passar do teto: {estocado(previa.r)}/{num(r.reservasMax)}.{/if}
    </p>
    <div class="linha">
      <button type="button" class="principal" disabled={sobrando < 0} onclick={() => trocar(previa.r, 'semana')}>Passar a semana</button>
      {@render desfazer('semana')}
    </div>
  </section>

  <RefugioCrise {r} {enviar} mesa={campanha.nome} onaplicar={(...qual) => trocar(aplicarDesastre($state.snapshot(r), ...qual), 'crise')} />
  <div class="linha">{@render desfazer('crise')}</div>

  {#if r.notas}
    <section class="cartao">
      <h2>Notas só suas</h2>
      <p class="notas">{r.notas}</p>
    </section>
  {/if}
{:else}
  <form class="tudo" onsubmit={rid === 'novo' ? criar : (e) => e.preventDefault()}>
    <section class="cartao">
      <label>Nome do Refúgio <input class="campo" maxlength="80" required bind:value={r.nome} placeholder="Ex.: Vila do Açude" /></label>
      <label>Descrição <textarea class="campo" rows="2" maxlength="2000" bind:value={r.descricao} placeholder="Onde fica, quem vive lá, quem manda…"></textarea></label>
      <div class="grade">
        {@render numero('População', 'populacao')}
        {@render numero('Teto de População', 'populacaoMax')}
        {@render numero('Teto de Reservas', 'reservasMax')}
        {@render numero('Mobilidade', 'mobilidade')}
        {@render nivel('Moral', 'moral', MORAL)}
        {@render nivel('Defesa', 'defesa', DEFESA)}
        {@render nivel('Beligerância', 'beligerancia', BELIGERANCIA)}
        {@render nivel('Perigo da Região', 'perigo', ['', '', '', '', '', '', ''])}
      </div>
      <p class="fraco">
        Cerca de {num(r.populacao) * 10} pessoas; {trabalhadores(r)} de População podem trabalhar.{tetoPopulacao(r) > num(r.populacaoMax) ? ` Com os Dormitórios, o teto é ${tetoPopulacao(r)}.` : ''}
        Os jogadores não veem o Perigo nem as suas notas.
      </p>
      <label class="marcar"><input type="checkbox" bind:checked={r.visivel} /> Mostrar aos jogadores</label>
    </section>

    <section class="cartao">
      <h2>Reservas <span class:cheio={estocado(r) > num(r.reservasMax)}>{estocado(r)}/{num(r.reservasMax)}</span></h2>
      <p class="fraco">O que há guardado agora. A produção e o consumo entram sozinhos ao passar a semana.</p>
      {#each r.reservas as x (x.id)}
        <div class="reserva" role="group" aria-label={x.tipo}>
          <label>
            Recurso
            <select class="campo" bind:value={x.tipo}>{#each RECURSOS as t}<option>{t}</option>{/each}</select>
          </label>
          <label>Tem <input class="campo" type="number" min="0" max="999" bind:value={x.nivel} /></label>
          <button type="button" class="tirar" aria-label="Tirar {x.tipo}" title="Tirar" onclick={() => tirar('reservas', x)}>×</button>
          {#if COM_TIPO.includes(x.tipo)}
            <label class="tipo">Quais? <input class="campo" maxlength="80" bind:value={x.detalhe} placeholder={x.tipo === 'Animais' ? 'Ex.: ovelhas' : 'Ex.: milho'} /></label>
          {/if}
          {#if x.tipo === 'Animais'}
            <label class="tipo">Porte <select class="campo" bind:value={() => num(x.porte), (v) => (x.porte = v)}>{#each PORTES as [n], i}<option value={i}>{n}</option>{/each}</select></label>
          {/if}
        </div>
      {/each}
      <div class="linha"><button type="button" class="secundario" onclick={() => r.reservas.push(novaReserva())}>+ Recurso</button></div>
    </section>

    <section class="cartao">
      <h2>Região e clima</h2>
      <div class="grade">
        {@render numero('Recursos Naturais', 'naturais')}
        {@render numero('Rende a menos', 'queda')}
        <label>
          Madeira por População
          <select class="campo" bind:value={r.lenha}>
            <option value={1}>1 · clima normal</option><option value={2}>2 · frio</option><option value={3}>3 · muito frio</option>
          </select>
        </label>
      </div>
      <p class="fraco">"Rende a menos" é a queda no plantio, na caça e na madeira por causa do inverno ou de uma fonte limitada.</p>
      <fieldset>
        <legend>A Região tem fartura de</legend>
        {#each NATURAIS as t}<label class="marcar"><input type="checkbox" value={t} bind:group={r.fartura} /> {t}</label>{/each}
      </fieldset>
      <label class="marcar"><input type="checkbox" bind:checked={r.capim} /> Os animais têm capim</label>
    </section>

    <section class="cartao">
      <h2>Construções</h2>
      {#each r.construcoes as c (c.id)}
        <div class="obra" role="group" aria-label={c.nome}>
          <div class="grade">
            <label>
              Construção
              <select class="campo" bind:value={() => c.nome, (v) => mudarObra(c, 'nome', v)}>{#each CONSTRUCOES as [n]}<option>{n}</option>{/each}</select>
            </label>
            {#if dados(c)[2]}
              <label>{dados(c)[2]} <input class="campo" type="number" min="1" max="999" bind:value={() => c.nivel, (v) => mudarObra(c, 'nivel', v)} /></label>
            {/if}
            {#if c.nome === 'Reservas Expandidas'}
              <label>Recurso <select class="campo" bind:value={c.recurso}>{#each RECURSOS as t}<option>{t}</option>{/each}</select></label>
            {/if}
            <label>Obra feita <input class="campo" type="number" min="0" max="999" bind:value={c.obra} /></label>
            <label>Obra total <input class="campo" type="number" min="0" max="999" bind:value={c.custo} /></label>
          </div>
          <label>Detalhe <input class="campo" maxlength="120" bind:value={c.nota} placeholder={c.nome === 'Outra' ? 'Nome e o que faz' : 'Opcional'} /></label>
          <div class="linha pe">
            <p class={pronta(c) ? 'ok' : 'fraco'}>{pronta(c) ? 'Pronta.' : 'Em obras: ainda não vale.'} {dados(c)[1]}</p>
            {#if !pronta(c)}<button type="button" class="secundario" onclick={() => (c.obra = num(c.custo))}>Já está pronta</button>{/if}
            <button type="button" class="perigo" onclick={() => tirar('construcoes', c)}>Tirar</button>
          </div>
        </div>
      {:else}
        <p class="fraco">Nenhuma ainda.</p>
      {/each}
      <div class="linha"><button type="button" class="secundario" onclick={() => r.construcoes.push(novaConstrucao())}>+ Construção</button></div>
      <p class="fraco">Cada ponto de obra pede uma semana com 1 de População, 1 de Materiais de Construção e um teste com Engenharia. De Madeira são 10 pontos; de Minerais, 20 (pág. 104).</p>
    </section>

    <section class="cartao">
      <label>Notas só suas <textarea class="campo" rows="4" maxlength="10000" bind:value={r.notas}></textarea></label>
    </section>
    <div class="linha">
      {#if rid === 'novo'}<button class="principal" disabled={salvando}>{salvando ? 'Criando…' : 'Criar Refúgio'}</button>
      {:else}<button type="button" class="perigo" onclick={apagar}>Apagar Refúgio</button>{/if}
    </div>
  </form>
{/if}

<style>
  .topo {
    justify-content: space-between;
  }
  .tudo,
  section {
    min-width: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
  .campo {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
  }
  .grade {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: 10px;
    align-items: end;
  }
  .reserva {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) 32px;
    gap: 8px;
    align-items: end;
  }
  .tipo {
    grid-column: 1 / -1;
  }
  .tarefa {
    padding-top: 10px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
    align-items: end;
    border-top: 1px solid var(--borda);
  }
  .tarefa p {
    flex: 1 1 170px;
    margin: 0;
  }
  .tarefa small {
    display: block;
  }
  .tarefa small.ok {
    color: #8fc79a;
  }
  .campos {
    flex-wrap: nowrap;
  }
  .tarefa label {
    flex: 0 0 84px;
  }
  .mudancas {
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 6px 18px;
    list-style: none;
  }
  .notas {
    margin: 0;
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    border: 0;
  }
  legend {
    padding: 0 0 6px;
    font-size: 0.9rem;
    color: var(--apagado);
  }
  small {
    color: var(--apagado);
    font-size: 0.78rem;
  }
  .cheio {
    color: var(--perigo);
  }
  .tirar {
    height: 38px;
    padding: 0;
    background: none;
    border: 0;
    color: var(--apagado);
    font-size: 1.2rem;
  }
  .tirar:hover {
    color: var(--perigo);
  }
  .obra {
    padding-top: 12px;
    display: grid;
    gap: 10px;
    border-top: 1px solid var(--borda);
  }
  .pe {
    align-items: center;
  }
  .pe p {
    flex: 1 1 200px;
  }
  .avisos {
    margin: 0;
    padding-left: 34px;
    border-color: var(--perigo);
    list-style: disc;
    font-size: 0.9rem;
  }
  .marcar.marcar {
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 0.9rem;
    text-transform: none;
    letter-spacing: 0;
    color: var(--texto);
  }
</style>
