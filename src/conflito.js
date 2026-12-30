// Partitura do Conflito (Capítulo 6 do livro): objetivos dos Infectados, ativações do Conflito,
// Ameaças com dados e ativações próprios, e condicionantes da cena.

export const novoObjetivo = () => ({ id: crypto.randomUUID(), nome: '', sucessos: 0, porInfectado: 0, efeito: '', aoConcluir: [] })
// efeito de um objetivo concluído numa ativação ou condicionante (alvo = id): desativa | ativa
export const novoAoConcluir = () => ({ alvo: '', acao: 'desativa' })
// custo em símbolos: A = Sucesso, B = Adaptação, C = Pressão (as mesmas letras da rolagem)
// depois = id da ativação que precisa ter disparado antes desta poder ser usada;
// acumula = ao disparar, põe n pontos do tipo k na ativação alvo (ex.: "acumule +2 Pressões em Percebidos!");
// objetivo = ao disparar, mexe no objetivo: 'atrapalha' aumenta e 'auxilia' diminui em n os Sucessos que ele pede;
// 'acumula' marca n Sucessos nele e 'tira' desmarca n (nunca abaixo de 0)
// quando/vez (em acumula e objetivo): 'sempre' = toda vez que disparar; 'na' = só na vez-ésima;
// 'desde' = da vez-ésima em diante. depoisVezes = quantas vezes a ativação "depois" precisa ter disparado.
// etapas = efeitos escritos que valem conforme o número de disparos: [{ quando: 'na' | 'desde', vez, texto }]
const semObjetivo = () => ({ alvo: '', modo: 'acumula', n: 0, quando: 'sempre', vez: 1 })
const semAcumulo = () => ({ alvo: '', k: 'C', n: 0, quando: 'sempre', vez: 1 })
// etapa = efeito para uma vez (ou a partir de uma vez) da ativação: texto, e se quiser as próprias regras
// de objetivo e de acúmulo; troca = substitui o efeito normal (texto e regras) nessas vezes
export const novaEtapa = () => ({ quando: 'na', vez: 2, texto: '', troca: false, objetivo: semObjetivo(), acumula: semAcumulo() })
export const novaAtivacao = () => ({
  id: crypto.randomUUID(),
  nome: '',
  A: 0,
  B: 0,
  C: 0,
  efeito: '',
  depois: '',
  depoisVezes: 1,
  acumula: semAcumulo(),
  objetivo: semObjetivo(),
  etapas: []
})
// npc = id de um NPC: age pela própria ficha (pág. 223), então não tem dados nem ativações aqui
export const ameacaDoNpc = (id, nome) => ({ ...novaAmeaca(), npc: id, nome, ativacoes: [] })
export const novaAmeaca = () => ({ nome: '', descricao: '', d6: 0, d10: 0, d12: 0, neutralizacao: 0, ativacoes: [novaAtivacao()] })
// ligada = id de uma ativação; modo 'ate' = vale até ela disparar, 'desde' = só vale depois que ela disparar;
// gatilho = botão no jogo para quando a condição acontece (ex.: ação brusca dos Infectados): dá n pontos do
// tipo k para investir (alvo vazio) ou direto numa ativação (alvo = id)
const semGatilho = () => ({ n: 0, k: 'C', alvo: '' })
// vezes = quantos disparos da ativação ligada mudam a condicionante (1 = o primeiro)
export const novaCondicionante = () => ({ id: crypto.randomUUID(), nome: '', efeito: '', ligada: '', modo: 'ate', vezes: 1, gatilho: semGatilho() })

export const novoConflito = () => ({
  nome: '',
  nivel: 'iniciantes', // progressão do grupo, para o balanceamento (págs. 207 a 209)
  cena: 'simples', // 'simples' ou 'climax': muda os Sucessos dos Objetivos Principais (pág. 208)
  infectados: null, // vazio = quantos jogadores a campanha tem
  conceito: '',
  d6: 0,
  d10: 0,
  d12: 0,
  principais: [{ ...novoObjetivo(), nome: 'Fuga' }], // a Fuga é o Objetivo Principal mais comum (pág. 199)
  secundarios: [],
  ativacoes: [novaAtivacao()],
  ameacas: [],
  condicionantes: [],
  notas: ''
})

// valor dos dados para balancear (pág. 206): d6 vale 1, d10 vale 2, d12 vale 3
export const valorDados = ({ d6 = 0, d10 = 0, d12 = 0 }) => d6 + 2 * d10 + 3 * d12

// "11 + 3 por Infectado além do primeiro": total para uma mesa com n Infectados
export const sucessosPara = (obj, n) => obj.sucessos + obj.porInfectado * Math.max(0, n - 1)

// valor total do Conflito com as Ameaças, para comparar com a progressão da campanha
export const valorTotal = (c) => valorDados(c) + c.ameacas.reduce((s, a) => s + valorDados(a), 0)

// ===== Modo de ativação (pág. 202): o Conflito rola, depois cada Ameaça; todos os pontos vão para
// as ativações, e o que não completar uma ativação fica registrado nela para os turnos seguintes.
const SIMBOLOS = ['A', 'B', 'C']
export const contar = (dados) => {
  const letras = dados.map((d) => d.simbolos).join('')
  return Object.fromEntries(SIMBOLOS.map((k) => [k, letras.split(k).length - 1]))
}
// nova rolagem substitui os pontos soltos: a regra manda investir todos no turno
export function rolarElemento(el, rolar) {
  el.rolagem = rolar(el.d6 || 0, el.d10 || 0, el.d12 || 0)
  el.pontos = contar(el.rolagem)
}
// soma ou tira 1 ponto solto à mão: dados rolados na mesa, fora do site
export function somarPonto(el, k, d) {
  if (d < 0 && !el.pontos?.[k]) return false
  el.pontos = { A: 0, B: 0, C: 0, ...el.pontos }
  el.pontos[k] += d
  return true
}
const investido = (at) => (at.investido ??= { A: 0, B: 0, C: 0 })
export const falta = (at, k) => Math.max(0, (at[k] || 0) - (at.investido?.[k] || 0)) // sem alterar: roda no template
export function investir(el, at, k) {
  if (!el.pontos?.[k] || !falta(at, k)) return false
  el.pontos[k]--
  investido(at)[k]++
  return true
}
export function devolver(el, at, k) {
  if (!investido(at)[k]) return false
  investido(at)[k]--
  el.pontos ??= { A: 0, B: 0, C: 0 }
  el.pontos[k]++
  return true
}
export const completa = (at) => SIMBOLOS.some((k) => at[k] > 0) && SIMBOLOS.every((k) => !falta(at, k))
// ativar consome o investido; a mesma ativação pode ser completada de novo (pág. 203)
export function ativar(at) {
  if (!completa(at)) return false
  at.investido = { A: 0, B: 0, C: 0 }
  return true
}
// contador de Sucessos dos Infectados, marcado pelo Assimilador: ob.progresso nos objetivos e
// am.neutralizado nas Ameaças. Nunca fica negativo.
export const marcar = (alvo, campo, d) => (alvo[campo] = Math.max(0, (alvo[campo] || 0) + d))

// ===== Símbolos nos textos: {A} Sucesso, {B} Adaptação, {C} Pressão, {d6} {d10} {d12} viram figuras
export const SIMBOLOS_TEXTO = ['A', 'B', 'C', 'd6', 'd10', 'd12']
export const partesTexto = (texto = '') =>
  String(texto)
    .split(/\{(A|B|C|d6|d10|d12)\}/)
    .map((t, i) => (i % 2 ? { simbolo: t } : { texto: t }))
    .filter((p) => p.simbolo || p.texto)

// ===== Ligações entre ativações e condicionantes
// Conflitos salvos antes das ligações não têm id nem os campos novos: completa sem mexer no resto
export function completar(c) {
  for (const el of [c, ...c.ameacas])
    for (const at of el.ativacoes) {
      at.id ||= crypto.randomUUID()
      at.depois ??= ''
      at.depoisVezes ??= 1
      at.acumula = { ...semAcumulo(), ...at.acumula }
      at.objetivo = { ...semObjetivo(), ...at.objetivo }
      at.etapas = (at.etapas ?? []).map((e) => ({ ...novaEtapa(), ...e, objetivo: { ...semObjetivo(), ...e.objetivo }, acumula: { ...semAcumulo(), ...e.acumula } }))
    }
  for (const ob of [...c.principais, ...c.secundarios]) {
    ob.id ||= crypto.randomUUID()
    ob.aoConcluir ??= []
  }
  for (const co of c.condicionantes) {
    co.id ||= crypto.randomUUID()
    co.ligada ??= ''
    co.modo ??= 'ate'
    co.vezes ??= 1
    co.gatilho ??= semGatilho()
  }
  return c
}
// todas as ativações do Conflito e das Ameaças, com o nome de quem é dona
export const todasAtivacoes = (c) => [c, ...c.ameacas].flatMap((el) => el.ativacoes.map((at) => ({ at, quem: el === c ? c.nome || 'Conflito' : el.nome || 'Ameaça' })))
export const acharAtivacao = (c, id) => (id ? todasAtivacoes(c).find((x) => x.at.id === id)?.at : undefined)
const disparou = (c, id, vezes = 1) => (acharAtivacao(c, id)?.disparos || 0) >= Math.max(1, vezes || 1)
// ligação para uma ativação que foi apagada não trava nada
// objetivo concluído (o modo de jogo marca ob.concluido pelos Infectados na cena) que mexe neste id:
// { acao, ob } ou null. Desativar ganha de ativar.
export function porObjetivo(c, id) {
  let achou = null
  for (const ob of [...c.principais, ...c.secundarios]) {
    if (!ob.concluido) continue
    for (const e of ob.aoConcluir ?? [])
      if (e.alvo === id) {
        if (e.acao === 'desativa') return { acao: 'desativa', ob }
        achou ??= { acao: 'ativa', ob }
      }
  }
  return achou
}
export const concluido = (ob, n) => {
  const total = custoObjetivo(ob, n)
  return total > 0 && (ob.progresso || 0) >= total
}
// ativa = passa por cima da trava; desativa = não pode ser ativada
export const liberada = (c, at) => {
  const o = porObjetivo(c, at.id)
  if (o) return o.acao === 'ativa'
  return !acharAtivacao(c, at.depois) || disparou(c, at.depois, at.depoisVezes)
}
// ativa = passa a valer; desativa = encerra
export const vale = (c, co) => {
  const o = porObjetivo(c, co.id)
  if (o) return o.acao === 'ativa'
  if (!acharAtivacao(c, co.ligada)) return true
  const foi = disparou(c, co.ligada, co.vezes)
  return co.modo === 'desde' ? foi : !foi
}
// vale nesta vez? (vezes = quantos disparos a ativação tem, contando o atual)
export const nestaVez = ({ quando = 'sempre', vez = 1 } = {}, vezes) =>
  quando === 'sempre' || (quando === 'na' ? vezes === (vez || 1) : vezes >= (vez || 1))
const temRegra = (r) => !!(r?.alvo && r.n > 0)
// efeitos que valem na vez indicada (padrão: a do último disparo; a tela usa a próxima, disparos + 1)
export const etapasDaVez = (at, vez = at.disparos || 0) =>
  (at.etapas ?? []).filter((e) => (e.texto || e.troca || temRegra(e.objetivo) || temRegra(e.acumula)) && nestaVez(e, vez))
// o efeito normal da ativação foi trocado por uma etapa nessa vez?
export const trocado = (at, vez) => etapasDaVez(at, vez).some((e) => e.troca)
// como dizer a regra: "toda vez", "na 2ª vez", "da 3ª vez em diante"
export const quandoTexto = ({ quando = 'sempre', vez = 1 } = {}) =>
  quando === 'sempre' ? 'toda vez' : quando === 'na' ? `na ${vez}ª vez` : `da ${vez}ª vez em diante`
export const acharObjetivo = (c, id) => (id ? [...c.principais, ...c.secundarios].find((ob) => ob.id === id) : undefined)
// Sucessos que o objetivo pede agora: o da partitura mais o que as ativações mudaram (nunca abaixo de 0)
export const custoObjetivo = (ob, n) => Math.max(0, sucessosPara(ob, n) + (ob.extra || 0))
// dispara a ativação: precisa estar liberada e completa; conta o disparo, muda o custo do objetivo ligado
// e acumula na ativação alvo (sem passar do custo dela). Devolve quanto acumulou, ou false se não disparou.
// anotar recebe cada efeito aplicado: { tipo: 'objetivo', ob, modo, n } ou { tipo: 'acumula', alvo, k, n }
export function disparar(c, at, anotar = () => {}) {
  if (!liberada(c, at) || !ativar(at)) return false
  const vez = (at.disparos = (at.disparos || 0) + 1)
  const etapas = etapasDaVez(at, vez)
  const normal = trocado(at, vez) ? [] : [at]
  // regras desta vez: as normais (se valem e não foram trocadas) e as das etapas
  const regrasOb = [...normal.map((x) => x.objetivo).filter((r) => nestaVez(r, vez)), ...etapas.map((e) => e.objetivo)]
  const regrasAc = [...normal.map((x) => x.acumula).filter((r) => nestaVez(r, vez)), ...etapas.map((e) => e.acumula)]
  for (const r of regrasOb) {
    const ob = acharObjetivo(c, r?.alvo)
    if (!ob || !(r.n > 0)) continue
    if (r.modo === 'acumula' || r.modo === 'tira') marcar(ob, 'progresso', r.modo === 'tira' ? -r.n : r.n)
    else ob.extra = (ob.extra || 0) + (r.modo === 'auxilia' ? -r.n : r.n)
    anotar({ tipo: 'objetivo', ob, modo: r.modo, n: r.n })
  }
  let total = 0
  for (const r of regrasAc) {
    const alvo = acharAtivacao(c, r?.alvo)
    if (!alvo || alvo === at || !(r.n > 0)) continue
    const entrou = somarEm(alvo, r.k || 'C', r.n)
    total += entrou
    if (entrou) anotar({ tipo: 'acumula', alvo, k: r.k || 'C', n: entrou })
  }
  return total
}
// põe n pontos do tipo k já investidos na ativação, sem passar do custo; devolve quanto entrou
function somarEm(at, k, n) {
  const antes = investido(at)[k]
  at.investido[k] = Math.min(at[k] || 0, antes + n)
  return at.investido[k] - antes
}
// a condição da condicionante aconteceu: só enquanto ela vale. Devolve quanto entrou, ou false
export function acionar(c, co) {
  const { n = 0, k = 'C', alvo } = co.gatilho ?? {}
  if (!vale(c, co) || !(n > 0)) return false
  co.acionada = (co.acionada || 0) + 1
  const at = acharAtivacao(c, alvo)
  if (at) return somarEm(at, k, n)
  c.pontos ??= { A: 0, B: 0, C: 0 }
  c.pontos[k] = (c.pontos[k] || 0) + n
  return n
}

// Pressões dos Infectados: as dos dados mantidos numa rolagem do chat (d = rolagem.dados)
// as do Teste de Assimilação viram mutação: não pagam ativação
export const pressoesDaRolagem = (d) => d?.tipo === 'teste' ? 0 : contar((d?.mantidos ?? []).map((i) => d.dados?.[i]).filter(Boolean)).C
// põe n Pressões nos pontos soltos de el (Conflito ou Ameaça), para investir nas ativações.
// rolagem = id da rolagem do chat de onde vieram: cada uma só pode ser usada uma vez
export function usarPressoes(c, el, n, rolagem = null) {
  if (!(n > 0)) return false
  if (rolagem != null) {
    c.pressoesUsadas ??= []
    if (c.pressoesUsadas.includes(rolagem)) return false
    c.pressoesUsadas.push(rolagem)
  }
  el.pontos ??= { A: 0, B: 0, C: 0 }
  el.pontos.C = (el.pontos.C || 0) + n
  return n
}

// fim do Conflito: zera rolagens, pontos, investimentos e os Sucessos marcados
export function zerar(c) {
  for (const ob of [...c.principais, ...c.secundarios]) {
    ob.progresso = 0
    ob.extra = 0
    ob.concluido = false
  }
  for (const am of c.ameacas) am.neutralizado = 0
  for (const el of [c, ...c.ameacas]) {
    el.rolagem = []
    el.pontos = { A: 0, B: 0, C: 0 }
    for (const at of el.ativacoes) {
      at.investido = { A: 0, B: 0, C: 0 }
      at.disparos = 0
    }
  }
  for (const co of c.condicionantes ?? []) co.acionada = 0
  c.pressoesUsadas = []
  c.registro = []
}

// ===== Balanceamento (Capítulo 6): valores indicados por nível de progressão do grupo.
// [base, por Infectado]: dados do Conflito (pág. 207) e das Ameaças (pág. 209) somam por Infectado;
// Objetivos Principais (pág. 208) somam por Infectado além do primeiro, como na partitura.
export const NIVEIS = {
  iniciantes: { nome: 'Iniciantes', grupo: 'fichas iniciais', conflito: [3, 1], ameaca: [2, 1], simples: [4, 1], climax: [6, 2] },
  intermediarios: { nome: 'Intermediários', grupo: '21 a 40 de Experiência', conflito: [6, 2], ameaca: [4, 2], simples: [5, 2], climax: [8, 3] },
  avancados: { nome: 'Avançados', grupo: '41 a 60 de Experiência', conflito: [9, 3], ameaca: [6, 3], simples: [6, 3], climax: [12, 4] },
  epicos: { nome: 'Épicos', grupo: 'mais de 60 de Experiência', conflito: [12, 4], ameaca: [8, 4], simples: [9, 5], climax: [18, 8] }
}
const soDe = (k) => (at) => at[k] > 0 && ['A', 'B', 'C'].every((o) => o === k || !at[o])
// a Fuga pode fugir da média de propósito (pág. 208), então não é cobrada
const ehFuga = (ob) => /fuga|fugir/i.test(ob.nome)

// Lista o que destoa do livro. tipo 'erro' = regra que sempre vale; 'aviso' = valor diferente do indicado.
// alvo diz onde marcar no editor: 'dados', 'principais', 'principal-<i>', 'ativacoes', 'ameaca-<i>'
// avisos desligados pelo Assimilador: vale neste navegador, no editor e na lista de Conflitos
export const CHAVE_AVISOS = 'fichas-assimilacao:avisos-balanceamento'
export const avisosLigados = () => localStorage.getItem(CHAVE_AVISOS) !== 'desligados'
export function balanceamento(c, n) {
  const nv = NIVEIS[c.nivel] ?? NIVEIS.iniciantes
  const qtd = Math.max(1, n || 1)
  const lista = []
  const add = (tipo, alvo, texto, pag) => lista.push({ tipo, alvo, texto, pag })

  if (!c.principais.length) add('erro', 'principais', 'Falta um Objetivo Principal: é por ele que o Conflito termina.', 199)
  const [bc, pc] = nv.conflito
  if (valorDados(c) !== bc + pc * qtd)
    add('aviso', 'dados', `Dados do Conflito valem ${valorDados(c)}; para ${nv.nome} com ${qtd} Infectado(s) o indicado é ${bc} + ${pc}×${qtd} = ${bc + pc * qtd}.`, 207)

  const [bo, po] = nv[c.cena === 'climax' ? 'climax' : 'simples']
  const cena = c.cena === 'climax' ? 'Clímax' : 'Simples'
  c.principais.forEach((ob, i) => {
    if (ehFuga(ob) || (ob.sucessos === bo && ob.porInfectado === po)) return
    add('aviso', `principal-${i}`, `"${ob.nome || 'Sem nome'}" pede ${ob.sucessos} Sucessos + ${ob.porInfectado} por Infectado extra; em cena ${cena} de ${nv.nome} o indicado é ${bo} + ${po}.`, 208)
  })

  const ativacoes = (lista_, alvo, quem) => {
    if (!lista_.some(soDe('A'))) add('erro', alvo, `${quem} precisa de ao menos uma ativação paga só com Sucessos.`, 207)
    if (!lista_.some(soDe('C'))) add('erro', alvo, `${quem} precisa de ao menos uma ativação paga só com Pressões.`, 207)
    if (lista_.some((at) => !at.A && !at.B && !at.C)) add('erro', alvo, `${quem} tem ativação sem custo: ela nunca completa.`, 203)
  }
  ativacoes(c.ativacoes, 'ativacoes', 'O Conflito')

  const [ba, pa] = nv.ameaca
  c.ameacas.forEach((am, i) => {
    if (am.npc) return // o livro não dá valor para quem age pela ficha
    const quem = `A Ameaça "${am.nome || 'sem nome'}"`
    if (valorDados(am) !== ba + pa * qtd)
      add('aviso', `ameaca-${i}`, `${quem} tem dados de valor ${valorDados(am)}; para ${nv.nome} com ${qtd} Infectado(s) o indicado é ${ba} + ${pa}×${qtd} = ${ba + pa * qtd}.`, 209)
    ativacoes(am.ativacoes, `ameaca-${i}`, quem)
  })
  return lista
}
