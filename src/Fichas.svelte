<script>
  import { avisar, confirmar } from './aviso.svelte.js'
  import Painel from './Painel.svelte'
  import Escrita from './Escrita.svelte'
  import Topo from './Topo.svelte'
  import Campanhas from './Campanhas.svelte'
  import Perfil from './Perfil.svelte'
  import Inicio from './Inicio.svelte'
  import ChatMesa from './ChatMesa.svelte'
  import DadosNaTela from './DadosNaTela.svelte'
  import { ligarMesa, daMesa, tela } from './tela.svelte.js'
  import Entregas from './Entregas.svelte'
  import OpcoesDados from './OpcoesDados.svelte'
  import { lembrar } from './recentes.js'
  import { novaFicha, atualizar, encerrarCriacao, INSTINTOS, perdido } from './regras.js'
  import { temBanco, baixar, enviar, apagar, paraBanco, mesclar, campanhas, escolherFicha, enviarRolagem, nomeDe, traduzir, canalDados, pendencias } from './banco.js'

  // usuario = conta logada (null sem banco). Cada conta tem a sua cópia local, para quem divide o
  // computador não ver nem enviar as fichas do outro.
  let { usuario = null, onsair } = $props()
  const CHAVE = usuario ? `fichas-assimilacao:${usuario.id}` : 'fichas-assimilacao'
  // fichas de antes do login ficam com a primeira conta que entrar neste navegador
  if (usuario && !localStorage.getItem(CHAVE) && localStorage.getItem('fichas-assimilacao')) {
    localStorage.setItem(CHAVE, localStorage.getItem('fichas-assimilacao'))
    localStorage.removeItem('fichas-assimilacao')
  }

  const ler = (json) => JSON.parse(json ?? '[]').map(atualizar)
  let fichas = $state(ler(localStorage.getItem(CHAVE)))
  $effect(() => {
    const json = JSON.stringify(fichas)
    try {
      localStorage.setItem(CHAVE, json)
    } catch {
      avisar('Sem espaço no navegador', 'Não deu para salvar as fichas aqui. Remova alguma foto ou ficha antiga.')
    }
  })

  // rotas por hash: #/ = início, #/fichas = lista, #/<id> = ficha aberta, #/campanhas…, #/perfil
  let id = $state(location.hash.slice(2))

  // fichas e campanhas abertas por último, para a tela Início (só neste navegador)
  const RECENTES = CHAVE + ':recentes'
  let recentes = $state(JSON.parse(localStorage.getItem(RECENTES) ?? '[]'))
  function visitar(rota) {
    const chave = rota.startsWith('campanhas/') ? 'c:' + rota.split('/')[1] : fichas.some((f) => f.id === rota) ? 'f:' + rota : null
    if (!chave || recentes[0] === chave) return
    recentes = lembrar(recentes, chave)
    localStorage.setItem(RECENTES, JSON.stringify(recentes))
  }
  visitar(id)
  const aberta = $derived(fichas.findIndex((f) => f.id === id))
  // o site todo usa o visual escuro do painel; a ficha aberta fica salva (modo de jogo) ou editando
  const painel = $derived(aberta >= 0 && fichas[aberta].travada)

  // campanhas em que a ficha aberta está: a rolagem pode ir para o chat de uma delas
  let mesas = $state([])
  let mesaId = $state('')
  let chatAberto = $state(false)
  const fichaAberta = $derived(aberta >= 0 && fichas[aberta].nuvem ? fichas[aberta].id : '')
  $effect(() => {
    const fid = fichaAberta
    mesas = []
    if (!fid || !usuario) return
    campanhas().then(
      (l) => {
        mesas = l.filter((c) => c.campanha_jogadores.some((j) => j.jogador === usuario.id && j.ficha === fid))
        if (!mesas.some((c) => c.id === mesaId)) mesaId = mesas[0]?.id ?? ''
      },
      () => {} // sem conexão: a ficha funciona normal, só sem o chat
    )
  })
  const mesa = $derived(mesas.find((c) => c.id === mesaId))
  async function enviarAoChat(rolagem) {
    try {
      await enviarRolagem(mesa.id, fichas[aberta].nome || 'Sem nome', nomeDe(usuario), rolagem)
      if (matchMedia('(min-width: 1100px)').matches) chatAberto = true // em tela menor o chat cobriria a caixa de rolagem
    } catch (e) {
      throw new Error(traduzir(e))
    }
  }

  // dados 3D da campanha aberta (ou da campanha da ficha): o que se rola aqui cai na tela dos outros
  // da mesa na hora, e o que eles rolam cai aqui
  const campanhaAtual = $derived(id.startsWith('campanhas/') ? id.split('/')[1] : (mesa?.id ?? ''))
  const logado = $derived(!!usuario)
  $effect(() => {
    const cid = campanhaAtual
    if (!cid || !logado || !temBanco) return
    const canal = canalDados(cid, daMesa)
    ligarMesa(canal, cid)
    return () => {
      ligarMesa(null)
      canal.sair()
    }
  })

  // banco compartilhado: o localStorage continua como cópia local (e guarda rascunhos e edições em curso)
  const PENDENTES = CHAVE + ':pendentes' // ids que mudaram aqui e ainda não chegaram ao banco
  const pendentes = new Set(JSON.parse(localStorage.getItem(PENDENTES) ?? '[]'))
  const guardarPendentes = () => localStorage.setItem(PENDENTES, JSON.stringify([...pendentes]))
  let estadoBanco = $state(temBanco ? 'carregando' : 'local') // 'ok' | 'erro'
  let sincronizou = $state(false) // só envia depois de saber o que já está no banco
  const aoAbrir = new Map(fichas.map((f) => [f.id, JSON.stringify(f)])) // para saber o que mudou antes da 1ª resposta do banco
  const marcadas = new Set() // as que mudaram nesse meio tempo
  const enviadas = new Map() // id -> JSON que o banco tem
  const timers = new Map()
  let fichasEsperando = $state(false) // há ficha mudada que não conseguiu ir

  async function sincronizar() {
    // com uma ficha aberta, não troca ela por baixo de quem está usando; a 1ª vez precisa rodar, senão
    // quem abre o site direto na ficha nunca envia nada
    const primeira = !sincronizou
    if (!temBanco || (aberta >= 0 && !primeira)) return
    try {
      const remotas = (await baixar(usuario.id)).map(atualizar)
      if (aberta >= 0 && !primeira) return
      for (const r of remotas) enviadas.set(r.id, JSON.stringify(paraBanco(r)))
      // o que esperava envio e já é igual ao banco não espera mais
      if (primeira) for (const f of fichas) if (enviadas.get(f.id) === JSON.stringify(paraBanco(f)) && pendentes.delete(f.id)) guardarPendentes()
      fichas = mesclar($state.snapshot(fichas), remotas, pendentes)
      estadoBanco = 'ok'
      sincronizou = true
      if (!pendentes.size) fichasEsperando = false
    } catch (e) {
      console.error(e)
      estadoBanco = 'erro'
      if (pendentes.size) fichasEsperando = true
    }
  }
  sincronizar()
  // NPCs, Conflitos, Refúgios e anotações que não foram: a cada 15 s, ao abrir o site e quando a internet volta
  if (temBanco && usuario) {
    pendencias.ligar(CHAVE + ':material:', (v) => (tela.esperando = v))
    pendencias.reenviar()
  }
  $effect(() => {
    const t = setInterval(() => (sincronizar(), pendencias.reenviar()), 15000)
    return () => clearInterval(t)
  })

  // ficha salva (travada) que mudou sobe para o banco; editando ou em criação, só sobe no Salvar
  $effect(() => {
    if (!sincronizou) {
      // sem resposta do banco ainda: marca o que mudou aqui, para a 1ª sincronização não trazer a versão antiga por cima
      if (!temBanco) return
      for (const f of fichas) {
        if (!f.travada) continue // em edição já vale a daqui
        const mudou = aoAbrir.get(f.id) !== JSON.stringify(f)
        if (mudou && !pendentes.has(f.id)) marcadas.add(f.id), pendentes.add(f.id), guardarPendentes()
        // voltou ao que era: não segura a versão do banco, que pode ser mais nova
        else if (!mudou && marcadas.delete(f.id)) pendentes.delete(f.id), guardarPendentes()
      }
      return
    }
    for (const f of fichas) {
      if (!f.travada) continue
      const json = JSON.stringify(paraBanco(f))
      if (enviadas.get(f.id) !== json) agendar(f.id, json)
    }
  })
  function agendar(id, json) {
    if (!pendentes.has(id)) pendentes.add(id), guardarPendentes()
    clearTimeout(timers.get(id))
    timers.set(id, setTimeout(async () => {
      try {
        await enviar(JSON.parse(json))
        enviadas.set(id, json)
        const f = fichas.find((x) => x.id === id)
        // criada para uma campanha: entra nela no lugar da ficha anterior, agora que o banco já a tem
        if (f?.paraMesa) {
          await escolherFicha(f.paraMesa, usuario.id, id)
          delete f.paraMesa
        }
        if (f) f.nuvem = true
        if (!f || JSON.stringify(paraBanco(f)) === json) pendentes.delete(id), guardarPendentes()
        if (!pendentes.size) fichasEsperando = false
        estadoBanco = 'ok'
      } catch (e) {
        console.error(e)
        estadoBanco = 'erro'
        fichasEsperando = true
        timers.set(id, setTimeout(() => agendar(id, json), 15000)) // tenta de novo; mudança nova cancela este
      }
    }, 800))
  }

  const criar = () => criarPara('')
  function criarPara(campanha) {
    const f = novaFicha()
    if (campanha) f.paraMesa = campanha
    fichas.push(f)
    location.hash = '/' + f.id
  }

  // sair de uma ficha ainda em criação (nunca salva) pergunta se salva; "Não salvar" descarta a ficha
  let destino = $state(null) // hash para onde ia quando a pergunta abriu
  let pergunta = $state()
  $effect(() => {
    if (destino !== null && !pergunta.open) pergunta.showModal()
  })
  function mudouHash() {
    const novo = location.hash.slice(2)
    if (novo !== id && fichas[aberta]?.nova) {
      history.replaceState(null, '', '#/' + id) // fica na ficha até responder
      destino = novo
    } else {
      id = novo
      visitar(novo)
      if (!novo || novo === 'fichas') sincronizar() // voltou para as listas: pega o que mudou em outro aparelho
    }
  }
  // Editar guarda uma cópia da ficha salva; Cancelar volta para ela.
  // shortcut: a cópia fica só na memória, recarregar a página no meio da edição perde o Cancelar
  let copia = $state(null)
  const podeCancelar = $derived(copia?.id === fichas[aberta]?.id)
  function editar() {
    copia = $state.snapshot(fichas[aberta])
    fichas[aberta].travada = false
  }
  async function cancelar() {
    const mudou = JSON.stringify(paraBanco(copia)) !== JSON.stringify(paraBanco(fichas[aberta])) // sem a trava, que o Editar sempre muda
    if (mudou && !(await confirmar('Descartar alterações?', 'O que você mudou desde que clicou em Editar será perdido.', { sim: 'Descartar', nao: 'Continuar editando', perigo: true }))) return
    fichas[aberta] = copia
    copia = null
  }
  function salvar() {
    const f = fichas[aberta]
    // subir Instinto gasta a liberação da última mutação
    if (copia && INSTINTOS.some((n) => f.instintos[n] > copia.instintos[n])) f.instintoLiberado = false
    copia = null
    if (f.criacao) encerrarCriacao(f)
    Object.assign(f, { travada: true, nova: false, escrita: false })
  }
  function responder(opcao) {
    const ir = destino
    pergunta.close()
    if (opcao === 'ficar') return
    if (opcao === 'salvar') salvar()
    else fichas.splice(aberta, 1)
    location.hash = '/' + ir
  }

  async function excluir(i) {
    const f = fichas[i]
    if (!(await confirmar('Excluir a ficha?', `"${f.nome || 'Sem nome'}" será excluída. Não dá para desfazer.`, { sim: 'Excluir', perigo: true }))) return
    if (temBanco && f.nuvem) {
      try {
        await apagar(f.id)
      } catch (e) {
        avisar('A ficha não foi excluída', `Não deu para excluir no banco, então ela continua aqui. (${e.message})`)
        return
      }
    }
    clearTimeout(timers.get(f.id))
    if (pendentes.delete(f.id)) guardarPendentes()
    fichas = fichas.filter((x) => x.id !== f.id) // a lista pode ter mudado enquanto a pergunta estava aberta
  }
</script>

<DadosNaTela />
{#if fichasEsperando || tela.esperando}
  <p class="esperando" role="status">Sem conexão. O que você mudou está guardado neste navegador e vai sozinho quando ela voltar.</p>
{/if}

<!-- outra aba salvou: recarrega para não sobrescrever com dados velhos -->
<svelte:window
  onhashchange={mudouHash}
  onfocus={sincronizar}
  ononline={() => (sincronizar(), pendencias.reenviar())}
  onbeforeunload={(e) => pendencias.soNaMemoria() && e.preventDefault()}
  onstorage={(e) => e.key === CHAVE && (fichas = ler(e.newValue))}
/>

{#if aberta >= 0}
  <Topo rota="fichas" {usuario} {onsair} oncriar={criar} />
  <nav>
    <span class="acoes">
      <a class="ir" href="#/fichas"><span class="seta" aria-hidden="true">←</span> Todas as fichas</a>
      {#if mesa}
        <a class="ir campanha" href="#/campanhas/{mesa.id}"><span class="seta" aria-hidden="true">←</span> {mesa.nome}</a>
        {#if mesas.length > 1}
          <select class="mesa" bind:value={mesaId} aria-label="Campanha do chat">
            {#each mesas as c (c.id)}<option value={c.id}>{c.nome}</option>{/each}
          </select>
        {/if}
        <button class="voltar" onclick={() => (chatAberto = !chatAberto)} aria-pressed={chatAberto}>Chat de rolagens</button>
      {/if}
      <OpcoesDados />
    </span>
    {#if fichas[aberta].nova && !fichas[aberta].escrita}
      <span class="acoes">
        <small>Passo 2 de 2 · Instintos e Aptidões</small>
        <button class="voltar" onclick={() => (fichas[aberta].escrita = true)}>← História</button>
      </span>
    {/if}
    {#if painel}
      <span class="acoes">
        <small>✓ Ficha salva</small>
        <button class="editar" onclick={editar}>Editar</button>
      </span>
    {:else}
      <span class="acoes">
        {#if podeCancelar}<button class="voltar" onclick={cancelar}>Cancelar alterações</button>{/if}
        <button class="salvar" onclick={salvar}>Salvar</button>
      </span>
    {/if}
  </nav>
  {#if fichas[aberta].escrita}
    <Escrita bind:ficha={fichas[aberta]} />
  {:else}
    {#if painel && mesas.length && !perdido(fichas[aberta])}
      {#key id}
        {@const fid = id}
        <Entregas campanhas={mesas.map((c) => c.id)} jogador={usuario.id} onpegar={(item) => fichas.find((f) => f.id === fid)?.itens.push(item)} />
      {/key}
    {/if}
    <Painel bind:ficha={fichas[aberta]} editando={!painel} onenviar={mesa ? enviarAoChat : null} mesa={mesa?.nome} trocar={mesa ? `#/campanhas/${mesa.id}` : ''} />
  {/if}
  {#if chatAberto && mesa}<ChatMesa campanha={mesa} nick={nomeDe(usuario)} personagem={fichas[aberta]?.nome} onfechar={() => (chatAberto = false)} />{/if}
{:else if usuario && id.startsWith('campanhas')}
  <!-- lendo a ficha de um jogador (campanhas/<id>/<ficha>), a tela tem a barra dela -->
  <Topo rota={id} {usuario} {onsair} oncriar={criar} />
  <Campanhas {usuario} {fichas} rota={id} oncriar={criarPara} />
{:else if usuario && id === 'perfil'}
  <Topo rota={id} {usuario} {onsair} oncriar={criar} />
  <Perfil {usuario} {onsair} chave={CHAVE} />
{:else if id !== 'fichas'}
  <!-- #/ (e ficha que não existe mais) cai no Início -->
  <Topo rota="" {usuario} {onsair} oncriar={criar} />
  <Inicio {usuario} {fichas} {recentes} oncriar={criar} />
{:else}
  <Topo rota="fichas" {usuario} {onsair} oncriar={criar} />
  <main>
    <h1>Minhas fichas</h1>
    {#if estadoBanco !== 'ok'}
      <p class="banco {estadoBanco}">
        {#if estadoBanco === 'local'}Fichas salvas só neste navegador (banco não configurado).
        {:else if estadoBanco === 'carregando'}Carregando as suas fichas…
        {:else}Sem conexão com o banco: as mudanças ficam neste navegador e sobem quando a conexão voltar.{/if}
      </p>
    {/if}
    {#each fichas as f, i (f.id)}
      <article>
        <a href="#/{f.id}">
          <span class="retrato">{#if f.foto}<img src={f.foto} alt="" />{:else}{(f.nome || '?').trim()[0]}{/if}</span>
          <span class="texto">
            <strong>{f.nome || 'Sem nome'}</strong>
            <small>{[f.ocupacao, f.geracao].filter(Boolean).join(' · ') || 'Sem ocupação'}</small>
            {#if perdido(f)}<small class="perdido">Perdido para a Assimilação</small>{/if}
          </span>
        </a>
        <button class="excluir" onclick={() => excluir(i)}>Excluir</button>
      </article>
    {:else}
      <p>Nenhuma ficha ainda.</p>
      <button class="nova" onclick={criar}>Criar a primeira ficha</button>
    {/each}
  </main>
{/if}

<dialog bind:this={pergunta} onclose={() => (destino = null)}>
  <h2>Salvar a ficha nova?</h2>
  <p>Se não salvar, o personagem em criação é descartado.</p>
  <div>
    <button class="salvar" onclick={() => responder('salvar')}>Salvar</button>
    <button class="nao" onclick={() => responder('descartar')}>Não salvar</button>
    <button class="voltar" onclick={() => responder('ficar')}>Continuar criando</button>
  </div>
</dialog>

<style>
  .esperando {
    position: fixed;
    left: 50%;
    bottom: 12px;
    transform: translateX(-50%);
    z-index: 30;
    box-sizing: border-box;
    width: max-content;
    max-width: calc(100vw - 24px);
    margin: 0;
    padding: 8px 14px;
    border: 1px solid var(--destaque);
    border-radius: 8px;
    background: var(--cartao);
    color: var(--texto);
    font: 0.85rem/1.35 system-ui, sans-serif;
  }
  nav {
    max-width: 1240px;
    margin: 0 auto;
    padding: 14px 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    justify-content: space-between;
    align-items: center;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
  }
  .salvar,
  .editar {
    border-radius: 4px;
    padding: 6px 16px;
    font-weight: 600;
  }
  .salvar {
    background: var(--vermelho);
    color: #fff;
    border: 0;
  }
  .editar {
    background: none;
    border: 1px solid var(--vermelho);
    color: var(--vermelho);
  }
  nav small {
    color: var(--texto);
  }
  .voltar {
    background: none;
    border: 1px solid var(--borda);
    border-radius: 4px;
    padding: 6px 14px;
    color: var(--texto);
  }
  .voltar[aria-pressed='true'] {
    border-color: var(--destaque);
    color: var(--destaque);
  }
  .mesa {
    background: var(--fundo-2);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: 4px;
    padding: 5px 8px;
  }
  dialog {
    background: var(--cartao);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: 10px;
    padding: 20px 24px;
    max-width: 380px;
  }
  dialog::backdrop {
    background: #000a;
  }
  dialog h2 {
    color: var(--destaque);
  }
  dialog p {
    color: var(--apagado);
  }
  dialog div {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .nao {
    background: none;
    border: 1px solid var(--perigo);
    border-radius: 4px;
    padding: 6px 16px;
    color: var(--perigo);
    font-weight: 600;
  }
  /* lista de fichas, no mesmo visual do painel */
  main {
    max-width: 760px;
    margin: 0 auto;
    padding: 28px 16px;
    color: var(--texto);
    display: grid;
    gap: 10px;
  }
  main h1 {
    font-size: 2rem;
    color: var(--destaque);
  }
  .nova {
    justify-self: start;
    margin-bottom: 8px;
    background: var(--vermelho);
    color: #fff;
    border: 0;
    border-radius: 4px;
    padding: 8px 18px;
    font-weight: 600;
  }
  article {
    display: flex;
    align-items: center;
    gap: 12px;
    background: var(--cartao);
    border: 1px solid var(--borda);
    border-radius: 8px;
    padding: 10px 14px;
  }
  article:hover {
    border-color: var(--destaque);
  }
  article a {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 12px;
    color: inherit;
    text-decoration: none;
  }
  .retrato {
    flex: none;
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: var(--fundo);
    border: 1px solid var(--borda);
    font: 600 1.4rem var(--titulo);
    color: var(--apagado);
  }
  .retrato img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .texto {
    display: grid;
  }
  .texto small {
    color: var(--apagado);
  }
  .texto .perdido {
    color: var(--perigo);
    font-weight: 600;
  }
  .excluir {
    background: none;
    border: 1px solid var(--borda);
    border-radius: 4px;
    padding: 4px 12px;
    color: var(--apagado);
  }
  .excluir:hover {
    border-color: var(--perigo);
    color: var(--perigo);
  }
  .banco {
    margin: 0 0 4px;
    font-size: 0.82rem;
  }
  .banco.erro {
    color: var(--perigo);
  }
  main > p {
    color: var(--apagado);
  }
  .editar {
    border-color: var(--destaque) !important;
    color: var(--destaque) !important;
  }
</style>
