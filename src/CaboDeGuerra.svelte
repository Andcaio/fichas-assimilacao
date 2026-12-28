<script>
  import { marcador, usarPonto, mudarAssimilacao, mudarDeterminacao } from './regras.js'

  // Cabo de Guerra da ficha original. editavel = os Níveis (círculos) podem ser digitados;
  // os pontos sempre podem ser gastos e recuperados com um clique.
  // livre = pode baixar a Determinação mesmo com o Teste de Assimilação pendente (no Editar)
  let { ficha = $bindable(), editavel = true, livre = false } = $props()

  // clicar seleciona o número: digitar troca em vez de juntar ("9" + "3" virava 10);
  // campo vazio não muda nada e volta ao valor ao sair
  const selecionar = (e) => e.currentTarget.select()
  const restaurar = (e, v) => (e.currentTarget.value = v)
</script>

<div class="caixa">
<section class="trilha">
  <!-- os círculos são os Níveis (somam 10); os espaços são os pontos, clique para gastar -->
  <label class="circulo">
    <span>Determinação</span>
    {#if editavel}
      <input
        type="number"
        min="0"
        max="10"
        title="Clique e digite o Nível de Determinação"
        onfocus={selecionar}
        onblur={(e) => restaurar(e, 10 - ficha.ass)}
        bind:value={() => 10 - ficha.ass, (v) => v != null && mudarDeterminacao(ficha, v)}
      />
    {:else}
      <output>{10 - (ficha.ass ?? 0)}</output>
    {/if}
  </label>
  <div class="marcadores" role="group" aria-label="Pontos de Determinação e de Assimilação">
    {#each { length: 10 }, j}
      {@const m = marcador(j + 1, ficha)}
      <button
        type="button"
        class="marcador {m}"
        aria-label={m.startsWith('det') ? `Ponto de Determinação ${j + 1}` : `Ponto de Assimilação ${10 - j}`}
        aria-pressed={!m.endsWith('gasto')}
        onclick={() => usarPonto(ficha, j + 1, livre)}
      ></button>
    {/each}
  </div>
  <label class="circulo ass">
    <span>Assimilação</span>
    {#if editavel}
      <input
        type="number"
        min="0"
        max="10"
        title="Clique e digite o Nível de Assimilação"
        onfocus={selecionar}
        onblur={(e) => restaurar(e, ficha.ass)}
        bind:value={() => ficha.ass, (v) => v != null && mudarAssimilacao(ficha, v)}
      />
    {:else}
      <output>{ficha.ass ?? 0}</output>
    {/if}
  </label>
</section>
</div>

<style>
  /* o arranjo depende da largura disponível (ficha inteira ou coluna do painel), não da tela */
  .caixa {
    container-type: inline-size;
  }
  .trilha {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 0;
    border-top: 3px solid var(--borda-circulo, var(--vermelho));
    border-bottom: 3px solid var(--linha-ass, #1f5b61);
  }
  .circulo {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .circulo span {
    color: var(--rotulo-cabo, var(--rotulo));
    font-family: var(--titulo);
    font-size: 1.15em; /* em: encolhe junto onde o espaço é menor (painel) */
    white-space: nowrap;
  }
  .circulo input,
  .circulo output {
    width: 52px;
    height: 52px;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    border: 3px solid var(--borda-circulo, var(--vermelho));
    border-radius: 50%;
    background: var(--circulo, #fff);
    color: inherit;
    text-align: center;
    font-size: 1.5rem;
    font-weight: 700;
    appearance: textfield;
  }
  .circulo.ass span {
    color: var(--rotulo-ass, var(--rotulo-cabo, var(--rotulo)));
  }
  .circulo.ass :is(input, output) {
    border-color: var(--borda-ass, var(--borda-circulo, var(--vermelho)));
  }
  .circulo input {
    cursor: text;
  }
  .circulo input:hover,
  .circulo input:focus {
    outline: 2px dashed var(--rotulo-cabo, var(--rotulo));
    outline-offset: 2px;
  }
  .circulo input::-webkit-inner-spin-button {
    appearance: none;
  }
  .marcadores {
    flex: 1;
    display: flex;
    justify-content: space-between;
    gap: 2px;
  }
  .marcador {
    position: relative;
    flex: 0 1 36px;
    min-width: 0;
    aspect-ratio: 2;
    padding: 0;
    border: 0;
    background: none;
  }
  /* o laço fica no ::before para o botão inteiro continuar clicável (clip-path corta o clique) */
  .marcador::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--vazia, #d3cabd);
    clip-path: polygon(0 0, 50% 50%, 100% 0, 100% 100%, 50% 50%, 0 100%);
  }
  .marcador.det::before {
    background: var(--cor-det, var(--azul));
  }
  .marcador.ass::before {
    background: var(--cor-ass, #6b6a2e);
  }
  .marcador.gasto {
    opacity: 0.3;
  }
  @container (max-width: 520px) {
    .trilha {
      flex-wrap: wrap;
      justify-content: space-between;
    }
    .marcadores {
      order: 3;
      flex-basis: 100%;
      flex-wrap: nowrap;
    }
  }
</style>
