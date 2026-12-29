<script>
  import { confirmar as perguntar } from './aviso.svelte.js'
  import { nomeDe, mudarNome, mudarSenha, excluirConta, traduzir } from './banco.js'

  // chave = onde ficam as fichas desta conta neste navegador (some junto com a conta)
  let { usuario, onsair, chave } = $props()

  let nome = $state(nomeDe(usuario))
  let senha = $state('')
  let confirmar = $state('')
  // mensagem de cada cartão: { ok } ou { erro }
  let msgNome = $state(null)
  let msgSenha = $state(null)
  let msgExcluir = $state(null)
  let ocupado = $state('')

  async function tentar(qual, acao, okTexto) {
    ocupado = qual
    try {
      await acao()
      return { ok: okTexto }
    } catch (e) {
      return { erro: traduzir(e) }
    } finally {
      ocupado = ''
    }
  }

  async function salvarNome(e) {
    e.preventDefault()
    nome = nome.trim()
    msgNome = await tentar('nome', () => mudarNome(nome, usuario.id), 'Nome salvo.')
  }

  async function salvarSenha(e) {
    e.preventDefault()
    if (senha !== confirmar) return (msgSenha = { erro: 'As senhas não são iguais.' })
    msgSenha = await tentar('senha', () => mudarSenha(senha), 'Senha trocada.')
    if (msgSenha.ok) senha = confirmar = ''
  }

  async function excluir() {
    const texto = 'Isso apaga a sua conta, todas as suas fichas e as campanhas em que você é o Assimilador. Não tem volta.'
    if (!(await perguntar('Excluir a conta?', texto, { sim: 'Excluir a conta', perigo: true, digitar: 'EXCLUIR' }))) return
    msgExcluir = await tentar('excluir', excluirConta)
    if (msgExcluir.erro) return
    localStorage.removeItem(chave)
    for (const k of Object.keys(localStorage)) if (k.startsWith(chave + ':')) localStorage.removeItem(k) // pendências e recentes
  }
</script>

<main class="pagina">
  <h1>Perfil</h1>

  <form class="cartao" onsubmit={salvarNome}>
    <h2>Nome de exibição</h2>
    <p class="fraco">É como você aparece no topo e para o Assimilador e os outros jogadores nas campanhas.</p>
    <div class="linha">
      <label>
        Nome
        <input class="campo" maxlength="40" required bind:value={nome} />
      </label>
      <button class="principal" disabled={ocupado === 'nome'}>Salvar nome</button>
    </div>
    {#if msgNome?.ok}<p class="ok" role="status">{msgNome.ok}</p>{/if}
    {#if msgNome?.erro}<p class="erro" role="alert">{msgNome.erro}</p>{/if}
  </form>

  <form class="cartao" onsubmit={salvarSenha}>
    <h2>Trocar senha</h2>
    <div class="linha">
      <label>
        Senha nova
        <input class="campo" type="password" minlength="6" autocomplete="new-password" required bind:value={senha} />
      </label>
      <label>
        Confirmar senha nova
        <input class="campo" type="password" minlength="6" autocomplete="new-password" required bind:value={confirmar} />
      </label>
      <button class="principal" disabled={ocupado === 'senha'}>Trocar senha</button>
    </div>
    {#if msgSenha?.ok}<p class="ok" role="status">{msgSenha.ok}</p>{/if}
    {#if msgSenha?.erro}<p class="erro" role="alert">{msgSenha.erro}</p>{/if}
  </form>

  <section class="cartao">
    <h2>Conta</h2>
    <p class="fraco">Entrou como <b>{usuario.email}</b></p>
    <div class="linha">
      <button class="secundario" onclick={onsair}>Sair da conta</button>
    </div>
  </section>

  <section class="cartao perigosa">
    <h2>Excluir conta</h2>
    <p class="fraco">Apaga a conta, todas as suas fichas e as campanhas em que você é o Assimilador. Não dá para desfazer.</p>
    <div class="linha">
      <button class="perigo" onclick={excluir} disabled={ocupado === 'excluir'}>
        {ocupado === 'excluir' ? 'Excluindo…' : 'Excluir minha conta'}
      </button>
    </div>
    {#if msgExcluir?.erro}<p class="erro" role="alert">{msgExcluir.erro}</p>{/if}
  </section>
</main>

<style>
  .perigosa {
    border-color: color-mix(in srgb, var(--perigo) 40%, transparent);
  }
</style>
