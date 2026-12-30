// Rolagens que estão aparecendo em 3D na tela (DadosNaTela). Cada uma some sozinha.
import { espalhar, limparRolagem } from './dados3d.js'

export const tela = $state({ rolagens: [], esperando: false }) // esperando = há mudanças guardadas aqui que ainda não chegaram ao banco

// busca agora, a cada 15 s com a aba à vista e ao voltar para ela; devolve como parar
export function repetir(buscar) {
  const seVisivel = () => document.hidden || buscar()
  buscar()
  const relogio = setInterval(seVisivel, 15000)
  document.addEventListener('visibilitychange', seVisivel)
  return () => (clearInterval(relogio), document.removeEventListener('visibilitychange', seVisivel))
}

const DURACAO = 5200 // ms na tela, contando a queda
let proximo = 0

// preferências deste navegador: ver os dados 3D; campanhas em que o Assimilador rola escondido
const PREF = 'fichas-assimilacao:dados3d'
let salvo = {}
try {
  salvo = JSON.parse(localStorage.getItem(PREF)) ?? {}
} catch {}
export const prefs = $state({ ver: salvo.ver !== false, escondidas: Array.isArray(salvo.escondidas) ? salvo.escondidas : [] })
const guardar = () => localStorage.setItem(PREF, JSON.stringify(prefs))
export function alternarVer() {
  prefs.ver = !prefs.ver
  if (!prefs.ver) tela.rolagens.length = 0
  guardar()
}
export function alternarEscondida(campanha) {
  prefs.escondidas = prefs.escondidas.includes(campanha) ? prefs.escondidas.filter((c) => c !== campanha) : [...prefs.escondidas, campanha]
  guardar()
}

// campanha aberta (Fichas liga e desliga): o que se rola aqui vai também para a tela dos outros
let mesa = null
let mesaId = ''
export const ligarMesa = (canal, campanha = '') => ([mesa, mesaId] = [canal, campanha])
export function daMesa(payload) {
  const r = limparRolagem(payload) // veio de outra pessoa: só o que dá para desenhar
  if (r) mostrar(r.dados, { quem: r.quem, roxo: r.roxo }, false)
}

// dados: [{ dado: 'd6' | 'd10' | 'd12', simbolos, face? }]; extra: { quem, roxo, mantidos }
export function mostrar(dados, { quem, ...extra } = {}, minha = true) {
  if (!dados?.length) return
  if (minha && !prefs.escondidas.includes(mesaId)) mesa?.enviar({ quem, roxo: !!extra.roxo, dados: dados.map(({ dado, simbolos, face }) => ({ dado, simbolos, face })) })
  if (!prefs.ver) return // desligou os dados 3D: não aparecem aqui (os outros continuam vendo os seus)
  if (!minha) extra.quem = quem // o nome só aparece na tela dos outros
  const id = ++proximo
  const celular = innerWidth < 500
  const S = Math.round((dados.length > 10 ? 30 : dados.length > 6 ? 37 : 44) * (celular ? 0.75 : 1)) // raio de cada dado
  // área onde caem: quase a tela toda (sem o topo, onde fica o nome de quem rolou)
  const posicoes = espalhar(dados.length, S, Math.min(innerWidth * 0.9, 1100), Math.min(innerHeight * 0.62, 620), Math.random)
  tela.rolagens.push({ id, dados, S, posicoes, ...extra })
  if (tela.rolagens.length > 3) tela.rolagens.shift() // muitas rolagens seguidas: fica com as últimas
  setTimeout(() => {
    const i = tela.rolagens.findIndex((r) => r.id === id)
    if (i >= 0) tela.rolagens.splice(i, 1)
  }, DURACAO)
}
