import { avisar } from './aviso.svelte.js'

// Retrato do personagem: reduzido a 320px em JPEG, porque tudo fica no localStorage (limite de ~5 MB).
// A capa da campanha usa lado maior (fica só no banco). Devolve o data URL, ou null (com aviso) se não abrir.
export async function lerFoto(arquivo, lado = 320) {
  try {
    const img = await createImageBitmap(arquivo)
    const escala = Math.min(1, lado / Math.max(img.width, img.height))
    const tela = document.createElement('canvas')
    tela.width = Math.round(img.width * escala)
    tela.height = Math.round(img.height * escala)
    tela.getContext('2d').drawImage(img, 0, 0, tela.width, tela.height)
    return tela.toDataURL('image/jpeg', 0.85)
  } catch {
    avisar('Imagem não aberta', 'Não deu para abrir essa imagem. Tente um arquivo JPG ou PNG.')
    return null
  }
}
