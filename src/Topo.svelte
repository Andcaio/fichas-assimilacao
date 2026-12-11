<script>
  import { nomeDe } from './banco.js'

  // barra do topo das telas iniciais; a ficha aberta tem a barra dela
  let { rota = '', usuario = null, onsair } = $props()
  const ABAS = [
    ['', 'Início'],
    ['fichas', 'Fichas'],
    ['campanhas', 'Campanhas']
  ]
  // sem banco não há conta: só Início e Fichas
  const abas = $derived(usuario ? ABAS : ABAS.slice(0, 2))
  const ativa = $derived(rota.split('/')[0])

  // menu do nick: Editar perfil e Sair; fecha ao escolher, clicar fora ou apertar Esc
  let aberto = $state(false)
  let menu = $state()
  const fecharFora = (e) => aberto && !menu.contains(e.target) && (aberto = false)
</script>

<svelte:window onpointerdown={fecharFora} onkeydown={(e) => e.key === 'Escape' && (aberto = false)} />

<header>
  <nav>
    <a class="marca" href="#/" title="Ir para o Início">Assimilação RPG</a>
    <span class="abas">
      {#each abas as [caminho, nome]}
        <a href="#/{caminho}" aria-current={ativa === caminho ? 'page' : undefined}>{nome}</a>
      {/each}
    </span>
    {#if usuario}
      <div class="conta" bind:this={menu}>
        <button
          class="quem"
          class:atual={ativa === 'perfil'}
          aria-haspopup="menu"
          aria-expanded={aberto}
          onclick={() => (aberto = !aberto)}
        >
          {nomeDe(usuario)} <span aria-hidden="true">▾</span>
        </button>
        {#if aberto}
          <div class="menu" role="menu">
            <small>{usuario.email}</small>
            <a role="menuitem" href="#/perfil" onclick={() => (aberto = false)}>Editar perfil</a>
            <button role="menuitem" class="sair" onclick={() => ((aberto = false), onsair())}>Sair da conta</button>
          </div>
        {/if}
      </div>
    {/if}
  </nav>
</header>

<style>
  header {
    background: #141211;
    border-bottom: 1px solid #3a3532;
  }
  nav {
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 16px;
    display: flex;
    align-items: center;
    gap: 8px 24px;
    flex-wrap: wrap;
  }
  .marca {
    font: 700 1.15rem var(--titulo);
    color: #d9a066;
    padding: 12px 0;
    text-decoration: none;
  }
  .abas {
    display: flex;
    gap: 4px;
  }
  .abas a {
    padding: 14px 12px 12px;
    border-bottom: 2px solid transparent;
    color: #9a8f85;
    font-weight: 600;
    text-decoration: none;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-size: 0.82rem;
  }
  .abas a:hover {
    color: #ece6df;
  }
  .abas a[aria-current='page'] {
    color: #d9a066;
    border-bottom-color: #d9a066;
  }
  .conta {
    position: relative;
    margin-left: auto;
  }
  .quem {
    background: none;
    border: 1px solid transparent;
    border-radius: 4px;
    padding: 5px 8px;
    color: #9a8f85;
    font-size: 0.85rem;
    max-width: 22ch;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .quem:hover,
  .quem[aria-expanded='true'],
  .quem.atual {
    color: #d9a066;
    border-color: #3a3532;
  }
  .menu {
    position: absolute;
    right: 0;
    top: calc(100% + 6px);
    z-index: 20;
    min-width: 200px;
    display: grid;
    background: #262322;
    border: 1px solid #3a3532;
    border-radius: 8px;
    padding: 6px;
    box-shadow: 0 8px 24px #000a;
  }
  .menu small {
    padding: 4px 10px 8px;
    color: #9a8f85;
    border-bottom: 1px solid #3a3532;
    margin-bottom: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .menu a,
  .menu button {
    background: none;
    border: 0;
    border-radius: 4px;
    padding: 8px 10px;
    text-align: left;
    color: #ece6df;
    font: inherit;
    font-size: 0.92rem;
    text-decoration: none;
  }
  .menu a:hover,
  .menu button:hover {
    background: #1b1918;
    color: #d9a066;
  }
  .menu .sair:hover {
    color: #e05d52;
  }
  @media (max-width: 560px) {
    /* no celular o título sai para caber abas e nick */
    .marca {
      display: none;
    }
    nav {
      gap: 8px;
      padding: 0 10px;
      flex-wrap: nowrap;
    }
    .abas {
      gap: 0;
    }
    .quem {
      max-width: 11ch;
      padding-inline: 6px;
    }
    .abas a {
      padding-inline: 8px;
    }
  }
</style>
