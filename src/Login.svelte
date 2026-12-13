<script>
  import { entrar, cadastrar, traduzir } from './banco.js'

  // motivo = aviso de por que a conta saiu sozinha; onentrou = avisa o App que o login deu certo
  let { motivo = '', onentrou = () => {} } = $props()

  let modo = $state('entrar') // 'entrar' | 'criar'
  let email = $state('')
  let senha = $state('')
  let confirmar = $state('')
  let erro = $state('')
  let aviso = $state('')
  let enviando = $state(false)

  async function enviar(e) {
    e.preventDefault()
    erro = aviso = ''
    if (modo === 'criar' && senha !== confirmar) return (erro = 'As senhas não são iguais.')
    enviando = true
    try {
      if (modo === 'entrar') {
        await entrar(email.trim(), senha)
        onentrou()
      } else {
        const { session } = await cadastrar(email.trim(), senha)
        // com confirmação de e-mail ligada no Supabase, a conta só entra depois do link
        if (!session) aviso = `Enviamos um link de confirmação para ${email.trim()}. Abra o e-mail e depois entre aqui.`
        else onentrou()
      }
    } catch (falha) {
      erro = traduzir(falha)
    } finally {
      enviando = false
    }
  }

  function trocar(novo) {
    modo = novo
    erro = aviso = ''
  }
</script>

<main>
  <h1>Fichas — Assimilação RPG</h1>
  <p class="intro">Cada conta vê só as próprias fichas.</p>
  {#if motivo}<p class="aviso saiu" role="status">{motivo}</p>{/if}

  <div class="abas" role="tablist">
    <button role="tab" aria-selected={modo === 'entrar'} onclick={() => trocar('entrar')}>Entrar</button>
    <button role="tab" aria-selected={modo === 'criar'} onclick={() => trocar('criar')}>Criar conta</button>
  </div>

  <form onsubmit={enviar}>
    <label>
      E-mail
      <input class="campo" type="email" autocomplete="email" required bind:value={email} />
    </label>
    <label>
      Senha
      <input
        class="campo"
        type="password"
        minlength="6"
        autocomplete={modo === 'entrar' ? 'current-password' : 'new-password'}
        required
        bind:value={senha}
      />
    </label>
    {#if modo === 'criar'}
      <label>
        Confirmar senha
        <input class="campo" type="password" minlength="6" autocomplete="new-password" required bind:value={confirmar} />
      </label>
    {/if}
    {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
    {#if aviso}<p class="aviso" role="status">{aviso}</p>{/if}
    <button class="enviar" disabled={enviando}>
      {enviando ? 'Aguarde…' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
    </button>
  </form>
</main>

<style>
  /* mesmo visual escuro das telas da ficha */
  main {
    max-width: 380px;
    box-sizing: border-box;
    margin: 48px auto;
    background: var(--cartao);
    border: 1px solid var(--borda);
    border-radius: 10px;
    padding: 24px 28px;
    color: var(--texto);
    color-scheme: dark;
  }
  h1 {
    font-size: 1.6rem;
    color: var(--destaque);
  }
  .intro {
    margin: 4px 0 18px;
    color: var(--apagado);
    font-size: 0.9rem;
  }
  .abas {
    display: flex;
    gap: 18px;
    border-bottom: 1px solid var(--borda);
    margin-bottom: 16px;
  }
  .abas button {
    background: none;
    border: 0;
    border-bottom: 2px solid transparent;
    padding: 6px 0;
    color: var(--apagado);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-size: 0.8rem;
  }
  .abas button[aria-selected='true'] {
    color: var(--destaque);
    border-bottom-color: var(--destaque);
  }
  form {
    display: grid;
    gap: 12px;
  }
  label {
    display: grid;
    gap: 3px;
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--apagado);
  }
  .campo {
    background: var(--fundo);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: 4px;
    padding: 7px 9px;
    font: inherit;
    font-size: 0.95rem;
    text-transform: none;
    letter-spacing: 0;
  }
  .campo:focus {
    outline: 2px solid var(--destaque);
    outline-offset: -1px;
  }
  .erro {
    margin: 0;
    color: var(--perigo);
    font-size: 0.88rem;
  }
  .aviso {
    margin: 0;
    color: #8fc79a;
    font-size: 0.88rem;
  }
  .saiu {
    margin: -8px 0 16px;
    color: var(--destaque);
  }
  .enviar {
    margin-top: 4px;
    background: var(--vermelho);
    color: #fff;
    border: 0;
    border-radius: 4px;
    padding: 9px 18px;
    font-weight: 600;
  }
  .enviar:disabled {
    opacity: 0.6;
  }
</style>
