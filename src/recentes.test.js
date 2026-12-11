import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lembrar, porRecentes } from './recentes.js'

test('lembrar: o acesso novo vai para o topo, sem repetir', () => {
  assert.deepEqual(lembrar(['f:a', 'c:x', 'f:b'], 'f:b'), ['f:b', 'f:a', 'c:x'])
  assert.equal(lembrar(Array.from({ length: 30 }, (_, i) => 'f:' + i), 'f:novo').length, 30)
})

test('porRecentes: acessados primeiro, o resto na ordem original', () => {
  const itens = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }]
  const ids = porRecentes(itens, ['f:c', 'c:a', 'f:a'], 'f:').map((x) => x.id)
  assert.deepEqual(ids, ['c', 'a', 'b', 'd'])
})
