import { test } from 'node:test'
import assert from 'node:assert/strict'
import { novoConflito, novaAmeaca, valorDados, sucessosPara, valorTotal } from './conflito.js'

test('valor dos dados do Conflito: d6=1, d10=2, d12=3 (pág. 206)', () => {
  assert.equal(valorDados({ d6: 2, d10: 1, d12: 1 }), 7)
  assert.equal(valorDados({}), 0)
})

test('objetivo: sucessos base + extra por Infectado além do primeiro', () => {
  const romper = { sucessos: 7, porInfectado: 3 }
  assert.equal(sucessosPara(romper, 1), 7)
  assert.equal(sucessosPara(romper, 4), 16)
  assert.equal(sucessosPara(romper, 0), 7)
})

test('valor total soma o Conflito e as Ameaças; conflito novo começa com a Fuga', () => {
  const c = { ...novoConflito(), d6: 2, d10: 1, d12: 1, ameacas: [{ ...novaAmeaca(), d12: 2 }] }
  assert.equal(valorTotal(c), 13)
  assert.equal(novoConflito().principais[0].nome, 'Fuga')
})

import { contar, rolarElemento, investir, devolver, completa, ativar, falta, zerar } from './conflito.js'
import { rolarConflito } from './regras.js'

test('rolagem do Conflito: d6+d10+d12 e contagem de símbolos', () => {
  const sempreUltima = () => 0.999 // d6 face 6 (A), d10 face 10 (AAC), d12 face 12 (CC)
  const el = { d6: 1, d10: 1, d12: 1 }
  rolarElemento(el, (a, b, c) => rolarConflito(a, b, c, sempreUltima))
  assert.equal(el.rolagem.length, 3)
  assert.deepEqual(el.pontos, { A: 3, B: 0, C: 3 })
  assert.deepEqual(contar([]), { A: 0, B: 0, C: 0 })
})

test('investir só o que a ativação pede, completar, ativar e repetir', () => {
  const el = { pontos: { A: 0, B: 1, C: 4 } }
  const tiro = { A: 0, B: 0, C: 3 }
  assert.equal(investir(el, tiro, 'A'), false) // sem pontos de A
  assert.equal(investir(el, tiro, 'B'), false) // a ativação não pede B
  for (let i = 0; i < 4; i++) investir(el, tiro, 'C')
  assert.equal(el.pontos.C, 1) // a 4ª não entra: custo é 3
  assert.ok(completa(tiro))
  assert.ok(ativar(tiro))
  assert.equal(falta(tiro, 'C'), 3)
  assert.equal(completa(tiro), false)
  investir(el, tiro, 'C')
  assert.ok(devolver(el, tiro, 'C'))
  assert.equal(el.pontos.C, 1)
  assert.equal(devolver(el, tiro, 'C'), false)
})

test('ativação sem custo nunca completa; zerar limpa tudo', () => {
  assert.equal(completa({ A: 0, B: 0, C: 0 }), false)
  const at = { A: 1, B: 0, C: 0, investido: { A: 1, B: 0, C: 0 } }
  const c = { pontos: { A: 2, B: 0, C: 0 }, rolagem: [{}], ativacoes: [at], ameacas: [], principais: [], secundarios: [], registro: ['x'] }
  zerar(c)
  assert.deepEqual([c.pontos, at.investido, c.rolagem, c.registro], [{ A: 0, B: 0, C: 0 }, { A: 0, B: 0, C: 0 }, [], []])
})

import { balanceamento } from './conflito.js'

const partitura = (mudar = {}) => ({
  ...novoConflito(),
  d6: 1, d10: 1, d12: 1, // valor 6 = Iniciantes com 3 Infectados (3 + 1×3)
  principais: [{ nome: 'Romper o bloqueio', sucessos: 4, porInfectado: 1 }, { nome: 'Fuga', sucessos: 2, porInfectado: 0 }],
  ativacoes: [{ nome: 'Tiro', A: 0, B: 0, C: 3 }, { nome: 'Afeição', A: 4, B: 0, C: 0 }],
  ...mudar
})

test('balanceamento: partitura dentro do livro não tem avisos; Fuga não é cobrada', () => {
  assert.deepEqual(balanceamento(partitura(), 3), [])
})

test('balanceamento: valor dos dados por nível e por Infectado (págs. 207 e 209)', () => {
  const [a] = balanceamento(partitura(), 2)
  assert.equal(a.tipo, 'aviso')
  assert.equal(a.pag, 207)
  assert.match(a.texto, /indicado é 3 \+ 1×2 = 5/)
  assert.deepEqual(balanceamento(partitura({ nivel: 'epicos', d6: 0, d10: 0, d12: 0 }), 3).map((x) => x.alvo), ['dados', 'principal-0'])
  const am = { nome: 'Guarda', d6: 1, d10: 0, d12: 0, ativacoes: [{ A: 1, B: 0, C: 0 }, { A: 0, B: 0, C: 1 }] }
  const r = balanceamento(partitura({ ameacas: [am] }), 3)
  assert.deepEqual(r.map((x) => [x.alvo, x.pag]), [['ameaca-0', 209]]) // Ameaça Iniciante, 3 Infectados: 2 + 3 = 5
})

test('balanceamento: Objetivo Principal pela cena Simples/Clímax (pág. 208)', () => {
  const r = balanceamento(partitura({ cena: 'climax' }), 3)
  assert.deepEqual(r.map((x) => [x.alvo, x.pag]), [['principal-0', 208]])
  assert.match(r[0].texto, /indicado é 6 \+ 2/)
})

test('balanceamento: ativações só de Sucessos e só de Pressões são obrigatórias (pág. 207)', () => {
  const r = balanceamento(partitura({ ativacoes: [{ A: 1, B: 0, C: 1 }, { A: 0, B: 0, C: 0 }], principais: [] }), 3)
  assert.deepEqual(r.map((x) => [x.tipo, x.alvo, x.pag]), [
    ['erro', 'principais', 199],
    ['erro', 'ativacoes', 207],
    ['erro', 'ativacoes', 207],
    ['erro', 'ativacoes', 203]
  ])
})

import { marcar } from './conflito.js'

test('contador de Sucessos: marca, não fica negativo e zera com o Conflito', () => {
  const ob = { nome: 'Fuga', sucessos: 2, porInfectado: 0 }
  marcar(ob, 'progresso', 1)
  marcar(ob, 'progresso', 1)
  assert.equal(ob.progresso, 2)
  marcar(ob, 'progresso', -5)
  assert.equal(ob.progresso, 0)
  const am = { ativacoes: [], neutralizado: 3 }
  const c = { principais: [{ progresso: 4 }], secundarios: [{ progresso: 1 }], ativacoes: [], ameacas: [am] }
  zerar(c)
  assert.deepEqual([c.principais[0].progresso, c.secundarios[0].progresso, am.neutralizado], [0, 0, 0])
})

import { partesTexto, completar, disparar, liberada, vale, novaAtivacao, novaCondicionante } from './conflito.js'

test('símbolos nos textos: {A} {C} {d10} viram figuras, o resto fica texto', () => {
  assert.deepEqual(partesTexto('Acumule +2{C} em Percebidos!'), [{ texto: 'Acumule +2' }, { simbolo: 'C' }, { texto: ' em Percebidos!' }])
  assert.deepEqual(partesTexto('{d10}{d10}'), [{ simbolo: 'd10' }, { simbolo: 'd10' }])
  assert.deepEqual(partesTexto('{X} {d20} sem nada'), [{ texto: '{X} {d20} sem nada' }])
  assert.deepEqual(partesTexto(undefined), [])
})

// o exemplo da partitura: Patrulha Desconfiada acumula em Percebidos!, que libera as restritas
// e encerra a Furtividade Necessária
function patrulha() {
  const c = completar({ ...novoConflito(), ativacoes: [], condicionantes: [] })
  const perc = { ...novaAtivacao(), nome: 'Percebidos!', C: 7 }
  const patr = { ...novaAtivacao(), nome: 'Patrulha', C: 3, acumula: { alvo: perc.id, k: 'C', n: 2 } }
  const restrita = { ...novaAtivacao(), nome: 'Tiroteio', A: 1, depois: perc.id }
  const furt = { ...novaCondicionante(), nome: 'Furtividade', ligada: perc.id, modo: 'ate' }
  const alarme = { ...novaCondicionante(), nome: 'Alarme', ligada: perc.id, modo: 'desde' }
  c.ativacoes.push(perc, patr, restrita)
  c.condicionantes.push(furt, alarme)
  return { c, perc, patr, restrita, furt, alarme }
}

test('ligações: acumular, liberar ativação restrita e encerrar condicionante', () => {
  const { c, perc, patr, restrita, furt, alarme } = patrulha()
  assert.equal(liberada(c, restrita), false)
  restrita.investido = { A: 1, B: 0, C: 0 }
  assert.equal(disparar(c, restrita), false, 'restrita não dispara antes de Percebidos!')
  assert.ok(vale(c, furt) && !vale(c, alarme))

  patr.investido = { A: 0, B: 0, C: 3 }
  assert.equal(disparar(c, patr), 2)
  assert.deepEqual(perc.investido, { A: 0, B: 0, C: 2 })
  patr.investido = { A: 0, B: 0, C: 3 }
  disparar(c, patr)
  patr.investido = { A: 0, B: 0, C: 3 }
  disparar(c, patr)
  patr.investido = { A: 0, B: 0, C: 3 }
  assert.equal(disparar(c, patr), 1, 'não passa do custo de Percebidos!')
  assert.equal(perc.investido.C, 7)

  assert.notEqual(disparar(c, perc), false)
  assert.ok(liberada(c, restrita) && !vale(c, furt) && vale(c, alarme))
  assert.notEqual(disparar(c, restrita), false)

  zerar(c)
  assert.ok(!liberada(c, restrita) && vale(c, furt), 'zerar volta as ligações ao começo')
})

test('ligações: ativação apagada não trava; conflito antigo ganha id e campos', () => {
  const { c, perc, restrita, furt } = patrulha()
  c.ativacoes.splice(c.ativacoes.indexOf(perc), 1)
  assert.ok(liberada(c, restrita) && vale(c, furt))
  const velho = completar({ ...novoConflito(), ativacoes: [{ nome: 'x', A: 1, B: 0, C: 0, efeito: '' }], condicionantes: [{ nome: 'y', efeito: '' }] })
  assert.ok(velho.ativacoes[0].id && velho.condicionantes[0].id)
  assert.equal(velho.ativacoes[0].depois, '')
  assert.equal(velho.condicionantes[0].modo, 'ate')
})

import { custoObjetivo } from './conflito.js'

test('ativação atrapalha ou auxilia um objetivo: muda os Sucessos pedidos, e zerar desfaz', () => {
  const { c, perc } = patrulha()
  const fuga = c.principais[0]
  Object.assign(fuga, { sucessos: 6, porInfectado: 1 })
  perc.objetivo = { alvo: fuga.id, modo: 'atrapalha', n: 2 }
  const ajuda = { ...novaAtivacao(), nome: 'Distração', A: 1, objetivo: { alvo: fuga.id, modo: 'auxilia', n: 5 } }
  c.ativacoes.push(ajuda)
  assert.equal(custoObjetivo(fuga, 2), 7)
  perc.investido = { A: 0, B: 0, C: 7 }
  disparar(c, perc)
  assert.equal(custoObjetivo(fuga, 2), 9)
  for (let i = 0; i < 2; i++) {
    ajuda.investido = { A: 1, B: 0, C: 0 }
    disparar(c, ajuda)
  }
  assert.equal(custoObjetivo(fuga, 2), 0, 'nunca abaixo de 0')
  zerar(c)
  assert.equal(custoObjetivo(fuga, 2), 7)
  assert.ok(completar({ ...novoConflito(), principais: [{ nome: 'Fuga', sucessos: 0, porInfectado: 0, efeito: '' }] }).principais[0].id, 'objetivo antigo ganha id')
})

import { acionar } from './conflito.js'

test('condicionante com gatilho: dá pontos para investir ou numa ativação, só enquanto vale', () => {
  const { c, perc, furt } = patrulha()
  const ambiente = { ...novaCondicionante(), nome: 'Ambiente Restrito', gatilho: { n: 1, k: 'C', alvo: '' } }
  c.condicionantes.push(ambiente)
  c.pontos = { A: 0, B: 0, C: 2 }
  assert.equal(acionar(c, ambiente), 1)
  assert.equal(c.pontos.C, 3, 'ponto extra para investir')
  furt.gatilho = { n: 5, k: 'C', alvo: perc.id }
  assert.equal(acionar(c, furt), 5)
  assert.equal(acionar(c, furt), 2, 'não passa do custo de Percebidos!')
  perc.investido = { A: 0, B: 0, C: 7 }
  disparar(c, perc)
  assert.equal(acionar(c, furt), false, 'Furtividade encerrada não aciona mais')
  assert.equal(acionar(c, { ...novaCondicionante() }), false, 'sem gatilho não faz nada')
  assert.equal(ambiente.acionada, 1)
  zerar(c)
  assert.equal(ambiente.acionada, 0)
})

import { etapasDaVez, quandoTexto, nestaVez, novaEtapa } from './conflito.js'

test('efeitos pelo número de disparos: na 2ª vez, da 3ª em diante, e travas que pedem N disparos', () => {
  const { c, perc, patr, restrita, furt } = patrulha()
  const fuga = c.principais[0]
  Object.assign(fuga, { sucessos: 6, porInfectado: 0 })
  patr.objetivo = { alvo: fuga.id, modo: 'atrapalha', n: 1, quando: 'desde', vez: 2 }
  patr.acumula = { alvo: perc.id, k: 'C', n: 2, quando: 'na', vez: 3 }
  patr.etapas = [
    { ...novaEtapa(), quando: 'na', vez: 2, texto: 'Reforços chegam' },
    { ...novaEtapa(), quando: 'desde', vez: 3, texto: 'Alarme geral' }
  ]
  restrita.depoisVezes = 2
  restrita.depois = patr.id
  furt.ligada = patr.id
  furt.vezes = 3
  const vez = () => {
    patr.investido = { A: 0, B: 0, C: 3 }
    return disparar(c, patr)
  }
  assert.equal(vez(), 0)
  assert.equal(custoObjetivo(fuga, 1), 6, '1ª vez não muda o objetivo')
  assert.deepEqual(etapasDaVez(patr), [])
  assert.ok(!liberada(c, restrita), 'precisa de 2 disparos')
  assert.equal(vez(), 0)
  assert.equal(custoObjetivo(fuga, 1), 7)
  assert.deepEqual(etapasDaVez(patr).map((e) => e.texto), ['Reforços chegam'])
  assert.ok(liberada(c, restrita) && vale(c, furt))
  assert.equal(vez(), 2, 'acumula só na 3ª vez')
  assert.equal(custoObjetivo(fuga, 1), 8)
  assert.deepEqual(etapasDaVez(patr).map((e) => e.texto), ['Alarme geral'])
  assert.ok(!vale(c, furt), 'encerrada no 3º disparo')
  assert.equal(vez(), 0)
  assert.deepEqual(etapasDaVez(patr).map((e) => e.texto), ['Alarme geral'])
  assert.equal(quandoTexto({ quando: 'na', vez: 2 }), 'na 2ª vez')
  assert.equal(quandoTexto({ quando: 'desde', vez: 3 }), 'da 3ª vez em diante')
  assert.ok(nestaVez(undefined, 5), 'sem regra = toda vez')
  // conflito salvo antes: ganha os campos novos sem perder o que tinha
  const velho = completar({ ...novoConflito(), ativacoes: [{ id: 'a', nome: 'x', A: 1, B: 0, C: 0, acumula: { alvo: 'b', k: 'A', n: 1 }, objetivo: { alvo: '', modo: 'auxilia', n: 2 } }] })
  assert.deepEqual(velho.ativacoes[0].acumula, { alvo: 'b', k: 'A', n: 1, quando: 'sempre', vez: 1 })
  assert.equal(velho.ativacoes[0].objetivo.modo, 'auxilia')
})

test('ativação acumula Sucessos no objetivo (ou tira), sem mudar o custo', () => {
  const { c, perc } = patrulha()
  const fuga = c.principais[0]
  Object.assign(fuga, { sucessos: 6, porInfectado: 0 })
  perc.objetivo = { alvo: fuga.id, modo: 'acumula', n: 3, quando: 'sempre', vez: 1 }
  perc.investido = { A: 0, B: 0, C: 7 }
  disparar(c, perc)
  assert.equal(fuga.progresso, 3)
  assert.equal(custoObjetivo(fuga, 1), 6, 'o custo continua o mesmo')
  perc.objetivo.modo = 'tira'
  perc.objetivo.n = 5
  perc.investido = { A: 0, B: 0, C: 7 }
  disparar(c, perc)
  assert.equal(fuga.progresso, 0, 'nunca abaixo de 0')
})

import { trocado } from './conflito.js'

test('efeito alternativo: da 3ª vez em diante troca o efeito normal por outro, com regra própria', () => {
  const { c, perc } = patrulha()
  const fuga = c.principais[0]
  Object.assign(fuga, { sucessos: 20, porInfectado: 0 })
  perc.C = 1
  perc.objetivo = { alvo: fuga.id, modo: 'acumula', n: 1, quando: 'sempre', vez: 1 }
  perc.etapas = [{ ...novaEtapa(), quando: 'desde', vez: 3, troca: true, texto: 'Pânico', objetivo: { alvo: fuga.id, modo: 'acumula', n: 3 } }]
  const efeitos = []
  const vez = () => {
    perc.investido = { A: 0, B: 0, C: 1 }
    disparar(c, perc, (e) => efeitos.push(e))
  }
  assert.ok(!trocado(perc, 2) && trocado(perc, 3))
  vez()
  vez()
  assert.equal(fuga.progresso, 2, '1ª e 2ª vez: +1 cada')
  assert.deepEqual(etapasDaVez(perc, 3).map((e) => e.texto), ['Pânico'], 'a tela já mostra o efeito da próxima (3ª) vez')
  vez()
  assert.equal(fuga.progresso, 5, '3ª vez: +3 no lugar do +1')
  vez()
  assert.equal(fuga.progresso, 8)
  assert.equal(efeitos.length, 4)
  // sem trocar: soma as duas regras
  perc.etapas[0].troca = false
  vez()
  assert.equal(fuga.progresso, 12)
})

import { pressoesDaRolagem, usarPressoes } from './conflito.js'

test('Pressões dos Infectados: conta só os dados mantidos e cada rolagem do chat vale uma vez', () => {
  const d = { dados: [{ dado: 'd6', simbolos: 'C' }, { dado: 'd10', simbolos: 'CC' }, { dado: 'd10', simbolos: 'ABBC' }], mantidos: [1, 2] }
  assert.equal(pressoesDaRolagem(d), 3)
  assert.equal(pressoesDaRolagem({ dados: [], mantidos: [] }), 0)
  assert.equal(pressoesDaRolagem({ ...d, tipo: 'teste' }), 0) // Teste de Assimilação vira mutação
  const { c } = patrulha()
  c.pontos = { A: 1, B: 0, C: 2 }
  assert.equal(usarPressoes(c, c, 3, 77), 3)
  assert.equal(c.pontos.C, 5)
  assert.equal(usarPressoes(c, c, 3, 77), false, 'a mesma rolagem não entra duas vezes')
  assert.equal(usarPressoes(c, c, 1), 1, 'Pressão avulsa, sem rolagem')
  assert.equal(c.pontos.C, 6)
  assert.equal(usarPressoes(c, c, 0), false)
  zerar(c)
  assert.deepEqual(c.pressoesUsadas, [])
})

import { porObjetivo, concluido, novoAoConcluir, novoObjetivo } from './conflito.js'

test('objetivo concluído desativa ou ativa ativações e condicionantes', () => {
  const { c, perc, restrita: tiro } = patrulha()
  const sec = { ...novoObjetivo(), nome: 'Cortar a luz', sucessos: 3 }
  c.secundarios = [sec]
  const co = { ...novaCondicionante(), nome: 'Holofotes' }
  c.condicionantes = [co]
  sec.aoConcluir = [{ ...novoAoConcluir(), alvo: perc.id }, { alvo: co.id, acao: 'desativa' }, { alvo: tiro.id, acao: 'ativa' }]
  assert.ok(liberada(c, perc) && vale(c, co) && !liberada(c, tiro), 'antes de concluir: como sempre')
  sec.progresso = 3
  assert.ok(concluido(sec, 1))
  sec.concluido = concluido(sec, 1)
  assert.equal(porObjetivo(c, perc.id).ob, sec)
  assert.ok(!liberada(c, perc), 'Percebidos desativada')
  assert.ok(!vale(c, co), 'Holofotes encerrada')
  assert.ok(liberada(c, tiro), 'Tiroteio liberado mesmo com a trava')
  perc.investido = { A: 0, B: 0, C: perc.C }
  assert.equal(disparar(c, perc), false, 'desativada não dispara')
  // desativar ganha de ativar
  sec.aoConcluir.push({ alvo: tiro.id, acao: 'desativa' })
  assert.ok(!liberada(c, tiro))
  zerar(c)
  assert.ok(liberada(c, perc) && vale(c, co))
  assert.equal(concluido({ sucessos: 0, porInfectado: 0, progresso: 0 }, 1), false, 'objetivo sem custo não conclui sozinho')
})

import { somarPonto } from './conflito.js'

test('dados físicos: soma e tira pontos soltos à mão, sem passar de zero', () => {
  const el = {}
  assert.equal(somarPonto(el, 'B', -1), false)
  somarPonto(el, 'B', 1)
  somarPonto(el, 'A', 1)
  somarPonto(el, 'A', -1)
  assert.deepEqual(el.pontos, { A: 0, B: 1, C: 0 })
})

import { ameacaDoNpc } from './conflito.js'
test('Ameaça que é NPC com ficha: fora do balanceamento e não quebra zerar nem completar', () => {
  const c = partitura()
  c.ameacas.push(ameacaDoNpc('n1', 'Rui'))
  assert.deepEqual(balanceamento(c, 3), [])
  assert.equal(valorTotal(c), valorTotal(partitura()))
  zerar(completar(c))
  assert.equal(c.ameacas.at(-1).npc, 'n1')
})
