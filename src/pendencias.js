// Mudanças a caminho do banco. Cada uma fica no localStorage até o banco confirmar: sem internet, ou se a página
// fechar antes, vai de novo sozinha. As fichas dos jogadores têm a própria lista, em Fichas.svelte.

// gravações uma de cada vez, na ordem; ler espera as que estão a caminho. Sem isso, reabrir logo depois de sair traria a
// versão velha, e um salvamento atrasado recriaria o que foi apagado
export function criarFila() {
  let fim = Promise.resolve()
  return {
    gravar: (fazer) => {
      const vez = fim.then(fazer)
      fim = vez.catch(() => {}) // a que falhou não trava as próximas
      return vez
    },
    ler: (fazer) => fim.then(fazer)
  }
}

// o banco recusou os dados (regra, permissão, campanha apagada): tentar de novo não adianta. O resto é rede ou login vencido
const recusou = (e) => /^(22|23|42|PGRST20)/.test(e?.code ?? '')

// mandar(tabela, linha) grava no banco ou lança o erro
// shortcut: se outro aparelho mudou a mesma coisa enquanto este estava sem internet, vale a daqui; comparar versões se isso incomodar
export function criarPendencias(mandar) {
  const fila = criarFila()
  let guarda = null
  let prefixo = ''
  let avisar = () => {}
  const memoria = new Map() // o que não coube no navegador: vale só enquanto a página estiver aberta
  const ler = (id) => memoria.get(id) ?? guarda?.getItem(prefixo + id) ?? null
  const ids = () => [...new Set([...memoria.keys(), ...Object.keys(guarda ?? {}).filter((k) => k.startsWith(prefixo)).map((k) => k.slice(prefixo.length))])]
  function escrever(id, json) {
    memoria.delete(id)
    try {
      if (!guarda) throw 0
      guarda.setItem(prefixo + id, json)
    } catch {
      guarda?.removeItem(prefixo + id) // a versão velha não pode sobrar no lugar desta
      memoria.set(id, json)
    }
  }
  function tirar(id) {
    memoria.delete(id)
    guarda?.removeItem(prefixo + id)
    if (!ids().length) avisar(false)
  }
  // true = o banco tem; false = guardado aqui, vai depois
  async function tentar(id) {
    const json = ler(id)
    if (!json) return true // uma tentativa anterior já levou
    const { tabela, linha } = JSON.parse(json)
    try {
      await mandar(tabela, linha)
    } catch (e) {
      if (recusou(e)) {
        if (ler(id) === json) tirar(id)
        throw e
      }
      avisar(true)
      return false
    }
    if (ler(id) === json) tirar(id) // mudou durante o envio: a versão nova já está na fila
    return true
  }
  return {
    // chave = onde guardar, por conta; aoMudar(esperando) = há mudanças que não foram
    ligar(chave, aoMudar, onde = localStorage) {
      if (chave !== prefixo) memoria.clear() // entrou outra conta
      guarda = onde
      prefixo = chave
      avisar = aoMudar
      avisar(false)
    },
    salvar(id, tabela, linha) {
      escrever(id, JSON.stringify({ tabela, linha }))
      return fila.gravar(() => tentar(id))
    },
    pendente: (id) => JSON.parse(ler(id))?.linha ?? null,
    // as desta tabela e campanha, por cima do que o banco devolveu
    porCima(lista, tabela, campanha) {
      const daqui = ids().map((id) => JSON.parse(ler(id))).filter((p) => p.tabela === tabela && p.linha.campanha === campanha).map((p) => p.linha)
      return [...daqui, ...lista.filter((x) => !daqui.some((p) => p.id === x.id))]
    },
    apagar: (id, fazer) =>
      fila.gravar(async () => {
        await fazer()
        tirar(id)
      }),
    ler: fila.ler,
    reenviar: () => Promise.all(ids().map((id) => fila.gravar(() => tentar(id)).catch((e) => console.error(e)))),
    soNaMemoria: () => memoria.size > 0
  }
}
