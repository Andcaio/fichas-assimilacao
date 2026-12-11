// Rolagens que estão aparecendo em 3D na tela (DadosNaTela). Cada uma some sozinha.
import { espalhar } from './dados3d.js'

export const tela = $state({ rolagens: [] })

const DURACAO = 5200 // ms na tela, contando a queda
let proximo = 0

// dados: [{ dado: 'd6' | 'd10' | 'd12', simbolos, face? }]; extra: { quem, roxo, mantidos }
export function mostrar(dados, extra = {}) {
  if (!dados?.length) return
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
