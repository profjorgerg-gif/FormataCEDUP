// Divide o texto em seções primárias (Título 1) e junta de volta.
// O trabalho continua salvo como um único documento.
import { lerConteudo, textoDoNo } from './estrutura'

const novoId = () => Math.random().toString(36).slice(2, 10)

export function dividirSecoes(conteudo) {
  const doc = lerConteudo(conteudo)
  const secoes = []
  let atual = null
  for (const no of doc.content || []) {
    if (no.type === 'heading' && (no.attrs?.level || 1) === 1) {
      atual = { id: novoId(), titulo: textoDoNo(no), corpo: [] }
      secoes.push(atual)
    } else {
      if (!atual) { atual = { id: novoId(), titulo: '', corpo: [] }; secoes.push(atual) }
      atual.corpo.push(no)
    }
  }
  return secoes.map((s) => ({ ...s, corpo: JSON.stringify({ type: 'doc', content: s.corpo.length ? s.corpo : [{ type: 'paragraph' }] }) }))
}

export function juntarSecoes(secoes) {
  const content = []
  for (const s of secoes) {
    if (s.titulo.trim()) content.push({ type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: s.titulo.trim() }] })
    content.push(...(lerConteudo(s.corpo).content || []))
  }
  return JSON.stringify({ type: 'doc', content })
}

// Quantas legendas de cada tipo vêm antes de cada seção (para a numeração no editor)
export function contadoresAntes(secoes) {
  const tot = { Figura: 0, Tabela: 0, Quadro: 0, 'Gráfico': 0 }
  return secoes.map((s) => {
    const antes = { ...tot }
    const contar = (n) => { if (n.type === 'legenda') tot[n.attrs?.kind || 'Figura'] = (tot[n.attrs?.kind || 'Figura'] || 0) + 1; (n.content || []).forEach(contar) }
    ;(lerConteudo(s.corpo).content || []).forEach(contar)
    return antes
  })
}

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

// Orientação para cada seção, conforme o título
const DICAS = [
  [/^historia/, 'Conte como surgiu a ideia do negócio e descreva a proposta da empresa e o público que pretende atender.'],
  [/^definicao do negocio/, 'Descreva o negócio e o seu diferencial. Nas subseções, apresente a missão, a visão e os valores.'],
  [/^classificacao|cnae/, 'Informe o código CNAE (seção, divisão, grupo, classe e subclasse) e o tipo de sociedade. Cite a fonte (IBGE/CONCLA).'],
  [/^descricao do local|^localizacao/, 'Descreva o endereço e as vantagens do ponto. Use figuras (mapa, fachada) com legenda e fonte.'],
  [/^produtos e servicos|^setores/, 'Liste e descreva os produtos ou serviços oferecidos e o horário de atendimento.'],
  [/^recursos humanos|^gestao de pessoas/, 'Apresente o quadro de pessoal, o organograma, o recrutamento e seleção, o treinamento e a avaliação de desempenho.'],
  [/^definicao do mercado|^mercado/, 'Analise o mercado: clientes (público-alvo), fornecedores e concorrentes. Use tabelas e os dados da pesquisa de mercado.'],
  [/^plano de marketing/, 'Apresente os objetivos de marketing e o composto de marketing: produto, preço, praça e promoção.'],
  [/preco/, 'Explique como o preço de venda foi formado (custo, mark-up, margem de contribuição e concorrência) e apresente a tabela de preços.'],
  [/vantagem competitiva|beneficios/, 'Explique o que diferencia a empresa dos concorrentes e por que o cliente vai escolhê-la.'],
  [/swot/, 'Apresente forças, fraquezas, oportunidades e ameaças (pode ser uma figura ou quadro) e o plano de ação para cada ponto.'],
  [/^redes sociais/, 'Indique as redes sociais usadas, para que servem e como será a divulgação. Use figuras com legenda e fonte.'],
  [/^plano operacional/, 'Descreva como a empresa funciona: estrutura física, capacidade, processos, estoque, fornecedores, horário, meio ambiente, fluxograma, layout e logomarca.'],
  [/^plano financeiro/, 'Apresente investimento inicial, receitas, custos, demonstrativo de resultados, indicadores (ponto de equilíbrio, lucratividade, rentabilidade, payback), fluxo de caixa e cenários. Use tabelas com título e fonte.'],
  [/^introducao/, 'Apresente o tema, o problema, os objetivos e a justificativa. Diga como o trabalho está organizado.'],
  [/fundamentacao|referencial|revisao/, 'Apresente os conceitos e autores que sustentam o trabalho, sempre com citações.'],
  [/metodolog/, 'Explique como o trabalho foi feito: tipo de pesquisa, onde, com quem, como os dados foram coletados e analisados.'],
  [/resultado|discuss|analise/, 'Apresente e interprete os dados obtidos. Use tabelas e figuras e compare com os autores citados.'],
  [/caracterizacao|empresa/, 'Descreva a empresa: histórico, ramo, porte, estrutura organizacional e o setor do estágio.'],
  [/atividade/, 'Descreva as atividades realizadas e relacione cada uma com os conteúdos do curso.'],
  [/^desenvolvimento/, 'Desenvolva o assunto em partes. Use subtítulos (Título 2 e 3) para organizar as ideias.'],
  [/conclus|consideracoes finais/, 'Retome os objetivos, responda ao problema e apresente as principais conclusões. Não traga informação nova nem citações.'],
]
export function dicaSecao(titulo) {
  const t = norm(titulo)
  return (DICAS.find(([re]) => re.test(t)) || [null, 'Escreva o conteúdo desta seção. Use Título 2 a 5 para as subseções.'])[1]
}
export function tipoSecao(titulo, i, total) {
  const t = norm(titulo)
  if (/^introducao/.test(t) || (i === 0 && total > 1)) return 'Obrigatório'
  if (/conclus|consideracoes finais/.test(t) || (i === total - 1 && total > 1)) return 'Obrigatório'
  return 'Desenvolvimento'
}
export const SUGESTOES_SECAO = ['Fundamentação teórica', 'Análise SWOT', 'Plano de marketing', 'Plano operacional', 'Plano financeiro', 'Metodologia', 'Resultados e discussão', 'Caracterização da empresa', 'Atividades desenvolvidas', 'Desenvolvimento', 'Análise dos dados']
