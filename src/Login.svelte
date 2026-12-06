<script>
  import { entrar, cadastrar } from './banco.js'

  let modo = $state('entrar') // 'entrar' | 'criar'
  let email = $state('')
  let senha = $state('')
  let confirmar = $state('')
  let erro = $state('')
  let aviso = $state('')
  let enviando = $state(false)

  // mensagens do Supabase Auth em português
  const ERROS = [
    [/invalid login credentials/i, 'E-mail ou senha incorretos.'],
    [/email not confirmed/i, 'Confirme o seu e-mail pelo link que enviamos antes de entrar.'],
    [/already registered|already exists/i, 'Já existe uma conta com esse e-mail. Use Entrar.'],
    [/at least 6|weak password/i, 'A senha precisa ter pelo menos 6 caracteres.'],
    [/rate limit/i, 'Muitas tentativas seguidas. Espere um pouco e tente de novo.'],
    [/invalid.*email|email.*invalid/i, 'Esse e-mail não parece válido.'],
    [/fetch|network/i, 'Sem conexão com o servidor. Confira a internet.']
  ]
  const traduzir = (e) => ERROS.find(([re]) => re.test(e?.message ?? ''))?.[1] ?? e?.message ?? 'Algo deu errado.'

  async function enviar(e) {
    e.preventDefault()
    erro = aviso = ''
    if (modo === 'criar' && senha !== confirmar) return (erro = 'As senhas não são iguais.')
    enviando = true
    try {
      if (modo === 'entrar') await entrar(email.trim(), senha)
      else {
        const { session } = await cadastrar(email.trim(), senha)
        // com confirmação de e-mail ligada no Supabase, a conta só entra depois do link
        if (!session) aviso = `Enviamos um link de confirmação para ${email.trim()}. Abra o e-mail e depois entre aqui.`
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
    background: #262322;
    border: 1px solid #3a3532;
    border-radius: 10px;
    padding: 24px 28px;
    color: #ece6df;
    color-scheme: dark;
  }
  h1 {
    font-size: 1.6rem;
    color: #d9a066;
  }
  .intro {
    margin: 4px 0 18px;
    color: #9a8f85;
    font-size: 0.9rem;
  }
  .abas {
    display: flex;
    gap: 18px;
    border-bottom: 1px solid #3a3532;
    margin-bottom: 16px;
  }
  .abas button {
    background: none;
    border: 0;
    border-bottom: 2px solid transparent;
    padding: 6px 0;
    color: #9a8f85;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-size: 0.8rem;
  }
  .abas button[aria-selected='true'] {
    color: #d9a066;
    border-bottom-color: #d9a066;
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
    color: #9a8f85;
  }
  .campo {
    background: #1b1918;
    color: #ece6df;
    border: 1px solid #3a3532;
    border-radius: 4px;
    padding: 7px 9px;
    font: inherit;
    font-size: 0.95rem;
    text-transform: none;
    letter-spacing: 0;
  }
  .campo:focus {
    outline: 2px solid #d9a066;
    outline-offset: -1px;
  }
  .erro {
    margin: 0;
    color: #e05d52;
    font-size: 0.88rem;
  }
  .aviso {
    margin: 0;
    color: #8fc79a;
    font-size: 0.88rem;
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
