import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  novaFicha, saudePorNivel, marcador, usarPonto, mudarAssimilacao, clicar, limitar,
  custo, atende, criacao, buscarCaracteristica, podeMarcar, mudarDeterminacao, bloqueio,
  aindaCabe, CARACTERISTICAS, RESUMOS, escolherPacote, atualizar, rolar, rolarAssimilada,
  NAIPES, ASSIMILACOES, descreverCusto, rolarTesteAssimilacao,
  mutacoesDe, liberarInstintos, gastarLiberacao, pressoesInoportunas, linhaMutacao, clarezaDeterminacao, anularPressao, encerrarCriacao,
  custoAssimilada, pagarAssimilada, devolverAssimilada,
  nivelSaude, penalidadeSaude, sofrerDano, descansar, tempoRecuperacao, contarMantidos
} from './regras.js'

test('saúde por nível = 1 + Potência + Resolução (exemplo da pág. 82)', () => {
  const f = novaFicha()
  assert.equal(saudePorNivel(f), 3)
  f.instintos['Potência'] = 2
  f.instintos['Resolução'] = 3
  assert.equal(saudePorNivel(f), 6)
})

test('cabo de guerra: começa com Determinação 9 e Assimilação 1, tudo disponível', () => {
  const f = novaFicha()
  f.assimilar = false // teste inicial já feito
  const trilha = Array.from({ length: 10 }, (_, j) => marcador(j + 1, f))
  assert.deepEqual(trilha, [...Array(9).fill('det'), 'ass'])
  usarPonto(f, 9) // gasta 1 de Determinação
  usarPonto(f, 10) // gasta o de Assimilação
  assert.equal(marcador(9, f), 'det gasto')
  assert.equal(marcador(10, f), 'ass gasto')
})

test('teste de Assimilação pendente trava o gasto de Determinação (pág. 59)', () => {
  const f = novaFicha()
  assert.equal(f.assimilar, 'inicial')
  usarPonto(f, 9)
  assert.equal(f.det, 9)
  usarPonto(f, 10) // o Ponto de Assimilação pode
  assert.equal(f.assPontos, 0)
  assert.equal(custoAssimilada(f), null) // nem pagando a assimilada com Determinação
  usarPonto(f, 9, true) // correção no Editar
  assert.equal(f.det, 8)
  usarPonto(f, 9) // recuperar pode
  assert.equal(f.det, 9)
})

test('rolagem assimilada: 1 de Assimilação ou, sem ele, 2 de Determinação (pág. 59)', () => {
  const f = { ...novaFicha(), assimilar: false }
  assert.equal(pagarAssimilada(f), 'ass')
  assert.deepEqual([f.assPontos, f.det], [0, 9])
  assert.equal(pagarAssimilada(f), 'det')
  assert.deepEqual([f.assPontos, f.det], [0, 7])
  devolverAssimilada(f, 'det')
  devolverAssimilada(f, 'ass')
  assert.deepEqual([f.assPontos, f.det], [1, 9])
  Object.assign(f, { assPontos: 0, det: 1 })
  assert.equal(pagarAssimilada(f), null)
  assert.equal(f.det, 1)
})

test('ganhar Nível de Assimilação: Determinação nova começa cheia e o ponto novo já vale', () => {
  const f = novaFicha()
  f.det = 0 // Estado Suscetível
  f.assPontos = 0
  mudarAssimilacao(f, 2)
  assert.deepEqual([f.ass, f.det, f.assPontos], [2, 8, 1])
  mudarAssimilacao(f, 1) // recupera Determinação: não ganha pontos
  assert.deepEqual([f.ass, f.det, f.assPontos], [1, 8, 0])
  mudarAssimilacao(f, null) // campo apagado
  assert.deepEqual([f.ass, f.det], [null, 8])
})

test('clicar e limitar', () => {
  assert.equal(clicar(0, 3), 3)
  assert.equal(clicar(3, 3), 2)
  assert.equal(limitar(15, 10), 10)
  assert.equal(limitar(null, 10), null)
})

test('características: custo, nomes da ficha antiga e requisitos', () => {
  assert.equal(custo('Mãos Leves (2pts)'), 2) // nome da ficha de exemplo
  assert.equal(custo('Dissimilado (2pts)'), 2) // fora do livro: usa o "(2pts)"
  assert.equal(custo('Inventada'), undefined)
  assert.equal(buscarCaracteristica('mira fatal')[1], 5)
  const f = novaFicha()
  assert.equal(atende(f, 'Influência 2+ e Expressão ou Furtividade 1+'), false)
  f.instintos['Influência'] = 2
  f.praticas['Furtividade'] = 1
  assert.equal(atende(f, 'Influência 2+ e Expressão ou Furtividade 1+'), true)
  assert.equal(atende(f, 'Assimilação 2+'), false)
})

test('criação: ficha nova não tem avisos', () => {
  assert.deepEqual(criacao(novaFicha()).avisos, [])
})

test('criação: pontos, XP e avisos (ficha de exemplo do PDF)', () => {
  const f = novaFicha()
  Object.assign(f.instintos, { Influência: 3, Percepção: 2, Sagacidade: 2 })
  Object.assign(f.conhecimentos, { Biologia: 1, Erudição: 2, Segurança: 1 })
  Object.assign(f.praticas, { Expressão: 2, Furtividade: 3 })
  f.caracteristicas[0].nome = 'Dissimilado (2pts)'
  f.caracteristicas[1].nome = 'Mãos Leves (2pts)'
  f.caracteristicas[2].nome = 'Racional (3 pts)'
  f.caracteristicas[3].nome = 'Sono Leve (1pt)'
  const r = criacao(f)
  assert.equal(r.instintosLivres, 4)
  assert.equal(r.aptidoes, 7)
  assert.equal(r.xpAptidoes, 8) // Furtividade 3 (6 XP) + 1 nível além dos 7 pontos (2 XP)
  assert.equal(r.xpCaracteristicas, 8)
  assert.deepEqual(r.avisos, [
    'Instintos usam 4 pontos livres; o limite é 3.',
    'Experiência: 16 gastos de 7.',
    'Mãos-Leves exige Reação 2+ e Furtividade 2+.'
  ])
})

test('criação: subir um Conhecimento de 2 para 3 custa 6 XP (pág. 83)', () => {
  const f = novaFicha()
  f.conhecimentos['Medicina'] = 3
  assert.deepEqual([criacao(f).aptidoes, criacao(f).xpAptidoes], [2, 6])
  f.caracteristicas[0].nome = 'Estágio Avançado'
  assert.equal(criacao(f).assInicial, 2)
})

test('criação: não deixa passar de 3 pontos livres em Instintos nem de 3 em cada', () => {
  const f = novaFicha()
  f.instintos['Potência'] = 3
  f.instintos['Resolução'] = 2
  f.instintos['Reação'] = 2
  f.instintos['Percepção'] = 2 // 3 livres usados
  assert.equal(podeMarcar(f, 'instintos', 'Influência', 2), false) // 4º ponto livre
  assert.equal(podeMarcar(f, 'instintos', 'Potência', 4), false) // 4 em um Instinto
  assert.equal(podeMarcar(f, 'instintos', 'Potência', 2), true) // descer sempre pode
})

test('criação: Aptidões até 2 cada e 7 pontos; acima disso só com Experiência', () => {
  const f = novaFicha()
  Object.assign(f.praticas, { Armas: 2, Atletismo: 2, Expressão: 2, Furtividade: 1 }) // 7 pontos
  assert.equal(podeMarcar(f, 'praticas', 'Manufaturas', 1), true) // 8º ponto custa 2 XP, cabe
  f.caracteristicas[0].nome = 'Mira Fatal' // 5 XP
  assert.equal(podeMarcar(f, 'praticas', 'Manufaturas', 1), true) // 5 + 2 = 7, ainda cabe
  assert.equal(podeMarcar(f, 'praticas', 'Manufaturas', 2), false) // nível 2 soma 4 XP: 5 + 2 + 4 = 11
})

test('criação: Conhecimento e Prática não passam de 2, mesmo com XP sobrando', () => {
  const f = novaFicha()
  assert.equal(podeMarcar(f, 'conhecimentos', 'Medicina', 3), false)
  assert.equal(podeMarcar(f, 'praticas', 'Armas', 3), false)
  f.criacao = false // depois da criação, sobe com Experiência: nível 3 custa 6
  assert.equal(podeMarcar(f, 'conhecimentos', 'Medicina', 3), true)
})

test('depois da criação os limites seguem; a Experiência do jogo soma aos 7', () => {
  const f = novaFicha()
  f.criacao = false
  Object.assign(f.instintos, { Potência: 3, Reação: 3 }) // 4 livres, acima do limite
  assert.equal(podeMarcar(f, 'instintos', 'Influência', 2), false)
  assert.equal(podeMarcar(f, 'instintos', 'Potência', 2), true) // descer sempre pode
  f.conhecimentos['Medicina'] = 3 // 2 de pontos + 6 XP = 6 de 7
  assert.equal(podeMarcar(f, 'praticas', 'Armas', 3), false) // mais 6 XP não cabe
  f.xpJogo = 5
  assert.equal(podeMarcar(f, 'praticas', 'Armas', 3), true) // 12 de 12
  assert.equal(podeMarcar(f, 'praticas', 'Armas', 4), false)
})

test('Instintos depois da criação: só após a mutação, a 3x o nível novo (pág. 248)', () => {
  const f = novaFicha()
  Object.assign(f.instintos, { Potência: 3, Reação: 2 }) // os 3 pontos livres da criação
  encerrarCriacao(f)
  assert.equal(criacao(f).xp, 0)
  assert.equal(podeMarcar(f, 'instintos', 'Potência', 4), false) // sem Teste de Assimilação
  f.instintoLiberado = true
  assert.equal(podeMarcar(f, 'instintos', 'Potência', 4), false) // 12 XP, só tem 7
  f.xpJogo = 5
  assert.equal(podeMarcar(f, 'instintos', 'Potência', 4), true) // 12 de 12
  assert.equal(podeMarcar(f, 'instintos', 'Potência', 5), false) // mais 15
  f.instintos['Reação'] = 4 // exemplo do livro: de 2 para 4 custa 9 + 12
  assert.equal(criacao(f).xpInstintos, 21)
  assert.deepEqual(criacao(f).avisos, ['Experiência: 21 gastos de 12.']) // sem os avisos de limite da criação
})

test('cabo de guerra: Determinação e Assimilação sempre somam 10', () => {
  const f = novaFicha()
  mudarDeterminacao(f, 6)
  assert.equal(f.ass, 4)
  assert.equal(10 - f.ass, 6)
  mudarAssimilacao(f, 7)
  assert.equal(10 - f.ass, 3)
})

test('características: bloqueia sem requisito, sem XP ou repetida', () => {
  const f = novaFicha()
  const k = (nome) => buscarCaracteristica(nome)
  const xp = () => criacao(f).xp
  assert.equal(bloqueio(f, 0, k('Sono Leve'), xp()), '')
  assert.equal(bloqueio(f, 0, k('Mãos-Leves'), xp()), 'exige Reação 2+ e Furtividade 2+')
  f.caracteristicas[1].nome = 'Sono Leve'
  assert.equal(bloqueio(f, 0, k('Sono Leve'), xp()), 'já escolhida')
  assert.equal(bloqueio(f, 1, k('Sono Leve'), xp()), '') // a que já está no espaço segue liberada
  Object.assign(f.praticas, { Expressão: 2, Armas: 2 })
  f.instintos['Percepção'] = 3
  f.conhecimentos['Geografia'] = 2
  f.caracteristicas[2].nome = 'Batedor' // 2 XP: total 3
  assert.equal(bloqueio(f, 0, k('Motivar Aliado'), xp()), 'exige Expressão 3+')
  f.caracteristicas[3].nome = 'Construtor (3 pts)' // total 6
  assert.equal(bloqueio(f, 0, k('Atenção Redobrada'), xp()), 'XP insuficiente') // 6 + 2 > 7
  assert.equal(bloqueio(f, 0, k('Cavaleiro'), xp()), '') // 6 + 1 = 7
  f.xpJogo = 1
  assert.equal(bloqueio(f, 0, k('Atenção Redobrada'), xp()), '') // Experiência ganha no jogo: 6 + 2 = 8
})

test('toda Característica do livro tem resumo do efeito', () => {
  assert.deepEqual(CARACTERISTICAS.filter(([n]) => !RESUMOS[n]).map(([n]) => n), [])
})

test('XP em 6/7: a sobra só cabe numa Característica de 1 XP', () => {
  const f = novaFicha()
  Object.assign(f.praticas, { Armas: 2, Atletismo: 2, Expressão: 2, Furtividade: 2, Manufaturas: 2 }) // 3 níveis além dos 7 pontos: 6 XP
  assert.equal(criacao(f).xp, 6)
  assert.equal(aindaCabe(f), true) // Sono Leve (1 XP) cabe
  f.caracteristicas.forEach((c, i) => (c.nome = `Nada${'abcdef'[i]} (0 pts)`)) // sem espaço vazio
  assert.equal(aindaCabe(f), false) // e subir Aptidão custaria 2: a sobra fica
})

test('pacote de equipamento vira itens; trocar substitui só os do pacote', () => {
  const f = novaFicha()
  f.notas = 'Equipamento inicial (Pacote Nômade): coisas.\ndeve dinheiro ao Zé' // como a versão antiga deixava
  f.itens.push(novoItem('Relógio do pai', { onde: 'corpo' }))
  escolherPacote(f, 'Curandeiro')
  escolherPacote(f, 'Nômade')
  assert.deepEqual([f.pacote, f.itens.length, f.itens[0].nome, f.notas], ['Nômade', 6, 'Aljava com 10 flechas', 'deve dinheiro ao Zé'])
  assert.deepEqual([espacosUsados(f, 'mochila'), espacosUsados(f, 'corpo')], [5, 1])
  escolherPacote(f, '')
  assert.deepEqual(f.itens.map((x) => x.nome), ['Relógio do pai'])
  for (const p of Object.values(PACOTES)) assert.equal(p.length, 5)
})

test('trocar de pacote não apaga item que já mudou', () => {
  const f = novaFicha()
  escolherPacote(f, 'Combatente')
  f.itens[0].onde = 'corpo' // só mudou de lugar: sai com o pacote
  f.itens[2].nome = 'Faca do avô'
  desgastar(f.itens[4])
  escolherPacote(f, 'Nômade')
  assert.deepEqual(f.itens.slice(5).map((x) => x.nome), ['Faca do avô', 'Machado'])
  escolherPacote(f, 'Mercador')
  assert.equal(f.itens.length, 7)
  assert.equal(new Set(f.itens.map((x) => x.id)).size, 7)
})

test('desgaste: a Qualidade cai com tantas Pressões quanto o nível', () => {
  const item = novoItem('Faca')
  const quedas = []
  for (let i = 1; i <= 8; i++) {
    const antes = item.qualidade
    desgastar(item)
    if (item.qualidade < antes) quedas.push(i)
  }
  assert.deepEqual([quedas, item.qualidade, item.desgaste], [[3, 5, 6], 0, 0]) // 3 + 2 + 1, e quebrado não cai mais
})

test('oficina: recuperar até a Qualidade que já teve; acima dela é melhoria', () => {
  const item = novoItem('Faca')
  const nomes = () => oficina(item).map((o) => o.nome)
  assert.deepEqual(nomes(), ['Melhorar']) // Padrão intacto
  desgastar(item)
  assert.deepEqual(nomes(), ['Tirar o desgaste', 'Melhorar'])
  mudarQualidade(item, oficina(item)[0].nivel)
  assert.deepEqual([item.qualidade, item.desgaste], [3, 0])
  mudarQualidade(item, 4)
  for (let i = 0; i < 4 + 3; i++) desgastar(item) // cai de 4 para 2
  const passos = []
  while (oficina(item).length) passos.push(...nomes()), mudarQualidade(item, oficina(item)[0].nivel)
  assert.deepEqual([passos, item.qualidade], [['Recuperar', 'Recuperar', 'Melhorar', 'Melhorar'], 6])
})

test('Artefatos: mochila maior e resistência ao desgaste', () => {
  const pegar = (nome) => novoArtefato(ARTEFATOS.find(([n]) => n === nome))
  const f = novaFicha()
  f.itens.push(pegar('Mochila de acampamento'))
  assert.deepEqual([capacidade(f, 'mochila'), capacidade(f, 'corpo'), espacosUsados(f, 'mochila')], [10, 3, 0])
  f.itens[0].qualidade = 0 // quebrada não ajuda
  assert.equal(capacidade(f, 'mochila'), 6)
  const ateQuebrar = (item) => { let n = 0; while (item.qualidade) desgastar(item), n++; return n }
  assert.deepEqual(['Escudo antitumulto', 'Escudo tático', 'Escudo de tampa de barril'].map((n) => ateQuebrar(pegar(n))), [6, 9, 4])
  for (const [, escassez, nota] of ARTEFATOS) assert.ok(escassez <= 4 && nota.length <= 200) // 200 = limite do campo Observação
})

test('criar Artefato: a Escassez soma as categorias e as Características mudam o item', () => {
  const molotov = montarItem(' Coquetel molotov ', { Frágil: 1, Improvisado: 1, 'Uso Único': 1, Inflamável: 1 })
  assert.deepEqual([molotov.nome, molotov.escassez, molotov.usos, molotov.resistencia], ['Coquetel molotov', 1, 1, -1]) // exemplo da pág. 97
  const bolsa = montarItem('Bolsa', { Espaçoso: 2, Pesado: 1 })
  assert.deepEqual([bolsa.escassez, bolsa.extra, bolsa.espacos], [1, 4, 2])
  assert.equal(montarItem('Kit', { Medicinal: 1, 'Uso Único': 1 }).usos, 1)
  assert.equal(montarItem('Pau', { Improvisado: 1 }).escassez, 0) // a escala vai de 0 a 6
  assert.equal(montarItem('Bomba', { Explosivo: 1, Armadura: 1 }).escassez, 6)
  const faca = montarItem('Faca', {}, 1, 4)
  assert.deepEqual([faca.escassez, faca.qualidade, faca.espacos, faca.nota, faca.usos], [1, 4, 1, '', undefined])
  assert.deepEqual([0, 1, 2, 5].map((e) => Object.values(custoCriar(e))), [[0, 0], [1, 0], [2, 1], [5, 2]])
  assert.equal(impedida('Uso Único', { Explosivo: 1 }), 'Explosivo')
  assert.equal(impedida('Uso Único', { Frágil: 1 }), undefined)
})

test('efeitos contados: por dia, cena e sessão; a vez extra custa Qualidade', () => {
  const f = novaFicha()
  const doLivro = (nome) => novoArtefato(ARTEFATOS.find(([n]) => n === nome))
  f.itens = [doLivro('Revólver'), doLivro('Colete tático'), montarItem('Escudo', { Protetivo: 1 }, 2, 5), novoItem('Corda', { nota: 'nada letal: só amarra' })]
  const [arma, colete, escudo, corda] = f.itens
  const estado = (item) => efeitosContados(item).map((e) => [e.nome, e.usou, e.pode, e.custa])
  assert.deepEqual(estado(arma), [['Letal', 0, true, false], ['Eficiente', 0, true, false]])
  assert.deepEqual(estado(corda), [])
  usarEfeito(arma, 'Letal')
  assert.deepEqual([arma.qualidade, estado(arma)[0]], [3, ['Letal', 1, true, true]])
  usarEfeito(arma, 'Letal') // de novo no mesmo dia
  usarEfeito(arma, 'Letal') // não há terceira
  assert.deepEqual([arma.qualidade, estado(arma)[0]], [2, ['Letal', 2, false, true]])
  for (let n = 0; n < 4; n++) usarEfeito(colete, 'Armadura')
  assert.deepEqual([colete.qualidade, colete.gastos.Armadura], [2, 3]) // a 3ª da cena baixa um nível
  usarEfeito(escudo, 'Protetivo')
  usarEfeito(escudo, 'Qualidade')
  fimDeCena(f)
  assert.deepEqual([arma.gastos, colete.gastos, escudo.gastos], [{ Letal: 2 }, {}, { Qualidade: 1 }])
  descansar(f)
  assert.deepEqual([arma.gastos, escudo.gastos], [{}, { Qualidade: 1 }])
  novaSessao(f)
  assert.deepEqual([escudo.gastos, corda.gastos], [{}, undefined])
  arma.qualidade = 0
  assert.deepEqual(efeitosContados(arma), []) // quebrado não se usa
})

test('ficha antiga: os quadradinhos do inventário viram itens', () => {
  const velha = (pacote, n) => ({ ...novaFicha(), itens: undefined, pacote, inventario: Array.from({ length: 10 }, (_, i) => i < n) })
  const f = atualizar(velha('Nômade', 7))
  assert.deepEqual([f.itens.length, f.itens.filter((x) => !x.nome).length, 'inventario' in f], [7, 2, false])
  assert.equal(new Set(f.itens.map((x) => x.id)).size, 7)
  assert.equal(atualizar(velha('', 3)).itens.length, 3)
  assert.equal(atualizar(f).itens.length, 7) // só uma vez
})

test('ficha antiga: o texto de Propósitos Pessoais vai para o Propósito 1', () => {
  const f = atualizar({ propositosPessoais: 'Achar o irmão' })
  const fim = { itens: [], propositoColetivo2: '', foto: '', criacao: false, instintosBase: {} }
  assert.deepEqual(f, { proposito1: 'Achar o irmão', proposito2: '', ...fim })
  assert.deepEqual(atualizar({ proposito1: 'a', proposito2: 'b' }), { proposito1: 'a', proposito2: 'b', ...fim })
  // ficha ainda em criação mantém as regras de criação
  assert.equal(atualizar(novaFicha()).criacao, true)
})

test('rolagem: Instinto em d6, Aptidão em d10, faces da tabela da pág. 43', () => {
  const faces = (lados) => Array.from({ length: lados }, (_, i) => (i + 0.5) / lados) // sorteia 1, 2, ..., lados
  let i = 0
  let seq = faces(6)
  const d6 = rolar(6, 0, () => seq[i++]).map((d) => d.simbolos)
  assert.deepEqual(d6, ['', '', 'C', 'C', 'BC', 'A']) // 3 Pressões, 1 Adaptação, 1 Sucesso
  i = 0
  seq = faces(10)
  const d10 = rolar(0, 10, () => seq[i++])
  assert.equal(d10.every((d) => d.dado === 'd10'), true)
  const conta = (s) => d10.map((d) => d.simbolos).join('').split(s).length - 1
  assert.deepEqual([conta('A'), conta('B'), conta('C')], [7, 3, 5]) // como no livro: 7 A, 3 B, 5 C
  assert.equal(rolar(2, 3).length, 5)
})

test('rolagem assimilada: só d12, com as faces 11 e 12 da tabela', () => {
  let i = 0
  const seq = Array.from({ length: 12 }, (_, f) => (f + 0.5) / 12)
  const d12 = rolarAssimilada(12, () => seq[i++])
  assert.equal(d12.every((d) => d.dado === 'd12'), true)
  assert.deepEqual(d12.slice(-2).map((d) => d.simbolos), ['ABBC', 'CC'])
})

test('Assimilações: 13 cartas em cada naipe, custos só com Sucesso, Adaptação e Pressão', () => {
  for (const [naipe] of NAIPES) {
    assert.equal(ASSIMILACOES[naipe].length, 13, naipe)
    for (const [, , pag, muts] of ASSIMILACOES[naipe]) {
      assert.ok(pag >= 126 && pag <= 162)
      for (const [custo, nome, req] of muts) {
        assert.match(custo, /^[ABC]+$/, nome)
        assert.ok([0, 3, 5, 7].includes(req), nome)
      }
    }
  }
  assert.equal(descreverCusto('BBA'), '2 Adaptações + 1 Sucesso')
  assert.equal(descreverCusto('C'), '1 Pressão')
})

test('Teste de Assimilação: 1d10 e um d12 por Nível de Assimilação', () => {
  assert.deepEqual(rolarTesteAssimilacao(3).map((d) => d.dado), ['d10', 'd12', 'd12', 'd12'])
})

test('Assimilações possuídas: acha a mutação pela linha e conta as Pressões das Inoportunas', () => {
  for (const [naipe] of NAIPES)
    for (const [aspecto, , , muts] of ASSIMILACOES[naipe])
      for (const m of muts) assert.ok(m[3]?.length > 10, `${aspecto} ${m[1]} sem resumo`)
  const f = novaFicha()
  f.assimilacoes[2] = [linhaMutacao('Assimilação Atrofiante', 'Rigidez Articular', 'CC'), 'Mutação da mesa (3 Pressões)', ''].join('\n')
  const [m, livre] = mutacoesDe('♠', f.assimilacoes[2])
  assert.equal(m.pag, 144)
  assert.equal(livre.custo, undefined)
  assert.equal(pressoesInoportunas(f), 5)
  f.pressoesAnuladas = 2
  assert.equal(pressoesInoportunas(f), 3)
})

test('Clareza de Propósito: anula Pressão da mutação escolhida e tira a mutação quando zera', () => {
  const f = novaFicha()
  const rigidez = linhaMutacao('Assimilação Atrofiante', 'Rigidez Articular', 'CC')
  const tremores = linhaMutacao('Assimilação Neuropática', 'Tremores', 'CCC')
  f.assimilacoes[2] = `${rigidez}\n${tremores}`
  anularPressao(f, rigidez)
  assert.equal(pressoesInoportunas(f), 4)
  assert.equal(f.assimilacoes[2], `${rigidez}\n${tremores}`)
  anularPressao(f, rigidez)
  assert.equal(f.assimilacoes[2], tremores) // sem Pressões, sai da ficha
  assert.equal(pressoesInoportunas(f), 3)
  assert.deepEqual(f.anuladas, {})
})

test('Clareza de Propósito: sobe a Determinação e enche os pontos', () => {
  const f = novaFicha()
  mudarAssimilacao(f, 3)
  f.det = 2
  clarezaDeterminacao(f)
  assert.deepEqual([f.ass, f.det], [2, 8])
})

import {
  guardarTeste, puxarCartas, cartasPuxadas, adquirirMutacao, desfazerMutacao, anularPressoesTeste, assimilando
} from './regras.js'

test('processo de mutação: guarda os pontos, puxa cartas, cobra o custo e trava a Determinação até concluir', () => {
  const f = novaFicha()
  guardarTeste(f, [{ simbolos: 'ABC' }, { simbolos: 'AA' }])
  assert.equal(f.assimilar, false)
  assert.deepEqual(f.mutacao.pontos, { A: 3, B: 1, C: 1 })
  assert.ok(assimilando(f))
  usarPonto(f, 9)
  assert.equal(f.det, 9)

  puxarCartas(f, () => 0) // sempre a primeira que sobra: sem repetir
  assert.deepEqual(f.mutacao.cartas.map(([n]) => n), ['♥', '♥', '♥', '♦', '♠'])
  assert.equal(new Set(f.mutacao.cartas.map(String)).size, 5)

  const [sensitiva] = cartasPuxadas(f)
  assert.deepEqual(sensitiva.mutacoes.map((x) => x.impede), ['', '', '', 'exige Assimilação 3+', 'exige Assimilação 5+', 'exige Assimilação 7+'])
  const linha = sensitiva.mutacoes[1].linha // 2 Sucessos
  adquirirMutacao(f, '♥', linha)
  assert.deepEqual([f.assimilacoes[0], f.mutacao.pontos.A], [linha, 1])
  assert.deepEqual(cartasPuxadas(f)[0].mutacoes.slice(0, 3).map((x) => x.impede), ['', 'já tem', 'faltam pontos'])
  adquirirMutacao(f, '♥', linha) // de novo não compra nem gasta
  assert.equal(f.mutacao.pontos.A, 1)
  desfazerMutacao(f, 0)
  assert.deepEqual([f.assimilacoes[0], f.mutacao.pontos.A], ['', 3])
})

test('processo de mutação: sem símbolos não abre; Clareza anula as Pressões; nunca passa das 13 cartas', () => {
  const f = novaFicha()
  guardarTeste(f, [{ simbolos: '' }, { simbolos: '' }])
  assert.equal(f.mutacao, null)
  assert.equal(assimilando(f), false)
  guardarTeste(f, [{ simbolos: 'ACC' }])
  anularPressoesTeste(f)
  assert.deepEqual(f.mutacao.pontos, { A: 1, B: 0, C: 0 })
  guardarTeste(f, [{ simbolos: 'CC' }])
  anularPressoesTeste(f)
  assert.equal(f.mutacao, null)
  guardarTeste(f, [{ simbolos: 'A'.repeat(20) }])
  puxarCartas(f)
  assert.equal(new Set(f.mutacao.cartas.map(String)).size, 13)
})

import { efeitosContados, usarEfeito, fimDeCena, novaSessao, montarItem, custoCriar, impedida, perdido, totalPressoes, confirmarPerda, ARTEFATOS, novoArtefato, capacidade, novoItem, desgastar, mudarQualidade, oficina, espacosUsados, PACOTES } from './regras.js'

test('10 Pressões (Inoportunas + teste em andamento) perdem o Infectado; Clareza antes do repouso evita', () => {
  const f = novaFicha()
  f.assimilacoes[2] = 'Garras (8 Pressões)'
  assert.equal(perdido(f), false)
  guardarTeste(f, [{ simbolos: 'AC' }])
  assert.deepEqual([totalPressoes(f), perdido(f)], [9, false])
  guardarTeste(f, [{ simbolos: 'ACC' }])
  assert.deepEqual([totalPressoes(f), perdido(f)], [10, true])
  anularPressoesTeste(f)
  assert.equal(perdido(f), false)
  f.assimilacoes[2] = 'Garras (11 Pressões)'
  assert.equal(perdido(f), true)
})

test('dano passa de um Nível de Saúde para o outro e anula o tratamento', () => {
  const f = novaFicha() // 3 pontos por nível
  assert.equal(nivelSaude(f), 6)
  f.tratamento = 2
  sofrerDano(f, 0)
  assert.equal(f.tratamento, 2)
  sofrerDano(f, 7)
  assert.deepEqual([f.dano, nivelSaude(f), f.tratamento], [[3, 3, 1, 0, 0, 0], 4, 0])
  sofrerDano(f, 99)
  assert.deepEqual([f.dano, nivelSaude(f), tempoRecuperacao(f)], [[3, 3, 3, 3, 3, 3], 0, null])
  assert.deepEqual([6, 5, 4, 3, 2, 1].map(penalidadeSaude), [0, 0, 1, 1, 2, 2])
})

test('descanso: repouso, semana e tratamento médico', () => {
  const f = { ...novaFicha(), ass: 4, det: 1, assPontos: 0 }
  sofrerDano(f, 4) // Nível 5: cura no repouso, 1 + Potência
  descansar(f)
  assert.deepEqual([f.dano, f.det, f.assPontos], [[2, 0, 0, 0, 0, 0], 3, 4])
  descansar(f, true)
  assert.deepEqual([f.dano, f.det], [[0, 0, 0, 0, 0, 0], 6]) // para no Nível de Determinação
  sofrerDano(f, 8) // Nível 4: só com uma semana
  descansar(f)
  assert.deepEqual(f.dano, [3, 3, 2, 0, 0, 0])
  descansar(f, true)
  assert.deepEqual(f.dano, [3, 3, 0, 0, 0, 0])
  sofrerDano(f, 7) // Nível 2: só com tratamento
  descansar(f, true)
  assert.deepEqual(f.dano, [3, 3, 3, 3, 1, 0])
  f.tratamento = 1
  descansar(f, true)
  assert.deepEqual(f.dano, [3, 3, 3, 2, 0, 0])
})

test('penalidade tira Sucessos dos dados mantidos; Adaptação gasta sai da conta', () => {
  const dados = [{ simbolos: 'AAC' }, { simbolos: 'ABBC' }, { simbolos: 'AA' }]
  assert.deepEqual(contarMantidos(dados, [0, 1]), { A: 3, B: 2, C: 2 })
  assert.deepEqual(contarMantidos(dados, [0], { penalidade: 3 }), { A: 0, B: 0, C: 1 })
  assert.deepEqual(contarMantidos(dados, [1], { adaptou: 1 }), { A: 1, B: 1, C: 1 })
})

test('perda confirmada continua valendo sem os pontos do teste', () => {
  const f = { ...novaFicha(), mutacao: { pontos: { A: 1, B: 0, C: 11 }, cartas: null, feitas: [] } }
  confirmarPerda(f)
  f.mutacao = null
  assert.deepEqual([totalPressoes(f), perdido(f)], [11, true])
  f.perdeu = 0 // desfeita no Editar
  assert.equal(perdido(f), false)
})

test('Instintos: a liberação dura até salvar com algum mais alto', () => {
  const f = novaFicha()
  encerrarCriacao(f)
  liberarInstintos(f)
  gastarLiberacao(f) // salvou sem subir nada: continua
  f.instintos.Potência = 3
  const recarregada = atualizar(JSON.parse(JSON.stringify(f))) // F5 no meio da edição
  gastarLiberacao(recarregada)
  assert.equal(recarregada.instintoLiberado, false)
  const antiga = atualizar({ ...JSON.parse(JSON.stringify(f)), instintoLiberado: true })
  gastarLiberacao(antiga)
  assert.ok(antiga.instintoLiberado) // de antes desta mudança: segue liberada
  antiga.instintos.Potência = 4
  gastarLiberacao(antiga)
  assert.equal(antiga.instintoLiberado, false)
})

test('edição livre do NPC: sem Experiência, requisito nem Assimilação', () => {
  const f = novaFicha()
  encerrarCriacao(f)
  const cara = CARACTERISTICAS.find((k) => k[1] === 5 && k[2])
  assert.equal(podeMarcar(f, 'instintos', 'Potência', 5), false)
  assert.notEqual(bloqueio(f, 0, cara, 0), '')
  f.livre = true
  assert.equal(podeMarcar(f, 'instintos', 'Potência', 5), true)
  assert.equal(podeMarcar(f, 'praticas', 'Armas', 5), true)
  assert.equal(bloqueio(f, 0, cara, 0), '')
  f.caracteristicas[0].nome = cara[0]
  assert.equal(bloqueio(f, 1, cara, 0), 'já escolhida')
  f.instintos.Potência = 5
  assert.deepEqual(criacao(f).avisos, [])
  f.livre = false
  assert.notEqual(criacao(f).avisos.length, 0)
})
