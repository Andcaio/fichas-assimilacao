<script>
  import { lerFoto } from './foto.js'
  import * as banco from './banco.js'
  import { perdido } from './regras.js'
  import { confirmar } from './aviso.svelte.js'

  // Tela de uma campanha: capa, nome e descrição no alto; abaixo, os personagens com o nick do dono.
  // minhas = fichas desta conta que podem ir para a mesa; onmudou = recarregar a lista de campanhas
  // oncriar(id) = cria uma ficha que entra nesta campanha ao salvar
  let { campanha, usuario, minhas, onmudou, oncriar } = $props()
  const eu = usuario.id
  const souMestre = $derived(campanha.mestre === eu)
  const minhaVaga = $derived(campanha.campanha_jogadores.find((j) => j.jogador === eu))

  const minhaFicha = $derived(minhas.find((f) => f.id === minhaVaga?.ficha))
  const euPerdi = $derived(!!minhaFicha && perdido(minhaFicha))

  let gente = $state(null) // personagens_da_mesa: jogador, nick, ficha, nome, ocupacao, foto
  let erro = $state('')
  let ocupado = $state(false)

  let perdidos = $state([]) // ids das fichas perdidas para a Assimilação (só o Assimilador lê as fichas)

  // recarrega os personagens quando a campanha muda (ou a lista foi recarregada)
  $effect(() => {
    const id = campanha.id
    campanha.campanha_jogadores
    banco.personagens(id).then(
      (p) => (gente = p),
      (e) => (erro = banco.traduzir(e))
    )
    const ids = campanha.campanha_jogadores.map((j) => j.ficha).filter(Boolean)
    if (souMestre) banco.fichasDaMesa(ids).then((l) => (perdidos = l.filter(perdido).map((f) => f.id)), () => {}) // falhou: só fica sem a marca
  })

  // devolve o resultado, ou undefined se falhou (as ações sem retorno devolvem null do banco)
  async function fazer(acao) {
    ocupado = true
    erro = ''
    try {
      return await acao()
    } catch (e) {
      erro = banco.traduzir(e)
    } finally {
      ocupado = false
    }
  }

  // edição pelo mestre
  let editando = $state(false)
  let rascunho = $state({ nome: '', descricao: '', capa: '' })
  function editar() {
    rascunho = { nome: campanha.nome, descricao: campanha.descricao ?? '', capa: campanha.capa ?? '' }
    editando = true
  }
  async function escolherCapa(e) {
    const arquivo = e.currentTarget.files?.[0]
    e.currentTarget.value = ''
    if (arquivo) rascunho.capa = (await lerFoto(arquivo, 900)) ?? rascunho.capa
  }
  async function salvar(e) {
    e.preventDefault()
    const campos = { ...rascunho, nome: rascunho.nome.trim(), descricao: rascunho.descricao.trim() }
    if ((await fazer(() => banco.editarCampanha(campanha.id, campos))) === undefined) return
    editando = false
    onmudou()
  }

  // o Assimilador só lê a ficha que está na mesa: depois da troca, ele não a copia mais
  async function podeSair() {
    if (!euPerdi) return true
    const nome = minhaFicha.nome || 'O Infectado'
    if (!(await confirmar('Trocar de personagem?', `${nome} sai desta campanha. O Assimilador fica com uma cópia nos NPCs dele, e a ficha continua na sua lista.`, { sim: 'Trocar' }))) return false
    ocupado = true
    try {
      await banco.guardarPerdido(campanha.id)
      return true
    } catch {
      return confirmar('A cópia não foi feita', `Não deu para guardar ${nome} nos NPCs do Assimilador. Se trocar assim mesmo, ele deixa de ver a ficha; para ficar com o personagem, ele precisa usar "Virar NPC" antes.`, { sim: 'Trocar assim mesmo', perigo: true })
    } finally {
      ocupado = false
    }
  }
  async function criarNovo() {
    if (await podeSair()) oncriar(campanha.id)
  }
  async function trocarFicha(campo) {
    const ficha = campo.value
    campo.value = minhaVaga.ficha ?? '' // volta sozinho se cancelar ou falhar
    if (!(await podeSair())) return
    if ((await fazer(() => banco.escolherFicha(campanha.id, eu, ficha))) !== undefined) onmudou()
  }
  async function tirar(j) {
    const sair = j.jogador === eu
    const certeza = sair
      ? await confirmar('Sair da campanha?', `Você sai de "${campanha.nome}". Para voltar, vai precisar do código.`, { sim: 'Sair', perigo: true })
      : await confirmar('Tirar da campanha?', `${j.nick || 'Este jogador'} sai de "${campanha.nome}". A ficha continua com ele.`, { sim: 'Tirar', perigo: true })
    if (!certeza) return
    if ((await fazer(() => banco.tirarDaMesa(campanha.id, j.jogador))) === undefined) return
    if (sair) location.hash = '/campanhas'
    else onmudou()
  }
  async function apagar() {
    if (!(await confirmar('Apagar a campanha?', `"${campanha.nome}" some para todos. Os jogadores saem dela; as fichas deles continuam.`, { sim: 'Apagar', perigo: true }))) return
    if ((await fazer(() => banco.apagarCampanha(campanha.id))) !== undefined) location.hash = '/campanhas'
  }

  // convite: o código fica numa janelinha, aberta pelo botão Convidar
  let convite = $state()
  let copiado = $state(false)
  async function copiar() {
    await navigator.clipboard.writeText(campanha.codigo)
    copiado = true
    setTimeout(() => (copiado = false), 1500)
  }
</script>

{#if editando}
  <form class="cartao alto" onsubmit={salvar}>
    <div class="capa">
      {#if rascunho.capa}<img src={rascunho.capa} alt="Capa da campanha" />{:else}<span>{(rascunho.nome || '?').trim()[0]}</span>{/if}
    </div>
    <div class="info">
      <label>
        Nome da campanha
        <input class="campo" maxlength="80" required bind:value={rascunho.nome} />
      </label>
      <label>
        Descrição
        <textarea class="campo" rows="5" maxlength="2000" bind:value={rascunho.descricao} placeholder="Sobre o que é a campanha, onde se passa, o tom…"></textarea>
      </label>
      <div class="linha">
        <label class="secundario arquivo">
          {rascunho.capa ? 'Trocar capa' : 'Escolher capa'}
          <input type="file" accept="image/*" onchange={escolherCapa} />
        </label>
        {#if rascunho.capa}<button type="button" class="secundario" onclick={() => (rascunho.capa = '')}>Remover capa</button>{/if}
      </div>
      <div class="linha">
        <button class="principal" disabled={ocupado}>Salvar</button>
        <button type="button" class="secundario" onclick={() => (editando = false)}>Cancelar</button>
      </div>
    </div>
  </form>
{:else}
  <section class="cartao alto">
    <div class="capa">
      {#if campanha.capa}<img src={campanha.capa} alt="Capa da campanha" />{:else}<span>{campanha.nome.trim()[0]}</span>{/if}
    </div>
    <div class="info">
      <h1>{campanha.nome}</h1>
      <p class="fraco">Assimilador: {souMestre ? 'você' : campanha.mestre_nome || '—'}</p>
      <p class="descricao" class:vazia={!campanha.descricao}>
        {campanha.descricao || (souMestre ? 'Sem descrição ainda. Use Editar para escrever uma e escolher a capa.' : 'Sem descrição.')}
      </p>
      <div class="linha">
        {#if souMestre}
          <button class="principal" onclick={() => convite.showModal()}>Convidar</button>
          <button class="secundario" onclick={editar}>Editar</button>
        {:else if minhaVaga}
          <button class="perigo" onclick={() => tirar(minhaVaga)} disabled={ocupado}>Sair da campanha</button>
        {/if}
      </div>
    </div>
  </section>
{/if}

<section class="cartao">
  <h2>Infectados ({campanha.campanha_jogadores.length})</h2>
  {#if minhaVaga}
    <label class="minha">
      Sua ficha nesta campanha
      <span class="minha-linha">
        <select class="campo" value={minhaVaga.ficha ?? ''} onchange={(e) => trocarFicha(e.currentTarget)} disabled={ocupado}>
          <option value="">— nenhuma —</option>
          {#each minhas as f (f.id)}<option value={f.id}>{f.nome || 'Sem nome'}</option>{/each}
        </select>
        {#if minhaVaga.ficha}<a class="principal abrir" href="#/{minhaVaga.ficha}">Abrir minha ficha</a>{/if}
      </span>
    </label>
    {#if euPerdi || !minhaVaga.ficha}
      <div class="trocar" class:perdi={euPerdi}>
        <p>
          {#if euPerdi}<b>{minhaFicha.nome || 'O seu Infectado'} se perdeu para a Assimilação.</b> Ponha outro personagem no lugar: crie um novo ou escolha uma ficha acima.
          {:else}Você está sem personagem nesta campanha. Crie um novo ou escolha uma ficha acima.{/if}
        </p>
        <button class="principal" onclick={criarNovo} disabled={ocupado}>Criar novo Infectado</button>
        <small class="fraco">Ele entra na campanha sozinho quando você salvar a ficha.</small>
      </div>
    {/if}
  {/if}
  {#if gente === null}
    <p class="fraco">Carregando…</p>
  {:else}
    <div class="personagens">
      {#each gente as p (p.jogador)}
        <!-- o jogador abre a própria ficha (para jogar); o Assimilador abre a de qualquer um, só para ler -->
        {@const abrir = !p.ficha ? '' : p.jogador === eu ? `#/${p.ficha}` : souMestre ? `#/campanhas/${campanha.id}/${p.ficha}` : ''}
        <div class="vaga">
          <svelte:element this={abrir ? 'a' : 'div'} class="personagem" href={abrir || undefined} title={p.jogador === eu && abrir ? 'Abrir a sua ficha' : undefined}>
            <span class="retrato">{#if p.foto}<img src={p.foto} alt="" />{:else}{(p.nome || '?').trim()[0]}{/if}</span>
            <span class="texto">
              <strong>{p.ficha ? p.nome || 'Sem nome' : 'Sem Infectado'}</strong>
              {#if p.ocupacao}<small>{p.ocupacao}</small>{/if}
              {#if perdidos.includes(p.ficha)}<small class="perdido">Perdido para a Assimilação: agora é seu</small>{/if}
              <small class="nick">@{p.nick || 'jogador'}{p.jogador === eu ? ' (você)' : ''}</small>
            </span>
          </svelte:element>
          {#if souMestre}
            <button class="tirar" title="Tirar {p.nick || 'jogador'} da campanha" aria-label="Tirar {p.nick || 'jogador'} da campanha" onclick={() => tirar(p)} disabled={ocupado}>×</button>
          {/if}
        </div>
      {:else}
        <p class="fraco">Ninguém entrou ainda.{souMestre ? ' Use Convidar para passar o código.' : ''}</p>
      {/each}
    </div>
  {/if}
</section>

{#if souMestre}
  <div class="linha"><button class="perigo" onclick={apagar} disabled={ocupado}>Apagar campanha</button></div>
{/if}
{#if erro}<p class="erro" role="alert">{erro}</p>{/if}

{#if souMestre}
<dialog bind:this={convite} class="convite">
  <h2>Convidar jogadores</h2>
  <p class="fraco">Passe este código. O jogador entra em Campanhas → Entrar numa campanha.</p>
  <span class="codigo">{campanha.codigo}</span>
  <div class="linha">
    <button class="principal" onclick={copiar}>{copiado ? 'Copiado!' : 'Copiar código'}</button>
    <button class="secundario" onclick={() => convite.close()}>Fechar</button>
  </div>
</dialog>
{/if}

<style>
  .trocar {
    max-width: 480px;
    padding: 12px 14px;
    display: grid;
    gap: 8px;
    justify-items: start;
    border: 1px solid var(--borda);
    border-radius: 6px;
    background: var(--fundo-2);
  }
  .trocar.perdi {
    border-color: var(--perigo);
  }
  .trocar p {
    margin: 0;
  }
  .minha-linha {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
  .minha-linha select {
    flex: 1 1 200px;
    width: auto;
  }
  .abrir {
    text-decoration: none;
    white-space: nowrap;
    text-transform: none; /* fica dentro do rótulo, que é em maiúsculas pequenas */
    letter-spacing: 0;
    font-size: 0.9rem;
  }
  .alto {
    grid-template-columns: 260px minmax(0, 1fr);
    gap: 18px;
    align-items: start;
  }
  @media (max-width: 600px) {
    .alto {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .capa {
    aspect-ratio: 4 / 3;
    border-radius: 6px;
    overflow: hidden;
    background: var(--fundo);
    border: 1px solid var(--borda);
    display: grid;
    place-items: center;
    font: 700 3rem var(--titulo);
    color: var(--borda);
  }
  .capa img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .info {
    display: grid;
    gap: 10px;
    align-content: start;
  }
  .info h1 {
    line-height: 1.1;
  }
  .descricao {
    margin: 0;
    white-space: pre-line;
    line-height: 1.45;
  }
  .descricao.vazia {
    color: var(--apagado);
    font-style: italic;
  }
  textarea {
    resize: vertical;
  }
  .arquivo {
    display: inline-block;
    cursor: pointer;
    font-size: inherit;
    text-transform: none;
    letter-spacing: 0;
    color: var(--texto);
  }
  .arquivo input {
    display: none;
  }
  .minha {
    max-width: 480px;
  }
  .personagens {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 8px;
  }
  .personagem {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border: 1px solid var(--borda);
    border-radius: 6px;
    background: var(--fundo-2);
    color: inherit;
    text-decoration: none;
    min-width: 0;
  }
  a.personagem:hover {
    border-color: var(--destaque);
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
  .texto {
    display: grid;
    min-width: 0;
  }
  .texto > * {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .texto small {
    color: var(--apagado);
    font-size: 0.82rem;
  }
  .texto .perdido {
    color: var(--perigo);
    font-weight: 600;
  }
  .texto .nick {
    color: var(--destaque);
  }
  .vaga {
    position: relative;
    min-width: 0;
  }
  .vaga .personagem {
    height: 100%;
    box-sizing: border-box;
    padding-right: 28px;
  }
  /* × de tirar o jogador, no canto do cartão */
  .tirar {
    position: absolute;
    top: 4px;
    right: 4px;
    background: none;
    border: 0;
    color: var(--apagado);
    font-size: 1.1rem;
    line-height: 1;
    padding: 2px 6px;
  }
  .tirar:hover {
    color: var(--perigo);
  }
  .convite {
    background: var(--cartao);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: 10px;
    padding: 20px 24px;
    max-width: 360px;
    display: grid;
    gap: 12px;
  }
  .convite:not([open]) {
    display: none;
  }
  .convite::backdrop {
    background: #000a;
  }
  .convite h2 {
    color: var(--destaque);
  }
  .codigo {
    font: 700 2rem var(--titulo);
    letter-spacing: 0.25em;
    color: var(--destaque);
    text-align: center;
  }
</style>
