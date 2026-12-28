<script>
  import { confirmar } from './aviso.svelte.js'
  import {
    ASSIMILACOES, NAIPES, descreverCusto, puxarCartas, cartasPuxadas, adquirirMutacao, desfazerMutacao,
    anularPressoesTeste, pressoesInoportunas, perdido, confirmarPerda
  } from './regras.js'

  // Processo de mutação depois do Teste de Assimilação (pág. 124): os pontos esperam o repouso,
  // cada um puxa uma carta, e as mutações são pagas com eles. Só aparece com ficha.mutacao.
  // travado = Infectado perdido na mão do jogador: só resta a Clareza de Propósito ou confirmar a perda
  let { ficha = $bindable(), travado = false } = $props()
  const TIPOS = [['A', 'sucesso', 'Sucessos', '♥'], ['B', 'adaptacao', 'Adaptações', '♦'], ['C', 'pressao', 'Pressões', '♠']]
  const ICONE = Object.fromEntries(TIPOS.map(([l, icone]) => [l, icone]))

  const m = $derived(ficha.mutacao)
  const cartas = $derived(cartasPuxadas(ficha))
  const sobra = $derived(m.pontos.A + m.pontos.B + m.pontos.C)
  const cabe = $derived(cartas.some((c) => c.mutacoes.some((x) => !x.impede)))
  const antes = $derived(pressoesInoportunas(ficha))
  const semSalvacao = $derived(antes >= 10) // as Inoportunas sozinhas já dão 10: a Clareza não muda nada
  const singulares = $derived(ASSIMILACOES['♣'].filter(([a]) => !m.cartas?.some(([n, x]) => n === '♣' && x === a)))

  async function clareza() {
    if (await confirmar('Clareza de Propósito', 'O Infectado atingiu Clareza de Propósito antes do fim da cena? As Pressões deste teste são anuladas.', { sim: 'Anular Pressões' })) anularPressoesTeste(ficha)
  }
  async function concluir() {
    if (cabe && !(await confirmar('Ainda há pontos', 'Eles podem comprar mutações, e o livro pede para gastar todos (pág. 124).', { sim: 'Concluir assim mesmo', nao: 'Voltar' }))) return
    if (perdido(ficha)) confirmarPerda(ficha) // concluir gasta os pontos, mas não desfaz a perda
    ficha.mutacao = null
  }
  async function perder() {
    if (await confirmar('Confirmar a perda?', `A cena acabou sem Clareza de Propósito. ${ficha.nome || 'O Infectado'} passa de vez para o Assimilador.`, { sim: 'Confirmar a perda', perigo: true })) confirmarPerda(ficha)
  }
</script>

{#snippet custo(c)}
  <span class="custo" role="img" aria-label={descreverCusto(c)} title={descreverCusto(c)}>
    {#each [...c] as l}<img src="./simbolos/{ICONE[l]}.svg" alt="" />{/each}
  </span>
{/snippet}

<section class="mutacao" aria-label="Processo de mutação">
  <h3>Mutação em andamento</h3>
  <p class="pontos" aria-live="polite">
    {m.cartas ? 'Pontos por gastar:' : 'Pontos do teste:'}
    {#each TIPOS as [l, icone, nome]}
      <span title={nome}><img src="./simbolos/{icone}.svg" alt={nome} /> <b>{m.pontos[l]}</b></span>
    {/each}
  </p>
  {#if perdido(ficha)}
    <p class="perdido">
      Inoportunas + Pressões do teste = {antes + m.pontos.C}: chegou a 10, e o Infectado se perde para a Assimilação (pág. 124).
    </p>
    {#if travado}
      <p>{semSalvacao || m.cartas ? 'A Clareza de Propósito não evita mais a perda.' : 'Teve Clareza de Propósito antes do fim da cena? Anule as Pressões. Se a cena acabou sem ela, confirme a perda.'}</p>
      <div class="acoes"><button class="perder" onclick={perder}>A cena acabou: confirmar a perda</button></div>
    {/if}
  {/if}

  {#if !m.cartas}
    {#if !travado}<p>No próximo repouso, puxe uma carta para cada ponto: Sucesso ♥, Adaptação ♦, Pressão ♠.</p>{/if}
    <div class="acoes">
      {#if !travado}<button class="principal" onclick={() => puxarCartas(ficha)}>Puxar cartas</button>{/if}
      {#if m.pontos.C && !(travado && semSalvacao)}<button onclick={clareza}>Clareza de Propósito: anular Pressões</button>{/if}
    </div>
  {:else if !travado}
    <p>Todos os pontos precisam ser gastos, mas não é preciso usar todas as cartas.</p>

    {#if m.feitas.length}
      <h4>Adquiridas agora</h4>
      <ul>
        {#each m.feitas as x, i}
          <li class="linha">
            <span>{x.naipe} {x.linha}</span>
            <button onclick={() => desfazerMutacao(ficha, i)} aria-label="Desfazer {x.linha}">Desfazer</button>
          </li>
        {/each}
      </ul>
    {/if}

    {#each cartas as c (c.naipe + c.aspecto)}
      <details class="carta" open={c.mutacoes.some((x) => !x.impede)}>
        <summary><b>{c.naipe} {c.aspecto}</b> <small>{c.carta}{c.naipe} · pág. {c.pag}</small></summary>
        <ul>
          {#each c.mutacoes as x}
            <li class:fora={x.impede}>
              <div class="linha">
                <span><b>{x.nome}</b> {@render custo(x.custo)}</span>
                {#if x.impede}<small>{x.impede}</small>
                {:else}<button onclick={() => adquirirMutacao(ficha, c.naipe, x.linha)} aria-label="Adquirir {x.nome}">Adquirir</button>{/if}
              </div>
              <small>{x.resumo}</small>
            </li>
          {/each}
        </ul>
      </details>
    {/each}

    <label>
      Carta Singular ♣ <small>só se o Assimilador oferecer</small>
      <select
        onchange={(e) => {
          if (e.currentTarget.value) m.cartas.push(['♣', e.currentTarget.value])
          e.currentTarget.value = ''
        }}
      >
        <option value="">Incluir carta…</option>
        {#each singulares as [aspecto, carta]}<option value={aspecto}>{carta}♣ {aspecto}</option>{/each}
      </select>
    </label>

    <div class="acoes">
      <button class="principal" onclick={concluir}>Concluir mutação</button>
      {#if sobra}
        <small>{cabe ? `Ainda há ${sobra} ponto(s) por gastar.` : `Sobraram ${sobra} ponto(s), mas nenhuma mutação destas cartas cabe neles.`}</small>
      {/if}
    </div>
  {/if}
</section>

<style>
  .acoes .perder {
    border-color: var(--perigo);
    color: var(--perigo);
  }
  .mutacao {
    display: grid;
    gap: 10px;
    margin-bottom: 14px;
    padding: 14px;
    border: 1px solid var(--roxo);
    border-radius: 6px;
    background: var(--cartao);
  }
  h3,
  h4 {
    color: var(--roxo-claro);
  }
  p {
    margin: 0;
    font-size: 0.9rem;
  }
  .pontos {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 14px;
  }
  .pontos span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  img {
    width: 1.3em;
    height: 1.3em;
    vertical-align: middle;
  }
  .perdido {
    color: var(--perigo);
    font-weight: 600;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .carta {
    border: 1px solid var(--borda);
    border-radius: 6px;
    padding: 8px 12px;
  }
  .carta ul {
    margin-top: 8px;
  }
  .carta li + li {
    border-top: 1px solid var(--borda);
    padding-top: 8px;
  }
  summary {
    cursor: pointer;
  }
  .linha {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .linha > small {
    flex: none;
  }
  .fora b,
  small {
    color: var(--apagado);
  }
  small {
    font-size: 0.8rem;
  }
  button {
    min-height: 32px;
    padding: 4px 12px;
    border: 1px solid var(--roxo);
    border-radius: 4px;
    background: none;
    color: var(--roxo-claro);
    font: 600 0.85rem system-ui, sans-serif;
  }
  button:hover,
  .principal {
    background: color-mix(in srgb, var(--roxo) 25%, transparent);
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }
  label {
    font-size: 0.9rem;
  }
  select {
    display: block;
    width: 100%;
    margin-top: 4px;
    padding: 6px 8px;
    border: 1px solid var(--borda);
    border-radius: 4px;
    background: var(--fundo);
    color: var(--texto);
    font: inherit;
  }
</style>
