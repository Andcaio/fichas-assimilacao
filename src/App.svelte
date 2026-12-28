<script>
  import Fichas from './Fichas.svelte'
  import Login from './Login.svelte'
  import Aviso from './Aviso.svelte'
  import { fecharTodos } from './aviso.svelte.js'
  import { temBanco, sessaoAtual, aoMudarSessao, sair } from './banco.js'


  // undefined = verificando a sessão, false = deslogado, objeto = conta logada,
  // null = sem banco configurado (sem contas, tudo fica no navegador)
  let usuario = $state(temBanco ? undefined : null)
  let motivo = $state('') // por que caiu na tela de login (inatividade)

  // Sai sozinho depois de muito tempo sem uso, mesmo com a aba fechada nesse meio tempo.
  // O último uso fica no localStorage: vale para todas as abas, e mexer em uma mantém as outras.
  const LIMITE_MS = 2 * 60 * 60 * 1000 // 2 horas
  const ULTIMO_USO = 'fichas-assimilacao:ultimo-uso'
  const ultimoUso = () => Number(localStorage.getItem(ULTIMO_USO)) || 0
  function usou() {
    // grava no máximo a cada 30 s, para não escrever a cada movimento do mouse
    if (Date.now() - ultimoUso() > 30_000) localStorage.setItem(ULTIMO_USO, Date.now())
  }
  async function conferirInatividade() {
    if (!usuario || Date.now() - ultimoUso() < LIMITE_MS) return
    localStorage.removeItem(ULTIMO_USO)
    await sair()
    motivo = 'Você saiu da conta depois de 2 horas sem usar o site. Entre de novo para continuar.'
  }

  if (temBanco) {
    sessaoAtual().then(
      (s) => {
        usuario = s?.user ?? false
        // sem registro de uso (login de antes desta função): começa a contar agora
        if (usuario && !ultimoUso()) localStorage.setItem(ULTIMO_USO, Date.now())
        conferirInatividade()
      },
      () => (usuario = false)
    )
    aoMudarSessao((s) => (usuario = s?.user ?? false))
    setInterval(conferirInatividade, 60_000)
  }
  // precisou logar (link, aba antiga ou inatividade): depois de entrar, começa pelo Início
  $effect(() => {
    if (usuario !== false) return
    fecharTodos()
    history.replaceState(null, '', '#/')
  })
  // entrou agora pela tela de login: o tempo começa do zero
  function entrou() {
    localStorage.setItem(ULTIMO_USO, Date.now())
    motivo = ''
  }
</script>

<svelte:window
  onpointerdown={usou}
  onkeydown={usou}
  onscroll={usou}
  onfocus={() => (conferirInatividade(), usou())}
/>
<svelte:document onvisibilitychange={() => document.visibilityState === 'visible' && conferirInatividade()} />

<Aviso />

{#if usuario === undefined}
  <p class="carregando">Carregando…</p>
{:else if usuario === false}
  <Login {motivo} onentrou={entrou} />
{:else}
  <!-- trocar de conta recria a lista do zero, com a cópia local da conta nova -->
  {#key usuario?.id}
    <Fichas {usuario} onsair={sair} />
  {/key}
{/if}

<style>
  .carregando {
    text-align: center;
    margin-top: 80px;
    color: var(--apagado);
  }
</style>
