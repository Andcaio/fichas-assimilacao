<script>
  import Fichas from './Fichas.svelte'
  import Login from './Login.svelte'
  import { temBanco, sessaoAtual, aoMudarSessao, sair } from './banco.js'

  document.documentElement.style.background = '#1b1918'

  // undefined = verificando a sessão, false = deslogado, objeto = conta logada,
  // null = sem banco configurado (sem contas, tudo fica no navegador)
  let usuario = $state(temBanco ? undefined : null)
  if (temBanco) {
    sessaoAtual().then(
      (s) => (usuario = s?.user ?? false),
      () => (usuario = false)
    )
    aoMudarSessao((s) => (usuario = s?.user ?? false))
  }
</script>

{#if usuario === undefined}
  <p class="carregando">Carregando…</p>
{:else if usuario === false}
  <Login />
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
    color: #9a8f85;
  }
</style>
