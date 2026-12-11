// Partitura do Conflito (Capítulo 6 do livro): objetivos dos Infectados, ativações do Conflito,
// Ameaças com dados e ativações próprios, e condicionantes da cena.

export const novoObjetivo = () => ({ nome: '', sucessos: 0, porInfectado: 0, efeito: '' })
// custo em símbolos: A = Sucesso, B = Adaptação, C = Pressão (as mesmas letras da rolagem)
export const novaAtivacao = () => ({ nome: '', A: 0, B: 0, C: 0, efeito: '' })
export const novaAmeaca = () => ({ nome: '', descricao: '', d6: 0, d10: 0, d12: 0, neutralizacao: 0, ativacoes: [novaAtivacao()] })
export const novaCondicionante = () => ({ nome: '', efeito: '' })

export const novoConflito = () => ({
  nome: '',
  conceito: '',
  d6: 0,
  d10: 0,
  d12: 0,
  principais: [{ ...novoObjetivo(), nome: 'Fuga' }], // a Fuga é o Objetivo Principal mais comum (pág. 199)
  secundarios: [],
  ativacoes: [novaAtivacao()],
  ameacas: [],
  condicionantes: [],
  notas: ''
})

// valor dos dados para balancear (pág. 206): d6 vale 1, d10 vale 2, d12 vale 3
export const valorDados = ({ d6 = 0, d10 = 0, d12 = 0 }) => d6 + 2 * d10 + 3 * d12

// "11 + 3 por Infectado além do primeiro": total para uma mesa com n Infectados
export const sucessosPara = (obj, n) => obj.sucessos + obj.porInfectado * Math.max(0, n - 1)

// valor total do Conflito com as Ameaças, para comparar com a progressão da campanha
export const valorTotal = (c) => valorDados(c) + c.ameacas.reduce((s, a) => s + valorDados(a), 0)

// ===== Modo de ativação (pág. 202): o Conflito rola, depois cada Ameaça; todos os pontos vão para
// as ativações, e o que não completar uma ativação fica registrado nela para os turnos seguintes.
const SIMBOLOS = ['A', 'B', 'C']
export const contar = (dados) => {
  const letras = dados.map((d) => d.simbolos).join('')
  return Object.fromEntries(SIMBOLOS.map((k) => [k, letras.split(k).length - 1]))
}
// nova rolagem substitui os pontos soltos: a regra manda investir todos no turno
export function rolarElemento(el, rolar) {
  el.rolagem = rolar(el.d6 || 0, el.d10 || 0, el.d12 || 0)
  el.pontos = contar(el.rolagem)
}
const investido = (at) => (at.investido ??= { A: 0, B: 0, C: 0 })
export const falta = (at, k) => Math.max(0, (at[k] || 0) - (at.investido?.[k] || 0)) // sem alterar: roda no template
export function investir(el, at, k) {
  if (!el.pontos?.[k] || !falta(at, k)) return false
  el.pontos[k]--
  investido(at)[k]++
  return true
}
export function devolver(el, at, k) {
  if (!investido(at)[k]) return false
  investido(at)[k]--
  el.pontos ??= { A: 0, B: 0, C: 0 }
  el.pontos[k]++
  return true
}
export const completa = (at) => SIMBOLOS.some((k) => at[k] > 0) && SIMBOLOS.every((k) => !falta(at, k))
// ativar consome o investido; a mesma ativação pode ser completada de novo (pág. 203)
export function ativar(at) {
  if (!completa(at)) return false
  at.investido = { A: 0, B: 0, C: 0 }
  return true
}
// fim do Conflito: zera rolagens, pontos e investimentos
export function zerar(c) {
  for (const el of [c, ...c.ameacas]) {
    el.rolagem = []
    el.pontos = { A: 0, B: 0, C: 0 }
    for (const at of el.ativacoes) at.investido = { A: 0, B: 0, C: 0 }
  }
  c.registro = []
}
