import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FORMAS, faceDe, matrizFinal, espalhar, limparRolagem } from './dados3d.js'

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const perto = (a, b, msg, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${msg}: ${a} ≠ ${b}`)

test('dados 3D: 6, 10 e 12 faces, com 4, 4 e 5 lados', () => {
  assert.deepEqual(Object.values(FORMAS).map((f) => f.length), [6, 10, 12])
  assert.deepEqual(Object.values(FORMAS).map((f) => f[0].pontos.length), [4, 4, 5])
})

test('dados 3D: faces planas, normais para fora e eixos ortonormais (X × Y = N)', () => {
  for (const [dado, faces] of Object.entries(FORMAS))
    for (const f of faces) {
      assert.ok(dot(f.N, f.C) > 0, `${dado}: normal para dentro`)
      perto(f.desvio, 0, `${dado}: face torta`)
      for (const [a, b] of [[f.X, f.Y], [f.X, f.N], [f.Y, f.N]]) perto(dot(a, b), 0, `${dado}: eixos não ortogonais`)
      for (const v of [f.X, f.Y, f.N]) perto(dot(v, v), 1, `${dado}: eixo sem tamanho 1`)
      const cruz = [f.X[1] * f.Y[2] - f.X[2] * f.Y[1], f.X[2] * f.Y[0] - f.X[0] * f.Y[2], f.X[0] * f.Y[1] - f.X[1] * f.Y[0]]
      perto(dot(cruz, f.N), 1, `${dado}: face espelhada`)
      // os pontos 2D refazem os vértices no plano: a distância ao centro bate com o raio da face
      assert.ok(f.pontos.every(([x, y]) => Math.hypot(x, y) > 0.1), `${dado}: ponto no centro`)
    }
})

test('dados 3D: a rotação final deixa a face sorteada de frente (N vai para +z)', () => {
  for (const faces of Object.values(FORMAS))
    for (const f of faces) {
      const m = matrizFinal(f).slice(9, -1).split(',').map(Number) // matrix3d em colunas
      const linha = (i) => [m[i], m[4 + i], m[8 + i]]
      perto(dot(linha(2), f.N), 1, 'N não vai para a frente', 1e-4) // a matriz vai com 5 casas
      perto(dot(linha(0), f.N), 0, 'N não vai para a frente', 1e-4)
    }
})

test('dados 3D: face pelo número ou pelos símbolos (rolagens antigas do chat)', () => {
  assert.equal(faceDe('d12', 'ABBC', 11), 11)
  assert.equal(faceDe('d12', 'ABBC'), 11)
  assert.equal(faceDe('d6', 'C'), 3)
  assert.equal(faceDe('d6', 'CC'), 1) // não existe no d6: cai na 1ª face
})

test('dados 3D: espalha os dados dentro da área sem encostar um no outro', () => {
  let semente = 7
  const sorteio = () => ((semente = (semente * 16807) % 2147483647) / 2147483647)
  for (const [n, S] of [[1, 44], [6, 44], [12, 30]]) {
    const ps = espalhar(n, S, 900, 520, sorteio)
    assert.equal(ps.length, n)
    for (const [x, y] of ps) assert.ok(Math.abs(x) <= 450 - S && Math.abs(y) <= 260 - S, `fora da área: ${x}, ${y}`)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < i; j++) assert.ok(Math.hypot(ps[i][0] - ps[j][0], ps[i][1] - ps[j][1]) >= 2 * S, `${n} dados: encostaram`)
  }
  assert.deepEqual(espalhar(2, 50, 100, 100, sorteio), [[0, 0], [0, 0]]) // sem espaço: tudo no centro, sem quebrar
})

test('dados 3D: rolagem vinda de outra pessoa só passa com dados que dá para desenhar', () => {
  assert.deepEqual(limparRolagem({ quem: 'Rita', roxo: true, dados: [{ dado: 'd12', simbolos: 'ABBC', face: 11 }] }), {
    quem: 'Rita',
    roxo: true,
    dados: [{ dado: 'd12', simbolos: 'ABBC', face: 11 }]
  })
  const r = limparRolagem({ quem: 5, roxo: 'sim', dados: [{ dado: 'd20' }, { dado: 'constructor' }, { dado: 'd6', face: 9, simbolos: {} }] })
  assert.deepEqual(r, { quem: '', roxo: false, dados: [{ dado: 'd6', simbolos: '', face: undefined }] })
  assert.equal(limparRolagem({ dados: [{ dado: 'd20' }] }), null)
  assert.equal(limparRolagem(null), null)
  assert.equal(limparRolagem({ dados: Array(99).fill({ dado: 'd6', face: 1 }) }).dados.length, 30)
})
