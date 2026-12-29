// Banco no Supabase (tabela "fichas": id, dados em JSON, dono). Cada conta só vê e mexe nas próprias fichas:
// quem garante isso são as regras do banco (supabase.sql), não esta tela.
// Sem VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env.local, o site salva só no navegador, sem login.
import { createClient } from '@supabase/supabase-js'
import { criarPendencias } from './pendencias.js'

const env = import.meta.env ?? {} // no node --test não existe import.meta.env
export const temBanco = !!(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY)
const supabase = temBanco ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY) : null

// resposta do Supabase: devolve os dados ou lança o erro
const ok = ({ data, error }) => {
  if (error) throw error
  return data
}

// só as do dono: o mestre também enxerga as fichas da mesa, mas elas não entram na lista dele
export const baixar = async (dono) => ok(await supabase.from('fichas').select('dados').eq('dono', dono)).map((linha) => linha.dados)
export const enviar = async (dados) => ok(await supabase.from('fichas').upsert({ id: dados.id, dados })) // dono = quem está logado
export const apagar = async (id) => ok(await supabase.from('fichas').delete().eq('id', id))

// contas
export const sessaoAtual = async () => ok(await supabase.auth.getSession()).session
export const aoMudarSessao = (fn) => supabase.auth.onAuthStateChange((_, sessao) => fn(sessao))
export const entrar = async (email, senha) => ok(await supabase.auth.signInWithPassword({ email, password: senha }))
export const cadastrar = async (email, senha) =>
  ok(await supabase.auth.signUp({ email, password: senha, options: { emailRedirectTo: location.origin + location.pathname } }))
export const sair = () => supabase.auth.signOut()

// perfil: o nome fica nos dados da conta e é copiado para as mesas, onde os outros o veem
export const nomeDe = (usuario) => usuario?.user_metadata?.nome || usuario?.email?.split('@')[0] || ''
export async function mudarNome(nome, id) {
  ok(await supabase.auth.updateUser({ data: { nome } }))
  ok(await supabase.from('campanha_jogadores').update({ nome }).eq('jogador', id))
  ok(await supabase.from('campanhas').update({ mestre_nome: nome }).eq('mestre', id))
}
export const mudarSenha = async (senha) => ok(await supabase.auth.updateUser({ password: senha }))
export async function excluirConta() {
  ok(await supabase.rpc('excluir_conta'))
  await supabase.auth.signOut({ scope: 'local' }) // a conta já não existe; só limpa a sessão daqui
}

// campanhas (as regras de quem vê o quê estão no supabase.sql)
export const campanhas = async () =>
  ok(await supabase.from('campanhas').select('*, campanha_jogadores(jogador, nome, ficha)').order('criada'))
export const criarCampanha = async (nome, mestre_nome) =>
  ok(await supabase.from('campanhas').insert({ nome, mestre_nome }).select().single())
export const entrarCampanha = async (codigo, nome, ficha) =>
  ok(await supabase.rpc('entrar_campanha', { cod: codigo, nome_jogador: nome, ficha_id: ficha || null }))
export const escolherFicha = async (campanha, jogador, ficha) =>
  ok(await supabase.from('campanha_jogadores').update({ ficha: ficha || null }).eq('campanha', campanha).eq('jogador', jogador))
// Infectado perdido: copia a minha ficha que está na mesa para os NPCs do Assimilador (uma vez só)
export const guardarPerdido = async (campanha) => ok(await supabase.rpc('guardar_perdido', { c: campanha }))
export const tirarDaMesa = async (campanha, jogador) =>
  ok(await supabase.from('campanha_jogadores').delete().eq('campanha', campanha).eq('jogador', jogador))
export const apagarCampanha = async (id) => ok(await supabase.from('campanhas').delete().eq('id', id))
// mestre: nome, descricao e capa
export const editarCampanha = async (id, campos) => ok(await supabase.from('campanhas').update(campos).eq('id', id))
// o que se salva por aqui não se perde sem internet (pendencias.js). salvar devolve true = o banco tem; false = guardado
// neste navegador, vai sozinho depois
export const pendencias = criarPendencias(async (tabela, linha) => {
  // saiu da conta: iria como visitante, o banco recusaria e a mudança se perderia. Fica guardada até entrar de novo
  if (!(await supabase.auth.getSession()).data.session) throw new Error('sem login')
  return ok(await supabase.from(tabela).upsert(linha))
})
// material do Assimilador ('conflitos', 'npcs' ou 'refugios'): o banco só entrega ao mestre da campanha
export const listarMaterial = async (tabela, campanha) =>
  pendencias.porCima(
    await pendencias.ler(async () => ok(await supabase.from(tabela).select('id, dados, atualizado').eq('campanha', campanha).order('atualizado', { ascending: false }))),
    tabela,
    campanha
  )
// os dados de um só, ou null se não existe mais. O que espera envio abre daqui, até sem internet
export const abrirMaterial = async (tabela, campanha, id) =>
  (pendencias.pendente(id) ?? (await listarMaterial(tabela, campanha)).find((x) => x.id === id))?.dados ?? null
export const salvarMaterial = (tabela, campanha, id, dados) => pendencias.salvar(id, tabela, { id, campanha, dados, atualizado: new Date().toISOString() })
export const apagarMaterial = (tabela, id) => pendencias.apagar(id, async () => ok(await supabase.from(tabela).delete().eq('id', id)))
// o que os jogadores leem dos Refúgios que o Assimilador mostra
export const refugiosDaMesa = async (campanha) => ok(await supabase.rpc('refugios_da_mesa', { c: campanha }))
// entregas de itens do Assimilador: ficam aqui até o jogador pegar. jogador vazio = todas as da campanha (só o Assimilador recebe)
export const entregar = async (campanha, jogador, item) => ok(await supabase.from('entregas').insert({ campanha, jogador, item }))
export async function entregas(campanhas, jogador = '') {
  const busca = supabase.from('entregas').select('id, campanha, jogador, item').in('campanha', campanhas).order('criada')
  return ok(await (jogador ? busca.eq('jogador', jogador) : busca))
}
// true = saiu agora; false = já não estava lá (pega em outro aparelho, ou cancelada). Assim ninguém pega duas vezes
export const tirarEntrega = async (id) => ok(await supabase.from('entregas').delete().eq('id', id).select('id')).length > 0
// anotações: uma por pessoa e campanha; o banco só entrega a de quem escreveu
export const minhaAnotacao = async (campanha) =>
  (pendencias.pendente('notas-' + campanha) ??
    (await pendencias.ler(async () => ok(await supabase.from('anotacoes').select('texto').eq('campanha', campanha).maybeSingle()))))?.texto ?? ''
export const salvarAnotacao = (campanha, autor, texto) =>
  pendencias.salvar('notas-' + campanha, 'anotacoes', { campanha, autor, texto, atualizado: new Date().toISOString() })

// chat de rolagens da campanha: as últimas, da mais antiga para a mais nova
export const rolagens = async (campanha) =>
  ok(await supabase.from('rolagens').select('*').eq('campanha', campanha).order('criada', { ascending: false }).limit(60)).reverse()
export const enviarRolagem = async (campanha, personagem, nick, dados) =>
  ok(await supabase.from('rolagens').insert({ campanha, personagem, nick, dados }))
// só o Assimilador consegue (regra no supabase.sql)
export const limparChat = async (campanha) => ok(await supabase.from('rolagens').delete().eq('campanha', campanha))
// avisa cada rolagem nova da campanha; devolve a função que para de ouvir.
// aoLigar roda quando a escuta fica pronta (leva ~1 s depois de inscrever): o que chegou antes disso
// só aparece recarregando a lista
// aoApagar(id): o Supabase não filtra apagadas por campanha; chega só o id, quem ouve descarta o que não tem
export function ouvirRolagens(campanha, fn, aoLigar = () => {}, aoApagar = () => {}) {
  const canal = supabase
    .channel(`rolagens-${campanha}-${crypto.randomUUID()}`) // nome único: o chat e os dados 3D ouvem a mesma campanha
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rolagens', filter: `campanha=eq.${campanha}` }, (m) => fn(m.new))
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'rolagens' }, (m) => aoApagar(m.old?.id))
    .on('system', {}, (m) => m.extension === 'postgres_changes' && m.status === 'ok' && aoLigar())
    .subscribe()
  return () => supabase.removeChannel(canal)
}
// dados 3D ao vivo: canal privado da campanha, sem passar pela tabela (só a mesa ouve e fala:
// regra em realtime.messages no supabase.sql). Quem envia não recebe de volta.
export function canalDados(campanha, fn) {
  const canal = supabase
    .channel('dados:' + campanha, { config: { private: true, broadcast: { self: false } } })
    .on('broadcast', { event: 'rolou' }, (m) => fn(m.payload))
    .subscribe()
  return {
    enviar: (payload) => canal.send({ type: 'broadcast', event: 'rolou', payload }),
    sair: () => supabase.removeChannel(canal)
  }
}
// nome, ocupação e retrato dos personagens da mesa, com o nick de cada dono (para todos da mesa)
export const personagens = async (campanha) => ok(await supabase.rpc('personagens_da_mesa', { c: campanha }))
// fichas que o mestre pode ler (as escolhidas na mesa dele)
export const fichasDaMesa = async (ids) =>
  ids.length ? ok(await supabase.from('fichas').select('dados').in('id', ids)).map((l) => l.dados) : []
// só o que o painel do grupo mostra: ele busca de novo sozinho, e o retrato pesaria
const ESTADO = ['nome', 'ocupacao', 'instintos', 'dano', 'tratamento', 'ass', 'det', 'assPontos', 'assimilar', 'mutacao', 'assimilacoes', 'anuladas', 'pressoesAnuladas', 'perdeu', 'origensUsadas']
export const estadoDaMesa = async (ids) =>
  ids.length ? ok(await supabase.from('fichas').select(['id', ...ESTADO.map((c) => `${c}:dados->${c}`)].join()).in('id', ids)) : []

// mensagens do Supabase em português
const ERROS = [
  [/invalid login credentials/i, 'E-mail ou senha incorretos.'],
  [/email not confirmed/i, 'Confirme o seu e-mail pelo link que enviamos antes de entrar.'],
  [/already registered|already exists/i, 'Já existe uma conta com esse e-mail. Use Entrar.'],
  [/at least 6|weak password/i, 'A senha precisa ter pelo menos 6 caracteres.'],
  [/should be different/i, 'A senha nova precisa ser diferente da atual.'],
  [/rate limit/i, 'Muitas tentativas seguidas. Espere um pouco e tente de novo.'],
  [/invalid.*email|email.*invalid/i, 'Esse e-mail não parece válido.'],
  [/public\.(entregas|refugios)/i, 'Esta parte ainda não existe no banco: o dono do site precisa rodar o supabase.sql no SQL Editor do Supabase.'],
  [/entregas.*foreign key/i, 'Esse jogador não está mais na campanha.'],
  [/fetch|network/i, 'Sem conexão com o servidor. Confira a internet.']
]
export const traduzir = (e) => ERROS.find(([re]) => re.test(e?.message ?? ''))?.[1] ?? e?.message ?? 'Algo deu errado.'

// O que vai para o banco: tudo menos o que é só deste navegador
// (travada = se está no modo de jogo ou editando aqui; nuvem = já esteve no banco)
export const paraBanco = ({ travada, nuvem, ...dados }) => dados

// Junta as fichas deste navegador com as do banco. Vale a do banco, exceto quando a daqui:
// - está sendo editada (travada false), ou ainda em criação: só sobe no Salvar;
// - tem envio pendente (mudou aqui e ainda não chegou ao banco).
// Ficha que já esteve no banco e sumiu dele foi excluída (em outro aparelho): sai daqui também.
export function mesclar(locais, remotas, pendentes) {
  const daqui = new Map(locais.map((f) => [f.id, f]))
  const vale = (f) => f && (f.travada === false || f.nova || pendentes.has(f.id))
  const juntas = remotas.map((r) => {
    const f = daqui.get(r.id)
    return vale(f) ? { ...f, nuvem: true } : { ...r, travada: f?.travada ?? true, nuvem: true }
  })
  const noBanco = new Set(remotas.map((r) => r.id))
  for (const f of locais) if (!noBanco.has(f.id) && (!f.nuvem || vale(f))) juntas.push(f)
  return juntas.sort((a, b) => a.id.localeCompare(b.id))
}
