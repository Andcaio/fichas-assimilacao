<script>
  import { onDestroy } from 'svelte'
  import { confirmar } from './aviso.svelte.js'
  import Painel from './Painel.svelte'
  import { novaFicha, atualizar, encerrarCriacao, gastarLiberacao } from './regras.js'
  import * as banco from './banco.js'
  import { tela } from './tela.svelte.js'

  // Ficha de um NPC (personagem do Assimilador): a mesma ficha dos Infectados (pág. 222),
  // guardada na campanha e visível só para o Assimilador. id = 'novo' ou o id salvo
  // enviar(personagem) devolve a função que manda a rolagem ao chat da campanha
  const { campanha, id: rota, enviar = null } = $props()
  const id = rota // ao sair, a rota já mudou, e o último salvamento ainda precisa dele
  const cid = campanha.id
  const voltar = `#/campanhas/${campanha.id}/npcs`

  let f = $state(null)
  let original = $state('')
  let editando = $state(false)
  let erro = $state('')
  let salvando = $state(false)

  if (id === 'novo') {
    f = { ...novaFicha(), escrita: false, nova: false } // criação normal (7 de Experiência) até o 1º Salvar
    editando = true
    original = JSON.stringify(f)
  } else {
    banco.abrirMaterial('npcs', cid, id).then(
      (dados) => {
        f = dados ? atualizar(dados) : false
        original = JSON.stringify(f)
      },
      (e) => (erro = banco.traduzir(e))
    )
  }
  const mudou = $derived(f && JSON.stringify(f) !== original)
  // como na ficha dos Infectados: Editar guarda uma cópia para o Cancelar; fora da edição
  // (dano, pontos, rolagens) cada mudança salva sozinha
  let copia = null
  function editar() {
    clearTimeout(espera)
    copia = JSON.stringify(f)
    if (mudou) salvar() // o último clique antes do Editar ainda não tinha ido
    editando = true
  }
  async function cancelar() {
    if (mudou && !(await confirmar('Descartar alterações?', 'O que você mudou desde que clicou em Editar será perdido.', { sim: 'Descartar', nao: 'Continuar editando', perigo: true }))) return
    f = JSON.parse(copia)
    editando = false
  }
  let espera
  const agora = $derived(JSON.stringify(f)) // muda a cada mudança; "mudou" só vira uma vez
  $effect(() => {
    if (agora !== original && f && !editando && id !== 'novo') guardar()
  })
  function guardar() {
    clearTimeout(espera)
    espera = setTimeout(() => (salvando ? guardar() : salvar()), 800)
  }
  // saiu da tela com um clique por salvar: salva já. Edição aberta sem Salvar continua descartada
  onDestroy(() => {
    clearTimeout(espera)
    if (mudou && !editando && id !== 'novo') salvar()
  })

  async function salvar() {
    const editava = editando // o salvamento automático não fecha uma edição aberta depois dele
    gastarLiberacao(f)
    if (f.criacao) encerrarCriacao(f)
    salvando = true
    erro = ''
    try {
      const novoId = id === 'novo' ? crypto.randomUUID() : id
      const dados = $state.snapshot(f)
      await banco.salvarMaterial('npcs', cid, novoId, dados)
      original = JSON.stringify(dados)
      if (editava) {
        editando = false
        copia = null
      }
      if (id === 'novo') location.hash = `/campanhas/${campanha.id}/npcs/${novoId}`
    } catch (falha) {
      erro = banco.traduzir(falha)
    } finally {
      salvando = false
    }
  }
  async function apagar() {
    if (!(await confirmar('Apagar o NPC?', `"${f.nome || 'Sem nome'}" será apagado. Não dá para desfazer.`, { sim: 'Apagar', perigo: true }))) return
    clearTimeout(espera)
    try {
      if (id !== 'novo') await banco.apagarMaterial('npcs', id)
      original = JSON.stringify(f) // nada mais a salvar
      location.hash = voltar.slice(1)
    } catch (falha) {
      erro = banco.traduzir(falha)
    }
  }
</script>

<svelte:window onbeforeunload={(e) => mudou && e.preventDefault()} />

<nav class="barra">
  <a class="ir campanha" href={voltar}><span class="seta" aria-hidden="true">←</span> NPCs de {campanha.nome}</a>
  {#if f}
    <span class="acoes botoes">
      {#if editando}
        {#if mudou}<small>Alterações não salvas</small>{/if}
        {#if id !== 'novo'}<button class="secundario" onclick={cancelar}>Cancelar</button>{/if}
        <button class="principal" onclick={salvar} disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar'}</button>
      {:else}
        <small>{salvando ? 'Salvando…' : erro ? 'Não salvo ainda' : mudou ? 'Salvando em instantes…' : tela.esperando ? 'Guardado neste navegador' : '✓ Salvo · só você vê'}</small>
        <button class="secundario" onclick={editar} disabled={salvando}>Editar</button>
      {/if}
      <button class="perigo" onclick={apagar}>Apagar</button>
    </span>
  {/if}
</nav>
{#if erro}<p class="pagina erro" role="alert">{erro}</p>{/if}

{#if f === null}
  <p class="pagina fraco">{erro ? '' : 'Carregando…'}</p>
{:else if f === false}
  <p class="pagina fraco">Esse NPC não existe mais.</p>
{:else}
  {#if editando}
    <div class="livre">
      <label><input type="checkbox" bind:checked={f.livre} /> Edição livre</label>
      <small>Sem limite de Experiência, requisito ou Assimilação. Vale só para este NPC.</small>
      {#if f.livre && f.assimilar}
        <button class="secundario" onclick={() => (f.assimilar = false)}>Dispensar o Teste de Assimilação pendente</button>
      {/if}
    </div>
  {/if}
  <Painel bind:ficha={f} mestre {editando} onenviar={enviar ? enviar(f.nome || 'NPC') : null} mesa={campanha.nome} />
{/if}

<style>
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
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
  small {
    color: var(--destaque);
  }
  .livre {
    max-width: 1240px;
    margin: 0 auto;
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    align-items: center;
    padding: 0 16px 12px;
    color: #ece6df;
    color-scheme: dark;
  }
  .livre label {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .livre small {
    color: var(--apagado);
  }
</style>
