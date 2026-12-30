<script>
  import * as banco from './banco.js'
  import { tela } from './tela.svelte.js'

  // Bloco de notas da campanha: cada pessoa da mesa tem o seu, e só ela vê (o banco garante).
  let { campanha, usuario } = $props()

  const cid = campanha.id // ao sair da aba, a campanha pode já ter mudado
  let texto = $state(null)
  let original = $state('') // o que o banco tem
  let estado = $state('') // '' | 'salvando' | erro
  const mudou = $derived(texto !== null && texto !== original)

  banco.minhaAnotacao(campanha.id).then(
    (t) => (texto = original = t),
    (e) => (estado = banco.traduzir(e))
  )

  async function salvar() {
    const agora = texto
    estado = 'salvando'
    try {
      await banco.salvarAnotacao(campanha.id, usuario.id, agora)
      original = agora // o que for digitado durante o envio continua pendente e salva em seguida
      estado = ''
    } catch (e) {
      estado = banco.traduzir(e)
    }
  }
  // salva sozinho um pouco depois de parar de digitar; ao sair da aba, salva o que faltar
  let espera
  $effect(() => {
    if (!mudou || estado === 'salvando') return
    clearTimeout(espera)
    espera = setTimeout(salvar, 800)
  })
  $effect(() => () => {
    clearTimeout(espera)
    if (texto !== null && texto !== original) banco.salvarAnotacao(cid, usuario.id, texto).catch(console.error)
  })
</script>

<svelte:window onbeforeunload={(e) => mudou && e.preventDefault()} />

<section class="cartao">
  <div class="cabeca">
    <h2>Minhas anotações</h2>
    <small class:erro={estado && estado !== 'salvando'}>
      {#if texto === null}{estado || 'Carregando…'}
      {:else if estado === 'salvando'}Salvando…
      {:else if estado}{estado}
      {:else if mudou}Salvando em instantes…
      {:else}{tela.esperando ? 'Guardado neste navegador' : '✓ Salvo'}{/if}
    </small>
  </div>
  <p class="fraco">Só você vê o que escrever aqui. Cada pessoa da mesa tem as próprias anotações desta campanha.</p>
  {#if texto !== null}
    <textarea
      class="campo"
      rows="18"
      maxlength="50000"
      bind:value={texto}
      placeholder="Pistas, nomes, lugares, o que o grupo combinou…"
      aria-label="Minhas anotações da campanha"
    ></textarea>
  {/if}
</section>

<style>
  .cabeca {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .cabeca h2 {
    margin: 0;
  }
  small {
    color: var(--apagado);
  }
  small.erro {
    color: var(--perigo);
  }
  textarea {
    resize: vertical;
    min-height: 240px;
    line-height: 1.5;
  }
</style>
