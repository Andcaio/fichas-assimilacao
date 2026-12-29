<script>
  import { tick } from 'svelte'
  import { confirmar } from './aviso.svelte.js'
  import { INSTINTOS, QUALIDADES, ESCASSEZ, LUGARES, ARTEFATOS, novoArtefato, novoItem, espacosUsados, capacidade, pressoesParaCair, desgastar, mudarQualidade, oficina, efeitosContados, usarEfeito } from './regras.js'

  // Equipamentos (págs. 94 e 95): nome, Qualidade, Escassez, onde está e quantos espaços ocupa.
  // onrolar(instinto) prepara a rolagem com Manufaturas; sem ele (editando), não aparece.
  // Muda durante o jogo, então não depende do Editar. travado = só leitura (Infectado perdido)
  let { ficha = $bindable(), travado = false, onrolar = null } = $props()
  let aberto = $state('') // id do item com os campos à mostra

  function adicionar(onde) {
    const item = novoItem('', { onde })
    ficha.itens.push(item)
    aberto = item.id
  }
  let lista = $state(false) // lista de Artefatos aberta
  function pegarArtefato(a) {
    const item = novoArtefato(a)
    ficha.itens.push(item)
    lista = false
    tick().then(() => document.getElementById('item-' + item.id)?.scrollIntoView({ block: 'center' }))
  }
  async function tirar(item) {
    if (item.nome.trim() && !(await confirmar('Tirar do inventário?', `"${item.nome}" sai da ficha.`, { sim: 'Tirar', perigo: true }))) return
    ficha.itens = ficha.itens.filter((x) => x.id !== item.id)
  }
  let arrastando = $state('') // id do item
  let alvo = $state('') // lugar debaixo do mouse
  const levar = (id, onde) => {
    const item = ficha.itens.find((x) => x.id === id)
    if (item) item.onde = onde
  }
  const soltou = () => (arrastando = alvo = '')

  // com o dedo, arrasta-se pelo ⇄: o resto do cartão continua rolando a página. Um toque simples nele só troca o lugar
  let dedo = $state(null) // { id, x, y, x0, y0, dy }; y0 e dy contam a rolagem da página
  let arrastou = false // o toque que terminou foi um arrasto: ignora o clique que vem depois dele
  function pegar(e, id) {
    if (e.button) return
    e.currentTarget.setPointerCapture(e.pointerId)
    arrastou = false
    dedo = { id, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY + scrollY, dy: 0 }
  }
  function mexer(e) {
    if (!dedo) return
    dedo.x = e.clientX
    dedo.y = e.clientY
    if (!arrastou) {
      if (Math.hypot(dedo.x - dedo.x0, dedo.y + scrollY - dedo.y0) < 8) return
      arrastou = true
      arrastando = dedo.id
      requestAnimationFrame(rolarNaBorda)
    }
    seguir()
  }
  function seguir() {
    dedo.dy = dedo.y + scrollY - dedo.y0
    alvo = document.elementsFromPoint(dedo.x, dedo.y).find((el) => el.dataset.lugar)?.dataset.lugar ?? ''
  }
  // dedo perto do topo ou do pé da tela: a página anda, para alcançar o outro lugar
  function rolarNaBorda() {
    if (!dedo) return
    const passo = dedo.y < 80 ? -8 : dedo.y > innerHeight - 80 ? 8 : 0
    if (passo) {
      scrollBy({ top: passo, behavior: 'instant' })
      seguir()
    }
    requestAnimationFrame(rolarNaBorda)
  }
  function largar(e) {
    if (e.type === 'pointerup' && arrastou && dedo && alvo) levar(dedo.id, alvo)
    dedo = null
    soltou()
  }
  // uma tentativa por sessão, dando certo ou não (pág. 95); "Nova sessão" libera
  function tentar(item, nivel) {
    mudarQualidade(item, nivel)
    ficha.reparou = true
  }
  const VOLTA = { dia: 'no repouso', cena: 'no fim da cena', sessão: 'na nova sessão' }
  const focar = (campo) => campo.value || campo.focus() // item novo: já começa a digitar
</script>

{#each LUGARES as [onde, titulo, , dica]}
  {@const espacos = capacidade(ficha, onde)}
  {@const usados = espacosUsados(ficha, onde)}
  {@const outro = LUGARES.find(([k]) => k !== onde)}
  <section
    aria-label={titulo}
    data-lugar={onde}
    class:alvo={alvo === onde && ficha.itens.find((x) => x.id === arrastando)?.onde !== onde}
    ondragover={(e) => arrastando && (e.preventDefault(), (alvo = onde))}
    ondragleave={(e) => !e.currentTarget.contains(e.relatedTarget) && (alvo = '')}
    ondrop={(e) => arrastando && (e.preventDefault(), levar(arrastando, onde), soltou())}
  >
    <h4>{titulo} <span class:cheio={usados > espacos}>{usados}/{espacos}</span> <small>{dica}</small></h4>
    <div class="carga" aria-hidden="true">
      {#each { length: Math.max(espacos, usados) }, n}<i class:usado={n < usados} class:excesso={n >= espacos}></i>{/each}
    </div>
    {#if usados > espacos}<p class="cheio">Passou do espaço (pág. 94).</p>{/if}
    <ul>
      {#each ficha.itens.filter((x) => x.onde === onde) as item (item.id)}
        <li
          id="item-{item.id}"
          class:quebrado={!item.qualidade}
          class:arrastando={arrastando === item.id}
          draggable={!travado && aberto !== item.id}
          style:translate={dedo?.id === item.id && arrastando ? `0 ${dedo.dy}px` : null}
          ondragstart={(e) => dedo ? e.preventDefault() : (e.dataTransfer.setData('text/plain', item.nome), (e.dataTransfer.effectAllowed = 'move'), (arrastando = item.id))}
          ondragend={soltou}
        >
          {#if !travado}
            <button
              class="mover"
              title="Pôr {outro[1].toLowerCase()}"
              aria-label="Pôr {item.nome.trim() || 'item sem nome'} {outro[1].toLowerCase()}"
              onpointerdown={(e) => pegar(e, item.id)}
              onpointermove={mexer}
              onpointerup={largar}
              onpointercancel={largar}
              onclick={(e) => (arrastou && e.detail) || levar(item.id, outro[0])}
            >⇄</button>
          {/if}
          <button class="resumo" aria-expanded={aberto === item.id} onclick={() => (aberto = aberto === item.id ? '' : item.id)}>
            <b>{item.nome.trim() || 'Item sem nome'}</b>
            <small>
              {QUALIDADES[item.qualidade]} ({item.qualidade}) · {ESCASSEZ[item.escassez]} ({item.escassez}){item.desgaste ? ` · desgaste ${item.desgaste}/${pressoesParaCair(item)}` : ''}{item.espacos !== 1 ? ` · ${item.espacos} espaços` : ''}{#if item.usos != null}{' · '}<span class:cheio={!item.usos}>{item.usos ? `${item.usos} uso${item.usos > 1 ? 's' : ''}` : 'sem usos'}</span>{/if}
            </small>
            {#if item.nota}<small class="nota">{item.nota}</small>{/if}
          </button>
          {#if !travado && efeitosContados(item).length}
            <div class="linha efeitos">
              {#each efeitosContados(item) as e}
                {@const nome = e.nome === 'Qualidade' ? '+1 Sucesso' : e.nome}
                <span>
                  <button class="instinto" disabled={!e.pode} onclick={() => usarEfeito(item, e.nome)}>
                    {#if !e.pode}{nome} <small>volta {VOLTA[e.periodo]}</small>
                    {:else}Usar {nome} <small>{e.usou < e.vezes ? `${e.vezes - e.usou} de ${e.vezes} por ${e.periodo}` : 'de novo'}{#if e.custa}<b class="cheio">{' · −1 Qualidade'}</b>{/if}</small>{/if}
                  </button>
                  {#if e.volta}<button class="instinto" title="Para corrigir um clique errado" aria-label="Devolver 1 uso de {nome}" onclick={() => item.gastos[e.nome]--}>↶</button>{/if}
                </span>
              {/each}
            </div>
          {/if}
          {#if aberto === item.id && !travado}
            <div class="campos">
              <label class="largo">Nome <input class="campo" maxlength="80" bind:value={item.nome} use:focar /></label>
              <label>
                Qualidade
                <select class="campo" bind:value={() => item.qualidade, (v) => mudarQualidade(item, v)}>
                  {#each QUALIDADES as q, n}<option value={n}>{n} · {q}</option>{/each}
                </select>
              </label>
              <label>
                Escassez
                <select class="campo" bind:value={item.escassez}>
                  {#each ESCASSEZ as e, n}<option value={n}>{n} · {e}</option>{/each}
                </select>
              </label>
              <label>
                Onde está
                <select class="campo" bind:value={item.onde}>
                  {#each LUGARES as [k, t]}<option value={k}>{t}</option>{/each}
                </select>
              </label>
              <label>
                Ocupa
                <select class="campo" bind:value={item.espacos}>
                  <option value={0}>Nada (pequeno ou Discreto)</option>
                  <option value={1}>1 espaço</option>
                  <option value={2}>2 espaços (Pesado)</option>
                </select>
              </label>
              <label>
                Usos que restam
                <input
                  class="campo"
                  type="number"
                  min="0"
                  max="99"
                  placeholder="não conta"
                  bind:value={() => item.usos ?? null, (v) => (item.usos = v == null ? null : Math.min(99, Math.max(0, Math.floor(v))))}
                />
              </label>
              <label class="largo">Observação <input class="campo" maxlength="1000" bind:value={item.nota} placeholder="Munição, efeito do Artefato…" /></label>
              <div class="largo linha botoes">
                {#if item.usos != null}<button class="principal" disabled={!item.usos || !item.qualidade} onclick={() => item.usos--}>{item.usos ? 'Usar 1' : 'Acabou'}</button>{/if}
                <button class="secundario" disabled={!item.qualidade} onclick={() => desgastar(item)}>+1 Pressão no item</button>
                {#if item.desgaste}<button class="secundario" title="Para corrigir um clique errado" onclick={() => item.desgaste--}>−1 (engano)</button>{/if}
                <button class="perigo" onclick={() => tirar(item)}>Tirar</button>
              </div>
              <small class="largo">
                {#if !item.qualidade}Quebrado: não pode mais ser usado.
                {:else}Com {pressoesParaCair(item) === 1 ? '1 Pressão investida' : `${pressoesParaCair(item)} Pressões investidas`} pelo Assimilador, cai um nível.{/if}
                {#if item.qualidade > 3}Dá +1 Sucesso num teste com o item, até {item.qualidade - 3}× por sessão.{/if}
                (pág. 95)
              </small>
              {#if oficina(item).length}
                <div class="largo oficina" role="group" aria-label="Oficina">
                  <b>Oficina</b>
                  {#if ficha.reparou}
                    <small>A tentativa desta sessão já foi usada. Ela volta em Nova sessão, na aba Saúde.</small>
                    <div class="linha botoes"><button class="secundario" onclick={() => (ficha.reparou = false)}>O Assimilador liberou outra</button></div>
                  {:else}
                    {#if onrolar}
                      <small id="rolar-{item.id}">Rolar Manufaturas ({ficha.praticas['Manufaturas']}d10) com qual Instinto?</small>
                      <div class="linha" role="group" aria-labelledby="rolar-{item.id}">
                        {#each INSTINTOS as i}
                          <button class="instinto" onclick={() => onrolar(i)}>{i} <small>{ficha.instintos[i]}d6</small></button>
                        {/each}
                      </div>
                    {/if}
                    <small>{onrolar ? 'Depois' : 'Role um teste com Manufaturas e'} marque o que conseguiu. Precisa de componentes, ferramentas e tempo; é uma tentativa por sessão.</small>
                    {#each oficina(item) as obra}
                      <button class="obra" onclick={() => tentar(item, obra.nivel)}>
                        <b>{obra.nome}{obra.nivel > item.qualidade ? `: ${QUALIDADES[item.qualidade]} → ${QUALIDADES[obra.nivel]}` : ''}</b>
                        <small>investindo {obra.custo}</small>
                      </button>
                    {/each}
                    <div class="linha botoes"><button class="secundario" onclick={() => (ficha.reparou = true)}>Não deu certo</button></div>
                  {/if}
                </div>
              {/if}
            </div>
          {/if}
        </li>
      {:else}
        <li class="vazio">Nada aqui.</li>
      {/each}
    </ul>
    {#if !travado}<button class="mais" onclick={() => adicionar(onde)}>+ Item</button>{/if}
  </section>
{/each}
{#if !travado}
  <details class="artefatos" bind:open={lista}>
    <summary>+ Artefato do livro <small>págs. 96 e 97</small></summary>
    <small>O Assimilador define até que Escassez vale. Clique para pôr na mochila.</small>
    <ul>
      {#each ARTEFATOS as a}
        <li>
          <button class="obra" onclick={() => pegarArtefato(a)}>
            <b>{a[0]}</b>
            <small>{ESCASSEZ[a[1]]} ({a[1]}){a[3]?.usos ? ` · ${a[3].usos} uso${a[3].usos > 1 ? 's' : ''}` : ''}</small>
            <small class="nota">{a[2]}</small>
          </button>
        </li>
      {/each}
    </ul>
  </details>
{/if}

<style>
  section {
    margin-bottom: 14px;
  }
  section.alvo {
    outline: 2px dashed var(--destaque);
    outline-offset: 4px;
    border-radius: 6px;
  }
  .carga {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 5px;
  }
  .carga i {
    width: 16px;
    height: 16px;
    border: 1px solid var(--borda);
    border-radius: 3px;
  }
  .carga .usado {
    background: var(--destaque);
    border-color: var(--destaque);
  }
  .carga .excesso {
    background: var(--perigo);
    border-color: var(--perigo);
  }
  h4 {
    font-size: 1.05rem;
    color: var(--destaque);
  }
  small {
    font-size: 0.78rem;
    color: var(--apagado);
  }
  h4 small {
    font-family: system-ui, sans-serif;
    font-weight: 400;
  }
  .cheio {
    color: var(--perigo);
  }
  p {
    margin: 4px 0 0;
    font-size: 0.82rem;
  }
  ul {
    list-style: none;
    margin: 6px 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  li {
    position: relative;
    min-width: 0;
    background: var(--cartao);
    border: 1px solid var(--borda);
    border-radius: 6px;
  }
  li[draggable='true'] .resumo {
    cursor: grab;
  }
  li.arrastando {
    z-index: 1;
    opacity: 0.6;
  }
  .mover {
    position: absolute;
    top: 6px;
    right: 6px;
    width: 40px;
    height: 40px;
    padding: 0;
    background: none;
    border: 0;
    color: var(--apagado);
    font-size: 1.1rem;
    touch-action: none; /* sem isto o navegador rola a página em vez de arrastar */
    user-select: none;
    -webkit-touch-callout: none;
  }
  .mover:hover {
    color: var(--destaque);
  }
  li.quebrado {
    border-color: var(--perigo);
  }
  li.quebrado b {
    text-decoration: line-through;
  }
  li.vazio {
    padding: 8px 12px;
    background: none;
    border-style: dashed;
    color: var(--apagado);
    font-size: 0.85rem;
  }
  .resumo {
    width: 100%;
    padding: 8px 52px 8px 12px;
    display: grid;
    gap: 2px;
    text-align: left;
    overflow-wrap: anywhere;
    background: none;
    border: 0;
    color: var(--texto);
  }
  .resumo:hover b {
    color: var(--destaque);
  }
  .nota {
    color: var(--texto-2);
  }
  .efeitos {
    padding: 0 12px 10px;
  }
  .efeitos button:disabled {
    opacity: 0.6;
    cursor: default;
  }
  .campos {
    padding: 4px 12px 12px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .campos label {
    min-width: 0;
    display: grid;
    gap: 3px;
    font-size: 0.78rem;
    color: var(--apagado);
  }
  .largo {
    grid-column: 1 / -1;
  }
  .campo {
    box-sizing: border-box;
    width: 100%;
    padding: 6px 8px;
    background: var(--fundo);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: 4px;
    font: inherit;
    font-size: 0.9rem;
  }
  .campo:focus {
    outline: 2px solid var(--destaque);
    outline-offset: -1px;
  }
  .oficina {
    display: grid;
    gap: 6px;
    padding-top: 10px;
    border-top: 1px solid var(--borda);
  }
  .artefatos {
    margin-bottom: 14px;
  }
  summary {
    padding: 8px;
    cursor: pointer;
    color: var(--destaque);
  }
  .artefatos li {
    border: 0;
  }
  .obra {
    width: 100%;
    padding: 8px 12px;
    display: grid;
    gap: 2px;
    text-align: left;
    background: none;
    border: 1px solid var(--borda);
    border-radius: 6px;
    color: var(--texto);
  }
  .instinto {
    min-height: 36px;
    padding: 4px 10px;
    background: none;
    border: 1px solid var(--borda);
    border-radius: 6px;
    color: var(--texto);
    font-size: 0.88rem;
  }
  .instinto:hover,
  .obra:hover {
    border-color: var(--destaque);
  }
  .linha {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .mais {
    width: 100%;
    padding: 7px;
    background: none;
    border: 1px dashed var(--borda);
    border-radius: 6px;
    color: var(--destaque);
  }
  .mais:hover {
    border-color: var(--destaque);
  }
</style>
