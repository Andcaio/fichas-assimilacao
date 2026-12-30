import { test } from 'node:test'
import assert from 'node:assert/strict'
import { criarFila, criarPendencias } from './pendencias.js'

test('fila: gravações em ordem, e ler espera por elas', async () => {
  const { gravar, ler } = criarFila()
  const feito = []
  const daqui = (ms, nome) => () => new Promise((r) => setTimeout(() => r(feito.push(nome)), ms))
  gravar(daqui(20, 'antiga'))
  const falhou = gravar(() => Promise.reject(new Error('sem rede')))
  gravar(daqui(1, 'nova'))
  await Promise.all([assert.rejects(falhou, /sem rede/), ler(() => feito.push('leu'))])
  assert.deepEqual(feito, ['antiga', 'nova', 'leu'])
})

// localStorage de mentira: as chaves são propriedades, como no navegador
function guarda(cabe = () => true) {
  const g = {}
  const def = (nome, value) => Object.defineProperty(g, nome, { value })
  def('getItem', (k) => g[k] ?? null)
  def('removeItem', (k) => delete g[k])
  def('setItem', (k, v) => {
    if (!cabe()) throw new Error('QuotaExceededError')
    g[k] = v
  })
  return g
}
function cenario(onde = guarda()) {
  const c = { onde, banco: {}, erro: null, avisos: [] }
  c.nova = () => {
    const p = criarPendencias(async (tabela, linha) => {
      if (c.erro) throw c.erro
      c.banco[linha.id] = linha.dados
    })
    p.ligar('conta:', (v) => c.avisos.push(v), onde)
    return p
  }
  return c
}
const linha = (dados, id = 'n1') => ({ id, campanha: 'c', dados })
const semRede = new Error('Failed to fetch')

test('pendências: com internet, vai e não sobra nada', async () => {
  const c = cenario()
  assert.equal(await c.nova().salvar('n1', 'npcs', linha(1)), true)
  assert.deepEqual([c.banco, Object.keys(c.onde)], [{ n1: 1 }, []])
})

test('pendências: sem internet fica guardada, sobrevive à página fechada e vai depois', async () => {
  const c = cenario()
  c.erro = semRede
  const p = c.nova()
  assert.equal(await p.salvar('n1', 'npcs', linha(1)), false)
  assert.equal(await p.salvar('n1', 'npcs', linha(2)), false)
  const outra = c.nova() // reabriu o site
  assert.equal(outra.pendente('n1').dados, 2)
  assert.deepEqual(outra.porCima([{ id: 'n1', dados: 0 }, { id: 'n2', dados: 9 }], 'npcs', 'c').map((x) => x.dados), [2, 9])
  assert.equal(outra.porCima([], 'npcs', 'outra').length, 0)
  c.erro = null
  await outra.reenviar()
  assert.deepEqual([c.banco, Object.keys(c.onde), c.avisos], [{ n1: 2 }, [], [false, true, true, false, false]])
})

test('pendências: o que o banco recusa dá erro e não fica tentando', async () => {
  const c = cenario()
  c.erro = Object.assign(new Error('campanha apagada'), { code: '23503' })
  const p = c.nova()
  await assert.rejects(p.salvar('n1', 'npcs', linha(1)), /campanha apagada/)
  assert.equal(p.pendente('n1'), null)
  assert.equal(c.avisos.at(-1), false)
})

test('pendências: apagar leva junto o que esperava; sem conseguir apagar, nada muda', async () => {
  const c = cenario()
  c.erro = semRede
  const p = c.nova()
  await p.salvar('n1', 'npcs', linha(1))
  await assert.rejects(p.apagar('n1', () => Promise.reject(semRede)))
  assert.equal(p.pendente('n1').dados, 1)
  await p.apagar('n1', async () => {})
  assert.equal(c.avisos.at(-1), false)
  c.erro = null
  await p.reenviar()
  assert.deepEqual(c.banco, {})
})

test('pendências: sem espaço no navegador, vale enquanto a página estiver aberta', async () => {
  let cabe = true
  const c = cenario(guarda(() => cabe))
  c.erro = semRede
  const p = c.nova()
  await p.salvar('n1', 'npcs', linha(1))
  cabe = false
  await p.salvar('n1', 'npcs', linha(2))
  assert.deepEqual([p.pendente('n1').dados, p.soNaMemoria(), Object.keys(c.onde)], [2, true, []])
  c.erro = null
  await p.reenviar()
  assert.deepEqual([c.banco, p.soNaMemoria()], [{ n1: 2 }, false])
})
