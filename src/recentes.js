// Acessos recentes para a tela Início: lista de chaves ('f:<ficha>' ou 'c:<campanha>'), a mais nova primeiro.
const MAX = 30

export const lembrar = (lista, chave) => [chave, ...lista.filter((k) => k !== chave)].slice(0, MAX)

// itens acessados há pouco primeiro (na ordem do acesso); os nunca abertos depois, na ordem que vieram
export function porRecentes(itens, lista, prefixo) {
  const pos = (it) => {
    const i = lista.indexOf(prefixo + it.id)
    return i < 0 ? Infinity : i
  }
  return itens.map((it, i) => [pos(it), i, it]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , it]) => it)
}
