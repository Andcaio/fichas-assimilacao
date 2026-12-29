import { test } from 'node:test'
import assert from 'node:assert/strict'
import { criarFila, mesclar, paraBanco, temBanco, nomeDe, traduzir } from './banco.js'

const ficha = (id, nome, extra = {}) => ({ id, nome, ...extra })

test('banco: sem configuração, o site fica só no navegador', () => {
  assert.equal(temBanco, false)
})

test('banco: o que é só deste navegador não sobe', () => {
  assert.deepEqual(paraBanco(ficha('a', 'Ana', { travada: true, nuvem: true })), { id: 'a', nome: 'Ana' })
})

test('banco: junta as fichas daqui com as do banco', () => {
  const locais = [
    ficha('a', 'Ana velha', { travada: true, nuvem: true }), // o banco tem versão nova
    ficha('b', 'Bia editando', { travada: false, nuvem: true }), // editando aqui: fica a daqui
    ficha('c', 'Caio pendente', { travada: true, nuvem: true }), // mudou aqui e não subiu
    ficha('d', 'Davi excluído', { travada: true, nuvem: true }), // sumiu do banco: alguém excluiu
    ficha('e', 'Eva só daqui', { travada: true }), // nunca subiu: fica (e sobe)
    ficha('f', 'Rascunho', { nova: true, escrita: true }) // em criação: fica só aqui
  ]
  const remotas = [ficha('a', 'Ana'), ficha('b', 'Bia do banco'), ficha('c', 'Caio do banco'), ficha('g', 'Gil de outro aparelho')]
  const juntas = mesclar(locais, remotas, new Set(['c']))
  assert.deepEqual(
    juntas.map((f) => [f.id, f.nome, f.travada]),
    [
      ['a', 'Ana', true],
      ['b', 'Bia editando', false],
      ['c', 'Caio pendente', true],
      ['e', 'Eva só daqui', true],
      ['f', 'Rascunho', undefined],
      ['g', 'Gil de outro aparelho', true]
    ]
  )
})

test('nomeDe: nome do perfil, senão o começo do e-mail', () => {
  assert.equal(nomeDe({ email: 'ana@x.com', user_metadata: { nome: 'Aninha' } }), 'Aninha')
  assert.equal(nomeDe({ email: 'ana@x.com', user_metadata: {} }), 'ana')
  assert.equal(nomeDe(null), '')
})

test('traduzir: erros do Supabase em português, o resto passa como veio', () => {
  assert.equal(traduzir({ message: 'Invalid login credentials' }), 'E-mail ou senha incorretos.')
  assert.equal(traduzir({ message: 'Código de campanha não encontrado' }), 'Código de campanha não encontrado')
})

test('banco: gravações em ordem, e ler espera por elas', async () => {
  const { gravar, ler } = criarFila()
  const feito = []
  const daqui = (ms, nome) => () => new Promise((r) => setTimeout(() => r(feito.push(nome)), ms))
  gravar(daqui(20, 'antiga'))
  const falhou = gravar(() => Promise.reject(new Error('sem rede')))
  gravar(daqui(1, 'nova'))
  await Promise.all([assert.rejects(falhou, /sem rede/), ler(() => feito.push('leu'))])
  assert.deepEqual(feito, ['antiga', 'nova', 'leu'])
})
