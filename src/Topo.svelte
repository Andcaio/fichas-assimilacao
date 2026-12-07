<script>
  import { nomeDe } from './banco.js'

  // barra do topo das telas iniciais; a ficha aberta tem a barra dela
  let { rota = '', usuario = null } = $props()
  const ABAS = [
    ['', 'Fichas'],
    ['campanhas', 'Campanhas'],
    ['perfil', 'Perfil']
  ]
  // sem banco não há conta: só a aba Fichas
  const abas = $derived(usuario ? ABAS : ABAS.slice(0, 1))
  const ativa = $derived(rota.split('/')[0])
</script>

<header>
  <nav>
    <span class="marca">Assimilação RPG</span>
    <span class="abas">
      {#each abas as [caminho, nome]}
        <a href="#/{caminho}" aria-current={ativa === caminho ? 'page' : undefined}>{nome}</a>
      {/each}
    </span>
    {#if usuario}<a class="quem" href="#/perfil" title={usuario.email}>{nomeDe(usuario)}</a>{/if}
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
  .quem {
    margin-left: auto;
    color: #9a8f85;
    font-size: 0.85rem;
    text-decoration: none;
  }
  .quem:hover {
    color: #d9a066;
  }
  @media (max-width: 560px) {
    .marca {
      display: none;
    }
    .abas a {
      padding-inline: 8px;
    }
  }
</style>
