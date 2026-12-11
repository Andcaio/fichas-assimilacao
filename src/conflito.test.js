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
  const c = { pontos: { A: 2, B: 0, C: 0 }, rolagem: [{}], ativacoes: [at], ameacas: [], registro: ['x'] }
  zerar(c)
  assert.deepEqual([c.pontos, at.investido, c.rolagem, c.registro], [{ A: 0, B: 0, C: 0 }, { A: 0, B: 0, C: 0 }, [], []])
})
