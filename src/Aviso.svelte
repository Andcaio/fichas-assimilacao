<script>
  import { avisos, responder, fecharTodos } from './aviso.svelte.js'

  // janela dos pop-ups (confirmar e avisar, em aviso.svelte.js); fica uma só, no App
  const atual = $derived(avisos.fila[0])
  let janela = $state()
  let escrito = $state('')
  let campo = $state()
  let botaoNao = $state()
  let botaoSim = $state()
  const liberado = $derived(!atual?.digitar || escrito.trim().toUpperCase() === atual.digitar)

  $effect(() => {
    if (!atual) return janela.close() // devolve o foco para quem abriu
    escrito = ''
    if (!janela.open) janela.showModal()
    // no que apaga coisas, o Enter cai no Cancelar
    ;(campo ?? (atual.perigo ? botaoNao : botaoSim))?.focus()
  })
</script>

<svelte:window onhashchange={fecharTodos} />

<!-- Esc cancela -->
<dialog
  bind:this={janela}
  role="alertdialog"
  aria-labelledby="aviso-titulo"
  aria-describedby="aviso-texto"
  oncancel={(e) => (e.preventDefault(), responder(false))}
  onclose={() => !janela.open && atual && responder(false)}
>
  {#if atual}
    <form class="botoes" onsubmit={(e) => (e.preventDefault(), liberado && responder(true))}>
      <h2 id="aviso-titulo" class:perigoso={atual.perigo}>{atual.titulo}</h2>
      <p id="aviso-texto">{atual.texto}</p>
      {#if atual.digitar}
        <label>
          Para confirmar, digite {atual.digitar}
          <input bind:this={campo} bind:value={escrito} autocomplete="off" autocapitalize="characters" />
        </label>
      {/if}
      <div>
        {#if atual.nao}<button bind:this={botaoNao} type="button" class="secundario" onclick={() => responder(false)}>{atual.nao}</button>{/if}
        <button bind:this={botaoSim} class={atual.perigo ? 'perigo' : 'principal'} disabled={!liberado}>{atual.sim}</button>
      </div>
    </form>
  {/if}
</dialog>

<style>
  dialog {
    box-sizing: border-box;
    width: min(420px, calc(100vw - 32px));
    padding: 22px 24px;
    background: var(--cartao);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-top: 3px solid var(--roxo);
    border-radius: 6px;
    box-shadow: 0 18px 60px #000c;
  }
  dialog:has(.perigoso) {
    border-top-color: var(--perigo);
  }
  dialog::backdrop {
    background: #000a;
  }
  form {
    display: grid;
    gap: 12px;
  }
  h2 {
    font-size: 1.5rem;
    color: var(--destaque);
  }
  .perigoso {
    color: var(--perigo);
  }
  p {
    margin: 0;
    color: var(--texto-2);
    line-height: 1.45;
    overflow-wrap: anywhere;
  }
  label {
    display: grid;
    gap: 4px;
    font-size: 0.88rem;
    color: var(--texto-2);
  }
  input {
    padding: 7px 10px;
    background: var(--fundo);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: 4px;
    font: inherit;
  }
  input:focus {
    outline: 2px solid var(--destaque);
    outline-offset: -1px;
  }
  div {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 6px;
  }
  .botoes .perigo:not(:disabled) {
    background: var(--perigo);
    color: #1a0d0a;
  }
</style>
