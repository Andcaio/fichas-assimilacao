<script>
  import { sofrerDano, descansar, fimDeCena, novaSessao, nivelSaude, tempoRecuperacao } from './regras.js'

  // Dano, descanso, fim de cena e de sessão: o que muda várias marcas da ficha de uma vez
  let { ficha = $bindable() } = $props()

  const nivel = $derived(nivelSaude(ficha))
  const tempo = $derived(tempoRecuperacao(ficha))
  const cura = $derived(1 + ficha.instintos['Potência'])
  const tratamento = $derived(ficha.tratamento ?? 0)
  let dano = $state(1)

  // Desfazer só vale enquanto nada mais mexeu nessas marcas
  const marcas = () => ({
    id: ficha.id,
    dano: [...ficha.dano],
    det: ficha.det,
    assPontos: ficha.assPontos,
    tratamento,
    origensUsadas: [...(ficha.origensUsadas ?? [])],
    reparou: !!ficha.reparou,
    gastos: ficha.itens.filter((x) => Object.keys(x.gastos ?? {}).length).map((x) => [x.id, { ...x.gastos }])
  })
  let ultima = $state.raw(null) // { texto, antes, depois }
  const podeDesfazer = $derived(!!ultima && JSON.stringify(marcas()) === ultima.depois)

  function fazer(nome, acao) {
    const antes = marcas()
    acao()
    const depois = marcas()
    const soma = (m) => m.dano.reduce((a, b) => a + b, 0)
    const mudou = [
      [soma(antes) - soma(depois), 'de Saúde'],
      [(depois.det ?? 0) - (antes.det ?? 0), 'de Determinação'],
      [(depois.assPontos ?? 0) - (antes.assPontos ?? 0), 'de Assimilação']
    ]
      .filter(([n]) => n)
      .map(([n, o]) => `${n > 0 ? '+' : '−'}${Math.abs(n)} ${o}`)
    if (depois.origensUsadas.length < antes.origensUsadas.length) mudou.push('Origens liberadas')
    if (antes.reparou && !depois.reparou) mudou.push('reparo de item liberado')
    if (JSON.stringify(antes.gastos) !== JSON.stringify(depois.gastos)) mudou.push('usos de itens liberados')
    ultima = { texto: `${nome}: ${mudou.join(', ') || 'nada mudou'}.`, antes, depois: JSON.stringify(depois) }
  }
  function desfazer() {
    const { gastos, ...resto } = ultima.antes
    Object.assign(ficha, resto)
    for (const [id, g] of gastos) {
      const item = ficha.itens.find((x) => x.id === id)
      if (item) item.gastos = { ...g }
    }
    ultima = null
  }
</script>

<section class="tempo botoes">
  <h4>Dano e descanso</h4>
  <form onsubmit={(e) => (e.preventDefault(), dano > 0 && fazer('Dano', () => sofrerDano(ficha, Math.floor(dano))))}>
    <label>Dano <input class="campo" type="number" min="1" max="99" bind:value={dano} onfocus={(e) => e.currentTarget.select()} /></label>
    <button class="perigo" disabled={!nivel || !(dano > 0)}>Sofrer dano</button>
  </form>

  {#if nivel && nivel < 5}
    <!-- Medicina (pág. 52): Sucessos sobem e Pressões descem a categoria, só para o Tempo de Recuperação -->
    <div class="tratamento">
      <span>Tratamento médico <b>{tratamento > 0 ? '+' : ''}{tratamento}</b></span>
      <button class="secundario" aria-label="Diminuir o tratamento" disabled={tratamento <= -5} onclick={() => (ficha.tratamento = tratamento - 1)}>−</button>
      <button class="secundario" aria-label="Aumentar o tratamento" disabled={tratamento >= 5} onclick={() => (ficha.tratamento = tratamento + 1)}>+</button>
      <small>+1 por Sucesso e −1 por Pressão mantidos no teste de Medicina (pág. 52). Dano novo zera.</small>
    </div>
  {/if}

  <div class="acoes">
    <button class="secundario" onclick={() => fazer('Repouso completo', () => descansar(ficha))}>Repouso completo</button>
    <button class="secundario" onclick={() => fazer('Uma semana', () => descansar(ficha, true))}>Uma semana</button>
    <button class="secundario" onclick={() => fazer('Fim da cena', () => fimDeCena(ficha))}>Fim da cena</button>
    <button class="secundario" onclick={() => fazer('Nova sessão', () => novaSessao(ficha))}>Nova sessão</button>
  </div>
  <p role="status">
    {#if podeDesfazer}<b>{ultima.texto}</b> <button class="desfazer" onclick={desfazer}>Desfazer</button>{/if}
  </p>
  <small>
    {#if !nivel}Sem Pontos de Saúde: não resistiu aos danos (pág. 66).
    {:else if tempo === 'repouso'}A Saúde recupera {cura} a cada repouso completo.
    {:else if tempo === 'semana'}A Saúde recupera {cura} só depois de uma semana.
    {:else}A Saúde não se recupera sem tratamento médico (pág. 66).{/if}
    O repouso devolve {1 + ficha.instintos['Resolução']} de Determinação e os Pontos de Assimilação. O fim da cena devolve só os de Assimilação.
    Nova sessão libera as Origens e o reparo de itens. Os usos dos itens voltam conforme o prazo: por cena, por dia (no repouso) ou por sessão.
  </small>
</section>

<style>
  .tempo {
    margin-top: 14px;
    padding: 12px 14px;
    display: grid;
    gap: 10px;
    background: var(--cartao);
    border: 1px solid var(--borda);
    border-radius: 6px;
  }
  h4 {
    color: var(--destaque);
  }
  form,
  .tratamento,
  .acoes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  form label {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .campo {
    width: 64px;
    padding: 7px 10px;
    background: var(--fundo);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: 4px;
    font: inherit;
  }
  .acoes button {
    flex: 1 1 140px;
  }
  .tratamento small {
    flex-basis: 100%;
  }
  p {
    margin: 0;
    font-size: 0.85rem;
  }
  p:empty {
    display: none;
  }
  small {
    font-size: 0.75rem;
    color: var(--apagado);
  }
  .desfazer {
    background: none;
    border: 0;
    padding: 4px;
    color: var(--destaque);
    text-decoration: underline;
    font: inherit;
  }
</style>
