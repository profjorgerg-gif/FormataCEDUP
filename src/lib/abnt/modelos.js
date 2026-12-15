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
