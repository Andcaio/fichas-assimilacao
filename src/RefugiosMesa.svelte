<script>
  import * as banco from './banco.js'
  import { repetir } from './tela.svelte.js'
  import RefugioCartao from './RefugioCartao.svelte'

  // Refúgios que o Assimilador mostra aos jogadores, só para ler (o banco não manda o Perigo nem as notas dele)
  let { campanha } = $props()
  let lista = $state.raw(null)
  let erro = $state('')
  $effect(() => {
    const id = campanha.id
    return repetir(() => banco.refugiosDaMesa(id).then((l) => ((lista = l), (erro = '')), (e) => (erro = banco.traduzir(e))))
  })
</script>

{#if erro}<p class="erro" role="alert">{erro}</p>{/if}
{#each lista ?? [] as r (r.id)}
  <RefugioCartao {r} />
{:else}
  {#if !erro}<p class="fraco">{lista ? 'O Assimilador ainda não mostrou nenhum Refúgio.' : 'Carregando…'}</p>{/if}
{/each}
