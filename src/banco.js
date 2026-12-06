// Banco no Supabase (tabela "fichas": id, dados em JSON, dono). Cada conta só vê e mexe nas próprias fichas:
// quem garante isso são as regras do banco (supabase.sql), não esta tela.
// Sem VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env.local, o site salva só no navegador, sem login.
import { createClient } from '@supabase/supabase-js'

const env = import.meta.env ?? {} // no node --test não existe import.meta.env
export const temBanco = !!(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY)
const supabase = temBanco ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY) : null

// resposta do Supabase: devolve os dados ou lança o erro
const ok = ({ data, error }) => {
  if (error) throw error
  return data
}

export const baixar = async () => ok(await supabase.from('fichas').select('dados')).map((linha) => linha.dados)
export const enviar = async (dados) => ok(await supabase.from('fichas').upsert({ id: dados.id, dados })) // dono = quem está logado
export const apagar = async (id) => ok(await supabase.from('fichas').delete().eq('id', id))

// contas
export const sessaoAtual = async () => ok(await supabase.auth.getSession()).session
export const aoMudarSessao = (fn) => supabase.auth.onAuthStateChange((_, sessao) => fn(sessao))
export const entrar = async (email, senha) => ok(await supabase.auth.signInWithPassword({ email, password: senha }))
export const cadastrar = async (email, senha) =>
  ok(await supabase.auth.signUp({ email, password: senha, options: { emailRedirectTo: location.origin + location.pathname } }))
export const sair = () => supabase.auth.signOut()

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
