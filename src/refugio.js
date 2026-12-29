// Refúgio (Livro Base, págs. 102 a 117): características, Reservas, Construções, e a produção e o consumo de cada semana.

export const MORAL = ['Amotinada', 'Desiludida', 'Hesitante', 'Resoluta', 'Animada', 'Empenhada', 'Exaltada']
export const DEFESA = ['Nenhuma', 'Linhas e sinos', 'Cerca de arame farpado', 'Muro de madeira', 'Muro de pedra ou tijolo', 'Complexo prisional', 'Base militar']
export const BELIGERANCIA = ['Pacifista', 'Mínima', 'Razoável', 'Eficiente', 'Ameaçadora', 'Terrível', 'Arrasadora']
export const RECURSOS = ['Água', 'Alimento', 'Animais', 'Biomassa', 'Combustível', 'Madeira', 'Materiais de Construção', 'Medicamentos', 'Minerais', 'Munição', 'Plantas', 'Vestuário']
export const COM_TIPO = ['Animais', 'Plantas'] // o livro pede para dizer quais
export const NATURAIS = ['Água', 'Animais', 'Biomassa', 'Madeira', 'Minerais', 'Plantas']
// porte do animal: [nome, Alimento que cada nível rende no abate, semanas para o rebanho dobrar] (págs. 113 e 114)
export const PORTES = [
  ['Pequenos: aves, peixes, roedores', 1, 26],
  ['Médios: porcos, ovelhas, cervos', 3, 52],
  ['Grandes: bois, cavalos, camelos', 6, 208]
]

// [nome, o que faz (resumo), rótulo do número que ela tem, custo sugerido em pontos de obra por esse número]
export const CONSTRUCOES = [
  ['Boticário', 'Plantas viram Medicamentos.'],
  ['Casa de Costura', 'Dobra o Vestuário produzido nela.'],
  ['Centro Comunitário', 'Sobe 1 de Moral: ajuste a Moral quando ficar pronto.', 'Novo nível de Moral', 10],
  ['Coleta de Biomassa', 'Tira Biomassa do solo, conforme os Recursos Naturais da Região.'],
  ['Dormitório', 'Aumenta o teto de População.', 'Aumenta em', 1],
  ['Fábrica de Munição', 'Minerais viram Munição.'],
  ['Fábrica para Obras', 'Minerais viram Materiais de Construção.'],
  ['Fonte de Água', 'Não precisa mais estocar Água.'],
  ['Fortificação', 'Sobe 1 de Defesa, com 1 de População de guarda: ajuste a Defesa quando ficar pronta.', 'Novo nível de Defesa', 10],
  ['Moinho', 'A Cozinha rende mais com Plantas.', 'Nível', 10],
  ['Oficina de Equipamentos', 'Fabrica itens de Escassez até o nível dela.', 'Nível', 10],
  ['Oficina Mecânica', 'Conserta veículos.'],
  ['Pedreira', 'Coleta Minerais, se a Região tiver fartura.'],
  ['Porto', 'Parte da Mobilidade pode ser de barcos.'],
  ['Refeitório', 'Dobra o Alimento feito de Plantas ou Animais.'],
  ['Refinaria Animal', 'O esterco vira Combustível.'],
  ['Refinaria de Biomassa', 'Biomassa vira Combustível.'],
  ['Refinaria Vegetal', 'Certas Plantas viram Combustível.'],
  ['Reservas Expandidas', 'Mais espaço para um só Recurso.', 'Aumenta em', 1],
  ['Serraria', 'Madeira vira Materiais de Construção.'],
  ['Outra', '']
]

const novoId = () => Math.random().toString(36).slice(2)
export const novaReserva = (tipo = 'Alimento', nivel = 0) => ({ id: novoId(), tipo, detalhe: '', porte: 0, nivel })
export const novaConstrucao = (nome = 'Boticário') => {
  const c = { id: novoId(), nome, nota: '', nivel: 1, recurso: 'Alimento', obra: 0, custo: 10 }
  c.custo = custoSugerido(c)
  return c
}
// Madeira = 10 pontos de obra, Minerais = 20; as que têm número custam conforme ele (págs. 104 e 105)
export function custoSugerido(c) {
  const [, , , porNivel] = CONSTRUCOES.find(([n]) => n === c.nome) ?? []
  return porNivel ? porNivel * Math.max(1, num(c.nivel)) : 10
}
export const novoRefugio = () => ({
  nome: '', descricao: '', visivel: false, semana: 1,
  populacao: 2, populacaoMax: 4, reservasMax: 20, mobilidade: 0, defesa: 0, moral: 3, beligerancia: 0,
  perigo: 0, notas: '', // só o Assimilador
  naturais: 3, fartura: ['Água', 'Madeira', 'Plantas'], // Recursos Naturais da Região e quais são fartos
  queda: 0, // quanto a terra rende a menos por causa do inverno ou de fonte limitada
  trabalho: {}, limite: { abater: 1 }, // População em cada tarefa (ou obra, pelo id) e até quanto gastar nas conversões
  engenharia: true, // o teste da semana para as obras deu certo
  lenha: 1, capim: true, queimar: false, // Madeira por População (frio), se os Animais pastam, se queima Combustível no lugar da Madeira
  reservas: [novaReserva('Alimento', 4), novaReserva('Madeira', 4), novaReserva('Água', 2)],
  construcoes: [], ultima: '',
  crise: 0 // Crises da semana por resolver (a Moral delas já caiu)
})

// campo numérico vazio ou estranho vale 0
export const num = (v) => Math.max(0, Math.floor(Number(v) || 0))
const somar = (lista, fn) => lista.reduce((t, x) => t + fn(x), 0)
export const pronta = (c) => num(c.obra) >= num(c.custo)
const prontas = (r, nome) => r.construcoes.filter((c) => c.nome === nome && pronta(c))
export const totalDe = (r, tipo) => somar(r.reservas.filter((x) => x.tipo === tipo), (x) => num(x.nivel))
export const tetoPopulacao = (r) => num(r.populacaoMax) + somar(prontas(r, 'Dormitório'), (c) => num(c.nivel))
// cada Reserva Expandida guarda só o Recurso dela, fora do teto comum
const expandida = (r, tipo) => somar(prontas(r, 'Reservas Expandidas').filter((c) => c.recurso === tipo), (c) => num(c.nivel))
export const estocado = (r) => somar(RECURSOS, (t) => Math.max(0, totalDe(r, t) - expandida(r, t)))
export const trabalhadores = (r) => num(r.populacao) - Math.floor(num(r.populacao) / 6)

// tira até n do Recurso, passando pelos tipos; devolve quanto faltou
function tirar(r, tipo, n) {
  for (const x of r.reservas.filter((y) => y.tipo === tipo)) {
    const saiu = Math.min(num(x.nivel), n)
    x.nivel = num(x.nivel) - saiu
    n -= saiu
  }
  return n
}

const usar = (r, tipo, n) => n - tirar(r, tipo, n) // tira até n e devolve quanto saiu
function por(r, tipo, n) {
  if (n <= 0) return ''
  const x = r.reservas.find((y) => y.tipo === tipo)
  if (x) x.nivel = num(x.nivel) + n
  else r.reservas.push(novaReserva(tipo, n))
  return `${tipo} ${n}`
}
const temFonte = (r) => prontas(r, 'Fonte de Água').length > 0
const tem = (nome) => (r) => prontas(r, nome).length > 0
const farta = (tipo) => (r) => r.fartura.includes(tipo)
const daTerra = (r) => Math.max(0, num(r.naturais) - num(r.queda))
// gasta até n de um Recurso e faz outro na mesma quantidade (vezes = 2 com a construção que dobra)
const converter = (de, para, porPop = 1, naSemana = Infinity, dobra = '') => (r, n, limite) =>
  por(r, para, usar(r, de, Math.min(n * porPop, naSemana, limite)) * (dobra && tem(dobra)(r) ? 2 : 1))

// Tarefas da População (págs. 104, 105 e 112 a 117), na ordem em que acontecem: primeiro o que vem da terra, depois as conversões.
// [id, nome, rende, quando aparece, o que faz(r, População, limite), Recurso que gasta (só se dá para limitar)]
export const TAREFAS = [
  ['agua', 'Buscar Água', (r) => `${num(r.naturais)} de Água cada`, (r) => !temFonte(r), (r, n) => por(r, 'Água', n * num(r.naturais))],
  ['plantar', 'Plantar e colher', (r) => `${daTerra(r)} de Plantas cada`, () => true, (r, n) => por(r, 'Plantas', n * daTerra(r))],
  ['cacar', 'Caçar e pescar', (r) => `${daTerra(r)} de Alimento cada`, farta('Animais'), (r, n) => por(r, 'Alimento', n * daTerra(r))],
  ['lenha', 'Cortar madeira', (r) => `${daTerra(r)} de Madeira cada`, farta('Madeira'), (r, n) => por(r, 'Madeira', n * daTerra(r))],
  ['minerar', 'Tirar Minerais', (r) => `${num(r.naturais)} de Minerais cada`, (r) => tem('Pedreira')(r) && farta('Minerais')(r), (r, n) => por(r, 'Minerais', n * num(r.naturais))],
  ['biomassa', 'Tirar Biomassa', (r) => `${num(r.naturais)} de Biomassa cada, até ${5 * num(r.naturais)} na semana`, tem('Coleta de Biomassa'), (r, n) => por(r, 'Biomassa', Math.min(n, 5) * num(r.naturais))],
  ['leite', 'Tirar leite e ovos', () => '1 de Alimento cada, até o nível de Animais', (r) => totalDe(r, 'Animais') > 0, (r, n) => por(r, 'Alimento', Math.min(n, totalDe(r, 'Animais'), 10))],
  ['cozinhar', 'Cozinhar Plantas', (r) => `cada um faz Alimento com até ${10 + moinho(r)} de Plantas`, () => true, (r, n, limite) => converter('Plantas', 'Alimento', 10 + moinho(r), Infinity, 'Refeitório')(r, n, limite), 'Plantas'],
  ['abater', 'Abater animais', () => 'até 10 de Alimento cada, conforme o porte', (r) => totalDe(r, 'Animais') > 0, abater, 'Animais'],
  ['costurar', 'Costurar com Plantas', () => '1 de Vestuário cada, até 10 na semana', () => true, converter('Plantas', 'Vestuário', 1, 10, 'Casa de Costura')],
  ['remedio', 'Fazer Medicamentos', () => '1 de Plantas vira 1, cada', tem('Boticário'), converter('Plantas', 'Medicamentos')],
  ['vegetal', 'Refinar Plantas', () => '1 de Combustível cada, até 10 na semana', tem('Refinaria Vegetal'), converter('Plantas', 'Combustível', 1, 10)],
  ['esterco', 'Refinar esterco', () => '1 de Combustível cada, até o nível de Animais', (r) => tem('Refinaria Animal')(r) && totalDe(r, 'Animais') > 0, (r, n) => por(r, 'Combustível', Math.min(n, totalDe(r, 'Animais'), 10))],
  ['refinar', 'Refinar Biomassa', () => 'até 10 de Combustível na semana', tem('Refinaria de Biomassa'), converter('Biomassa', 'Combustível', 10, 10), 'Biomassa'],
  ['serrar', 'Serrar Madeira', () => '1 de Materiais de Construção cada, até 10 na semana', tem('Serraria'), converter('Madeira', 'Materiais de Construção', 1, 10)],
  ['britar', 'Fazer Materiais com Minerais', () => '1 cada', tem('Fábrica para Obras'), converter('Minerais', 'Materiais de Construção')],
  ['municao', 'Fazer Munição', () => 'até 10 cada, gastando Minerais', tem('Fábrica de Munição'), converter('Minerais', 'Munição', 10), 'Minerais']
]
function moinho(r) {
  return somar(prontas(r, 'Moinho'), (c) => num(c.nivel))
}
function abater(r, n, limite) {
  let cabe = 10 * n // Alimento que essa gente dá conta de fazer
  let feito = 0
  for (const x of r.reservas.filter((y) => y.tipo === 'Animais')) {
    const rende = PORTES[num(x.porte)][1]
    const q = Math.min(num(x.nivel), limite, Math.floor(cabe / rende))
    x.nivel = num(x.nivel) - q
    limite -= q
    cabe -= q * rende
    feito += q * rende
  }
  return por(r, 'Alimento', feito * (tem('Refeitório')(r) ? 2 : 1))
}

export const tarefasDe = (r) => TAREFAS.filter(([, , , aparece]) => aparece(r))
export const emObras = (r) => r.construcoes.filter((c) => !pronta(c))
export const deGuarda = (r) => prontas(r, 'Fortificação').length // cada uma prende 1 de População
// quem ainda pode receber tarefa; negativo = há mais gente escalada do que existe
export const livres = (r) =>
  trabalhadores(r) - deGuarda(r) - somar([...tarefasDe(r).map(([id]) => id), ...emObras(r).map((c) => c.id)], (id) => num(r.trabalho[id]))

function produzir(r) {
  const feito = {}
  const hoje = tarefasDe(r) // decidido antes: o que a semana produzir não abre tarefa nova
  const obras = emObras(r)
  for (const [id, , , , faz] of hoje) {
    const n = num(r.trabalho[id])
    const limite = r.limite[id]
    if (n) feito[id] = faz(r, n, limite == null || limite === '' ? Infinity : num(limite))
  }
  for (const c of obras) {
    const n = Math.min(num(r.trabalho[c.id]), num(c.custo) - num(c.obra))
    if (!n) continue
    const material = usar(r, 'Materiais de Construção', n)
    if (r.engenharia) c.obra = num(c.obra) + material
    feito[c.id] = r.engenharia && material ? `${material} de obra (${c.nome})` : ''
  }
  return feito
}

// Fim da semana (págs. 106 e 112 a 117): primeiro entra o que foi obtido, depois sai o consumo.
// Devolve { r: como fica, faltou: Recursos que ativam a Crise, morreu: Animais e Plantas perdidos por falta,
// feito: { tarefa: o que rendeu } }
export function passarSemana(antes) {
  const r = structuredClone(antes)
  const feito = produzir(r)
  const pop = num(r.populacao)
  const semana = num(r.semana) || 1
  const fonte = temFonte(r)
  const faltou = []
  const gastar = (tipo, n) => tirar(r, tipo, n) && faltou.push(tipo)
  if (!fonte) gastar('Água', pop)
  gastar('Alimento', pop)
  let frio = tirar(r, 'Madeira', pop * (num(r.lenha) || 1))
  // 1 de Combustível ou de Biomassa vale 5 de Madeira
  for (const tipo of r.queimar ? ['Combustível', 'Biomassa'] : []) if (frio) frio = Math.max(0, frio - 5 * usar(r, tipo, Math.ceil(frio / 5)))
  if (frio) faltou.push('Madeira')
  if (semana % 52 === 0) gastar('Medicamentos', pop) // 1 por ano
  if (semana % 104 === 0) gastar('Vestuário', pop) // 1 a cada dois anos

  // Animais e Plantas: a falta não ativa Crise, só perde o que ficou sem
  const morreu = []
  const perder = (tipo, n) => {
    if (n <= 0) return
    tirar(r, tipo, n)
    morreu.push(`${tipo} ${n}`)
  }
  if (!fonte) {
    perder('Animais', tirar(r, 'Água', totalDe(r, 'Animais')))
    perder('Plantas', tirar(r, 'Água', totalDe(r, 'Plantas')))
  }
  if (!r.capim) perder('Animais', tirar(r, 'Alimento', tirar(r, 'Plantas', totalDe(r, 'Animais'))))

  const nasceu = []
  for (const x of r.reservas) {
    if (x.tipo !== 'Animais' || !num(x.nivel) || semana % PORTES[num(x.porte)][2]) continue
    nasceu.push(`Animais ${num(x.nivel)}`)
    x.nivel = num(x.nivel) * 2
  }

  if (faltou.length) {
    r.moral = Math.max(0, num(r.moral) - 1)
    r.crise = num(r.crise) + 1
  }
  r.semana = semana + 1
  const obtido = Object.values(feito).filter(Boolean)
  r.ultima = `Semana ${semana}: ${obtido.length ? `obteve ${juntar(obtido)}; ` : ''}${faltou.length ? `faltou ${juntar(faltou)}. Crise, e a Moral ${num(antes.moral) ? 'caiu 1' : 'já estava em 0'}` : 'sem falta de Recursos'}.${morreu.length ? ` Perdeu ${juntar(morreu)} por falta de água ou comida.` : ''}${nasceu.length ? ` O rebanho cresceu: +${juntar(nasceu)}.` : ''}`
  return { r, faltou, morreu, feito }
}
export const juntar = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : (l[0] ?? ''))

// problemas de agora, sem contar a semana
export function avisos(r) {
  const l = []
  const sobra = estocado(r) - num(r.reservasMax)
  if (num(r.populacao) > tetoPopulacao(r)) l.push(`População acima do teto (${tetoPopulacao(r)}): ativa uma Crise.`)
  if (num(r.defesa) < num(r.perigo)) l.push(`Defesa ${num(r.defesa)} menor que o Perigo ${num(r.perigo)} da Região: você pode ativar uma Crise a qualquer momento.`)
  if (sobra > 0) l.push(`Reservas acima do teto: ${sobra} se ${sobra > 1 ? 'perdem' : 'perde'}. Escolha de qual Recurso tirar.`)
  if (!num(r.moral)) l.push('Moral Amotinada: ativa uma Tragédia (pág. 107).')
  return l
}

// Crises (pág. 106), Tragédias (pág. 107) e Doenças (págs. 108 e 109): 4d10, os jogadores eliminam um, e o total de símbolos
// escolhe a faixa: 0-1, 2, 3, 4, 5 ou 6+. [nome, resumo]
export const FAIXAS = ['0-1', '2', '3', '4', '5', '6+']
export const DESASTRES = {
  crise: ['Crise', [
    ['Sorte', 'O Refúgio passa por ela sem outro prejuízo.'],
    ['Briga e migração', 'Perto de metade da População vai embora e leva metade das Reservas.'],
    ['Doença sem remédio', 'Nada do que o Refúgio tem cura, e ela se espalha. Role a Doença para saber qual é.'],
    ['Criatura assimilada', 'Uma criatura enorme ameaça Reservas e Construções. Se ninguém cuidar dela, morre muita gente.'],
    ['Rebelião', 'A População se divide em duas facções que não se entendem e querem o comando.'],
    ['Invasão', 'Atacantes chegam. Se vencerem, podem tomar o Refúgio, ou destruir tudo e levar os Recursos.']
  ]],
  tragedia: ['Tragédia', [
    ['Explosão', 'Só se houver Combustível: ele explode, mata 1 de População por nível e destrói as Construções próximas que você escolher (tire a obra delas em Editar). Nenhum Infectado morre.'],
    ['Assassinato', 'Alguém querido é morto, e a Moral cai mais 1. Se o culpado for achado e punido, ou se acreditarem nisso, esse nível volta e a Moral fica em 1 no mínimo.'],
    ['Desabamento', 'Uma das Construções mais usadas cai. Limpar os destroços pede 1 semana de 1 de População por ponto de obra que ela custou. Se for Fortificação ou Centro Comunitário, a Defesa ou a Moral que ela dava também cai 1.'],
    ['Tempestade', 'Toda Construção de Madeira se estraga e precisa de 2 pontos de obra: em Editar, tire 2 da obra feita de cada uma.'],
    ['Reserva perdida', 'Praga, contaminação ou outro desastre acaba com tudo o que havia de um Recurso.'],
    ['Região esgotada', 'Os Recursos Naturais caem 1 na Região, e os jogadores escolhem uma fartura que se perde.']
  ]],
  doenca: ['Doença', [
    ['Comunicação Comprometida', 'Afeta Influência.'],
    ['Descompasso Motor', 'Afeta Reação.'],
    ['Confusão Sensorial', 'Afeta Percepção.'],
    ['Fraqueza Muscular', 'Afeta Potência.'],
    ['Supressão Imunológica', 'Afeta Resolução.'],
    ['Desorientação Cognitiva', 'Afeta Sagacidade.']
  ]]
}
export const faixaDe = (simbolos) => Math.min(6, Math.max(1, simbolos.length)) - 1
// [nome, dados mantidos a menos, Sucessos para resistir, adoece 1 a cada, População que morre]
export const INTENSIDADES = [['Fraca', 1, 1, 10, 0], ['Mediana', 1, 2, 5, 1], ['Severa', 2, 3, 3, 3]]
export function intensidadeDe(simbolos) {
  const n = (l) => simbolos.split(l).length
  return 1 + Math.sign(n('C') - n('B')) // mais Adaptação = Fraca; mais Pressão = Severa; empate = Mediana
}

// o que o Assimilador (ou a mesa) ainda precisa escolher: [pergunta, [[valor, nome]]] ou null
export function escolhaDe(r, tipo, faixa) {
  const e = tipo !== 'tragedia' ? null
    : faixa === 2 ? ['Qual Construção cai?', r.construcoes.filter(pronta).map((c) => [c.id, c.nome === 'Outra' ? c.nota || 'Outra' : c.nome])]
    : faixa === 4 ? ['Qual Recurso se perde?', RECURSOS.filter((t) => totalDe(r, t)).map((t) => [t, t])]
    : faixa === 5 ? ['Qual fartura se perde?', r.fartura.map((t) => [t, t])]
    : null
  return e?.[1].length ? e : null
}

// aplica o que tem número; o resto é história. alvo = o valor de escolhaDe
export function aplicarDesastre(antes, tipo, faixa, alvo = '') {
  const r = structuredClone(antes)
  const moral = (n) => (r.moral = Math.max(0, num(r.moral) - n))
  const [titulo, lista] = DESASTRES[tipo]
  if (tipo === 'crise') {
    if (num(r.crise)) r.crise = num(r.crise) - 1 // a semana já baixou a Moral desta
    else moral(1)
    if (faixa === 1) {
      r.populacao = Math.ceil(num(r.populacao) / 2)
      for (const x of r.reservas) x.nivel = Math.ceil(num(x.nivel) / 2)
    }
  }
  if (tipo === 'tragedia') {
    if (faixa) moral(faixa === 1 ? 2 : 1)
    else {
      r.populacao = Math.max(0, num(r.populacao) - totalDe(r, 'Combustível'))
      for (const x of r.reservas) if (x.tipo === 'Combustível') x.nivel = 0
    }
    const caiu = faixa === 2 && r.construcoes.find((c) => c.id === alvo)
    if (caiu) {
      caiu.obra = 0
      delete r.trabalho[alvo] // quem a construiu não volta sozinho para a obra
      if (caiu.nome === 'Fortificação') r.defesa = Math.max(0, num(r.defesa) - 1)
      if (caiu.nome === 'Centro Comunitário') moral(1)
    }
    if (faixa === 4) for (const x of r.reservas) if (x.tipo === alvo) x.nivel = 0
    if (faixa === 5) {
      r.naturais = Math.max(0, num(r.naturais) - 1)
      r.fartura = r.fartura.filter((t) => t !== alvo)
    }
  }
  r.ultima = `${r.ultima} ${titulo}: ${lista[faixa][0]}.`.trim()
  return r
}
