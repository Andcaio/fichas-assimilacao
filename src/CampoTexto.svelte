<script>
  import { SIMBOLOS_TEXTO } from './conflito.js'
  import Texto from './Texto.svelte'

  // Caixa de texto do Conflito com botões que põem as figuras (Sucesso, Pressão, d10…) onde está o cursor.
  // No texto elas ficam como {A}, {C}, {d10}; a prévia embaixo mostra como vai aparecer.
  let { value = $bindable(''), placeholder = '', rows = 2 } = $props()
  const ICONE = { A: 'sucesso', B: 'adaptacao', C: 'pressao', d6: 'd6', d10: 'd10', d12: 'd12' }
  const NOME = { A: 'Sucesso', B: 'Adaptação', C: 'Pressão', d6: 'd6', d10: 'd10', d12: 'd12' }
  let caixa

  function por(s) {
    const t = value ?? ''
    const [ini, fim] = [caixa.selectionStart ?? t.length, caixa.selectionEnd ?? t.length]
    value = t.slice(0, ini) + `{${s}}` + t.slice(fim)
    const pos = ini + s.length + 2
    requestAnimationFrame(() => {
      caixa.focus()
      caixa.setSelectionRange(pos, pos)
    })
  }
  const temSimbolo = $derived(/\{(A|B|C|d6|d10|d12)\}/.test(value ?? ''))
</script>

<div class="campo-texto">
  <textarea class="campo" {rows} {placeholder} bind:value bind:this={caixa}></textarea>
  <div class="figuras" role="toolbar" aria-label="Pôr figura no texto">
    {#each SIMBOLOS_TEXTO as s}
      <button type="button" onclick={() => por(s)} title="Pôr {NOME[s]} no texto" aria-label="Pôr {NOME[s]} no texto">
        <img src="./simbolos/{ICONE[s]}.svg" alt="" />
      </button>
    {/each}
    {#if temSimbolo}<Texto texto={value} tag="span" classe="previa" />{/if}
  </div>
</div>

<style>
  .campo-texto {
    display: grid;
    gap: 4px;
  }
  .figuras {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
  }
  .figuras button {
    display: inline-grid;
    place-items: center;
    width: 26px;
    height: 24px;
    padding: 0;
    border: 1px solid var(--borda);
    border-radius: 4px;
    background: var(--fundo-2);
    cursor: pointer;
  }
  .figuras button:hover {
    border-color: var(--destaque);
  }
  .figuras img {
    width: 16px;
    height: 16px;
  }
  .figuras :global(.previa) {
    margin-left: 6px;
    padding-left: 8px;
    border-left: 1px solid var(--borda);
    color: var(--apagado);
    font-size: 0.85rem;
  }
</style>
