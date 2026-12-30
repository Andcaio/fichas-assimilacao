export const INSTINTOS = ['Influência', 'Percepção', 'Potência', 'Reação', 'Resolução', 'Sagacidade']
export const CONHECIMENTOS = ['Biologia', 'Erudição', 'Engenharia', 'Geografia', 'Medicina', 'Segurança']
export const PRATICAS = ['Armas', 'Atletismo', 'Expressão', 'Furtividade', 'Manufaturas', 'Sobrevivência']
export const GERACOES = ['Pré-Colapso', 'Colapso', 'Pós-Colapso']

// Limites da criação de Infectados (Livro Base, cap. 2, págs. 80–83)
export const CRIACAO = { instintosLivres: 3, maxInstinto: 3, aptidoes: 7, maxAptidao: 2, xp: 7 }

// Características de Infectados (Livro Base, págs. 84–89): nome, custo em XP, requisito, página.
// Só os dados de regra; o texto de cada uma está no livro.
export const CARACTERISTICAS = [
  ['Agricultor', 1, 'Geografia 1+', 84],
  ['Cavaleiro', 1, '', 84],
  ['Estágio Avançado', 1, '', 84],
  ['Investigador da Assimilação', 1, 'Biologia 1+', 84],
  ['Pegada Forte', 1, 'Potência 2+', 84],
  ['Piloto', 1, '', 84],
  ['Punhos de Ferro', 1, 'Potência 2+ e Resolução 2+', 84],
  ['Saque Rápido', 1, 'Reação 2+', 84],
  ['Sono Leve', 1, '', 84],
  ['Trato com Animais', 1, 'Influência 2+', 84],
  ['Viajado', 1, '', 84],
  ['Antecedente Marcante', 2, '', 85],
  ['Aparência Inofensiva', 2, 'Influência 2+', 85],
  ['Artes Marciais', 2, 'Atletismo 2+ e Reação 2+', 85],
  ['Atenção Redobrada', 2, 'Percepção 2+', 85],
  ['Atirador Astuto', 2, 'Furtividade 2+', 85],
  ['Batedor', 2, 'Geografia 2+', 85],
  ['Disciplinado', 2, '', 85],
  ['Dissimulado', 2, 'Influência 2+ e Expressão ou Furtividade 1+', 85],
  ['Escaldado', 2, 'Sagacidade 2+', 85],
  ['Frugal', 2, '', 85],
  ['Intimidador', 2, '', 85],
  ['Mãos-Leves', 2, 'Reação 2+ e Furtividade 2+', 86],
  ['Memória Afiada', 2, 'Sagacidade 2+', 86],
  ['Presença Encantadora', 2, 'Influência 3+', 86],
  ['Relíquia', 2, '', 86],
  ['Sacrifício Heroico', 2, '', 86],
  // "[Sentido] Aguçado": um sentido à escolha
  ['Visão Aguçada', 2, 'Percepção 2+', 86],
  ['Audição Aguçada', 2, 'Percepção 2+', 86],
  ['Tato Aguçado', 2, 'Percepção 2+', 86],
  ['Paladar Aguçado', 2, 'Percepção 2+', 86],
  ['Olfato Aguçado', 2, 'Percepção 2+', 86],
  ['Companheiro Animal', 3, 'Sobrevivência 1+', 87],
  ['Construtor', 3, 'Engenharia 3+', 87],
  ['Contra-Ataque', 3, 'Reação 2+', 87],
  ['Corpo Grande', 3, 'Atletismo 2+', 87],
  ['Determinação Inabalável', 3, 'Resolução 3+', 87],
  ['Esquiva Precisa', 3, 'Reação 2+', 87],
  ['Gambiarra', 3, 'Sagacidade 2+', 87],
  ['Inabalável', 3, 'Resolução 3+', 87],
  ['Olhar Minucioso', 3, 'Percepção 2+', 87],
  ['Orientação', 3, 'Geografia ou Sobrevivência 2+', 88],
  ['Parkour', 3, 'Reação 2+', 88],
  ['Primeiros Socorros', 3, 'Medicina 2+', 88],
  ['Racional', 3, 'Erudição 2+', 88],
  ['Recuperação Rápida', 3, 'Resolução 2+', 88],
  ['Resiliente', 3, 'Assimilação 2+', 88],
  ['Vaso Ruim', 3, 'Resolução 2+', 88],
  ['Herói Local', 4, 'Influência 3+', 89],
  ['MacGyver', 4, 'Sagacidade 2+ e Manufaturas 2+', 89],
  ['Suporte', 4, 'Influência 2+ e Reação 2+', 89],
  ['Mira Fatal', 5, 'Armas 3+ e Percepção ou Reação 3+', 89],
  ['Motivar Aliado', 5, 'Expressão 3+', 89]
]

// Resumo curto, com minhas palavras, do efeito de cada Característica; o texto completo está na página do livro.
// Dados: Sucesso, Adaptação e Pressão.
const SENTIDO = 'Testes com Percepção para identificar algo por esse sentido ganham 1 Sucesso.'
export const RESUMOS = {
  Agricultor: 'Ganha 1 Sucesso em jogadas sobre plantio, colheitas, sementes e pragas.',
  Cavaleiro: 'Ao conduzir animais de montaria, troca 1 Adaptação por 1 Sucesso.',
  'Estágio Avançado':
    'Só na criação e com aval do Assimilador: começa com Assimilação 2 (Determinação 8), rolando as Assimilações extras.',
  'Investigador da Assimilação': 'Ao estudar a biologia da Assimilação, troca 1 Adaptação por 1 Sucesso.',
  'Pegada Forte': 'Ao se segurar ou não deixar algo ou alguém escapar das mãos, troca 1 Adaptação por 1 Sucesso.',
  Piloto: 'Ao conduzir veículos, troca 1 Adaptação por 1 Sucesso.',
  'Punhos de Ferro':
    'Ao gastar Determinação para manter um dado extra em luta desarmada, troca 1 Adaptação por 1 Sucesso.',
  'Saque Rápido': 'Escolhe o Equipamento da ação depois de ver os dados.',
  'Sono Leve': 'Pode testar Percepção para não ser pego de surpresa enquanto dorme.',
  'Trato com Animais': 'Ao tentar acalmar ou convencer animais, troca 1 Adaptação por 1 Sucesso.',
  Viajado: 'Ao lidar com outros povos e culturas, anula 1 Pressão.',
  'Antecedente Marcante': 'Ao ativar o Evento Marcante, rola 1 dado a mais (sem manter mais dados).',
  'Aparência Inofensiva':
    'Em Conflito, gasta Adaptação ou Sucesso do teste para encarecer as Ativações de Ameaças contra si no próximo turno.',
  'Artes Marciais': 'Em golpes ou defesas de artes marciais, remove 1 Pressão.',
  'Atenção Redobrada':
    'Diante de perigo súbito (emboscada, armadilha), troca Adaptações por Sucessos até o seu valor de Reação.',
  'Atirador Astuto': 'Atirando de trás de uma cobertura, troca 1 Adaptação por 1 Sucesso.',
  Batedor: 'Explora a Região na metade do tempo e, com êxito em Geografia ou Sobrevivência, acha um marco.',
  Disciplinado: 'Fora de Conflito e sem interrupção, ignora 1 Pressão se levar o dobro do tempo.',
  Dissimulado:
    'Com as roupas certas e um teste de Influência, passa por morador de outro Refúgio; Refúgios menores pedem mais Sucessos.',
  Escaldado: 'Ao testar Percepção para notar segundas intenções, troca 1 Adaptação por 1 Sucesso.',
  Frugal: 'Aguenta o dobro do tempo sem água e comida antes de sofrer penalidade.',
  Intimidador:
    'Ao intimidar, gasta 1 Determinação para rolar a quantidade de dados de um Instinto aprovado no lugar da de Expressão.',
  'Mãos-Leves': 'Ao roubar ou esconder objetos à vista dos outros, soma 1 Adaptação.',
  'Memória Afiada': 'Ganha 1 Sucesso ao tentar lembrar de uma informação.',
  'Presença Encantadora': 'Gasta 1 Determinação antes de rolar para anular todas as Pressões numa interação social.',
  Relíquia:
    'O Artefato inicial ignora a Escassez e pode ser consertado mesmo Quebrado; perdê-lo zera a Determinação.',
  'Sacrifício Heroico': 'Uma vez por sessão, recebe todo o dano no lugar de um aliado próximo.',
  'Visão Aguçada': SENTIDO,
  'Audição Aguçada': SENTIDO,
  'Tato Aguçado': SENTIDO,
  'Paladar Aguçado': SENTIDO,
  'Olfato Aguçado': SENTIDO,
  'Companheiro Animal': 'Um animal pequeno ou médio acompanha; quando ajuda numa ação, soma 1 Adaptação.',
  Construtor: 'Faz Construções sem os testes semanais de Engenharia para ganhar pontos de obra.',
  'Contra-Ataque': 'Depois de sofrer um ataque em Conflito, o próximo teste para Neutralizar essa Ameaça ganha 1 Sucesso.',
  'Corpo Grande': 'Testes de Resolução por resistência física podem usar Potência.',
  'Determinação Inabalável': 'Em testes ligados ao seu Propósito, troca 1 Adaptação por 1 Sucesso.',
  'Esquiva Precisa': 'Investe Sucessos da ação para dificultar na mesma medida os ataques contra si no Conflito.',
  Gambiarra: 'Muda Características de Artefatos sem precisar de uma Oficina.',
  Inabalável:
    'Em testes de resistência mental ou emocional, troca Adaptação por Sucesso; vezes por sessão = Resolução.',
  'Olhar Minucioso': 'Ao procurar algo escondido com Percepção ou Sagacidade, ganha 1 Sucesso.',
  Orientação: 'Raramente se perde: ao seguir rastros ou se localizar com Geografia ou Sobrevivência, soma 1 Adaptação.',
  Parkour: 'Ao escalar, saltar, correr, se equilibrar ou passar por lugares apertados, soma 1 Adaptação.',
  'Primeiros Socorros': 'Ao cuidar de ferimentos e doenças, ganha 1 Sucesso.',
  Racional: 'Testes de Resolução por resistência mental podem usar Sagacidade.',
  'Recuperação Rápida': 'Sempre que se recupera, ganha 2 pontos de Saúde a mais.',
  Resiliente: 'Uma vez por Conflito, gasta Pontos de Assimilação para reduzir o dano recebido.',
  'Vaso Ruim':
    'O primeiro golpe que o mataria o deixa com 1 de Saúde; só volta a valer depois de uma Clareza de Propósito.',
  'Herói Local': 'Uma vez por arco, usa o Evento Marcante para evitar que o Refúgio perca Moral.',
  MacGyver:
    'Uma vez por sessão, monta com sucata um Artefato Improvisado com mais uma Característica de categoria 1, até o fim da cena.',
  Suporte: 'Ao usar Ajudar Aliado para passar Sucessos, passa 1 a mais.',
  'Mira Fatal': 'Em ataques de pontaria, gasta 2 Determinação para dobrar os Sucessos usados para Neutralizar.',
  'Motivar Aliado':
    'Em Apoiar Aliado, cada Adaptação anula 2 Pressões do aliado; vezes por sessão = Influência.'
}

// Equipamentos (Livro Base, págs. 94 e 95): o índice é o nível
export const QUALIDADES = ['Quebrado', 'Defeituoso', 'Comprometido', 'Padrão', 'Reforçado', 'Superior', 'Obra-Prima']
export const ESCASSEZ = ['Abundante', 'Corriqueiro', 'Comum', 'Incomum', 'Atípico', 'Raro', 'Quase Extinto']
// [chave, nome, espaços, dica]
export const LUGARES = [
  ['corpo', 'No corpo', 3, 'fácil de sacar'],
  ['mochila', 'Na mochila', 6, 'precisa tirar para usar']
]

// Pacotes de equipamento inicial (pág. 90): [item, Escassez]. O que a pág. 94 não lista segue os parecidos
export const PACOTES = {
  Combatente: [['Bebida', 2], ['Corda (15 metros)', 1], ['Faca', 1], ['Lança', 1], ['Machado', 2]],
  Curandeiro: [['Álcool', 2], ['Curativos', 2], ['Faca', 1], ['Kit de costura', 2], ['Serrote', 2]],
  Desbravador: [['Bússola', 3], ['Facão', 2], ['Mapas úteis', 3], ['Saco de dormir', 2], ['Tenda desmontável', 3]],
  Estudioso: [['Caderno de notas', 2], ['Caixa de velas', 2], ['Canivete', 4], ['Kit de escrita', 2], ['Três livros', 3]],
  Mercador: [['Ábaco', 3], ['Balança', 2], ['Caderno de notas', 2], ['Kit de escrita', 2], ['Mapas úteis', 3]],
  Nômade: [['Aljava com 10 flechas', 2], ['Arco', 2], ['Facão', 2], ['Manto camuflado', 4], ['Sinalizador', 3]],
  Infiltrador: [['Corda (15 metros)', 1], ['Faca', 1], ['Gazuas', 2], ['Manto camuflado', 4], ['Pé de cabra', 2]],
  Selvagem: [['Faca de osso', 1], ['Lança', 1], ['Pintura ritualística', 1], ['Rede de dormir', 1], ['Rede de pesca', 1]],
  Sobrevivente: [['Corda (15 metros)', 1], ['Faca', 1], ['Machado', 2], ['Pederneira', 2], ['Saco de dormir', 2]]
}

// Artefatos (págs. 96 a 98): [nome, Escassez, efeito resumido, o que muda no item].
// resistencia = Pressões a mais (Durável) ou a menos (Frágil) para cair um nível; extra = espaços que dá à mochila (Espaçoso); usos = quantos restam (sem ele, o item não se gasta)
export const ARTEFATOS = [
  ['Taco de beisebol com pregos', 0, 'Improvisado: −1 Sucesso ao usar; 1 Adaptação cancela isso. Letal: 1× por dia, troque Adaptações por Sucessos.'],
  ['Escudo de tampa de barril', 0, 'Protetivo: 1× por cena, evite perder 1 de Saúde. Frágil: gasta-se com 1 Pressão a menos.', { resistencia: -1 }],
  ['Barras de nutrientes especiais', 1, 'Restaurador: cada uso alimenta 1 pessoa por um dia e dá +1 de Saúde na próxima recuperação. Não acumula no mesmo dia.', { usos: 6 }],
  ['Escudo antitumulto', 1, 'Protetivo: 1× por cena, evite perder 1 de Saúde.'],
  ['Faca de combate', 1, 'Ágil: no ataque, use Reação no lugar de Potência.'],
  ['Machado de guerra', 1, 'Letal: 1× por dia, troque Adaptações por Sucessos no teste.'],
  ['Cota de malha longa', 2, 'Armadura: 3× por combate, evite perder 1 de Saúde. Pesado: −1 Sucesso em movimento e furtividade.', { espacos: 2 }],
  ['Lanterna', 2, 'Iluminador: 6 m por nível de Qualidade (18 m no Padrão). Discreto: não ocupa espaço nem é notada enquanto guardada.', { espacos: 0 }],
  ['Mochila de acampamento', 2, 'Espaçoso: a mochila passa de 6 para 10 espaços.', { espacos: 0, extra: 4 }],
  ['Caneta de adrenalina', 3, 'Adrenalina: +6 de Saúde até o próximo repouso. Repetir no mesmo dia pede Resolução + Atletismo: +6 ou −8. No repouso, −1 de Determinação por uso.', { usos: 6 }],
  ['Colete tático', 3, 'Armadura: 3× por combate, evite perder 1 de Saúde.'],
  ['Escudo tático', 3, 'Protetivo: 1× por cena, evite perder 1 de Saúde. Durável: aguenta 1 Pressão a mais.', { resistencia: 1 }],
  ['Katana', 3, 'Ágil: no ataque, use Reação no lugar de Potência. Eficiente: 1× por dia, troque 1d6 por 1d10.'],
  ['Kit de primeiros socorros', 3, 'Medicinal: cancela até 2 Pressões num teste de tratamento com Medicina.', { usos: 1 }],
  ['Revólver', 3, 'Precisa de munição. Letal: 1× por dia, troque Adaptações por Sucessos. Eficiente: 1× por dia, troque 1d6 por 1d10.'],
  ['Granada', 4, 'Explosivo: atinge uma área, destrói estruturas e causa 4d10 de dano em todos nela.', { usos: 1 }],
  ['Lança-chamas', 4, 'Inflamável: gaste 1 nível de Qualidade para incendiar uma área. 3d10 de dano; quem não investir 1 Sucesso e 1 Adaptação sofre mais 2d10 no fim do turno.'],
  ['Mala de médico de combate', 4, 'Medicinal: cada uso cancela 1 Pressão num teste de tratamento; por teste, até a sua Medicina.', { usos: 6 }]
]
export const novoArtefato = ([nome, escassez, nota, campos]) => novoItem(nome, { escassez, nota, ...campos })

// Características para montar um Artefato (págs. 97 e 98): [nome, categoria, efeito resumido, o que muda no item].
// A Escassez do Artefato é a soma das categorias. Os da lista do livro nem sempre seguem essa conta
export const CARACTERISTICAS_DE_ITEM = [
  ['Frágil', -1, 'gasta-se com 1 Pressão a menos; se Defeituoso, quebra no próximo uso.', { resistencia: -1 }],
  ['Improvisado', -1, '−1 Sucesso ao usar; 1 Adaptação cancela isso.'],
  ['Pesado', -1, '−1 Sucesso em movimento e furtividade; ocupa 2 espaços.', { espacos: 2 }],
  ['Uso Único', -1, 'acaba depois de usado.', { usos: 1 }],
  ['Ágil', 1, 'no ataque, use Reação no lugar de Potência.'],
  ['Discreto', 1, 'não ocupa espaço nem é notado enquanto guardado.', { espacos: 0 }],
  ['Espaçoso', 1, 'a mochila ganha 2 espaços; pode repetir.', { espacos: 0, extra: 2 }],
  ['Iluminador', 1, '6 m por nível de Qualidade; uso longo demais gasta 1 nível.'],
  ['Letal', 1, '1× por dia, troque Adaptações por Sucessos. Outra vez no dia: +1 Sucesso, mas perde 1 nível de Qualidade.'],
  ['Protetivo', 1, '1× por cena, evite perder 1 de Saúde. Outra vez na cena: perde 1 nível de Qualidade.'],
  ['Restaurador', 1, 'cada uso alimenta 1 pessoa por um dia e dá +1 de Saúde na próxima recuperação. Não acumula.', { usos: 6 }],
  ['Durável', 2, 'aguenta 1 Pressão a mais.', { resistencia: 1 }],
  ['Eficiente', 2, '1× por dia, troque 1d6 por 1d10. Outra vez no dia: perde 1 nível de Qualidade.'],
  ['Medicinal', 2, 'cada uso cancela 1 Pressão num teste de tratamento; por teste, até a sua Medicina. Se for de Uso Único, cancela até 2.', { usos: 6 }],
  ['Adrenalina', 3, '+6 de Saúde até o próximo repouso. Repetir no mesmo dia pede Resolução + Atletismo: +6 ou −8. No repouso, −1 de Determinação por uso.', { usos: 6 }],
  ['Armadura', 3, 'até 3× por cena, evite perder 1 de Saúde. Gastar as 3 na mesma cena baixa 1 nível de Qualidade.'],
  ['Explosivo', 4, 'atinge uma área, destrói estruturas e causa 4d10 de dano em todos nela. Já é de uso único.', { usos: 1 }],
  ['Inflamável', 4, 'gaste 1 nível de Qualidade para incendiar uma área. 3d10 de dano; quem não investir 1 Sucesso e 1 Adaptação sofre mais 2d10 no fim do turno.']
]
// Uma já traz a outra, ou uma desmente a outra
const NAO_COMBINAM = [['Explosivo', 'Uso Único'], ['Pesado', 'Discreto'], ['Frágil', 'Durável']]
export const impedida = (nome, escolhidas) => NAO_COMBINAM.find((par) => par.includes(nome) && par.some((n) => n !== nome && escolhidas[n]))?.find((n) => n !== nome)

// escolhidas = { nome da Característica: quantas vezes }
export function montarItem(nome, escolhidas, escassezComum = 2, qualidade = 3) {
  const lista = CARACTERISTICAS_DE_ITEM.filter(([n]) => escolhidas[n])
  const campos = { escassez: lista.length ? limitar(somar(lista.map(([n, c]) => c * escolhidas[n])), 6) : escassezComum, qualidade }
  for (const [n, , , muda] of lista) {
    for (const [k, v] of Object.entries(muda ?? {})) {
      if (k === 'usos') campos.usos = Math.min(campos.usos ?? v, v) // Uso Único vence os 6 usos
      else if (k === 'espacos') campos.espacos = Math.max(campos.espacos ?? v, v) // Pesado vence
      else campos[k] = (campos[k] ?? 0) + v * escolhidas[n]
    }
  }
  campos.nota = lista.map(([n, , efeito]) => (n === 'Espaçoso' ? `Espaçoso: a mochila ganha ${2 * escolhidas[n]} espaços.` : `${n}: ${efeito}`)).join(' ')
  return novoItem(nome.trim(), campos)
}
// custo sugerido do teste com Manufaturas (pág. 95): 1 Sucesso por nível de Escassez e 1 Adaptação a cada 2 Sucessos
export const custoCriar = (escassez) => ({ A: escassez, B: Math.floor(escassez / 2) })

export const itensDoPacote = (nome) => PACOTES[nome].map(([item]) => item).join(', ')

// Assimilações (Livro Base, cap. 4): cada naipe do baralho é uma categoria (pág. 123–124).
// [naipe, categoria, naipe do baralho, de onde vêm os pontos]
export const NAIPES = [
  ['♥', 'Evolutivas', 'Copas', 'pagas com Sucessos do Teste de Assimilação'],
  ['♦', 'Adaptativas', 'Ouros', 'pagas com Adaptações do Teste de Assimilação'],
  ['♠', 'Inoportunas', 'Espadas', 'pagas com Pressões do Teste de Assimilação'],
  ['♣', 'Singulares', 'Paus', 'oferecidas pelo(a) Assimilador(a), ligadas ao ambiente']
]

// Cartas de cada naipe: [Aspecto, carta, página, mutações].
// Mutação: [custo, nome, Nível de Assimilação exigido, resumo do efeito com minhas palavras, não o texto do livro].
// Nos resumos: PD = Ponto de Determinação, PA = Ponto de Assimilação, PS = Ponto de Saúde.
export const ASSIMILACOES = {
  '♥': [
    ['Assimilação Sensitiva', 'A', 126, [
      ['A', 'Sensibilidade', 0, 'Gasta 1 PD para sentir criaturas assimiladas a até 30 m pelo resto da cena.'],
      ['AA', 'Consciência', 0, 'Mantém 1 dado a mais em testes com Percepção.'],
      ['AAA', 'Discernimento', 0, 'Em testes de Ação, um dado mantido que já tem Adaptação ganha mais uma.'],
      ['AAAA', 'Presciência', 3, 'No início da sessão rola 2 dados à escolha e guarda; pode trocar por dados do mesmo tipo rolados por qualquer pessoa, uma vez cada.'],
      ['AAAAA', 'Complicar', 5, 'Gasta 1 PD para obrigar alguém que testa na sua presença a rolar de novo um dado.'],
      ['AAAAAA', 'Vidência', 7, 'Pressente Crises: o Assimilador adia o efeito em até 24 h para dar chance de evitá-la.']
    ]],
    ['Assimilação Reativa', '2', 127, [
      ['A', 'Ligeiro', 0, '+1 em Reação, podendo passar do máximo.'],
      ['AA', 'Rápido', 0, 'Em testes com Reação, gasta 1 PA para somar 1 Sucesso.'],
      ['AAA', 'Preciso', 0, 'Em testes com Reação, anula 1 Pressão.'],
      ['AAAA', 'Alígero', 3, 'Em testes com Reação, pode trocar Adaptações por Sucessos.'],
      ['AAAAA', 'Hábil', 5, 'Em testes com Reação, soma 1 Sucesso (acumula com o efeito de 2 pontos).'],
      ['AAAAAA', 'Celeridade', 7, 'Em testes com Reação, rola d10 no lugar de todos os d6.']
    ]],
    ['Assimilação Sensorial', '3', 127, [
      ['A', 'Perceptivo', 0, '+1 em Percepção, podendo passar do máximo.'],
      ['AA', 'Alerta', 0, 'Em testes com Percepção, gasta 1 PA para somar 1 Sucesso.'],
      ['AAA', 'Detalhista', 0, 'Em testes com Percepção, anula 1 Pressão.'],
      ['AAAA', 'Meticuloso', 3, 'Em testes com Percepção, pode trocar Adaptações por Sucessos.'],
      ['AAAAA', 'Arguto', 5, 'Em testes com Percepção, soma 1 Sucesso (acumula com o efeito de 2 pontos).'],
      ['AAAAAA', 'Intuitivo', 7, 'Em testes com Percepção, rola d10 no lugar de todos os d6.']
    ]],
    ['Assimilação Vigorosa', '4', 128, [
      ['A', 'Resoluto', 0, '+1 em Resolução, podendo passar do máximo.'],
      ['AA', 'Resistente', 0, 'Em testes com Resolução, gasta 1 PA para somar 1 Sucesso.'],
      ['AAA', 'Firme', 0, 'Em testes com Resolução, anula 1 Pressão.'],
      ['AAAA', 'Vigoroso', 3, 'Em testes com Resolução, pode trocar Adaptações por Sucessos.'],
      ['AAAAA', 'Persistente', 5, 'Em testes com Resolução, soma 1 Sucesso (acumula com o efeito de 2 pontos).'],
      ['AAAAAA', 'Inabalável', 7, 'Em testes com Resolução, rola d10 no lugar de todos os d6.']
    ]],
    ['Assimilação Persuasiva', '5', 128, [
      ['A', 'Influente', 0, '+1 em Influência, podendo passar do máximo.'],
      ['AA', 'Persuasivo', 0, 'Em testes com Influência, gasta 1 PA para somar 1 Sucesso.'],
      ['AAA', 'Convincente', 0, 'Em testes com Influência, anula 1 Pressão.'],
      ['AAAA', 'Magnético', 3, 'Em testes com Influência, pode trocar Adaptações por Sucessos.'],
      ['AAAAA', 'Carismático', 5, 'Em testes com Influência, soma 1 Sucesso (acumula com o efeito de 2 pontos).'],
      ['AAAAAA', 'Majestoso', 7, 'Em testes com Influência, rola d10 no lugar de todos os d6.']
    ]],
    ['Assimilação Brutal', '6', 128, [
      ['A', 'Forte', 0, '+1 em Potência, podendo passar do máximo.'],
      ['AA', 'Robusto', 0, 'Em testes com Potência, gasta 1 PA para somar 1 Sucesso.'],
      ['AAA', 'Pujante', 0, 'Em testes com Potência, anula 1 Pressão.'],
      ['AAAA', 'Potente', 3, 'Em testes com Potência, pode trocar Adaptações por Sucessos.'],
      ['AAAAA', 'Agressivo', 5, 'Em testes com Potência, soma 1 Sucesso (acumula com o efeito de 2 pontos).'],
      ['AAAAAA', 'Devastador', 7, 'Em testes com Potência, rola d10 no lugar de todos os d6.']
    ]],
    ['Assimilação Perspicaz', '7', 129, [
      ['A', 'Sagaz', 0, '+1 em Sagacidade, podendo passar do máximo.'],
      ['AA', 'Mente Assimilada', 0, 'Em testes com Sagacidade, gasta 1 PA para somar 1 Sucesso.'],
      ['AAA', 'Perfeccionista', 0, 'Em testes com Sagacidade, anula 1 Pressão.'],
      ['AAAA', 'Solerte', 3, 'Em testes com Sagacidade, pode trocar Adaptações por Sucessos.'],
      ['AAAAA', 'Potência Mental', 5, 'Em testes com Sagacidade, soma 1 Sucesso (acumula com o efeito de 2 pontos).'],
      ['AAAAAA', 'Genialidade', 7, 'Em testes com Sagacidade, rola d10 no lugar de todos os d6.']
    ]],
    ['Assimilação Regenerativa', '8', 130, [
      ['A', 'Resistente', 0, 'Ignora a penalidade do nível Laceração.'],
      ['AA', 'Resiliente', 0, 'Regenera sem ajuda médica mesmo em Debilitação, na Recuperação semanal.'],
      ['AAA', 'Vigoroso', 0, '+1 PS em cada nível de Saúde.'],
      ['AAAA', 'Restauração', 3, 'Dobra os PS regenerados ao fim de uma Recuperação.'],
      ['AAAAA', 'Recuperação', 5, 'Depois de cada cena, regenera PS iguais a Resolução + Potência.'],
      ['AAAAAA', 'Reintegração', 7, 'Regenera tudo em um dia, até partes perdidas e cicatrizes, se não perder o último PS.']
    ]],
    ['Assimilação Silvestre', '9', 130, [
      ['A', 'Sintonia Natural', 0, '+1 em Biologia, podendo passar do máximo.'],
      ['AA', 'Cura Verde', 0, 'Gasta 1 PD para reviver a vegetação morta ou danificada a até 5 m.'],
      ['AAA', 'Fotossíntese', 0, 'Faz fotossíntese (fica esverdeado): dispensa comida com água, solo e 2 h de sol por dia.'],
      ['AAAA', 'Animalismo', 3, 'Soma 2 Sucessos ao tentar influenciar o comportamento de animais.'],
      ['AAAAA', 'Refúgio Natural', 5, 'Cria um Refúgio vivo na natureza, equivalente a Refúgio de Nível 4, que cresce com a sua presença.'],
      ['AAAAAA', 'Gênese', 7, 'Gasta todos os PA para a flora e a fauna crescerem e obedecerem num raio de 1 km por ponto, até o fim da cena.']
    ]],
    ['Assimilação Opressora', '10', 131, [
      ['A', 'Aproveitador', 0, 'Em testes com Influência, soma 1 Adaptação se o alvo estiver inferiorizado ou em dúvida.'],
      ['AA', 'Sugestão', 0, 'Gasta 1 PA para um alvo hesitante seguir uma sugestão simples e inofensiva.'],
      ['AAA', 'Condicionamento', 0, 'Depois de um teste de Influência bem-sucedido, repete o mesmo comando em outro alvo da cena sem rolar.'],
      ['AAAA', 'Imposição', 3, 'Mantém 1 dado a mais em testes com Influência em lugares pacíficos.'],
      ['AAAAA', 'Mesmerizar', 5, 'Com 2 Sucessos ou mais em Influência, impõe ao alvo uma condição narrativa até o fim da cena.'],
      ['AAAAAA', 'Dominância', 7, 'Soma seus pontos de Expressão à Defesa do seu Refúgio.']
    ]],
    ['Assimilação Esguia', 'J', 131, [
      ['A', 'Infiltrador', 0, 'Soma 1 Sucesso em testes com Furtividade em ambiente urbano ou construído.'],
      ['AA', 'Pulso Sombrio', 0, 'Gasta 1 PA para rolar de novo um teste com Furtividade, ficando com o novo resultado.'],
      ['AAA', 'Esguio', 0, 'Depois de Fugir do Conflito, a Ameaça precisa escolher outro alvo se houver.'],
      ['AAAA', 'Subterfúgio', 3, 'Fora de Conflito, basta 1 Sucesso para ter êxito em testes com Furtividade.'],
      ['AAAAA', 'Auxílio das Sombras', 5, 'Cada dado de Furtividade mantido ganha 1 Adaptação.'],
      ['AAAAAA', 'Ofuscação', 7, 'Todos os dados em testes com Furtividade ganham 1 Sucesso.']
    ]],
    ['Assimilação Indomável', 'Q', 132, [
      ['A', 'Fôlego Raro', 0, 'Soma 1 Sucesso em Atletismo de esforço contínuo (nadar, escalar, resistir).'],
      ['AA', 'Perseverança', 0, 'Gasta 1 PA para seguir usando PD no Estado Suscetível até o fim da cena.'],
      ['AAA', 'Disposição', 0, 'Mantém 1 dado a mais em testes com Atletismo.'],
      ['AAAA', 'Obstinação', 3, 'Com 2 Sucessos ou mais em Atletismo, recupera 1 PD no fim da cena (1 por cena).'],
      ['AAAAA', 'Irredutível', 5, 'Gasta 2 PD para ignorar na rodada as penalidades por perda de nível de Saúde.'],
      ['AAAAAA', 'Intrépido', 7, 'Imune a efeitos externos que penalizariam ou impediriam de agir.']
    ]],
    ['Assimilação Primordial', 'K', 133, [
      ['A', 'Primal', 0, 'O primeiro PA gasto em cada Conflito sai de graça.'],
      ['AA', 'Supressor', 0, 'Gasta 1 PA para anular 1 Pressão em qualquer teste seu no Conflito.'],
      ['AAA', 'Subjugar', 0, 'Ao Neutralizar Ameaça de Nível de Assimilação menor que o seu, soma 2 Sucessos.'],
      ['AAAA', 'Proeza', 3, 'Gasta 2 PA para usar o Nível de Assimilação no lugar do Instinto ao montar os dados.'],
      ['AAAAA', 'Sinergia', 5, 'Pode pagar com os seus PA os custos de aliados.'],
      ['AAAAAA', 'Poder Inesgotável', 7, 'Não gasta PA nas próprias ativações, nem para Agir por Instinto.']
    ]]
  ],
  '♦': [
    ['Assimilação Anatômica', 'A', 134, [
      ['B', 'Presas Aumentadas', 0, 'Gasta 1 PD para a mordida ser Letal; carne crua dispensa o custo por 4 h.'],
      ['BB', 'Nadadeiras', 0, 'Gasta 1 PA para nadar submerso na velocidade normal; perde 1 nível em Furtividade.'],
      ['BBB', 'Guelras', 0, 'Guelras: respira debaixo d’água, mas consome o dobro de água.'],
      ['BBBB', 'Braços Alongados', 3, 'Braços longos: ao Neutralizar Ameaça, o alvo perde 1 Pressão no turno seguinte; perde 1 nível em Manufaturas.'],
      ['BBBBB', 'Poder de Carga', 5, 'Carrega o triplo e dobra os pontos em Neutralizar Ameaça; perde todos os níveis em Manufaturas.'],
      ['BBBBBB', 'Alado', 7, 'Asas: voa e soma 2 Sucessos em Fuga, mas não usa coletes, mochilas nem roupas no tronco.']
    ]],
    ['Assimilação Cutânea', '2', 135, [
      ['B', 'Pele Aderente', 0, 'Anda por paredes e tetos sem testar Atletismo; Fuga correndo perde 1 Sucesso.'],
      ['BB', 'Pele Ajustável', 0, 'Mantém 1 dado a mais em Furtividade no escuro; perde 1 Sucesso em Expressão sob luz direta.'],
      ['BBB', 'Sentir Vibrações', 0, 'Soma 1 Sucesso em Percepção pelo tato; sustos tiram 1 Sucesso de testes com Reação.'],
      ['BBBB', 'Cheiro Nocivo', 3, 'Gasta 1 PA para soltar um cheiro que dá Pressão extra a seres vivos na cena; testes sociais dos dois lados perdem 1 Sucesso por 2 cenas.'],
      ['BBBBB', 'Mudar Corpo', 5, 'Gasta 1 PA, uma vez por cena, para somar 2 Sucessos em Furtividade ou disfarce; roupa no tronco anula.'],
      ['BBBBBB', 'Sentir o Ar', 7, 'Sente sinais e vibrações num raio de 3 km e dispensa certos testes de Percepção; perde 3 PS por hora ao sol sem proteção.']
    ]],
    ['Assimilação Camaleônica', '3', 136, [
      ['B', 'Camaleônico', 0, 'Soma 1 Sucesso em Furtividade parado; perde 1 PD a cada queimadura de sol.'],
      ['BB', 'Mudar o Rosto', 0, 'Mantém 1 dado a mais para se disfarçar; perde 1 Sucesso em Percepção pela audição.'],
      ['BBA', 'Camuflagem', 0, 'Os dados de Furtividade viram d12.'],
      ['BBCC', 'Visão Periférica', 3, '+1 em Percepção, podendo passar do máximo; perde 1 Adaptação em pontaria com Atletismo ou Armas.'],
      ['BBBBC', 'Malemolência', 5, 'Soma 2 Sucessos em interações sociais, mas leva 1 Pressão extra ao tentar esconder algo.'],
      ['BBBBAA', 'Invisibilidade', 7, 'Gasta 1 PA para ficar invisível até o fim da cena, sem poder desfazer antes.']
    ]],
    ['Assimilação Escamosa', '4', 136, [
      ['B', 'Escamoso', 0, 'Dano cortante cai 1; perde 1 Sucesso em Expressão com quem não conhece Assimilações.'],
      ['BB', 'Escalador', 0, 'Mantém 1 dado a mais em Atletismo para escalar; perde 1 Sucesso em Furtividade urbana.'],
      ['BBC', 'Escorregadio', 0, 'Mantém 1 dado a mais para se equilibrar; troca de pele todo mês e sofre dano dobrado por 24 h.'],
      ['BBBC', 'Escamas Reativas', 3, 'Quem o ataca sofre 1d10 de dano (ou soma 1 Sucesso ao Neutralizar); carinho pelo toque leva 1 Pressão.'],
      ['BBBBA', 'Evasão Natural', 5, 'Quem o alveja recebe 2 Pressões extras.'],
      ['BBBBAA', 'Imunidade ao Calor', 7, 'Imune a dano térmico, mas brilha sob luz artificial e perde 2 Sucessos em Furtividade nela.']
    ]],
    ['Assimilação Óssea', '5', 137, [
      ['B', 'Ossos Reativos', 0, 'Quem acerta um golpe corpo a corpo sofre 1 de dano; perde 1 Sucesso em Expressão com os espinhos à mostra.'],
      ['BB', 'Maleabilidade', 0, 'Mantém 1 dado a mais em Furtividade; perde 1 Sucesso em Atletismo de postura ou equilíbrio.'],
      ['BBA', 'Lâminas Ósseas', 0, 'Soma 1 Sucesso em ataques corpo a corpo; Medicina ou Biologia no seu corpo levam 1 Pressão.'],
      ['BBBC', 'Presas de Mamute', 3, 'Presas: ao Neutralizar Ameaça, soma 1 Sucesso e tira 1 Adaptação do resultado.'],
      ['BBBAA', 'Exoesqueleto', 5, 'Gasta 3 PA para um exoesqueleto que ignora corte e perfuração até o fim da cena, mas não consegue falar.'],
      ['BBBBAA', 'Gigante', 7, 'Gasta 4 PA para dobrar de tamanho: mantém 2 dados a mais em testes físicos e leva 1 Pressão em Furtividade e Percepção.']
    ]],
    ['Assimilação Gastrointestinal', '6', 138, [
      ['B', 'Saliva Ácida', 0, 'Digere qualquer matéria orgânica; o hálito tira 1 Adaptação dos testes com Influência.'],
      ['BB', 'Ruminante', 0, 'Guarda comida para até uma semana, mas precisa ruminar após cada refeição.'],
      ['BBB', 'Estômago Restaurador', 0, 'Regenera 1 PS por refeição completa; não come comida processada.'],
      ['BBBB', 'Jato Ácido', 3, 'Gasta 1 PA e 1 Sucesso da Ação para cuspir ácido: o alvo recebe Pressão extra por rodadas iguais ao seu Nível de Assimilação.'],
      ['BBBBB', 'Imunidade à Intoxicação', 5, 'Imune a intoxicação e veneno, mas não recupera PD com comida especial.'],
      ['BBBBBB', 'Glutão', 7, 'Come tudo que mastigar; um dia sem comer faz perder 1 PD por hora.']
    ]],
    ['Assimilação Respiratória', '7', 138, [
      ['B', 'Pulmão Grosso', 0, 'Respira fumaça e ar rarefeito sem penalidade; leva 1 Pressão em Furtividade (respiração alta).'],
      ['BA', 'Fôlego Estendido', 0, 'Prende o fôlego por 5 min sem teste; cheiros fortes tiram 1 PD.'],
      ['BBC', 'Sopro Poderoso', 0, 'Gasta 1 PA para um sopro que empurra 3 m e soma 2 Sucessos em Fuga; a voz alta tira 1 Adaptação de testes discretos.'],
      ['BBBB', 'Fôlego Inumano', 3, 'Age por Instinto sem gastar PA, mas mantém 1 dado a menos em Conhecimentos até o fim da cena.'],
      ['BBBBB', 'Fôlego Reparador', 5, 'Quando perderia PD, pode perder PA no lugar (só perdas, não gastos).'],
      ['BBBBAA', 'Fôlego Infinito', 7, 'Vive sem ar indefinidamente; venenos respirados têm efeito dobrado.']
    ]],
    ['Assimilação Termorreguladora', '8', 139, [
      ['B', 'Resistência Térmica', 0, 'Frio e calor moderados não afetam; contato prolongado com alguém dá 1 Pressão em todo teste até o fim da cena.'],
      ['BB', 'Conduzir Calor', 0, 'Aquece ou esfria pelo toque e evita hipotermia; sem fonte de calor, regenera metade dos PS.'],
      ['BBA', 'Gerar Calor', 0, 'Gasta 1 PA para esquentar o ambiente: todos perdem 1 Sucesso em Resolução e Potência, ou Ameaças pagam 1 Pressão a mais.'],
      ['BBBA', 'Sangue Quente', 3, 'Gasta 1 PA para manter 2 dados a mais em Reação; perde 1 PD em ações físicas até o fim da cena.'],
      ['BBBBA', 'Exala Vapor', 5, 'Vapor constante: ataques à distância de dentro ou para dentro da área recebem 2 Pressões extras.'],
      ['BBBBBB', 'Esquentar/Esfriar Região', 7, 'Gasta todos os PA para mudar a temperatura da Região em 3 °C por ponto.']
    ]],
    ['Assimilação Neural', '9', 140, [
      ['B', 'Pulso Mental', 0, 'Gasta 1 PA para rolar de novo um teste com Conhecimento; sem descanso isolado e escuro de 6 h, não recupera PD.'],
      ['BB', 'Prever Dano', 0, 'O segundo efeito danoso seguido causa 1 de dano a menos; muitos estímulos ao mesmo tempo tiram 1 PD.'],
      ['BBA', 'Prever Ameaça', 0, 'Gasta 1 PA no Conflito para rolar Reação ou Sagacidade e anular Pressões da Ameaça antes dela agir.'],
      ['BBBB', 'Sintonia Mental', 3, 'Gasta 1 PA para dar 1 Adaptação a um aliado fora de Conflito; leva 1 Pressão em Influência e Expressão.'],
      ['BBBBA', 'Visão Mental', 5, 'Com 2 Sucessos ou mais em Conhecimento, recebe uma informação vital e confiável; leva 1 Pressão em improvisos.'],
      ['BBBBAA', 'Visão Verdadeira', 7, 'Gasta PA para pedir ao Assimilador uma informação oculta por cena, sem teste; mais pontos, mais detalhe.']
    ]],
    ['Assimilação Cardiovascular', '10', 141, [
      ['B', 'Sangue Frio', 0, 'Sem penalidade por medo ou tensão; perde 1 Adaptação em Manufaturas.'],
      ['BB', 'Transe', 0, 'Recupera o dobro de PD nas Recuperações com a Saúde cheia.'],
      ['BBA', 'Sangue Furioso', 0, 'Gasta 1 PA para manter 2 dados a mais em Potência ou Atletismo; perde 1 PS no fim da rodada.'],
      ['BBBB', 'Fingir Morte', 3, 'Finge-se de morto por até 5 min; com pouca comida rica em ferro, as penalidades de Saúde pioram um nível.'],
      ['BBBBC', 'Sangue Regenerativo', 5, 'Gasta 1 PD para manter 1 dado a mais e regenerar 1 PS, mas não anula Pressões nessa Ação.'],
      ['BBBBAA', 'Sangue Potente', 7, 'Gasta todos os PA: mantém 1 dado a mais por ponto em Ações físicas até o fim da cena.']
    ]],
    ['Assimilação Fitomórfica', 'J', 142, [
      ['B', 'Sintonia Verde', 0, 'Descalço, gasta 1 PA para sentir as plantas num raio de 30 m.'],
      ['BB', 'Casca Grossa', 0, '+1 em Resolução, podendo passar do máximo; dano de queimadura, frio extremo ou ácido é dobrado.'],
      ['BBB', 'Fotorreceptores', 0, 'Faz fotossíntese: dispensa comida com água, solo e 2 h de sol; sem isso perde 1 PD no fim do dia.'],
      ['BBBB', 'Raízes', 3, 'Cria raízes ao dormir e se firma em terreno difícil; dormir longe do solo não recupera PD.'],
      ['BBBBB', 'Curar o Solo', 5, 'Sacrifica um nível de Saúde inteiro para curar o solo de um bioma; vê-lo degradado tira 1 PD.'],
      ['BBBBBB', 'Cura Comunal', 7, 'Gasta 2 PA para os aliados no solo, num raio de 20 m, regenerarem 1 PS por rodada na cena.']
    ]],
    ['Assimilação Quimiorreceptora', 'Q', 142, [
      ['B', 'Faro Apurado', 0, 'Sente cheiros mínimos e identifica substâncias; 5 min de cheiro forte tiram 1 PD.'],
      ['BB', 'Farejar Toxinas', 0, 'Detecta toxinas antes de comer, tocar ou respirar; comida temperada nas últimas 12 h impede recuperar PD.'],
      ['BBA', 'Farejar Rastros', 0, 'Soma 2 Sucessos ao analisar onde algo foi mexido; perde 1 Adaptação em Percepção em lugares novos.'],
      ['BBBC', 'Farejar Sentimentos', 3, 'Gasta 1 PA para farejar emoções e somar os dados de Percepção em Influência ou Expressão com o alvo; com mais de 5 pessoas leva 1 Pressão.'],
      ['BBBBB', 'Secreções', 5, 'Marca uma trilha, objeto ou pessoa para seguir pelo cheiro por 24 h; perde 2 Sucessos em Furtividade contra quem tem faro.'],
      ['BBBBCC', 'Farejar Psicometria', 7, 'Gasta 3 PA para ler o passado químico de um lugar, objeto ou corpo; perde 2 Adaptações em Resolução.']
    ]],
    ['Assimilação Metabólica', 'K', 143, [
      ['B', 'Metabolismo Acelerado', 0, 'Regenera 1 PS a mais; precisa do triplo de comida ou perde 1 PS por dia.'],
      ['BC', 'Metabolismo Afiado', 0, 'Mantém 1 dado a mais em Ações físicas de Reação, Potência ou Resolução; leva 1 Pressão em Conhecimentos.'],
      ['BBA', 'Metabolismo Regenerativo', 0, 'Gasta 2 PD, uma vez por cena e fora de Conflito, para regenerar 4 PS; perde 1 Sucesso em testes físicos até o fim da cena.'],
      ['BBCC', 'Imunidade Metabólica', 3, 'Imune a condições extremas leves; sem sais diários, perde 1 Adaptação por dia em todos os testes.'],
      ['BBBBB', 'Metabolismo Eficiente', 5, 'Gasta 2 PA para manter 2 dados a mais num teste físico; perde 1 PS por Pressão mantida.'],
      ['BBBBBB', 'Metabolizar Instintos', 7, 'Gasta todos os PA e distribui em Potência, Reação e Resolução (até o seu Nível de Assimilação); perde 1 PS por rodada.']
    ]]
  ],
  '♠': [
    ['Assimilação Atrofiante', 'A', 144, [
      ['C', 'Rigidez Muscular', 0, 'Perde 1 Adaptação em testes com Potência.'],
      ['CC', 'Rigidez Articular', 0, 'Perde 1 Sucesso em Potência ou Atletismo para correr, escalar ou nadar.'],
      ['CCC', 'Nervos Atrofiados', 0, 'Perde 1 Sucesso em Reação contra estímulos rápidos.'],
      ['CCCC', 'Digestão Ineficaz', 0, 'Precisa comer pouco e sempre (3 vezes por hora) ou a próxima Recuperação falha; comer muito faz perder 1 PD e 1 PS.'],
      ['CCCCC', 'Atrofia Muscular', 0, 'Ao falhar em Potência ou Resolução, perde 1 PS por Pressão mantida.'],
      ['CCCCCC', 'Falência', 0, 'Todo dano físico e toda penalidade de Saúde são dobrados.']
    ]],
    ['Assimilação Neuropática', '2', 145, [
      ['C', 'Debilidade', 0, 'Perde 1 Sucesso em testes com Atletismo.'],
      ['CC', 'Inabilidade', 0, 'Perde 1 Adaptação em Manufaturas, Erudição ou Expressão.'],
      ['CCC', 'Tremores', 0, 'Perde 1 PD a mais por Pressão mantida em qualquer teste.'],
      ['CCCC', 'Desorientação', 0, 'Perde 2 Sucessos em Percepção ou Sobrevivência envolvendo distância ou direção.'],
      ['CCCCC', 'Fragilidade', 0, 'Dano físico tira 1 PD; se baixar o nível de Saúde, tira 2.'],
      ['CCCCCC', 'Inaptidão', 0, 'No Conflito, todas as Ações perdem 1 Sucesso e 1 Adaptação.']
    ]],
    ['Assimilação Devoradora', '3', 146, [
      ['C', 'Coeficiente Calórico', 0, 'Mais de 4 h sem comer: perde 1 Sucesso em todos os testes até comer.'],
      ['CC', 'Ignorância', 0, 'Mais de 2 h sem comer: perde 1 Sucesso em Conhecimentos.'],
      ['CCC', 'Desarticulação', 0, 'Mais de 2 h sem comer: leva 1 Pressão extra em Influência.'],
      ['CCCC', 'Apetite Corrosivo', 0, 'Mais de 6 h sem comer: perde 1 PS, e mais 1 por hora depois disso.'],
      ['CCCCC', 'Apetite Vacilante', 0, 'Um dia inteiro sem comer: perde todos os PD e fica Suscetível.'],
      ['CCCCCC', 'Ânsia Terrível', 0, 'Duas cenas sem comer: a fome assume e tudo vira Resolução, perdendo 1 PD por Nível de Assimilação.']
    ]],
    ['Assimilação Secretora', '4', 146, [
      ['C', 'Mal Odor', 0, 'Perde 1 Sucesso em Expressão em lugares fechados ou abafados.'],
      ['CC', 'Inchaço Debilitante', 0, 'Perde 1 Sucesso em Manufaturas ou com armas de fogo.'],
      ['CCC', 'Escorregadio', 0, 'Perde 1 Sucesso em Atletismo em superfícies instáveis ou escorregadias.'],
      ['CCCC', 'Fragilidade Térmica', 0, 'Penalidades por calor ou frio extremos são dobradas.'],
      ['CCCCC', 'Inflamável', 0, 'Contato com fogo causa 1 de dano por PA restante e zera esses pontos.'],
      ['CCCCCC', 'Bufotoxina', 0, 'Toque causa 1d10 de dano; quem dorme no mesmo cômodo precisa de 2 Sucessos em Resolução + Medicina ou perde um nível de Saúde.']
    ]],
    ['Assimilação Calcificante', '5', 147, [
      ['C', 'Endurecido', 0, 'Perde 1 Adaptação em Furtividade ou Atletismo que exijam leveza ou equilíbrio.'],
      ['CC', 'Descoordenado', 0, 'Perde 1 Sucesso por movimento extra em Ações com vários movimentos seguidos.'],
      ['CCC', 'Hesitante', 0, 'Em Fuga, metade dos Sucessos mantidos é cancelada.'],
      ['CCCC', 'Travado', 0, 'Cada Pressão mantida em Potência ou Reação no Conflito aumenta os Sucessos pedidos para Fugir.'],
      ['CCCCC', 'Combalido', 0, 'Em testes físicos, rola d6 no lugar dos d10.'],
      ['CCCCCC', 'Condrocalcinose', 0, 'Leva 3 Pressões extras em todos os testes físicos.']
    ]],
    ['Assimilação Fotossensível', '6', 148, [
      ['C', 'Visão Sensível', 0, 'Perde 1 Adaptação em Percepção sob luz intensa.'],
      ['CC', 'Pele de Vampiro', 0, 'Mais de 30 min sob sol direto: perde 1 PD e 1 PS.'],
      ['CCC', 'Enxaqueca', 0, 'Uma cena inteira em lugar iluminado impede recuperar PD na próxima Recuperação.'],
      ['CCCC', 'Visão Sensível', 0, 'Ao passar do escuro para o claro ou o contrário, perde 2 Sucessos nas primeiras rodadas.'],
      ['CCCCC', 'Visão Curta', 0, 'Perde 1 Sucesso em todos os ataques à distância.'],
      ['CCCCCC', 'Visão Noturna', 0, 'Só enxerga no escuro total; qualquer luz força testes com Percepção e tira 2 Sucessos.']
    ]],
    ['Assimilação Litodérmica', '7', 148, [
      ['C', 'Afasta Animais', 0, 'Perde 1 Sucesso em interações com animais.'],
      ['CC', 'Ossos Frágeis', 0, 'Dano de impacto contra ele aumenta 1.'],
      ['CCC', 'Eletrossensível', 0, 'Dano elétrico é dobrado; dano por calor ou queimadura também tira 1 PD.'],
      ['CCCC', 'Carapaça Disforme', 0, 'Não usa armaduras nem roupas rígidas; sem cama macia, a próxima Recuperação falha.'],
      ['CCCCC', 'Muco Oxidante', 0, 'Enferruja o metal em contato por uma cena (perde 1 nível de Qualidade); com PA gasto, cada Pressão estraga o equipamento.'],
      ['CCCCCC', 'Fígado Estragado', 0, 'Precisa de sangria semanal ou pega cirrose e perde um nível de Saúde por semana até um transplante.']
    ]],
    ['Assimilação Entorpecida', '8', 149, [
      ['C', 'Agorafobia', 0, 'Perde 1 Sucesso em Percepção em lugares abertos ou amplos.'],
      ['CC', 'Sensibilidade Auditiva', 0, 'Barulhos intensos tiram 1 PD.'],
      ['CCC', 'Sentidos Sobrecarregados', 0, 'Vários estímulos fortes ao mesmo tempo: perde 1 Sucesso em todas as Ações.'],
      ['CCCC', 'Desorientação Aguda', 0, 'Leva 1 Pressão extra em testes com Percepção ou Reação.'],
      ['CCCCC', 'Devaneios', 0, 'Uma vez por sessão, o Assimilador cria uma alucinação que tira 2 Sucessos de um teste.'],
      ['CCCCCC', 'Dessensibilização Aguda', 0, 'Percepção vai a zero e não pode ser recomprada; testes com ela só valem com outra Aptidão dando dados.']
    ]],
    ['Assimilação Aberrante', '9', 150, [
      ['C', 'Anomorfia', 0, 'Perde 1 ponto num Instinto à escolha que tenha 2 ou mais.'],
      ['CC', 'Pernas Disformes', 0, 'Em cada Conflito, o primeiro Sucesso investido em Fuga é perdido.'],
      ['CCC', 'Hipersensibilidade', 0, 'Ser tocado com força ou sofrer dano tira 1 PD.'],
      ['CCCC', 'Recuperação Debilitada', 0, 'Recuperações restauram só metade dos PS e PD.'],
      ['CCCCC', 'Descoordenação', 0, 'Com 2 Sucessos ou mais num teste, um deles vira Pressão.'],
      ['CCCCCC', 'Aberração', 0, 'O corpo e a voz viram uma aberração irreconhecível, a critério do Assimilador.']
    ]],
    ['Assimilação Hipersensível', '10', 150, [
      ['C', 'Vulnerabilidade a Dor', 0, 'Qualquer dano físico tira 1 Sucesso do próximo teste com Potência, Reação ou Resolução.'],
      ['CC', 'Vulnerabilidade Emocional', 0, 'Críticas ou provocações tiram 1 Adaptação de todos os testes até o fim da cena.'],
      ['CCC', 'Dor Degradante', 0, 'Dano corpo a corpo ou de queda tira 1 PD.'],
      ['CCCC', 'Sensibilidade Radical', 0, 'Em cenas com barulho, temperatura ou luz incômodos, perde 2 Sucessos em Conhecimentos ou Expressão.'],
      ['CCCCC', 'Recuperação Sensível', 0, 'Recuperações rendem metade fora de um lugar calmo, escuro e ameno.'],
      ['CCCCCC', 'Sensibilidade Extrema', 0, 'Três ou mais estímulos juntos tiram 1 PS e 1 PD e limitam a 1 dado mantido até o fim da cena.']
    ]],
    ['Assimilação Mioclônica', 'J', 151, [
      ['C', 'Espasmos Involuntários', 0, 'Com qualquer Pressão na rolagem, o Assimilador pode narrar um espasmo.'],
      ['CC', 'Aflição Grave', 0, 'No Conflito, perde 1 Sucesso em Ações de controle corporal (recarregar, furtividade, armadilhas).'],
      ['CCC', 'Movimentos Involuntários', 0, 'A cada cena um membro sorteado tem espasmos: 1 Pressão nas ações que dependem dele.'],
      ['CCCC', 'Barulhos Involuntários', 0, 'Em silêncio, faz barulhos involuntários que anulam surpresa, camuflagem ou emboscada.'],
      ['CCCCC', 'Agitação Constante', 0, 'Não fica parado mais de 1 min: perde 1 PD por minuto de espera.'],
      ['CCCCCC', 'Debilidade Extrema', 0, 'Em testes físicos, perde 1 Sucesso, leva 1 Pressão extra e descarta o dado com mais Sucessos.']
    ]],
    ['Assimilação Disfásica', 'Q', 152, [
      ['C', 'Desvio de Fala', 0, 'Com Pressão em ação de fala, o Assimilador pode narrar um erro de fala.'],
      ['CC', 'Fala Debilitada', 0, 'Perde 1 Sucesso em Expressão ou Influência ao montar frases complexas.'],
      ['CCC', 'Memória Debilitada', 0, 'Recados com mais de uma frase chegam truncados, como o Assimilador decidir.'],
      ['CCCC', 'Fala Simplificada', 0, 'Nomes, números e termos técnicos saem errados: perde 2 Sucessos em Conhecimentos falados.'],
      ['CCCCC', 'Letra Ilegível', 0, 'A escrita fica ilegível, a menos que entregue em pessoa com 2 Sucessos em Influência ou Expressão.'],
      ['CCCCCC', 'Fala Incompreensível', 0, 'Sob tensão, não consegue falar: usa mímica ou desenhos, ou leva 2 Pressões extras.']
    ]],
    ['Assimilação Terminal', 'K', 153, [
      ['C', 'Pressão Estendida', 0, 'Penalidades por Pressão duram uma cena a mais.'],
      ['CC', 'Recuperação Sofrida', 0, 'Sofre 1 de dano antes de cada Regeneração de Saúde.'],
      ['CCC', 'Pressão por Fracasso', 0, 'Ao falhar num teste, leva 1 Pressão no próximo; acumula enquanto falhar.'],
      ['CCCC', 'Aptidões Arruinadas', 0, 'A cada cena o Assimilador sorteia uma Aptidão que conta como zero até o fim da cena.'],
      ['CCCCC', 'Determinação Hesitante', 0, 'Ao gastar PD para manter dados, o Assimilador descarta 1 Sucesso ou 1 Adaptação.'],
      ['CCCCCC', 'Inaptidão Extrema', 0, 'Leva 2 Pressões em todos os testes e perde 1 ponto de uma Aptidão enquanto a mutação durar.']
    ]]
  ],
  '♣': [
    ['Assimilação do Bosque', 'A', 154, [
      ['BA', 'Embaúba', 0, 'Parado em contato com planta viva ou solo úmido, regenera 1 PS por hora, mas sofre dano dobrado nesse tempo.'],
      ['AC', 'Eucalyptus', 0, 'Em Debilitação ou Incapacitação, 6 h imóvel em solo fértil permitem Recuperação como em Ferimentos.'],
      ['BC', 'Araucária', 0, 'Mais de 24 h sem contato com vegetação: perde 1 Sucesso em Sobrevivência.']
    ]],
    ['Assimilação da Campina', '2', 154, [
      ['BA', 'Alecrim', 0, 'Com 1 h de sol, gasta 1 PD para dispensar comida e água por 24 h.'],
      ['AC', 'Cágado', 0, 'Ao sol, recupera 1 PS por cena; sofre 1d10 a mais de dano de calor ou luz intensa.'],
      ['BC', 'Maria-da-campina', 0, 'Cada dia sem sol tira 1 Sucesso dos testes de Resolução até se expor.']
    ]],
    ['Assimilação do Cerrado', '3', 157, [
      ['BA', 'Tatu-canastra', 0, 'Sob sol forte ou clima seco, sofre 1 de dano a menos de ataques físicos.'],
      ['AC', 'Mandacaru', 0, 'Ao levar 2 ou mais de dano num golpe, a carapaça fere o atacante em 1, mas perde 1 Sucesso em Reação até o fim da cena.'],
      ['BC', 'Lobo-guará', 0, 'Molhado por muito tempo: perde 1 Sucesso em Potência ou Furtividade até secar.']
    ]],
    ['Assimilação da Colina', '4', 157, [
      ['BA', 'Caxinguelê', 0, 'Ignora penalidades de terreno inclinado ou irregular, soma 1 Sucesso ao investir Sucesso em Fuga e não é derrubado sem dano.'],
      ['AC', 'Porco-do-mato', 0, 'Soma 1 Sucesso em Atletismo para correr, saltar ou escalar; leva 1 Pressão em Furtividade.'],
      ['BC', 'Jabuti-piranga', 0, 'Em lugares planos demais, perde 1 Sucesso em Reação até se adaptar por uma cena.']
    ]],
    ['Assimilação Desértica', '5', 157, [
      ['BA', 'Suculenta', 0, 'Fica até 5 dias sem água sem penalidade.'],
      ['AC', 'Diabo-espinhoso', 0, 'Quem o ataca corpo a corpo sofre 1 de dano (ou soma 1 Sucesso ao Neutralizar); cada Pressão mantida na cena fere um aliado próximo.'],
      ['BC', 'Esquilo Terrestre', 0, 'Precisa dormir numa toca ou perde 1 PD.']
    ]],
    ['Assimilação Florestal', '6', 158, [
      ['BA', 'Morcego-narigudo', 0, 'Ignora penalidades de penumbra natural (não de escuridão total).'],
      ['AC', 'Sucuri', 0, 'Soma 1 Adaptação em Furtividade na mata fechada; leva 1 Pressão em Expressão (voz abafada).'],
      ['BC', 'Rato-do-mato', 0, 'Saindo da sombra para muita luz, perde 1 Sucesso em Percepção por uma cena.']
    ]],
    ['Assimilação do Manguezal', '7', 158, [
      ['BA', 'Mangue-vermelho', 0, 'Bebe água salobra ou salgada sem problema.'],
      ['AC', 'Caramujo-do-mangue', 0, 'Fica até 10 min submerso em áreas alagadas; sofre 1 de dano a mais de ataques físicos.'],
      ['BC', 'Sururu', 0, 'Mais de 6 h em lugar seco: perde 1 Sucesso em Reação até se reidratar.']
    ]],
    ['Assimilação Marinha', '8', 158, [
      ['BA', 'Toninha', 0, 'Nada duas vezes mais rápido, sem testar Atletismo (salvo em tempestade), e dobra os Sucessos de Fuga nadando.'],
      ['AC', 'Biguá', 0, 'Soma 1 Sucesso em Atletismo na água ou na areia fofa; leva 1 Pressão em Manufaturas.'],
      ['BC', 'Tartaruga-aruanã', 0, 'Correndo ou saltando em piso duro, leva 1 Pressão em Potência.']
    ]],
    ['Assimilação da Montanha', '9', 161, [
      ['BA', 'Urubu-Rei', 0, 'Sem penalidade por altitude ou ar rarefeito; aguenta esforço moderado por mais tempo.'],
      ['AC', 'Calango-bandeira', 0, 'Prende o fôlego por até 10 min; em clima quente e seco perde 1 Adaptação em Influência ou Expressão.'],
      ['BC', 'Tucanuçu', 0, 'Mais de 1 h em lugar abafado ou úmido: Sagacidade cai 1.']
    ]],
    ['Assimilação do Pântano', '10', 161, [
      ['BA', 'Guaiamu', 0, 'Ignora penalidades em terreno encharcado e atravessa até 2 m de água ou lama sem teste.'],
      ['AC', 'Garça-azul', 0, 'Soma 1 Sucesso em Furtividade sobre lama ou folhas molhadas; leva 1 Pressão em Reação em lugares fechados.'],
      ['BC', 'Sapo-cururu', 0, 'Ao cair ou ser derrubado, testa Potência ou sofre 1 de dano a mais de todo ataque até o fim da cena.']
    ]],
    ['Assimilação da Caatinga', 'J', 161, [
      ['BA', 'Rola-bosta', 0, 'Dano cortante ou perfurante de fontes naturais cai 1 (não armas de fogo).'],
      ['AC', 'Asa-branca', 0, 'Aguenta sol extremo por até 2 cenas sem abrigo nem água; Influência cai 1.'],
      ['BC', 'Teiú', 0, 'Em lugar úmido ou abafado, depois de 2 h perde 1 Sucesso em Reação.']
    ]],
    ['Assimilação Subterrânea', 'Q', 162, [
      ['BA', 'Tatu-canastra', 0, 'Com mãos ou pés no chão, sente movimento a até 10 m, mesmo no escuro (só intensidade e distância).'],
      ['AC', 'Coruja-buraqueira', 0, 'Soma 1 Sucesso em Percepção para sons abafados e ecos; leva 1 Pressão em Reação contra barulhos súbitos.'],
      ['BC', 'Morcego-de-cauda-livre', 0, 'Muitos sons sobrepostos: Sagacidade cai 1 até se isolar.']
    ]],
    ['Assimilação da Tundra', 'K', 162, [
      ['BA', 'Líquen-de-mapa', 0, 'Sem penalidade por frio ou neve, mesmo abaixo de –20 °C; dorme ao relento sem risco.'],
      ['AC', 'Marmota-alpina', 0, 'Entra em torpor por até 12 h e não morre sangrando nele; ao sair, Potência cai 1 até descansar.'],
      ['BC', 'Husky siberiano', 0, 'Pelos grossos: em lugares quentes leva 1 Pressão em Atletismo.']
    ]]
  ]
}

const NOMES_SIMBOLO = { A: ['Sucesso', 'Sucessos'], B: ['Adaptação', 'Adaptações'], C: ['Pressão', 'Pressões'] }

// "BBA" -> "2 Adaptações + 1 Sucesso"
export const descreverCusto = (custo) =>
  [...new Set(custo)].map((l) => {
    const n = custo.split(l).length - 1
    return `${n} ${NOMES_SIMBOLO[l][n > 1 ? 1 : 0]}`
  }).join(' + ')

// cada mutação escolhida vira uma linha no texto do naipe: "Assimilação Sensitiva — Consciência (2 Sucessos)"
export const linhaMutacao = (aspecto, nome, custo) => `${aspecto} — ${nome} (${descreverCusto(custo)})`

// As linhas do texto de um naipe, com os dados da mutação quando a linha é uma do livro
export function mutacoesDe(naipe, texto) {
  const todas = (ASSIMILACOES[naipe] ?? []).flatMap(([aspecto, carta, pag, muts]) =>
    muts.map(([custo, nome, req, resumo]) => ({ aspecto, carta, pag, custo, nome, req, resumo }))
  )
  return (texto ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((linha) => ({ linha, ...todas.find((m) => linhaMutacao(m.aspecto, m.nome, m.custo) === linha) }))
}

// Assimilações Inoportunas (♠) com as suas Pressões. Linhas escritas à mão contam o "N Pressões" que tiverem.
// f.anuladas guarda, por linha, quantas Pressões a Clareza de Propósito já anulou (pág. 62).
export function inoportunas(f) {
  return mutacoesDe('♠', f.assimilacoes[2]).map((m) => {
    const total = m.custo ? m.custo.split('C').length - 1 : +(m.linha.match(/(\d+)\s*Press/i)?.[1] ?? 0)
    const anuladas = f.anuladas?.[m.linha] ?? 0
    return { ...m, total, anuladas, restantes: Math.max(0, total - anuladas) }
  })
}

// Pressões que contam para os 10 que fazem o Infectado se perder (pág. 124).
// pressoesAnuladas: número de versões antigas, quando a anulação não dizia de qual mutação.
export const pressoesInoportunas = (f) =>
  Math.max(0, inoportunas(f).reduce((soma, m) => soma + m.restantes, 0) - (f.pressoesAnuladas || 0))

// Chegar a 10, somando as Pressões do teste em andamento, perde o Infectado para sempre: ele passa ao Assimilador (pág. 124)
export const totalPressoes = (f) => f.perdeu || pressoesInoportunas(f) + (f.mutacao?.pontos.C ?? 0)
export const perdido = (f) => totalPressoes(f) >= 10
// a cena acabou sem Clareza de Propósito: guarda o total, para a perda não sumir com os pontos do teste
export const confirmarPerda = (f) => (f.perdeu = totalPressoes(f))

// Clareza de Propósito: anula 1 Pressão da mutação escolhida; sem Pressões, ela sai da ficha
export function anularPressao(f, linha) {
  const m = inoportunas(f).find((x) => x.linha === linha)
  if (!m?.restantes) return
  f.anuladas = { ...f.anuladas, [linha]: m.anuladas + 1 }
  if (m.restantes > 1) return
  f.assimilacoes[2] = f.assimilacoes[2]
    .split('\n')
    .filter((l) => l.trim() !== linha)
    .join('\n')
  delete f.anuladas[linha]
}

// desgaste = Pressões que o Assimilador já investiu para baixar a Qualidade (pág. 95)
export const novoItem = (nome = '', campos = {}) => ({
  id: Math.random().toString(36).slice(2), nome, qualidade: 3, escassez: 2, desgaste: 0, onde: 'mochila', espacos: 1, nota: '', ...campos
})
export const espacosUsados = (f, onde) => somar(f.itens.filter((x) => x.onde === onde).map((x) => x.espacos))

export const capacidade = (f, onde) =>
  LUGARES.find(([k]) => k === onde)[2] + (onde === 'mochila' ? somar(f.itens.map((x) => (x.qualidade ? x.extra : 0))) : 0)

export const pressoesParaCair = (item) => Math.max(1, item.qualidade + (item.resistencia ?? 0))
// a Qualidade cai quando as Pressões investidas chegam ao nível dela: 3 no Padrão, 1 no Defeituoso
export function desgastar(item) {
  if (!item.qualidade) return
  if (++item.desgaste < pressoesParaCair(item)) return
  mudarQualidade(item, item.qualidade - 1)
}

// maior = Qualidade mais alta que o item já teve: abaixo dela é reparo, acima é melhoria. Todo item já foi ao menos Padrão
const maiorQualidade = (item) => Math.max(item.maior ?? 3, item.qualidade)
export function mudarQualidade(item, nivel) {
  item.maior = maiorQualidade(item)
  item.qualidade = nivel
  item.desgaste = 0
}

// Efeitos com vezes contadas (págs. 95 e 98): [período, vezes, dá para usar outra vez perdendo 1 nível de Qualidade].
// O item tem o efeito se a Observação traz "Letal:" etc., como nos Artefatos do livro e nos criados pelo Assimilador
const LIMITADOS = { Letal: ['dia', 1, true], Eficiente: ['dia', 1, true], Protetivo: ['cena', 1, true], Armadura: ['cena', 3, false] }
// 'Qualidade' = o Sucesso a mais dos itens acima do Padrão, por sessão. gastos = { efeito: vezes usadas no período }
export function efeitosContados(item) {
  if (!item.qualidade) return []
  const lista = Object.entries(LIMITADOS).filter(([n]) => new RegExp(`(^|\\s)${n}:`).test(item.nota))
  if (item.qualidade > 3) lista.push(['Qualidade', ['sessão', item.qualidade - 3, false]])
  return lista.map(([nome, [periodo, vezes, extra]]) => {
    const usou = item.gastos?.[nome] ?? 0
    // baixa a Qualidade: a vez extra e, na Armadura, a terceira da cena
    const custa = (n) => (extra && n > vezes) || (nome === 'Armadura' && n === vezes)
    return {
      nome, periodo, vezes, usou,
      pode: usou < vezes + (extra ? 1 : 0),
      custa: custa(usou + 1),
      volta: usou > 0 && !custa(usou) // engano: só devolve o que não mexeu na Qualidade
    }
  })
}
export function usarEfeito(item, nome) {
  const e = efeitosContados(item).find((x) => x.nome === nome)
  if (!e?.pode) return
  item.gastos = { ...item.gastos, [nome]: e.usou + 1 }
  if (e.custa) mudarQualidade(item, item.qualidade - 1)
}
function liberarEfeitos(f, ...periodos) {
  for (const item of f.itens) {
    if (item.gastos) item.gastos = Object.fromEntries(Object.entries(item.gastos).filter(([n]) => !periodos.includes(LIMITADOS[n]?.[0] ?? 'sessão')))
  }
}

// o que dá para fazer num teste com Manufaturas (pág. 95): recuperar um nível perdido custa AA; passar do que já teve, AABB.
// Tirar só o desgaste não está no livro: segue o custo de recuperar. nivel = a Qualidade se der certo; mudar zera o desgaste
export function oficina(item) {
  const q = item.qualidade
  if (q < maiorQualidade(item)) return [{ nome: 'Recuperar', custo: '2 Sucessos', nivel: q + 1 }]
  const obras = []
  if (item.desgaste) obras.push({ nome: 'Tirar o desgaste', custo: '2 Sucessos', nivel: q })
  if (q < 6) obras.push({ nome: 'Melhorar', custo: '2 Sucessos e 2 Adaptações', nivel: q + 1 })
  return obras
}

// os itens do pacote levam 'pacote' no id: trocar o pacote troca só eles, e fica o que já foi renomeado, melhorado ou gasto
const doPacote = (nome) => PACOTES[nome].map(([item, escassez], n) => novoItem(item, { id: 'pacote' + n, escassez }))
const CAMPOS_DO_ITEM = ['nome', 'qualidade', 'escassez', 'desgaste', 'espacos', 'nota', 'usos'] // sem o lugar: só mudar de lugar não conta
export function escolherPacote(f, nome) {
  const antigos = PACOTES[f.pacote] ? doPacote(f.pacote) : []
  const intacto = (x) => antigos.some((a) => a.id === x.id && CAMPOS_DO_ITEM.every((k) => (a[k] ?? null) === (x[k] ?? null)))
  const ficam = f.itens.filter((x) => !intacto(x)).map((x) => (x.id.startsWith('pacote') ? { ...x, id: novoItem().id } : x))
  f.pacote = nome
  f.itens = [...(nome ? doPacote(nome) : []), ...ficam]
  f.notas = f.notas.replace(/^Equipamento inicial \(Pacote .*$\n?/m, '') // versões antigas punham o pacote nas Anotações
}

const valores = (nomes, v) => Object.fromEntries(nomes.map((n) => [n, v]))
const somar = (lista) => lista.reduce((a, b) => a + (b || 0), 0)

// Ficha em branco com os campos da Assimilacao_Ficha-Editavel-PC.pdf e os valores iniciais do livro
export const novaFicha = () => ({
  id: Date.now().toString(36),
  criacao: true, // regras de criação (máx. 2 nas Aptidões) até o 1º Salvar
  escrita: true, // criação: 1º a história (tela de escrita), depois Instintos e Aptidões no painel
  nova: true, // ainda não salva: sair sem salvar descarta a ficha
  foto: '', // retrato em data URL (JPEG reduzido para caber no localStorage)
  nome: '',
  evento: '',
  ocupacao: '',
  geracao: '',
  proposito1: '', // os dois Propósitos Pessoais
  proposito2: '',
  propositoColetivo: '', // os dois Propósitos Coletivos, escolhidos entre os que a mesa sugeriu (pág. 79)
  propositoColetivo2: '',
  coletivoInerte: false, // sem adesão de outro jogador: não dá Clareza de Propósito (pág. 61)
  coletivoInerte2: false,
  instintos: valores(INSTINTOS, 1), // a 1ª caixa de cada Instinto já vem impressa
  conhecimentos: valores(CONHECIMENTOS, 0),
  praticas: valores(PRATICAS, 0),
  dano: [0, 0, 0, 0, 0, 0], // pontos perdidos em cada nível, de Saudável (6) a Incapacitação (1)
  tratamento: 0, // categorias que o tratamento médico muda no Tempo de Recuperação (pág. 52)
  origensUsadas: [], // 'evento' e 'ocupacao': uma vez cada por sessão (pág. 63)
  ass: 1, // Nível de Assimilação; o de Determinação é sempre 10 - ass
  det: 9, // Pontos de Determinação disponíveis
  assPontos: 1, // Pontos de Assimilação disponíveis
  assimilar: 'inicial', // Teste de Assimilação pendente: 'inicial' (começa com Assimilação, pág. 81), true ao descer ou false
  caracteristicas: Array.from({ length: 6 }, () => ({ nome: '', desc: '' })),
  assimilacoes: ['', '', '', ''],
  itens: [], // equipamentos (novoItem)
  pacote: '',
  notas: '',
  perdeu: 0, // Pressões com que se perdeu para a Assimilação, depois de confirmado
  xpJogo: 0 // Experiência ganha nas sessões, somada aos 7 da criação
})

// o 1º Salvar encerra a criação: Aptidões passam a subir com Experiência, e os Instintos de agora
// viram a base para cobrar os aumentos depois da mutação
export function encerrarCriacao(f) {
  f.criacao = false
  f.instintosBase = { ...f.instintos }
}

// Uma mutação em jogo libera os Instintos (pág. 248) até salvar com algum mais alto. Guarda os níveis da hora da liberação:
// assim o gasto é visto mesmo se a página recarregar no meio da edição
export const liberarInstintos = (f) => (f.instintoLiberado = { ...f.instintos })
export function gastarLiberacao(f) {
  if (f.instintoLiberado && INSTINTOS.some((n) => f.instintos[n] > f.instintoLiberado[n])) f.instintoLiberado = false
}

// fichas salvas antes dos dois campos de Propósito Pessoal: o texto antigo vai para o 1º
export function atualizar(f) {
  if ('propositosPessoais' in f) {
    f.proposito1 ??= f.propositosPessoais
    delete f.propositosPessoais
  }
  f.proposito2 ??= ''
  f.propositoColetivo2 ??= ''
  f.foto ??= ''
  if (f.instintoLiberado === true) liberarInstintos(f) // de antes de guardar os níveis
  // o inventário era só 10 quadradinhos: viram os itens do pacote, e o que passar deles, itens sem nome
  if (!f.itens) {
    const itens = PACOTES[f.pacote] ? doPacote(f.pacote) : []
    const marcados = (f.inventario ?? []).filter(Boolean).length
    f.itens = [...itens, ...Array.from({ length: Math.max(0, marcados - itens.length) }, (_, n) => novoItem('', { id: 'antigo' + n }))]
    delete f.inventario
  }
  if (!f.nova && !f.instintosBase) encerrarCriacao(f) // ficha de antes do aviso de salvar: a criação já terminou
  return f
}

// "1+Potência+Resolução" Pontos de Saúde em cada um dos 6 níveis (máx. 11, como na ficha)
export const saudePorNivel = (f) => 1 + f.instintos['Potência'] + f.instintos['Resolução']

// Nível de Saúde atual, de 6 a 1: o primeiro que ainda tem pontos (pág. 66). 0 = perdeu todos
export function nivelSaude(f) {
  const k = f.dano.findIndex((d) => d < saudePorNivel(f))
  return k < 0 ? 0 : 6 - k
}
// Sucessos que a Saúde tira de todo teste (pág. 67)
export const penalidadeSaude = (nivel) => (nivel >= 5 ? 0 : nivel >= 3 ? 1 : 2)

// o que passa de um nível continua no seguinte; dano novo anula o tratamento médico (pág. 52)
export function sofrerDano(f, n) {
  const max = saudePorNivel(f)
  if (n > 0) f.tratamento = 0
  for (let k = 0; k < 6 && n > 0; k++) {
    const cabe = Math.min(n, Math.max(0, max - f.dano[k]))
    f.dano[k] += cabe
    n -= cabe
  }
}
function regenerar(f, n) {
  const max = saudePorNivel(f)
  for (let k = 5; k >= 0 && n > 0; k--) {
    const ferida = Math.min(f.dano[k], max) // Potência ou Resolução podem ter baixado
    const cura = Math.min(n, ferida)
    f.dano[k] = ferida - cura
    n -= cura
  }
  if (f.dano.every((d) => !d)) f.tratamento = 0
}

// Tempo de Recuperação (págs. 52 e 67): 'repouso', 'semana' ou null (não se recupera sem tratamento)
export function tempoRecuperacao(f) {
  const nivel = nivelSaude(f)
  const n = nivel && nivel + (f.tratamento ?? 0)
  return n >= 5 ? 'repouso' : n >= 3 ? 'semana' : null
}
export function fimDeCena(f) {
  f.assPontos = f.ass ?? 0 // pág. 60
  liberarEfeitos(f, 'cena')
}
export function novaSessao(f) {
  f.origensUsadas = []
  f.reparou = false
  liberarEfeitos(f, 'sessão')
}
// Repouso completo (págs. 60 e 67): 1 + Resolução de Determinação e, se já for o tempo, 1 + Potência de Saúde.
// Uma semana vale 7 repousos, mais a Recuperação semanal
export function descansar(f, semana = false) {
  const tempo = tempoRecuperacao(f)
  const dias = semana ? 7 : 1
  const cura = 1 + f.instintos['Potência']
  if (tempo === 'repouso') regenerar(f, dias * cura)
  else if (tempo === 'semana' && semana) regenerar(f, cura)
  f.det = limitar((f.det ?? 0) + dias * (1 + f.instintos['Resolução']), 10 - (f.ass ?? 0))
  fimDeCena(f)
  liberarEfeitos(f, 'dia')
}

// Símbolos dos dados mantidos, já sem os Sucessos da penalidade e as Adaptações gastas para ignorá-la
export function contarMantidos(dados, mantidos, { penalidade = 0, adaptou = 0 } = {}) {
  const t = contarSimbolos(mantidos.map((i) => dados[i]?.simbolos ?? '').join(''))
  return { A: Math.max(0, t.A - penalidade), B: Math.max(0, t.B - adaptou), C: t.C }
}

// Dados (Livro Base, págs. 24 e 43): cada ponto de Instinto rola um d6, cada ponto de Conhecimento ou
// Prática um d10. Faces pela Tabela de Conversão: A = Sucesso, B = Adaptação, C = Pressão, '' = vazia.
export const FACES = ['', '', 'C', 'C', 'BC', 'A', 'AA', 'AB', 'ABC', 'AAC', 'ABBC', 'CC']
export const LADOS = { d6: 6, d10: 10, d12: 12 }

const dados = (n, dado, sorteio) =>
  Array.from({ length: n }, () => {
    const face = 1 + Math.floor(sorteio() * LADOS[dado])
    return { dado, face, simbolos: FACES[face - 1] }
  })

export const rolar = (d6, d10, sorteio = Math.random) => [...dados(d6, 'd6', sorteio), ...dados(d10, 'd10', sorteio)]

// Conflitos e Ameaças rolam qualquer mistura de d6, d10 e d12 (pág. 206)
export const rolarConflito = (d6, d10, d12, sorteio = Math.random) =>
  [...dados(d6, 'd6', sorteio), ...dados(d10, 'd10', sorteio), ...dados(d12, 'd12', sorteio)]

// Rolagem assimilada: gasta 1 Ponto de Assimilação e soma dois Instintos (podem ser o mesmo), em d12
export const rolarAssimilada = (n, sorteio = Math.random) => dados(n, 'd12', sorteio)

// Teste de Assimilação (pág. 124): 1d10 + 1d12 por Nível de Assimilação, o novo incluso.
// Cada Sucesso puxa uma carta ♥, cada Adaptação uma ♦ e cada Pressão uma ♠.
export const rolarTesteAssimilacao = (nivel, sorteio = Math.random) => [...dados(1, 'd10', sorteio), ...dados(nivel, 'd12', sorteio)]

// Processo de mutação (pág. 124), guardado em f.mutacao até concluir:
// { pontos: {A,B,C} ainda por gastar, cartas: null (antes do repouso) ou [[naipe, aspecto]],
//   feitas: [{ naipe, linha, custo }] }
const contarSimbolos = (texto) => ({ A: 0, B: 0, C: 0, ...Object.fromEntries(['A', 'B', 'C'].map((l) => [l, texto.split(l).length - 1])) })
const indiceNaipe = (naipe) => NAIPES.findIndex(([n]) => n === naipe)
const linhasDe = (texto) => (texto ?? '').split('\n').map((l) => l.trim()).filter(Boolean)

// Até concluir o processo (teste, cartas e mutações) não se gasta Determinação (págs. 59 e 81)
export const assimilando = (f) => !!((f.assimilar && f.ass) || f.mutacao)

export function guardarTeste(f, resultado) {
  const pontos = contarSimbolos(resultado.map((d) => d.simbolos).join(''))
  f.assimilar = false
  f.mutacao = pontos.A + pontos.B + pontos.C ? { pontos, cartas: null, feitas: [] } : null
}

// uma carta por símbolo: Sucesso ♥, Adaptação ♦, Pressão ♠; sem repetir (o baralho tem 13 de cada)
export function puxarCartas(f, sorteio = Math.random) {
  const { pontos } = f.mutacao
  f.mutacao.cartas = [['♥', pontos.A], ['♦', pontos.B], ['♠', pontos.C]].flatMap(([naipe, n]) => {
    const baralho = ASSIMILACOES[naipe].map(([aspecto]) => aspecto)
    return Array.from({ length: Math.min(n, baralho.length) }, () => [naipe, baralho.splice(Math.floor(sorteio() * baralho.length), 1)[0]])
  })
}

// As cartas puxadas com as mutações de cada uma; impede = por que não dá para adquirir ('' = dá)
export function cartasPuxadas(f) {
  const { cartas, pontos } = f.mutacao ?? {}
  return (cartas ?? []).map(([naipe, aspecto]) => {
    const [, carta, pag, muts] = ASSIMILACOES[naipe].find(([a]) => a === aspecto)
    const tem = linhasDe(f.assimilacoes[indiceNaipe(naipe)])
    const mutacoes = muts.map(([custo, nome, req, resumo]) => {
      const linha = linhaMutacao(aspecto, nome, custo)
      const precisa = contarSimbolos(custo)
      const impede = tem.includes(linha)
        ? 'já tem'
        : req > (f.ass ?? 0)
          ? `exige Assimilação ${req}+`
          : ['A', 'B', 'C'].some((l) => precisa[l] > pontos[l])
            ? 'faltam pontos'
            : ''
      return { custo, nome, req, resumo, linha, impede }
    })
    return { naipe, aspecto, carta, pag, mutacoes }
  })
}

export function adquirirMutacao(f, naipe, linha) {
  const m = cartasPuxadas(f).filter((c) => c.naipe === naipe).flatMap((c) => c.mutacoes).find((x) => x.linha === linha)
  if (!m || m.impede) return
  const n = indiceNaipe(naipe)
  f.assimilacoes[n] = [f.assimilacoes[n]?.trim(), linha].filter(Boolean).join('\n')
  for (const l of m.custo) f.mutacao.pontos[l]--
  f.mutacao.feitas.push({ naipe, linha, custo: m.custo })
}

export function desfazerMutacao(f, i) {
  const [m] = f.mutacao.feitas.splice(i, 1)
  const n = indiceNaipe(m.naipe)
  f.assimilacoes[n] = linhasDe(f.assimilacoes[n]).filter((l) => l !== m.linha).join('\n')
  for (const l of m.custo) f.mutacao.pontos[l]++
}

// Clareza de Propósito antes do repouso: anula todas as Pressões do teste (pág. 124)
export function anularPressoesTeste(f) {
  const { pontos } = f.mutacao
  pontos.C = 0
  if (!pontos.A && !pontos.B) f.mutacao = null
}

// Cabo de Guerra: 10 espaços, os do Nível de Determinação à esquerda e os do de Assimilação à direita.
// Cada espaço é um ponto, disponível ou já gasto.
export function marcador(i, f) {
  if (i <= 10 - f.ass) return i <= f.det ? 'det' : 'det gasto'
  return 11 - i <= (f.assPontos ?? f.ass) ? 'ass' : 'ass gasto'
}

// Durante o processo de Assimilação não se gasta Determinação (pág. 59); livre = correção à mão, no Editar
export function usarPonto(f, i, livre = false) {
  if (i <= 10 - f.ass) {
    const det = clicar(f.det, i)
    if (livre || !assimilando(f) || det > f.det) f.det = det
  } else f.assPontos = clicar(f.assPontos ?? f.ass, 11 - i)
}

// Rolagem assimilada: 1 Ponto de Assimilação ou, sem nenhum, 2 de Determinação (pág. 59).
// custoAssimilada diz o que será gasto (null = não dá); devolverAssimilada desfaz ao cancelar.
export function custoAssimilada(f) {
  if ((f.assPontos ?? f.ass) >= 1) return 'ass'
  return !assimilando(f) && f.det >= 2 ? 'det' : null
}
export function pagarAssimilada(f) {
  const pago = custoAssimilada(f)
  if (pago === 'ass') f.assPontos = (f.assPontos ?? f.ass) - 1
  if (pago === 'det') f.det -= 2
  return pago
}
export function devolverAssimilada(f, pago) {
  if (pago === 'ass') f.assPontos = limitar((f.assPontos ?? f.ass) + 1, f.ass)
  if (pago === 'det') f.det = limitar(f.det + 2, 10 - f.ass)
}

// Ganhar Nível de Assimilação: o novo Nível de Determinação começa completo e o
// Ponto de Assimilação novo já pode ser usado (Livro Base, págs. 59 e 81).
export function mudarAssimilacao(f, v) {
  const novo = limitar(v, 10)
  if (novo != null) {
    const delta = novo - (f.ass ?? 0)
    f.det = delta > 0 ? 10 - novo : limitar(f.det, 10 - novo)
    f.assPontos = limitar((f.assPontos ?? f.ass ?? 0) + delta, novo)
  }
  f.ass = novo
}

// Clareza de Propósito (pág. 62), primeira opção: sobe um Nível de Determinação (máx. 10) e enche os pontos.
// A outra opção é anular 1 Pressão de uma Assimilação Inoportuna (f.pressoesAnuladas).
export function clarezaDeterminacao(f) {
  mudarAssimilacao(f, (f.ass ?? 0) - 1)
  f.det = 10 - f.ass
}

// Determinação e Assimilação são sempre 10 juntas: mexer num muda o outro
export function mudarDeterminacao(f, v) {
  const d = limitar(v, 10)
  if (d != null) mudarAssimilacao(f, 10 - d)
}

// Experiência total: os 7 da criação mais a ganha no jogo
export const xpTotal = (f) => CRIACAO.xp + (f.xpJogo || 0)

// O clique que passaria dos limites do livro não acontece: Instintos com 3 pontos livres (máx. 3)
// e Experiência até o total. Descer sempre é permitido.
// f.livre = NPC em edição livre: o Assimilador monta como quiser, sem os limites de Experiência, requisito e Assimilação
export function podeMarcar(f, chave, nome, nivel) {
  if (f.livre || nivel <= f[chave][nome]) return true
  // Conhecimentos e Práticas param em 2 na criação; mais que isso só depois, com Experiência (pág. 80)
  if (chave !== 'instintos' && f.criacao && nivel > CRIACAO.maxAptidao) return false
  // Instintos depois da criação: só após passar pela mutação (Teste de Assimilação), pág. 248
  if (chave === 'instintos' && !f.criacao && !f.instintoLiberado) return false
  const copia = JSON.parse(JSON.stringify(f)) // structuredClone não aceita o proxy do Svelte
  copia[chave][nome] = nivel
  const r = criacao(copia)
  if (chave === 'instintos' && f.criacao && (r.instintosLivres > CRIACAO.instintosLivres || nivel > CRIACAO.maxInstinto))
    return false
  return r.xp <= xpTotal(f)
}

// clicar no último ponto marcado desmarca ele; qualquer outro marca até ali
export const clicar = (atual, i) => (atual === i ? i - 1 : i)

// campo numérico vazio (null) fica vazio
export const limitar = (v, max) => (v == null ? v : Math.max(0, Math.min(max, v)))

// compara nomes sem acento, pontuação nem "(2 pts)": "Mãos Leves (2pts)" = "Mãos-Leves"
const chave = (nome) => nome.toLowerCase().normalize('NFD').replace(/\(.*?\)|[^a-z]/g, '')

export const buscarCaracteristica = (nome) => CARACTERISTICAS.find(([n]) => chave(n) === chave(nome ?? ''))

// custo em XP: da lista do livro ou do "(2 pts)" escrito no nome; undefined se não souber
export function custo(nome) {
  const pts = nome?.match(/(\d+)\s*pts?\b/i)
  return buscarCaracteristica(nome)?.[1] ?? (pts ? +pts[1] : undefined)
}

const valor = (f, nome) =>
  nome === 'Assimilação' ? f.ass : (f.instintos[nome] ?? f.conhecimentos[nome] ?? f.praticas[nome] ?? 0)

// requisito como no livro: "Influência 2+ e Expressão ou Furtividade 1+"
export const atende = (f, req) =>
  !req ||
  req.split(' e ').every((parte) => {
    const [, nomes, min] = parte.match(/^(.+) (\d)\+$/)
    return nomes.split(' ou ').some((n) => valor(f, n) >= +min)
  })

// Por que a característica k não pode ir no espaço n ('' = pode). xp = Experiência já gasta.
// O que já está no espaço nunca é bloqueado, para não sumir da ficha.
export function bloqueio(f, n, k, xp) {
  const atual = f.caracteristicas[n].nome
  if (buscarCaracteristica(atual)?.[0] === k[0]) return ''
  if (f.caracteristicas.some((c, i) => i !== n && buscarCaracteristica(c.nome)?.[0] === k[0])) return 'já escolhida'
  if (f.livre) return ''
  if (!atende(f, k[2])) return `exige ${k[2]}`
  if (xp - (custo(atual) ?? 0) + k[1] > xpTotal(f)) return 'XP insuficiente'
  return ''
}

// A Experiência que sobra ainda compra algo? Subir Aptidão custa 2× o nível (sempre par), então
// o último ponto de XP às vezes só cabe numa Característica de 1 XP; se nada cabe, a sobra fica.
export function aindaCabe(f) {
  const { xp } = criacao(f)
  const vazios = f.caracteristicas.flatMap((c, n) => (c.nome?.trim() ? [] : [n]))
  if (vazios.some((n) => CARACTERISTICAS.some((k) => !bloqueio(f, n, k, xp)))) return true
  return ['conhecimentos', 'praticas'].some((ch) =>
    Object.keys(f[ch]).some((nome) => podeMarcar(f, ch, nome, (f[ch][nome] || 0) + 1))
  )
}

// Contas e avisos da criação (Livro Base, cap. 2). Só avisa: o Assimilador pode liberar exceções.
export function criacao(f) {
  const instintosLivres = somar(Object.values(f.instintos)) - INSTINTOS.length
  // cada nível comprado em Conhecimentos e Práticas
  const niveis = [...Object.values(f.conhecimentos), ...Object.values(f.praticas)].flatMap((v) =>
    Array.from({ length: v || 0 }, (_, i) => i + 1)
  )
  // os 7 pontos pagam níveis até 2, os mais caros primeiro; o resto custa 2x o nível em XP (pág. 83)
  const pagos = niveis.filter((n) => n <= CRIACAO.maxAptidao).sort((a, b) => b - a).slice(0, CRIACAO.aptidoes)
  const xpAptidoes = 2 * (somar(niveis) - somar(pagos))
  const escolhidas = f.caracteristicas.map((c) => c.nome?.trim()).filter(Boolean)
  const xpCaracteristicas = somar(escolhidas.map(custo))
  // depois da criação, cada nível de Instinto acima do da criação custa 3x o nível (pág. 248)
  const xpInstintos = f.criacao || !f.instintosBase ? 0 : somar(
    INSTINTOS.flatMap((n) =>
      Array.from({ length: Math.max(0, f.instintos[n] - f.instintosBase[n]) }, (_, i) => 3 * (f.instintosBase[n] + i + 1))
    )
  )
  const xp = xpAptidoes + xpCaracteristicas + xpInstintos

  const avisos = []
  if (f.criacao) {
    for (const n of INSTINTOS)
      if (f.instintos[n] > CRIACAO.maxInstinto) avisos.push(`${n} passa de ${CRIACAO.maxInstinto}, o máximo na criação.`)
    if (instintosLivres > CRIACAO.instintosLivres)
      avisos.push(`Instintos usam ${instintosLivres} pontos livres; o limite é ${CRIACAO.instintosLivres}.`)
  }
  if (xp > xpTotal(f)) avisos.push(`Experiência: ${xp} gastos de ${xpTotal(f)}.`)
  for (const nome of escolhidas) {
    const k = buscarCaracteristica(nome)
    if (k && !atende(f, k[2])) avisos.push(`${k[0]} exige ${k[2]}.`)
    if (custo(nome) === undefined) avisos.push(`"${nome}" não está no livro: escreva o custo no nome, ex. "${nome} (2 pts)".`)
  }

  const estagio = escolhidas.some((n) => buscarCaracteristica(n)?.[0] === 'Estágio Avançado')
  return { instintosLivres, aptidoes: pagos.length, xpAptidoes, xpCaracteristicas, xpInstintos, xp, assInicial: estagio ? 2 : 1, avisos: f.livre ? [] : avisos }
}
