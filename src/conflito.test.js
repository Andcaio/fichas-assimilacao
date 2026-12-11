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
