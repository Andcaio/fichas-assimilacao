<script>
  import { nomeDe } from './banco.js'

  // barra do topo das telas iniciais; a ficha aberta tem a barra dela
  let { rota = '', usuario = null, onsair, oncriar } = $props()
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
    <a class="marca" href="#/" title="Ir para o Início">Assimilação <small>fichas</small></a>
    <span class="abas">
      {#each abas as [caminho, nome]}
        <a href="#/{caminho}" aria-current={ativa === caminho ? 'page' : undefined}>{nome}</a>
      {/each}
    </span>
    <button class="nova" onclick={oncriar} aria-label="Nova ficha" title="Nova ficha">+ <span>Nova ficha</span></button>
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
    position: relative;
    background: var(--topo);
    border-bottom: 1px solid var(--borda);
    margin-bottom: 8px;
  }
  /* veia de Assimilação que se espalha a partir da marca, ao longo da borda */
  header::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: -9px;
    height: 16px;
    pointer-events: none;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='16'%3E%3Cg fill='none' stroke='%239b5de5' stroke-linecap='round'%3E%3Cpath d='M0 9C30 6 52 12 84 9S140 4 176 9 228 12 260 9' stroke-width='1.6'/%3E%3Cpath d='M84 9C92 4 100 3 108 1M176 9C184 13 190 14 198 15M40 8C44 12 50 13 56 14M226 10C232 6 238 4 246 3' stroke-width='.9'/%3E%3C/g%3E%3C/svg%3E") repeat-x;
    filter: drop-shadow(0 0 3px var(--roxo));
    mask-image: linear-gradient(to right, #000 0, #0009 220px, transparent 75%);
    opacity: 0.8;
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
    font: 800 1.6rem/1 var(--estencil);
    letter-spacing: 0.03em;
    color: var(--texto);
    padding: 12px 0 10px;
    text-decoration: none;
  }
  .marca small {
    font: 600 0.8rem var(--titulo);
    letter-spacing: 0.04em;
    color: var(--roxo-claro);
    vertical-align: 0.35em;
  }
  .nova {
    margin-left: auto;
    background: var(--vermelho);
    color: #fff;
    border: 0;
    border-radius: 4px;
    padding: 7px 14px;
    font-weight: 600;
    white-space: nowrap;
  }
  .nova:hover {
    filter: brightness(1.15);
  }
  .abas {
    display: flex;
    gap: 4px;
  }
  .abas a {
    padding: 18px 12px 14px;
    border-bottom: 2px solid transparent;
    color: var(--apagado);
    font-weight: 600;
    text-decoration: none;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-size: 0.88rem;
  }
  .abas a:hover {
    color: var(--texto);
  }
  .abas a[aria-current='page'] {
    color: var(--destaque);
    border-bottom-color: var(--destaque);
  }
  .conta {
    position: relative;
  }
  .quem {
    background: none;
    border: 1px solid transparent;
    border-radius: 4px;
    padding: 5px 8px;
    color: var(--apagado);
    font-size: 0.85rem;
    max-width: 22ch;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .quem:hover,
  .quem[aria-expanded='true'],
  .quem.atual {
    color: var(--destaque);
    border-color: var(--borda);
  }
  .menu {
    position: absolute;
    right: 0;
    top: calc(100% + 6px);
    z-index: 20;
    min-width: 200px;
    display: grid;
    background: var(--cartao);
    border: 1px solid var(--borda);
    border-radius: 8px;
    padding: 6px;
    box-shadow: 0 8px 24px #000a;
  }
  .menu small {
    padding: 4px 10px 8px;
    color: var(--apagado);
    border-bottom: 1px solid var(--borda);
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
    color: var(--texto);
    font: inherit;
    font-size: 0.92rem;
    text-decoration: none;
  }
  .menu a:hover,
  .menu button:hover {
    background: var(--fundo);
    color: var(--destaque);
  }
  .menu .sair:hover {
    color: var(--perigo);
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
    /* no celular o botão fica só com o + */
    .nova {
      padding: 4px 12px;
      font-size: 1.2rem;
    }
    .nova span {
      display: none;
    }
  }
</style>
