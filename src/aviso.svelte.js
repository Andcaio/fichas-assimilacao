// Pop-ups no visual do site, no lugar de confirm, alert e prompt do navegador. Quem desenha é Aviso.svelte.
// Um de cada vez: o que chega com outro aberto espera na fila.
import { untrack } from 'svelte'

export const avisos = $state({ fila: [] })

// untrack: pode ser chamado de dentro de um $effect sem ele passar a depender da fila
const abrir = (aviso) =>
  untrack(() => new Promise((resolver) => {
    if (avisos.fila.some((a) => a.texto === aviso.texto && a.titulo === aviso.titulo)) return resolver(false) // já está na tela
    avisos.fila.push({ ...aviso, resolver })
  }))

export function responder(resposta) {
  avisos.fila.shift()?.resolver(resposta)
}
// mudou de página com um pop-up aberto: a pergunta não vale mais
export const fecharTodos = () => {
  while (avisos.fila.length) responder(false)
}

// true se a pessoa confirmou. digitar = palavra que ela precisa escrever para liberar o botão
export const confirmar = (titulo, texto, { sim = 'Confirmar', nao = 'Cancelar', perigo = false, digitar = '' } = {}) =>
  abrir({ titulo, texto, sim, nao, perigo, digitar })
export const avisar = (titulo, texto) => abrir({ titulo, texto, sim: 'Entendi' })
