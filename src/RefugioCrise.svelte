<script>
  import { rolarConflito } from './regras.js'
  import { mostrar } from './tela.svelte.js'
  import { DESASTRES, FAIXAS, INTENSIDADES, faixaDe, intensidadeDe, escolhaDe, num } from './refugio.js'

  // Rola Crise, Tragédia e Doença: 4d10, os jogadores eliminam um, e o Assimilador aplica o resultado.
  // onaplicar(tipo, faixa, alvo) muda o Refúgio; enviar(rolagem) manda ao chat da campanha
  let { r, onaplicar, enviar, mesa = '' } = $props()
  const NOME = { A: 'Sucesso', B: 'Adaptação', C: 'Pressão' }
  const ICONE = { A: 'sucesso', B: 'adaptacao', C: 'pressao' }

  let tipo = $state('')
  let dados = $state.raw([])
  let fora = $state(-1) // o dado eliminado
  let faixa = $state(-1) // vem dos dados, mas o Assimilador pode escolher outra
  let forca = $state(1)
  let alvo = $state('')
  let envio = $state('') // '' | 'enviando' | 'enviado' | erro

  const titulo = $derived(tipo && DESASTRES[tipo][0])
  const resultado = $derived(faixa >= 0 ? DESASTRES[tipo][1][faixa] : null)
  const escolha = $derived(faixa >= 0 ? escolhaDe(r, tipo, faixa) : null)
  const doente = $derived(INTENSIDADES[forca])
  const parados = $derived(Math.floor(num(r.populacao) / doente[3]))
  const mortos = $derived(Math.min(doente[4], parados)) // só morre quem adoeceu

  function rolar(t) {
    tipo = t
    dados = rolarConflito(0, 4, 0)
    fora = faixa = -1
    alvo = envio = ''
    mostrar(dados, { quem: 'Assimilador' })
  }
  function eliminar(i) {
    fora = i
    const simbolos = dados.filter((_, k) => k !== i).map((d) => d.simbolos).join('')
    faixa = faixaDe(simbolos)
    forca = intensidadeDe(simbolos)
    alvo = envio = ''
  }
  function aplicar() {
    onaplicar(tipo, faixa, alvo)
    tipo = ''
  }
  async function aoChat() {
    envio = 'enviando'
    const nome = `${titulo} em ${r.nome || 'um Refúgio'}`
    try {
      await enviar({
        tipo: fora < 0 ? 'mestre' : 'normal',
        uso: resultado ? `${nome}: ${resultado[0]}${tipo === 'doenca' ? ` (${doente[0]})` : ''}` : `${nome}: escolham um dado para eliminar`,
        dados: dados.map(({ dado, simbolos, face }) => ({ dado, simbolos, face })),
        mantidos: dados.map((_, i) => i).filter((i) => i !== fora)
      })
      envio = 'enviado'
    } catch (e) {
      envio = e?.message || 'Não deu para enviar.'
    }
  }
</script>

<section class="cartao">
  <h2>Crises e Tragédias</h2>
  {#if num(r.crise)}<p class="erro">{num(r.crise) > 1 ? `${num(r.crise)} Crises por resolver` : 'Uma Crise por resolver'} por falta de Recursos. A Moral já caiu.</p>{/if}
  <div class="linha">
    {#each Object.entries(DESASTRES) as [t, [nome]]}
      <button type="button" class={t === 'crise' && num(r.crise) ? 'principal' : 'secundario'} onclick={() => rolar(t)}>Rolar {nome}</button>
    {/each}
  </div>

  {#if tipo}
    <p class="fraco" aria-live="polite">{fora < 0 ? `${titulo}: os jogadores escolhem um dado para eliminar. Toque nele.` : `${titulo}: tocar em outro dado troca o eliminado.`}</p>
    <div class="dados">
      {#each dados as d, i}
        <button type="button" class="dado" class:fora={fora === i} aria-pressed={fora === i} aria-label="Eliminar o dado {i + 1}: {[...d.simbolos].map((k) => NOME[k]).join(', ') || 'vazio'}" onclick={() => eliminar(i)}>
          {#each [...d.simbolos] as k}<img src="./simbolos/{ICONE[k]}.svg" alt="" />{:else}—{/each}
        </button>
      {/each}
    </div>
    <label>
      Resultado
      <select class="campo" bind:value={() => faixa, (v) => ((faixa = v), (alvo = envio = ''))}>
        {#if faixa < 0}<option value={-1}>Elimine um dado ou escolha aqui</option>{/if}
        {#each DESASTRES[tipo][1] as [nome], i}<option value={i}>{FAIXAS[i]} · {nome}</option>{/each}
      </select>
    </label>
    {#if resultado}
      <p>{resultado[1]}</p>
      {#if tipo === 'doenca'}
        <label>
          Intensidade
          <select class="campo" bind:value={() => forca, (v) => ((forca = v), (envio = ''))}>{#each INTENSIDADES as [nome], i}<option value={i}>{nome}</option>{/each}</select>
        </label>
        <p>
          Infectado doente mantém {doente[1]} {doente[1] > 1 ? 'dados' : 'dado'} a menos nesse Instinto. Para resistir, ou sarar refazendo por dia: teste com Resolução e {doente[2]} {doente[2] > 1 ? 'Sucessos' : 'Sucesso'} ou mais.
          No Refúgio, {parados} de População não trabalha{parados ? '; depois de uma semana, volta 1 por semana' : ''}{mortos ? `, menos ${mortos} de População que morre` : ''}.
        </p>
      {/if}
      {#if escolha}
        <label>{escolha[0]} <select class="campo" bind:value={alvo}><option value="">Escolha</option>{#each escolha[1] as [v, nome]}<option value={v}>{nome}</option>{/each}</select></label>
      {/if}
    {/if}
    <div class="linha">
      {#if resultado && tipo !== 'doenca'}<button type="button" class="principal" disabled={!!escolha && !alvo} onclick={aplicar}>Aplicar no Refúgio</button>{/if}
      <button type="button" class="secundario" onclick={aoChat} disabled={envio === 'enviando' || envio === 'enviado'}>{envio === 'enviado' ? '✓ Enviado ao chat' : envio === 'enviando' ? 'Enviando…' : `Enviar ao chat · ${mesa}`}</button>
      <button type="button" class="secundario" onclick={() => (tipo = '')}>Fechar</button>
    </div>
    {#if envio && envio !== 'enviando' && envio !== 'enviado'}<p class="erro" role="alert">{envio}</p>{/if}
  {/if}
</section>

<style>
  section {
    min-width: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
  p {
    margin: 0;
    font-size: 0.92rem;
  }
  label,
  .campo {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
  }
  .dados {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .dado {
    box-sizing: border-box;
    width: 56px;
    height: 56px;
    padding: 4px;
    display: inline-flex;
    flex-wrap: wrap;
    align-content: center;
    align-items: center;
    justify-content: center;
    gap: 2px;
    border: 2px solid var(--destaque);
    border-radius: 13px;
    background: color-mix(in srgb, var(--destaque) 15%, transparent);
    color: var(--apagado);
    clip-path: none;
  }
  .dado.fora {
    border: 2px dashed var(--perigo);
    background: none;
    opacity: 0.45;
  }
  .dado img {
    width: 20px;
    height: 20px;
  }
</style>
