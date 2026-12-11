// Geometria dos dados 3D (d6 cubo, d10 trapezoedro pentagonal, d12 dodecaedro), desenhados com CSS 3D:
// cada face é um polígono recortado (clip-path) e posicionado com matrix3d. A face k (de 1 a n) mostra
// os símbolos de FACES[k - 1], a mesma tabela da rolagem.
import { FACES, LADOS } from './regras.js'

const PHI = (1 + Math.sqrt(5)) / 2
const sub = (a, b) => a.map((v, i) => v - b[i])
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => a.map((v) => v / Math.hypot(...a))
const media = (ps) => [0, 1, 2].map((i) => ps.reduce((s, p) => s + p[i], 0) / ps.length)

// faces de um poliedro convexo: em cada direção, os vértices mais distantes
const porNormais = (vs, normais) =>
  normais.map((n) => {
    const max = Math.max(...vs.map((v) => dot(v, n)))
    return vs.flatMap((v, i) => (dot(v, n) > max - 1e-6 ? [i] : []))
  })

// cada face: centro C, normal N (para fora) e eixos X, Y no plano dela (X × Y = N, o "cima" da face
// aponta para o vértice mais longe do centro: a ponta da pipa no d10); pontos 2D em ordem
function montar(vertices, faces, giro = 0) {
  const raio = Math.max(...vertices.map((v) => Math.hypot(...v)))
  const vs = vertices.map((v) => v.map((x) => x / raio))
  return faces.map((indices) => {
    const ps = indices.map((i) => vs[i])
    const C = media(ps)
    let N = unit(cross(sub(ps[1], ps[0]), sub(ps[2], ps[0])))
    if (dot(N, C) < 0) N = N.map((x) => -x)
    const longe = ps.reduce((a, p) => (Math.hypot(...sub(p, C)) > Math.hypot(...sub(a, C)) + 1e-9 ? p : a))
    const Y0 = unit(sub(C, longe)) // no CSS o y cresce para baixo: "cima" = -Y
    const X0 = cross(Y0, N)
    // giro no plano da face (o quadrado do d6 fica reto em vez de losango)
    const [c, s] = [Math.cos(giro), Math.sin(giro)]
    const X = X0.map((v, i) => c * v + s * Y0[i])
    const Y = Y0.map((v, i) => c * v - s * X0[i])
    const pontos = ps
      .map((p) => [dot(sub(p, C), X), dot(sub(p, C), Y)])
      .sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]))
    const desvio = Math.max(...ps.map((p) => Math.abs(dot(sub(p, C), N)))) // 0 = face plana (conferido no teste)
    return { C, N, X, Y, pontos, desvio }
  })
}

const sinais = [1, -1]
const cubo = sinais.flatMap((x) => sinais.flatMap((y) => sinais.map((z) => [x, y, z])))
const eixos = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]

const dodecaedro = [
  ...cubo,
  ...sinais.flatMap((a) => sinais.flatMap((b) => [[0, a / PHI, b * PHI], [a / PHI, b * PHI, 0], [a * PHI, 0, b / PHI]]))
]
// normais das faces do dodecaedro (os vértices do icosaedro dual)
const icosaedro = sinais.flatMap((a) => sinais.flatMap((b) => [[a, 0, b * PHI], [0, a * PHI, b], [a * PHI, b, 0]]))

// d10: pontas em ±H, anel de cima em ângulos 72k (altura +D) e de baixo em 72k+36 (altura -D);
// D = H(1 - cos36)/(1 + cos36) deixa cada pipa plana
const H = 1.05
const D = (H * (1 - Math.cos(Math.PI / 5))) / (1 + Math.cos(Math.PI / 5))
const anel = (k, z, extra) => [Math.cos((2 * Math.PI * k) / 5 + extra), Math.sin((2 * Math.PI * k) / 5 + extra), z]
const d10v = [[0, 0, H], [0, 0, -H], ...[0, 1, 2, 3, 4].map((k) => anel(k, D, 0)), ...[0, 1, 2, 3, 4].map((k) => anel(k, -D, Math.PI / 5))]
const U = (k) => 2 + (k % 5)
const L = (k) => 7 + (k % 5)
const d10f = [0, 1, 2, 3, 4].flatMap((k) => [[0, U(k), L(k), U(k + 1)], [1, L(k), U(k + 1), L(k + 1)]])

export const FORMAS = {
  d6: montar(cubo, porNormais(cubo, eixos), Math.PI / 4),
  d10: montar(d10v, d10f),
  d12: montar(dodecaedro, porNormais(dodecaedro, icosaedro))
}

// símbolos de cada face geométrica
export const simbolosDaFace = (k) => FACES[k]

// face sorteada: a rolagem já traz o número; rolagens antigas do chat só têm os símbolos
export function faceDe(dado, simbolos, face) {
  if (face) return face
  const i = FACES.slice(0, LADOS[dado]).indexOf(simbolos)
  return i >= 0 ? i + 1 : 1
}

const n = (x) => +x.toFixed(5)
// posiciona a face (unidades: S px = raio do dado)
export const matrizFace = (f, S) => `matrix3d(${[...f.X, 0, ...f.Y, 0, ...f.N, 0, ...f.C.map((c) => c * S), 1].map(n).join(',')})`
// gira o dado para a face f ficar de frente, em pé: leva X, Y, N da face para x, y, z da tela
export const matrizFinal = (f) =>
  `matrix3d(${[f.X[0], f.Y[0], f.N[0], 0, f.X[1], f.Y[1], f.N[1], 0, f.X[2], f.Y[2], f.N[2], 0, 0, 0, 0, 1].map(n).join(',')})`
// recorte da face (k < 1 encolhe, para desenhar a borda)
export const recorte = (pontos, S, k = 1) => `polygon(${pontos.map(([x, y]) => `${n(S + x * S * k)}px ${n(S + y * S * k)}px`).join(',')})`

// espalha n dados (raio S) numa área larg × alt centrada na tela, sem um encostar no outro:
// sorteia pontos e fica com o primeiro longe o bastante; se não achar, o mais afastado dos sorteados
export function espalhar(n, S, larg, alt, sorteio = Math.random) {
  const mx = Math.max(0, larg / 2 - S)
  const my = Math.max(0, alt / 2 - S)
  const ps = []
  for (let i = 0; i < n; i++) {
    let melhor = null
    let folga = -1
    for (let t = 0; t < 80 && folga < 2.3 * S; t++) {
      const p = [(sorteio() * 2 - 1) * mx, (sorteio() * 2 - 1) * my]
      const d = Math.min(Infinity, ...ps.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])))
      if (d > folga) [melhor, folga] = [p, d]
    }
    ps.push(melhor.map((v) => Math.round(v) + 0)) // + 0 tira o -0
  }
  return ps
}

// rolagem que chegou de outra pessoa da mesa: fica só com dados que existem e campos do tipo certo
export function limparRolagem(p) {
  if (!Array.isArray(p?.dados)) return null
  const dados = p.dados
    .filter((d) => FORMAS[d?.dado] && FORMAS.hasOwnProperty(d.dado))
    .slice(0, 30)
    .map(({ dado, simbolos, face }) => ({
      dado,
      simbolos: typeof simbolos === 'string' ? simbolos : '',
      face: Number.isInteger(face) && face >= 1 && face <= LADOS[dado] ? face : undefined
    }))
  if (!dados.length) return null
  return { dados, quem: typeof p.quem === 'string' ? p.quem.slice(0, 80) : '', roxo: p.roxo === true }
}
