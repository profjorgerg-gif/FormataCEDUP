// =====================================================================
//  MODELOS DE TRABALHO (ABNT NBR 14724, NBR 6022, NBR 6024)
// =====================================================================

const h = (texto, level = 1) => ({ type: 'heading', attrs: { level }, content: [{ type: 'text', text: texto }] })
const p = (texto) => (texto ? { type: 'paragraph', content: [{ type: 'text', text: texto }] } : { type: 'paragraph' })
const doc = (...content) => JSON.stringify({ type: 'doc', content })

export const MODELOS = {
  trabalho: {
    nome: 'Trabalho escolar',
    descricao: 'Capa, folha de rosto, introdução, desenvolvimento, conclusão e referências.',
    artigo: false,
    opcoes: { folhaRosto: true, sumario: true, resumo: false },
    natureza: 'Trabalho apresentado ao componente curricular {disciplina} do Curso Técnico em {curso} do {sigla}, como requisito parcial de avaliação.',
    conteudo: doc(
      h('Introdução'), p('Apresente o tema, o objetivo do trabalho e como ele está organizado.'),
      h('Desenvolvimento'), p('Desenvolva o conteúdo. Use subtítulos (Título 2) para dividir os assuntos.'),
      h('Conclusão'), p('Retome o objetivo e apresente as principais conclusões.'),
    ),
  },
  relatorio: {
    nome: 'Relatório de estágio',
    descricao: 'Capa, folha de rosto, sumário, caracterização da empresa, atividades e anexos.',
    artigo: false,
    opcoes: { folhaRosto: true, sumario: true, resumo: false },
    natureza: 'Relatório de estágio apresentado ao Curso Técnico em {curso} do {sigla}, como requisito parcial para a conclusão do curso.',
    conteudo: doc(
      h('Introdução'), p('Apresente o estágio: empresa, período, setor e objetivos.'),
      h('Caracterização da empresa'),
      h('Histórico', 2), p(''),
      h('Estrutura organizacional', 2), p(''),
      h('Atividades desenvolvidas'), p('Descreva as atividades realizadas, relacionando-as com os conteúdos do curso.'),
      h('Considerações finais'), p('Avalie o estágio: aprendizados, dificuldades e sugestões.'),
    ),
    posTextual: doc({ type: 'heading', attrs: { level: 1, semNumero: true }, content: [{ type: 'text', text: 'ANEXO A – Título do anexo' }] }, p('')),
  },
  tcc: {
    nome: 'TCC / Projeto integrador',
    descricao: 'Capa, folha de rosto, resumo, sumário, fundamentação, metodologia e resultados.',
    artigo: false,
    opcoes: { folhaRosto: true, sumario: true, resumo: true },
    natureza: 'Trabalho de Conclusão de Curso apresentado ao Curso Técnico em {curso} do {sigla}, como requisito parcial para a obtenção do título de Técnico em {curso}.',
    conteudo: doc(
      h('Introdução'), p('Contextualize o tema e apresente o problema de pesquisa.'),
      h('Objetivos', 2),
      h('Objetivo geral', 3), p(''),
      h('Objetivos específicos', 3), p(''),
      h('Justificativa', 2), p(''),
      h('Fundamentação teórica'), p('Apresente os autores e conceitos que sustentam o trabalho, com citações.'),
      h('Metodologia'), p('Explique como o trabalho foi realizado: tipo de pesquisa, coleta e análise dos dados.'),
      h('Resultados e discussão'), p(''),
      h('Considerações finais'), p(''),
    ),
    posTextual: doc({ type: 'heading', attrs: { level: 1, semNumero: true }, content: [{ type: 'text', text: 'APÊNDICE A – Título do apêndice' }] }, p('')),
  },
  artigo: {
    nome: 'Artigo científico',
    descricao: 'Título, autores, resumo, palavras-chave, seções e referências (NBR 6022).',
    artigo: true,
    opcoes: { folhaRosto: false, sumario: false, resumo: true },
    natureza: '',
    conteudo: doc(
      h('Introdução'), p(''),
      h('Referencial teórico'), p(''),
      h('Metodologia'), p(''),
      h('Resultados e discussão'), p(''),
      h('Considerações finais'), p(''),
    ),
  },
  plano: {
    nome: 'Plano de negócio',
    descricao: 'Capa, folha de rosto, sumário, empresa, mercado, marketing, plano operacional e plano financeiro.',
    artigo: false,
    opcoes: { folhaRosto: true, sumario: true, resumo: false, agradecimentos: false },
    natureza: 'Plano de negócio apresentado ao Curso Técnico em {curso} do {sigla}, como Projeto Integrador e requisito parcial de avaliação.',
    conteudo: doc(
      h('Introdução'), p('Apresente o ramo do negócio, o objetivo geral, os objetivos específicos, o problema e a justificativa do plano.'),
      h('Fundamentação teórica'), p('Apresente os conceitos que sustentam o plano, sempre com citações dos autores.'),
      h('Plano de negócio', 2), p(''),
      h('Definição do negócio', 2), p(''),
      h('Gestão de pessoas', 2), p(''),
      h('Plano de marketing', 2), p(''),
      h('Plano operacional', 2), p(''),
      h('Plano financeiro', 2), p(''),
      h('História e descrição da empresa'), p('Conte como surgiu a ideia e descreva a proposta da empresa.'),
      h('Identificação do negócio', 2), p('Razão social, nome fantasia, localização, telefone, redes sociais e e-mail.'),
      h('Dados dos empreendedores', 2), p(''),
      h('Equipe gerencial', 2), p(''),
      h('Definição do negócio'), p(''),
      h('Missão', 2), p(''),
      h('Visão', 2), p(''),
      h('Valores', 2), p(''),
      h('Classificação da atividade'), p('Informe o enquadramento na CNAE: seção, divisão, grupo, classe e subclasse.'),
      h('Contrato social', 2), p(''),
      h('Descrição do local'), p(''),
      h('Produtos e serviços oferecidos'), p(''),
      h('Recursos humanos'), p(''),
      h('Organograma', 2), p(''),
      h('Recrutamento e seleção', 2), p(''),
      h('Treinamento e desenvolvimento', 2), p(''),
      h('Avaliação de desempenho', 2), p(''),
      h('Definição do mercado'), p(''),
      h('Clientes', 2), p(''),
      h('Fornecedores', 2), p(''),
      h('Concorrentes', 2), p(''),
      h('Plano de marketing'), p(''),
      h('Objetivos de marketing', 2), p(''),
      h('Produto', 2), p(''),
      h('Preço', 2), p(''),
      h('Praça', 2), p(''),
      h('Promoção', 2), p(''),
      h('Formação do preço de venda'), p(''),
      h('Benefícios e vantagem competitiva'), p(''),
      h('Análise SWOT'), p(''),
      h('Plano de ação', 2), p(''),
      h('Redes sociais'), p(''),
      h('Plano operacional'), p(''),
      h('Estrutura física', 2), p(''),
      h('Capacidade de atendimento', 2), p(''),
      h('Processos operacionais', 2), p(''),
      h('Gestão e controle de estoque', 2), p(''),
      h('Fornecedores e qualidade', 2), p(''),
      h('Horário de funcionamento', 2), p(''),
      h('Meio ambiente', 2), p(''),
      h('Fluxograma', 2), p(''),
      h('Layout', 2), p(''),
      h('Logomarca', 2), p(''),
      h('Plano financeiro'), p(''),
      h('Investimento inicial', 2), p(''),
      h('Receitas e custos variáveis', 2), p(''),
      h('Custos fixos', 2), p(''),
      h('Resultados e viabilidade', 2), p(''),
      h('Fluxo de caixa', 2), p(''),
      h('Capacidade de produção e atendimento', 2), p(''),
      h('Análise de cenários', 2), p(''),
      h('Conclusão'), p('Avalie a viabilidade do negócio com base nos resultados e apresente o que foi aprendido.'),
    ),
    posTextual: doc({ type: 'heading', attrs: { level: 1, semNumero: true }, content: [{ type: 'text', text: 'ANEXO A – Título do anexo' }] }, p('')),
  },
}

export function novoTrabalho(tipo, perfil, escola) {
  const m = MODELOS[tipo]
  return {
    tipo,
    titulo: '',
    meta: {
      subtitulo: '',
      autores: perfil?.nome || '',
      curso: '',
      disciplina: '',
      turma: '',
      orientador: '',
      natureza: '',
      cidade: escola?.cidade || '',
      ano: String(new Date().getFullYear()),
    },
    opcoes: { ...m.opcoes, fonte: 'Arial' },
    resumo: '',
    palavrasChave: '',
    agradecimentos: '',
    conteudo: m.conteudo,
    posTextual: m.posTextual || '',
    referencias: [],
    status: 'rascunho',
  }
}

// Texto da natureza do trabalho (folha de rosto), preenchendo as variáveis
export function naturezaTexto(trabalho, escola) {
  const m = MODELOS[trabalho.tipo] || MODELOS.trabalho
  const base = trabalho.meta?.natureza?.trim() || m.natureza || ''
  return base
    .replaceAll('{curso}', trabalho.meta?.curso?.trim() || '___')
    .replaceAll('{disciplina}', trabalho.meta?.disciplina?.trim() || '___')
    .replaceAll('{sigla}', escola?.sigla || 'CEDUP Hermann Hering')
}

// Professor(es) / orientador(es) da folha de rosto: um por linha
export function orientadores(trabalho) {
  const nomes = String(trabalho.meta?.orientador || '').split(/\n+/).map((x) => x.trim()).filter(Boolean)
  const prof = trabalho.tipo === 'trabalho'
  const rotulo = nomes.length > 1 ? (prof ? 'Professores' : 'Professores orientadores') : (prof ? 'Professor(a)' : 'Orientador(a)')
  return { rotulo, nomes }
}
