<script>
  import { CRIACAO, aindaCabe } from './regras.js'

  let { ficha, regras } = $props()

  // Resumo de Criação de Infectados (Livro Base, pág. 91): [pronto?, passo, o que fazer, página]
  const passos = $derived([
    [ficha.nome, 'Nome', 'Dê um nome ao seu Infectado.', 75],
    [ficha.evento && ficha.ocupacao, 'Origens', 'Um Evento Marcante (passado) e uma Ocupação (atual).', 76],
    [ficha.geracao, 'Geração', 'Pré-Colapso, Colapso ou Pós-Colapso.', 78],
    [
      ficha.proposito1 && ficha.proposito2 && ficha.propositoColetivo && ficha.propositoColetivo2,
      'Propósitos',
      'Dois Propósitos Pessoais e dois Coletivos, escolhidos entre os que o grupo sugeriu.',
      79
    ],
    [
      regras.instintosLivres === CRIACAO.instintosLivres &&
        regras.aptidoes === CRIACAO.aptidoes &&
        Object.values(ficha.instintos).every((v) => v <= CRIACAO.maxInstinto),
      'Aptidões',
      `Instintos: 1 em cada + 3 pontos livres, máx. 3 (${regras.instintosLivres}/3). ` +
        `Conhecimentos e Práticas: 7 pontos, máx. 2 (${regras.aptidoes}/7).`,
      80
    ],
    [
      ficha.ass === regras.assInicial,
      'Cabo de Guerra',
      `Determinação ${10 - regras.assInicial} e Assimilação ${regras.assInicial}` +
        `${regras.assInicial > 1 ? ' (com Estágio Avançado)' : ''}; o Assimilador pode mudar. ` +
        'Faça um Teste de Assimilação para cada Nível inicial (pág. 124).',
      81
    ],
    [true, 'Saúde', 'Calculada sozinha: 1 + Potência + Resolução em cada nível.', 82],
    [
      regras.xp <= CRIACAO.xp && (regras.xp === CRIACAO.xp || !aindaCabe(ficha)),
      'Características',
      `7 de Experiência em Características (veja o requisito de cada uma) ou para subir ` +
        `Conhecimentos e Práticas, a 2× o nível desejado (${regras.xp}/7)` +
        (regras.xp < CRIACAO.xp && !aindaCabe(ficha) ? '; a sobra não compra mais nada.' : '.'),
      83
    ]
  ])
</script>

<!-- as regras ficam escondidas num "?" no canto; o ponto vermelho avisa que há algo fora da regra -->
<button class="ajuda" popovertarget="regras-criacao" aria-label="Regras de criação" class:alerta={regras.avisos.length}>?</button>
<aside id="regras-criacao" popover>
  <h2>Criação de Infectado <small>Livro Base, capítulo 2</small></h2>
  <ol>
    {#each passos as [ok, passo, texto, pag]}
      <li class:ok><b>{passo}:</b> {texto} <small>pág. {pag}</small></li>
    {/each}
    <li class:ok={ficha.pacote}>
      <b>Equipamento inicial:</b>
      {ficha.pacote ? `Pacote ${ficha.pacote}.` : 'nenhum pacote escolhido; dá para pôr os itens à mão na aba Inventário.'}
      <small>pág. 90</small>
    </li>
  </ol>
  {#if regras.avisos.length}
    <ul>
      {#each regras.avisos as aviso}<li>{aviso}</li>{/each}
    </ul>
  {/if}
  <p>Quando terminar, clique em Salvar no topo: isso encerra a criação e libera o Teste de Assimilação inicial.</p>
</aside>

<style>
  .ajuda {
    position: fixed;
    right: 20px;
    bottom: 20px;
    z-index: 10;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: 0;
    background: var(--vermelho);
    color: #fff;
    font: 700 1.5rem var(--titulo);
    box-shadow: 0 2px 8px #0005;
  }
  .ajuda.alerta::after {
    content: '';
    position: absolute;
    top: 2px;
    right: 2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #e8a33d;
    border: 2px solid #fff;
  }
  aside {
    inset: auto 20px 80px auto;
    width: min(460px, calc(100vw - 40px));
    max-height: calc(100vh - 120px);
    overflow: auto;
    margin: 0;
    box-sizing: border-box;
    box-shadow: 0 4px 20px #0005;
    background: #fbf8f3;
    border: 2px solid var(--vermelho);
    padding: 16px 24px;
  }
  h2 {
    color: var(--vermelho);
    font-size: 1.5rem;
  }
  h2 small,
  ol small {
    font: 400 0.8rem system-ui, sans-serif;
    color: #8a7b6d;
  }
  ol {
    list-style: none;
    counter-reset: passo;
    display: grid;
    gap: 7px;
    margin: 10px 0 0;
    padding: 0;
  }
  ol li {
    counter-increment: passo;
    position: relative;
    padding-left: 32px;
    font-size: 0.92rem;
  }
  ol li::before {
    content: counter(passo);
    position: absolute;
    left: 0;
    top: -1px;
    width: 22px;
    height: 22px;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    border: 2px solid #b9ad9e;
    border-radius: 50%;
    font-size: 0.75rem;
    font-weight: 700;
    color: #6b5d50;
  }
  ol li.ok::before {
    content: '✓';
    background: #3d7a4a;
    border-color: #3d7a4a;
    color: #fff;
  }
  ul {
    margin: 12px 0 0;
    padding: 8px 12px 8px 28px;
    background: #fbe9e7;
    color: #8c1d18;
    border-radius: 4px;
  }
  p {
    font-size: 0.8rem;
    color: #6b5d50;
    margin: 10px 0 0;
  }
  @media (max-width: 760px) {
    aside {
      padding: 14px;
    }
  }
</style>
