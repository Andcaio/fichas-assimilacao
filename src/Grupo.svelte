<script>
  import * as banco from './banco.js'
  import { nivelSaude, saudePorNivel, penalidadeSaude, tempoRecuperacao, totalPressoes, perdido } from './regras.js'

  // Painel do grupo (só o Assimilador): Saúde, Determinação, Assimilação e Pressões de todos os Infectados da mesa.
  // Só leitura; busca de novo a cada 15 s com a aba à vista
  // resumo = versão da tela de Conflito: só Saúde, Determinação e os avisos graves, e dá para fechar
  let { campanha, resumo = false } = $props()
  const CHAVE_ABERTO = 'fichas-assimilacao:grupo-conflito'
  let aberto = $state(localStorage.getItem(CHAVE_ABERTO) !== 'fechado')
  const NIVEIS = ['Sem Saúde', 'Incapacitação', 'Debilitação', 'Ferimentos', 'Laceração', 'Escoriação', 'Saudável']

  const chave = $derived(campanha.campanha_jogadores.map((j) => j.ficha).filter(Boolean).join(' ')) // só muda se a mesa mudar
  let fichas = $state.raw(null)
  let gente = $state.raw([]) // retratos: só ao abrir, pois pesam
  let hora = $state('')
  let erro = $state('')

  $effect(() => {
    const ids = chave ? chave.split(' ') : []
    const id = campanha.id
    let vale = true
    const buscar = () =>
      banco.estadoDaMesa(ids).then(
        (l) => {
          if (!vale) return
          fichas = l
          hora = new Date().toLocaleTimeString('pt-BR')
          erro = ''
        },
        (e) => vale && (erro = banco.traduzir(e))
      )
    const seVisivel = () => document.hidden || buscar()
    buscar()
    if (!resumo) banco.personagens(id).then((p) => vale && (gente = p), () => {}) // falhou: só fica sem o retrato
    const relogio = setInterval(seVisivel, 15000)
    document.addEventListener('visibilitychange', seVisivel)
    return () => {
      vale = false
      clearInterval(relogio)
      document.removeEventListener('visibilitychange', seVisivel)
    }
  })

  function estado(f) {
    const nivel = nivelSaude(f)
    const ass = f.ass ?? 0
    const max = saudePorNivel(f)
    const penalidade = penalidadeSaude(nivel)
    const pressoes = totalPressoes(f)
    const usadas = f.origensUsadas ?? []
    const avisos = [
      perdido(f) && ['grave', 'Perdido para a Assimilação: agora é seu'],
      !nivel && ['grave', 'Sem Pontos de Saúde'],
      nivel === 1 && ['grave', 'Teste exige 2 Adaptações; agir gasta 1 de Determinação'],
      nivel === 2 && ['grave', '−2 Sucessos; agir gasta 1 de Determinação'],
      nivel > 2 && penalidade && ['', '−1 Sucesso nos testes'],
      nivel && !tempoRecuperacao(f) && ['grave', 'Precisa de tratamento médico'],
      f.det === 0 && ass < 10 && ['grave', 'Estado Suscetível'],
      perdido(f) ? null : f.mutacao ? ['roxo', 'Mutação em andamento'] : f.assimilar && ass && ['roxo', 'Teste de Assimilação pendente'],
      !perdido(f) && pressoes >= 7 && ['grave', 'Perto das 10 Pressões'],
      usadas.length && ['', `Origens usadas: ${usadas.length} de 2`]
    ].filter(Boolean)
    return {
      nivel,
      avisos: resumo ? avisos.filter(([tipo, texto]) => tipo === 'grave' || texto.startsWith('−')) : avisos,
      medidas: [
        ['Saúde', 'saude', nivel ? max - f.dano[6 - nivel] : 0, max, `Nível ${nivel} · ${NIVEIS[nivel]}`],
        ['Determinação', 'det', f.det ?? 0, 10 - ass, `Nível ${10 - ass}`],
        ['Assimilação', 'ass', f.assPontos ?? ass, ass, `Nível ${ass}`],
        ['Pressões', 'pressao', pressoes, 10, 'com 10, o Infectado se perde']
      ].slice(0, resumo ? 2 : 4)
    }
  }
</script>

{#snippet corpo()}
  {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
  {#if !fichas}
    {#if !erro}<p class="fraco">Carregando…</p>{/if}
  {:else}
    <div class="grupo" class:resumo>
      {#each campanha.campanha_jogadores as j (j.jogador)}
        {@const f = fichas.find((x) => x.id === j.ficha)}
        {@const foto = gente.find((p) => p.jogador === j.jogador)?.foto}
        <article aria-label={f?.nome || 'Sem Infectado'}>
          <header>
            {#if !resumo}<span class="retrato" aria-hidden="true">{#if f && foto}<img src={foto} alt="" />{:else}{(f?.nome || '?').trim()[0]}{/if}</span>{/if}
            <div>
              {#if f}<a href="#/campanhas/{campanha.id}/{f.id}" target={resumo ? '_blank' : null} title={resumo ? 'Abre a ficha em outra aba' : null}>{f.nome || 'Sem nome'}</a>{:else}<strong>Sem Infectado</strong>{/if}
              <small>@{j.nome || 'jogador'}{f?.ocupacao ? ` · ${f.ocupacao}` : ''}</small>
            </div>
          </header>
          {#if f}
            {@const e = estado(f)}
            <dl>
              {#each e.medidas as [nome, cor, tem, max, nota]}
                <div>
                  <dt>{nome} <small>{nota}</small></dt>
                  <dd>{tem}/{max}</dd>
                  <span class="barra {cor}" aria-hidden="true"><i style:width="{max ? Math.min(100, (tem / max) * 100) : 0}%"></i></span>
                </div>
              {/each}
            </dl>
            {#if e.avisos.length}
              <ul>{#each e.avisos as [tipo, texto]}<li class={tipo}>{texto}</li>{/each}</ul>
            {/if}
          {:else}
            <p class="fraco">Ainda não escolheu a ficha desta campanha.</p>
          {/if}
        </article>
      {:else}
        <p class="fraco">Ninguém entrou ainda. Na aba Campanha, use Convidar para passar o código.</p>
      {/each}
    </div>
    <p class="fraco">Atualiza sozinho a cada 15 segundos.{resumo ? '' : ' O que o jogador muda no Editar só aparece depois que ele salva.'}</p>
  {/if}
{/snippet}

{#if resumo}
  <details class="cartao" bind:open={aberto} ontoggle={(e) => localStorage.setItem(CHAVE_ABERTO, e.currentTarget.open ? 'aberto' : 'fechado')}>
    <summary><h2>Estado do grupo</h2> {#if hora}<small class="fraco">às {hora}</small>{/if}</summary>
    {@render corpo()}
  </details>
{:else}
  <section class="cartao">
    <div class="topo">
      <h2>Estado do grupo</h2>
      {#if hora}<small class="fraco">Atualizado às {hora}</small>{/if}
    </div>
    {@render corpo()}
  </section>
{/if}

<style>
  .topo {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 4px 12px;
  }
  .grupo {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
    gap: 10px;
  }
  .grupo.resumo {
    margin-top: 10px;
    grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr));
  }
  .resumo article {
    padding: 8px 10px;
    gap: 6px;
  }
  summary {
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary h2 {
    display: inline;
  }
  summary h2::after {
    content: ' ▾';
    color: var(--apagado);
  }
  details:not([open]) summary h2::after {
    content: ' ▸';
  }
  article {
    min-width: 0;
    padding: 12px;
    display: grid;
    gap: 10px;
    align-content: start;
    background: var(--fundo-2);
    border: 1px solid var(--borda);
    border-radius: 6px;
  }
  header {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  header div {
    display: grid;
    min-width: 0;
  }
  header a,
  header strong {
    font-weight: 700;
    color: var(--texto);
    overflow-wrap: anywhere;
  }
  header a:hover {
    color: var(--destaque);
  }
  header small,
  dt small {
    font-size: 0.78rem;
    color: var(--apagado);
  }
  .retrato {
    flex: none;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: var(--fundo);
    border: 1px solid var(--borda);
    font: 600 1.2rem var(--titulo);
    color: var(--apagado);
  }
  .retrato img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  dl {
    margin: 0;
    display: grid;
    gap: 8px;
  }
  dl > div {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 3px 8px;
    font-size: 0.88rem;
  }
  dd {
    margin: 0;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .barra {
    grid-column: 1 / -1;
    height: 6px;
    overflow: hidden;
    background: var(--fundo);
    border-radius: 3px;
  }
  .barra i {
    display: block;
    height: 100%;
    background: var(--cor);
  }
  .saude {
    --cor: #4f8a92;
  }
  .det {
    --cor: #5b78d6;
  }
  .ass {
    --cor: var(--roxo);
  }
  .pressao {
    --cor: var(--perigo);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  li {
    padding: 2px 8px;
    border: 1px solid var(--borda);
    border-radius: 4px;
    font-size: 0.78rem;
    color: var(--texto-2);
  }
  li.grave {
    border-color: var(--perigo);
    color: var(--perigo);
  }
  li.roxo {
    border-color: var(--roxo);
    color: var(--roxo-claro);
  }
</style>
