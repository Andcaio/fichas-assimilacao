<script>
  import * as banco from './banco.js'
  import { ESCASSEZ, novoItem } from './regras.js'
  import { repetir } from './tela.svelte.js'

  // Itens que o Assimilador mandou para este jogador. onpegar(item) = pôr na mochila da ficha aberta
  let { campanhas, jogador, onpegar } = $props()
  let lista = $state([])
  let erro = $state('')
  let ocupado = $state(false)
  let pego = $state('')

  const chave = $derived(campanhas.join(' '))
  $effect(() => {
    const ids = chave.split(' ')
    let vale = true
    const parar = repetir(() =>
      banco.entregas(ids, jogador).then((l) => {
        if (!vale || ocupado) return
        if (duvida && !l.some((x) => x.id === duvida.id)) receber(duvida) // saiu do banco: o pedido tinha chegado
        else if (duvida) erro = '' // ainda está lá: é só clicar de novo
        duvida = null
        lista = l
      }, () => {}) // falhou: tenta na próxima
    )
    return () => ((vale = false), parar())
  })

  let duvida = null // a entrega cujo Pegar falhou sem dizer se o banco chegou a tirá-la
  function receber(e) {
    onpegar(novoItem('', { ...$state.snapshot(e.item), id: e.id, onde: 'mochila' }))
    pego = e.item.nome
    erro = ''
  }
  // sai da entrega antes de entrar na mochila: em dois aparelhos, só um consegue pegar
  async function pegar(e) {
    ocupado = true
    erro = pego = ''
    try {
      if ((await banco.tirarEntrega(e.id)) || duvida?.id === e.id) receber(e)
      else erro = 'Esse item não está mais disponível.'
      duvida = null
      lista = lista.filter((x) => x.id !== e.id)
    } catch (x) {
      duvida = $state.snapshot(e)
      erro = banco.traduzir(x)
    }
    ocupado = false
  }
</script>

<div class="entregas botoes" class:vazia={!lista.length && !pego && !erro} aria-live="polite">
  {#each lista as e (e.id)}
    <div class="entrega">
      <span>
        <small>O Assimilador te entregou</small>
        <b>{e.item.nome}</b> <small>{ESCASSEZ[e.item.escassez]} ({e.item.escassez})</small>
        {#if e.item.nota}<small class="nota">{e.item.nota}</small>{/if}
      </span>
      <button class="principal" onclick={() => pegar(e)} disabled={ocupado}>Pegar</button>
    </div>
  {/each}
  {#if pego}<p>"{pego}" está na sua mochila, na aba Inventário.</p>{/if}
  {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
</div>

<style>
  .entregas {
    max-width: 760px;
    margin: 12px auto;
    padding: 0 16px;
    color: var(--texto);
    display: grid;
    gap: 8px;
  }
  .vazia {
    display: none;
  }
  .entrega {
    padding: 10px 14px;
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    background: var(--cartao);
    border: 1px solid var(--destaque);
    border-radius: 6px;
  }
  .entrega span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  small:first-child,
  .nota {
    display: block;
  }
  small {
    font-size: 0.78rem;
    color: var(--apagado);
  }
  .nota {
    color: var(--texto-2);
  }
  p {
    margin: 0;
    font-size: 0.88rem;
  }
  .erro {
    color: var(--perigo);
  }
</style>
