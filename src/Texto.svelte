<script>
  import { partesTexto } from './conflito.js'

  // Texto com símbolos: {A} {B} {C} {d6} {d10} {d12} viram as figuras (ver conflito.js)
  let { texto = '', tag = 'p', classe = '' } = $props()
  const ICONE = { A: 'sucesso', B: 'adaptacao', C: 'pressao', d6: 'd6', d10: 'd10', d12: 'd12' }
  const NOME = { A: 'Sucesso', B: 'Adaptação', C: 'Pressão', d6: 'd6', d10: 'd10', d12: 'd12' }
</script>

<svelte:element this={tag} class="texto {classe}">
  {#each partesTexto(texto) as p}{#if p.simbolo}<img src="./simbolos/{ICONE[p.simbolo]}.svg" alt={NOME[p.simbolo]} title={NOME[p.simbolo]} />{:else}{p.texto}{/if}{/each}
</svelte:element>

<style>
  .texto {
    white-space: pre-line;
  }
  img {
    width: 1.15em;
    height: 1.15em;
    vertical-align: -0.22em;
    margin: 0 1px;
  }
</style>
