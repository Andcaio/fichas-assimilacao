<script>
  import { prefs, alternarVer, alternarEscondida } from './tela.svelte.js'

  // menu recolhível com as opções de dados: 3D na sua tela e (só Assimilador) quem vê as rolagens dele
  let { campanha = '', mestre = false } = $props()
  let menu = $state()
  const escondida = $derived(prefs.escondidas.includes(campanha))
  // fecha ao clicar fora ou apertar Esc
  const fora = (e) => menu?.open && !menu.contains(e.target) && (menu.open = false)
  // o painel nasce alinhado ao botão e desliza para a esquerda o que passar da tela
  let desloca = $state(0)
  function abriu(e) {
    if (!e.currentTarget.open) return
    const tela = document.documentElement.clientWidth // innerWidth cresce no celular quando o menu passa da tela
    const largura = Math.min(280, tela * 0.86)
    desloca = Math.min(0, tela - 8 - (e.currentTarget.getBoundingClientRect().left + largura))
  }
  const esc = (e) => e.key === 'Escape' && menu?.open && ((menu.open = false), menu.querySelector('summary').focus())
</script>

<svelte:window onclick={fora} onkeydown={esc} />

<details class="opcoes" bind:this={menu} ontoggle={abriu}>
  <summary title="Dados 3D e quem vê suas rolagens">⚙ Dados</summary>
  <div class="painel" style:left="{desloca}px">
    <label>
      <input type="checkbox" checked={prefs.ver} onchange={alternarVer} />
      <span>Dados 3D na sua tela<small>Desligar só esconde aqui; os outros continuam vendo.</small></span>
    </label>
    {#if mestre && campanha}
      <label>
        <input type="checkbox" checked={!escondida} onchange={() => alternarEscondida(campanha)} />
        <span>Jogadores veem suas rolagens<small>Rolagens do Conflito, dos NPCs e das fichas abertas aqui.</small></span>
      </label>
    {/if}
  </div>
</details>

<style>
  .opcoes {
    position: relative;
    display: inline-block;
  }
  summary {
    list-style: none;
    cursor: pointer;
    padding: 5px 14px;
    border: 1px solid var(--borda);
    border-radius: 9px 0;
    corner-shape: bevel; /* placa, igual aos outros botões (app.css) */
    font-family: var(--titulo);
    font-size: 1.05em;
    letter-spacing: 0.03em;
    color: var(--texto-2);
    transition: box-shadow 0.15s, border-color 0.15s;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary:hover,
  .opcoes[open] summary {
    border-color: var(--roxo);
    box-shadow: var(--brilho-roxo);
  }
  .painel {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    z-index: 45; /* acima do chat de rolagens */
    box-sizing: border-box;
    width: min(280px, 86vw);
    display: grid;
    gap: 10px;
    padding: 12px;
    border: 1px solid var(--borda);
    border-radius: 8px;
    background: var(--fundo-2);
    box-shadow: 0 8px 24px #0009;
  }
  label {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    font-family: system-ui, sans-serif;
    font-size: 0.9rem;
    color: var(--texto);
    text-transform: none;
    letter-spacing: 0;
    cursor: pointer;
  }
  input {
    margin-top: 3px;
    accent-color: var(--destaque);
  }
  span {
    display: grid;
    gap: 2px;
  }
  small {
    color: var(--apagado);
    font-size: 0.78rem;
  }
</style>
