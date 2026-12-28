<script>
  import { GERACOES, PACOTES, escolherPacote, itensDoPacote } from './regras.js'
  import { lerFoto } from './foto.js'

  let { ficha = $bindable() } = $props()

  // passo 1 da criação (Livro Base, págs. 75–79): campo, rótulo, dica, página
  const IDENTIDADE = [
    ['nome', 'Infectado', 'Como ele é chamado.', 75],
    ['ocupacao', 'Ocupação', 'O que faz hoje para sobreviver ou ajudar o Refúgio.', 76],
    ['evento', 'Evento Marcante', 'Algo do passado que marcou a vida dele.', 76]
  ]
  const PROPOSITOS = [
    ['proposito1', 'Propósito Pessoal 1', 'Um objetivo dele, em frase curta.', 79],
    ['proposito2', 'Propósito Pessoal 2', 'Outro objetivo dele.', 79],
    ['propositoColetivo', 'Propósito Coletivo 1', 'Um objetivo escolhido entre os que o grupo sugeriu.', 79],
    ['propositoColetivo2', 'Propósito Coletivo 2', 'Outro objetivo do grupo.', 79]
  ]

  let seletorFoto = $state()
  async function escolherFoto(e) {
    const arquivo = e.currentTarget.files[0]
    e.currentTarget.value = ''
    if (arquivo) ficha.foto = (await lerFoto(arquivo)) ?? ficha.foto
  }
</script>

{#snippet campo([chave, rotulo, dica, pag])}
  <label>
    {rotulo}
    <input class="campo" bind:value={ficha[chave]} />
    <small>{dica} <span>pág. {pag}</span></small>
  </label>
{/snippet}

<!-- mesmo layout e estilo do painel de edição: três colunas, rótulos e campos iguais -->
<form class="painel" onsubmit={(e) => (e.preventDefault(), (ficha.escrita = false))}>
  <section>
    <div class="identidade">
      <div class="foto">
        <button type="button" class="retrato" onclick={() => seletorFoto.click()} title="Escolher foto" aria-label="Escolher foto do personagem">
          {#if ficha.foto}<img src={ficha.foto} alt="" />{:else}{(ficha.nome || '?').trim()[0]}{/if}
        </button>
        {#if ficha.foto}
          <button type="button" class="link" onclick={() => (ficha.foto = '')}>Remover</button>
        {:else}
          <small>+ foto</small>
        {/if}
        <input bind:this={seletorFoto} type="file" accept="image/*" hidden onchange={escolherFoto} />
      </div>
      <div class="campos">
        {#each IDENTIDADE as c}{@render campo(c)}{/each}
        <label>
          Geração
          <select class="campo" bind:value={ficha.geracao}>
            <option value="">—</option>
            {#each GERACOES as g}<option>{g}</option>{/each}
          </select>
          <small>Quando nasceu em relação ao Colapso. <span>pág. 78</span></small>
        </label>
      </div>
    </div>
  </section>

  <section>
    <h2>Propósitos</h2>
    <div class="campos">
      {#each PROPOSITOS as c}{@render campo(c)}{/each}
    </div>
  </section>

  <section>
    <h2>Equipamento inicial</h2>
    <div class="cartao campos">
      <label>
        Pacote
        <select class="campo" bind:value={() => ficha.pacote ?? '', (v) => escolherPacote(ficha, v)}>
          <option value="">escolha um pacote</option>
          {#each Object.keys(PACOTES) as p}<option>{p}</option>{/each}
        </select>
        <small>
          {ficha.pacote ? `${itensDoPacote(ficha.pacote)}. ` : ''}Vestuário, cantil e mochila todos já têm. O pacote vai para a
          aba Inventário, onde dá para trocar e incluir itens. <span>pág. 90</span>
        </small>
      </label>
    </div>
    <div class="cartao passo">
      <h4>Passo 1 de 2 · História</h4>
      <p>No próximo passo você distribui os Instintos e as Aptidões, com a história já preenchida.</p>
      <button class="continuar">Continuar: Instintos e Aptidões →</button>
    </div>
  </section>
</form>

<style>
  /* valores copiados do Painel.svelte para as duas telas da criação ficarem iguais */
  .painel {
    color-scheme: dark;
    max-width: 1240px;
    margin: 0 auto;
    padding: 8px 16px 40px;
    display: grid;
    grid-template-columns: 400px 1fr 1.3fr;
    gap: 28px;
    color: var(--texto);
  }
  section {
    min-width: 0;
  }
  h2 {
    font-size: 1.3rem;
    text-align: center;
    letter-spacing: 0.05em;
    margin-bottom: 8px;
  }
  .identidade {
    display: flex;
    gap: 14px;
    align-items: flex-start;
  }
  .foto {
    display: grid;
    justify-items: center;
    gap: 4px;
  }
  .foto small {
    color: var(--apagado);
    font-size: 0.7rem;
  }
  .retrato {
    flex: none;
    width: 72px;
    height: 72px;
    padding: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: var(--cartao);
    border: 1px solid var(--borda);
    font: 600 2rem var(--titulo);
    color: var(--apagado);
    cursor: pointer;
  }
  .retrato:hover {
    border-color: var(--destaque);
  }
  .retrato img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .link {
    background: none;
    border: 0;
    padding: 0;
    color: var(--apagado);
    font-size: 0.7rem;
    text-decoration: underline;
  }
  .campos {
    flex: 1;
    display: grid;
    gap: 10px;
  }
  .campos label {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--apagado);
  }
  .campo {
    box-sizing: border-box;
    width: 100%;
    margin-top: 2px;
    background: var(--fundo);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: 4px;
    padding: 5px 8px;
    font: inherit;
    font-size: 0.95rem;
    text-transform: none;
    letter-spacing: 0;
  }
  .campo:focus {
    outline: 2px solid var(--destaque);
    outline-offset: -1px;
  }
  label small {
    display: block;
    margin-top: 2px;
    font-size: 0.78rem;
    text-transform: none;
    letter-spacing: 0;
    color: #8a7f76;
  }
  label small span {
    color: #6f665e;
  }
  .cartao {
    background: var(--cartao);
    border-radius: 6px;
    padding: 12px 14px;
    margin-bottom: 10px;
  }
  .cartao .campo {
    background: var(--fundo);
  }
  .passo h4 {
    font-size: 1.05rem;
    color: var(--destaque);
  }
  .passo p {
    margin: 6px 0 12px;
    font-size: 0.92rem;
    line-height: 1.4;
  }
  .continuar {
    background: var(--vermelho);
    color: #fff;
    border: 0;
    border-radius: 4px;
    padding: 8px 18px;
    font-weight: 600;
  }
  @media (max-width: 980px) {
    .painel {
      grid-template-columns: 1fr;
    }
  }
</style>
