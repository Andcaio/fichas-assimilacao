import { test } from 'node:test'
import assert from 'node:assert/strict'
import { novoRefugio, novaReserva, novaConstrucao, custoSugerido, passarSemana, estocado, tetoPopulacao, trabalhadores, totalDe, avisos, livres, tarefasDe, faixaDe, intensidadeDe, escolhaDe, aplicarDesastre } from './refugio.js'

const refugio = (reservas, campos = {}) => ({
  ...novoRefugio(), populacao: 2, moral: 4, reservas: Object.entries(reservas).map(([t, n]) => novaReserva(t, n)), ...campos
})
const feita = (nome, campos = {}) => ({ ...novaConstrucao(nome), obra: 99, ...campos })

test('semana: consome Água, Alimento e Madeira por População', () => {
  const antes = refugio({ Água: 3, Alimento: 5, Madeira: 2 })
  const { r, faltou } = passarSemana(antes)
  assert.deepEqual([totalDe(r, 'Água'), totalDe(r, 'Alimento'), totalDe(r, 'Madeira'), r.moral, r.semana, faltou], [1, 3, 0, 4, 2, []])
  assert.equal(antes.semana, 1) // não mexe no original
})

test('semana: o que entrou conta antes do consumo; faltar ativa uma Crise só', () => {
  const antes = refugio({ Água: 0, Alimento: 0, Madeira: 1 })
  Object.assign(antes, { fartura: ['Animais'], naturais: 2, trabalho: { cacar: 1 } })
  const { r, faltou } = passarSemana(antes)
  assert.deepEqual([faltou, r.moral, totalDe(r, 'Alimento')], [['Água', 'Madeira'], 3, 0])
  assert.equal(passarSemana(refugio({}, { moral: 0 })).r.moral, 0)
})

test('semana: Fonte de Água pronta dispensa a Água; frio aumenta a Madeira', () => {
  const r = refugio({ Alimento: 2, Madeira: 6 }, { lenha: 3, construcoes: [feita('Fonte de Água')] })
  assert.deepEqual(passarSemana(r).faltou, [])
  r.construcoes[0].obra = 0 // ainda em obras
  assert.deepEqual(passarSemana(r).faltou, ['Água'])
})

test('semana: Animais e Plantas sem água ou comida se perdem, sem Crise', () => {
  const seco = passarSemana(refugio({ Água: 3, Alimento: 2, Madeira: 2, Animais: 2, Plantas: 1 }))
  assert.deepEqual([totalDe(seco.r, 'Animais'), totalDe(seco.r, 'Plantas'), seco.faltou], [1, 0, []])
  const semPasto = passarSemana(refugio({ Alimento: 3, Madeira: 2, Animais: 4, Plantas: 2 }, { capim: false, construcoes: [feita('Fonte de Água')] }))
  assert.deepEqual([totalDe(semPasto.r, 'Animais'), totalDe(semPasto.r, 'Plantas'), totalDe(semPasto.r, 'Alimento'), semPasto.faltou], [3, 0, 0, []])
})

test('semana: Medicamentos uma vez por ano e Vestuário a cada dois', () => {
  const tudo = { Água: 9, Alimento: 9, Madeira: 9 }
  assert.deepEqual(passarSemana(refugio(tudo, { semana: 51 })).faltou, [])
  assert.deepEqual(passarSemana(refugio(tudo, { semana: 52 })).faltou, ['Medicamentos'])
  assert.deepEqual(passarSemana(refugio(tudo, { semana: 104 })).faltou, ['Medicamentos', 'Vestuário'])
})

test('tetos: Reserva Expandida guarda só o Recurso dela; Dormitório sobe a População', () => {
  const r = refugio({ Plantas: 12, Madeira: 5 }, { populacao: 12, construcoes: [feita('Reservas Expandidas', { recurso: 'Plantas', nivel: 10 }), feita('Dormitório', { nivel: 5 })] })
  assert.deepEqual([estocado(r), tetoPopulacao(r), trabalhadores(r)], [7, 9, 10]) // 1 dependente a cada 6
})

test('avisos e campos vazios', () => {
  assert.deepEqual(avisos(refugio({}, { defesa: 2, perigo: 2 })), [])
  assert.equal(avisos(refugio({ Madeira: 25 }, { populacao: 9, defesa: 1, perigo: 3, moral: 0 })).length, 4)
  const { r } = passarSemana(refugio({ Água: null, Alimento: '', Madeira: 3 }, { populacao: null }))
  assert.deepEqual([totalDe(r, 'Madeira'), r.moral], [3, 4])
})

test('custo das construções segue o número delas', () => {
  assert.deepEqual([custoSugerido({ nome: 'Serraria' }), custoSugerido({ nome: 'Oficina de Equipamentos', nivel: 2 }), custoSugerido({ nome: 'Dormitório', nivel: 20 })], [10, 20, 20])
})

const produz = (r) => passarSemana({ populacao: 0, ...r })
test('produção: o que vem da terra segue os Recursos Naturais, menos no inverno', () => {
  const r = refugio({}, { populacao: 0, naturais: 3, fartura: ['Madeira'], trabalho: { plantar: 2, lenha: 1, agua: 1, cacar: 5 } })
  const fim = (x) => ['Plantas', 'Madeira', 'Água', 'Alimento'].map((t) => totalDe(produz(x).r, t))
  assert.deepEqual(fim({ ...r, construcoes: [] }), [6 - 3, 3, 0, 0]) // sem Fonte, 3 de Água seguram só 3 de Plantas; sem fartura não caça
  assert.deepEqual(fim({ ...r, queda: 2, construcoes: [feita('Fonte de Água')] }), [2, 1, 0, 0])
})

test('produção: cozinha, Refeitório, Moinho e limite', () => {
  const fonte = feita('Fonte de Água')
  const cozinha = (campos, ...obras) => {
    const { r } = produz(refugio({ Plantas: 30 }, { populacao: 0, trabalho: { cozinhar: 1 }, construcoes: [fonte, ...obras], ...campos }))
    return [totalDe(r, 'Plantas'), totalDe(r, 'Alimento')]
  }
  assert.deepEqual(cozinha({}), [20, 10])
  assert.deepEqual(cozinha({}, feita('Refeitório')), [20, 20])
  assert.deepEqual(cozinha({}, feita('Moinho', { nivel: 3 })), [17, 13])
  assert.deepEqual(cozinha({ limite: { cozinhar: 4 } }), [26, 4])
})

test('produção: abate conforme o porte, no limite pedido', () => {
  const r = refugio({ Animais: 5 }, { populacao: 0, trabalho: { abater: 1 }, limite: { abater: 2 }, construcoes: [feita('Fonte de Água')] })
  r.reservas[0].porte = 1
  assert.deepEqual([totalDe(produz(r).r, 'Animais'), totalDe(produz(r).r, 'Alimento')], [3, 6])
  r.reservas[0].porte = 2 // 6 cada: um trabalhador só dá conta de um
  assert.deepEqual([totalDe(produz(r).r, 'Animais'), totalDe(produz(r).r, 'Alimento')], [4, 6])
})

test('produção: conversões pedem a construção e a matéria-prima', () => {
  const r = refugio({ Madeira: 3 }, { populacao: 0, trabalho: { serrar: 5 } })
  assert.equal(totalDe(produz(r).r, 'Materiais de Construção'), 0)
  r.construcoes = [feita('Serraria')]
  assert.deepEqual([totalDe(produz(r).r, 'Madeira'), totalDe(produz(r).r, 'Materiais de Construção')], [0, 3])
})

test('obras: gastam Materiais e só andam se o teste deu certo', () => {
  const obra = novaConstrucao('Serraria')
  const r = refugio({ 'Materiais de Construção': 2 }, { populacao: 0, construcoes: [obra], trabalho: { [obra.id]: 3 } })
  assert.deepEqual([produz(r).r.construcoes[0].obra, totalDe(produz(r).r, 'Materiais de Construção')], [2, 0])
  assert.deepEqual([produz({ ...r, engenharia: false }).r.construcoes[0].obra, totalDe(produz({ ...r, engenharia: false }).r, 'Materiais de Construção')], [0, 0])
})

test('trabalhadores: guarda e tarefas ocupam gente; tarefa que sumiu não conta', () => {
  const r = refugio({}, { populacao: 6, fartura: [], trabalho: { plantar: 2, cacar: 3 }, construcoes: [feita('Fortificação')] })
  assert.equal(livres(r), 2) // 5 trabalham, 1 de guarda, 2 plantando; caçar não aparece sem fartura
  assert.ok(!tarefasDe(r).some(([id]) => id === 'cacar'))
})

test('semana: queimar Combustível no lugar da Madeira; rebanho dobra no ciclo', () => {
  const r = refugio({ Água: 7, Alimento: 7, Madeira: 1, Combustível: 2 }, { populacao: 7 })
  assert.deepEqual(passarSemana(r).faltou, ['Madeira'])
  const q = passarSemana({ ...r, queimar: true })
  assert.deepEqual([q.faltou, totalDe(q.r, 'Combustível')], [[], 0]) // faltam 6: gasta 2
  const bichos = refugio({ Animais: 4 }, { populacao: 0, semana: 26, construcoes: [feita('Fonte de Água')] })
  assert.equal(totalDe(passarSemana(bichos).r, 'Animais'), 8)
})

test('desastres: faixas pelo total de símbolos e intensidade da doença', () => {
  assert.deepEqual(['', 'A', 'AA', 'ABC', 'AABC', 'ABBCC', 'AAAAAAAA'].map(faixaDe), [0, 0, 1, 2, 3, 4, 5])
  assert.deepEqual(['BBC', 'AACB', 'CCB', ''].map(intensidadeDe), [0, 1, 2, 1])
})

test('Crise: baixa a Moral uma vez só, e a migração leva metade', () => {
  const r = passarSemana(refugio({ Alimento: 9 }, { populacao: 5 })).r // falta Água e Madeira
  assert.deepEqual([r.moral, r.crise, totalDe(r, 'Alimento')], [3, 1, 4])
  const depois = aplicarDesastre(r, 'crise', 1)
  assert.deepEqual([depois.moral, depois.crise, depois.populacao, totalDe(depois, 'Alimento')], [3, 0, 3, 2])
  assert.equal(aplicarDesastre(depois, 'crise', 0).moral, 2) // esta não veio da semana
  assert.equal(r.populacao, 5) // não mexe no original
})

test('Tragédia: cada faixa', () => {
  const serraria = feita('Serraria')
  const r = refugio({ Combustível: 3, Alimento: 5 }, { populacao: 8, naturais: 3, fartura: ['Água', 'Plantas'], construcoes: [serraria] })
  const t = (faixa, alvo) => aplicarDesastre(r, 'tragedia', faixa, alvo)
  assert.deepEqual([t(0).moral, t(0).populacao, totalDe(t(0), 'Combustível')], [4, 5, 0])
  assert.equal(t(1).moral, 2)
  assert.deepEqual([t(2, serraria.id).construcoes[0].obra, t(2, serraria.id).moral], [0, 3])
  const forte = { ...feita('Fortificação'), id: 'forte' }
  const centro = { ...feita('Centro Comunitário'), id: 'centro' }
  const q = (id) => aplicarDesastre({ ...r, defesa: 3, construcoes: [forte, centro], trabalho: { [id]: 2, plantar: 1 } }, 'tragedia', 2, id)
  assert.deepEqual([q('forte').defesa, q('forte').moral, q('forte').trabalho], [2, 3, { plantar: 1 }])
  assert.deepEqual([q('centro').defesa, q('centro').moral], [3, 2])
  assert.deepEqual([totalDe(t(4, 'Alimento'), 'Alimento'), totalDe(t(4, 'Alimento'), 'Combustível')], [0, 3])
  assert.deepEqual([t(5, 'Água').naturais, t(5, 'Água').fartura], [2, ['Plantas']])
  assert.deepEqual(escolhaDe(r, 'tragedia', 4)[1].map(([v]) => v), ['Alimento', 'Combustível'])
  assert.equal(escolhaDe({ ...r, construcoes: [] }, 'tragedia', 2), null)
})
