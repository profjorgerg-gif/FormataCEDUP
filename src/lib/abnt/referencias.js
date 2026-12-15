// =====================================================================
//  REFERÊNCIAS (ABNT NBR 6023:2018) e CITAÇÕES (ABNT NBR 10520:2023)
//  Cada referência vira uma lista de "pedaços" { t: texto, b: negrito }
//  usada tanto na pré-visualização (HTML/PDF) quanto no Word.
// =====================================================================

export const TIPOS_REFERENCIA = {
  livro: 'Livro',
  capitulo: 'Capítulo de livro',
  artigo: 'Artigo de revista/periódico',
  site: 'Site / página da internet',
  legislacao: 'Lei, decreto, norma legal',
  academico: 'TCC, dissertação ou tese',
}

// Campos exibidos no formulário de cada tipo
export const CAMPOS_REFERENCIA = {
  livro: ['titulo', 'subtitulo', 'edicao', 'local', 'editora', 'ano', 'url', 'acesso'],
  capitulo: ['tituloCapitulo', 'organizadores', 'titulo', 'subtitulo', 'edicao', 'local', 'editora', 'ano', 'paginas'],
  artigo: ['titulo', 'subtitulo', 'periodico', 'local', 'volume', 'numero', 'paginas', 'ano', 'doi', 'url', 'acesso'],
  site: ['titulo', 'subtitulo', 'local', 'ano', 'url', 'acesso'],
  legislacao: ['titulo', 'ementa', 'veiculo', 'detalhesPublicacao', 'url', 'acesso'],
  academico: ['titulo', 'subtitulo', 'ano', 'tipoTrabalho', 'instituicaoTrabalho', 'local', 'anoDefesa', 'url', 'acesso'],
}

export const ROTULOS = {
  titulo: 'Título',
  subtitulo: 'Subtítulo (opcional)',
  tituloCapitulo: 'Título do capítulo',
  organizadores: 'Organizador(es) do livro — ex.: SILVA, João (org.)',
  edicao: 'Edição (ex.: 2) — deixe vazio se for a 1ª',
  local: 'Cidade de publicação',
  editora: 'Editora',
  ano: 'Ano',
  paginas: 'Páginas (ex.: 15-32)',
  periodico: 'Nome da revista / periódico',
  volume: 'Volume',
  numero: 'Número',
  doi: 'DOI (opcional)',
  url: 'Endereço na internet (URL)',
  acesso: 'Data de acesso',
  ementa: 'Ementa (resumo do que a lei dispõe)',
  veiculo: 'Publicado em (ex.: Diário Oficial da União)',
  detalhesPublicacao: 'Detalhes da publicação (ex.: seção 1, Brasília, DF, p. 1, 11 jan. 2002)',
  tipoTrabalho: 'Tipo (ex.: Trabalho de Conclusão de Curso (Técnico em Administração))',
  instituicaoTrabalho: 'Instituição',
  anoDefesa: 'Ano da defesa/entrega',
}

const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.']

// "2026-12-15" -> "15 dez. 2026"
export function dataAbnt(iso) {
  if (!iso) return ''
  const [a, m, d] = String(iso).split('-').map(Number)
  if (!a || !m || !d) return String(iso)
  return `${d} ${MESES[m - 1]} ${a}`
}

const limpar = (s) => String(s ?? '').trim()
const ponto = (s) => (s ? (/\.$/.test(s) ? s + ' ' : s + '. ') : '')
const semPontoFinal = (s) => limpar(s).replace(/[.\s]+$/, '')

const MINUSCULAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'para', 'a', 'o', 'as', 'os', 'na', 'no', 'nas', 'nos', 'à', 'às', 'ao', 'aos', 'com', 'por', 'sem', 'sobre'])
function tituloCaso(s) {
  return limpar(s).toLowerCase().split(/\s+/).map((p, i) =>
    i > 0 && MINUSCULAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)).join(' ')
}

// ---------- Autoria ----------
function autoresValidos(ref) {
  return (ref.autores || []).filter((a) => limpar(a.sobrenome))
}

// Lista de autores para a REFERÊNCIA: "SILVA, João; SOUZA, Maria"
function autoriaReferencia(ref) {
  if (limpar(ref.entidade)) return semPontoFinal(ref.entidade).toUpperCase()
  const aut = autoresValidos(ref)
  if (!aut.length) return ''
  const fmt = (a) => `${semPontoFinal(a.sobrenome).toUpperCase()}${limpar(a.nome) ? ', ' + limpar(a.nome) : ''}`
  if (aut.length > 3) return `${fmt(aut[0]).replace(/\.$/, '')} et al.`
  return aut.map(fmt).join('; ')
}

// Obra sem autoria: primeira palavra do título em maiúsculas (NBR 6023)
function tituloSemAutoria(titulo) {
  const t = limpar(titulo)
  const i = t.search(/\s/)
  return i === -1 ? t.toUpperCase() : t.slice(0, i).toUpperCase() + t.slice(i)
}

function tituloCompleto(ref) {
  const t = semPontoFinal(ref.titulo)
  const s = semPontoFinal(ref.subtitulo)
  return s ? { t, s } : { t, s: '' }
}

function edicao(ref) {
  const e = limpar(ref.edicao).replace(/[^\d]/g, '')
  return e && e !== '1' ? `${e}. ed. ` : ''
}

function disponivel(ref) {
  let s = ''
  if (limpar(ref.doi)) s += ` DOI: ${limpar(ref.doi)}.`
  if (limpar(ref.url)) {
    s += ` Disponível em: ${limpar(ref.url)}.`
    if (limpar(ref.acesso)) s += ` Acesso em: ${dataAbnt(ref.acesso)}.`
  }
  return s
}

// Retorna lista de pedaços [{t, b}]
export function formatarReferencia(ref) {
  const p = []
  const add = (t, b = false) => { if (t) p.push({ t, b }) }
  const autoria = autoriaReferencia(ref)
  const { t: tit, s: sub } = tituloCompleto(ref)
  const loc = limpar(ref.local) || '[S. l.]'

  switch (ref.tipo) {
    case 'capitulo': {
      add(ponto(autoria))
      add(`${semPontoFinal(ref.tituloCapitulo)}. `)
      add(`In: ${limpar(ref.organizadores) ? semPontoFinal(ref.organizadores) + '. ' : ''}`)
      add(tit, true)
      add(sub ? `: ${sub}. ` : '. ')
      add(`${edicao(ref)}${loc}: ${limpar(ref.editora) || '[s. n.]'}, ${limpar(ref.ano) || '[s. d.]'}.`)
      if (limpar(ref.paginas)) add(` p. ${limpar(ref.paginas)}.`)
      break
    }
    case 'artigo': {
      if (autoria) add(ponto(autoria))
      add(autoria ? tit : tituloSemAutoria(tit))
      add(sub ? `: ${sub}. ` : '. ')
      add(semPontoFinal(ref.periodico), true)
      let r = `, ${loc}`
      if (limpar(ref.volume)) r += `, v. ${limpar(ref.volume)}`
      if (limpar(ref.numero)) r += `, n. ${limpar(ref.numero)}`
      if (limpar(ref.paginas)) r += `, p. ${limpar(ref.paginas)}`
      r += `, ${limpar(ref.ano) || '[s. d.]'}.`
      add(r)
      add(disponivel(ref))
      break
    }
    case 'site': {
      if (autoria) { add(ponto(autoria)); add(tit, true); add(sub ? `: ${sub}. ` : '. ') }
      else { add(tituloSemAutoria(tit)); add(sub ? `: ${sub}. ` : '. ') }
      add(`${limpar(ref.local) || '[S. l.]'}, ${limpar(ref.ano) || '[s. d.]'}.`)
      add(disponivel(ref))
      break
    }
    case 'legislacao': {
      add(ponto(autoria || 'BRASIL'))
      add(`${semPontoFinal(ref.titulo)}. `)
      if (limpar(ref.ementa)) add(`${semPontoFinal(ref.ementa)}. `)
      if (limpar(ref.veiculo)) {
        add(semPontoFinal(ref.veiculo), true)
        add(limpar(ref.detalhesPublicacao) ? `: ${semPontoFinal(ref.detalhesPublicacao)}.` : '.')
      }
      add(disponivel(ref))
      break
    }
    case 'academico': {
      add(ponto(autoria))
      add(tit, true)
      add(sub ? `: ${sub}. ` : '. ')
      add(`${limpar(ref.ano) || '[s. d.]'}. `)
      add(`${semPontoFinal(ref.tipoTrabalho) || 'Trabalho acadêmico'} – ${semPontoFinal(ref.instituicaoTrabalho)}, ${loc}, ${limpar(ref.anoDefesa) || limpar(ref.ano)}.`)
      add(disponivel(ref))
      break
    }
    default: { // livro
      if (autoria) { add(ponto(autoria)); add(tit, true); add(sub ? `: ${sub}. ` : '. ') }
      else { add(tituloSemAutoria(tit)); add(sub ? `: ${sub}. ` : '. ') }
      add(`${edicao(ref)}${loc}: ${limpar(ref.editora) || '[s. n.]'}, ${limpar(ref.ano) || '[s. d.]'}.`)
      add(disponivel(ref))
    }
  }
  return p
}

export const referenciaTexto = (ref) => formatarReferencia(ref).map((x) => x.t).join('')

// Chave de ordenação alfabética
export function chaveOrdenacao(ref) {
  return referenciaTexto(ref).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()
}

export function ordenarReferencias(refs) {
  return [...(refs || [])].sort((a, b) => chaveOrdenacao(a).localeCompare(chaveOrdenacao(b), 'pt-BR'))
}

// ---------- CITAÇÕES (NBR 10520:2023: sobrenome em maiúsculas e minúsculas) ----------
function sobrenomeCitacao(s) {
  return tituloCaso(semPontoFinal(s))
}

function nomesCitacao(ref) {
  if (limpar(ref.entidade)) return [tituloCaso(semPontoFinal(ref.entidade))]
  const aut = autoresValidos(ref)
  if (!aut.length) {
    const prim = limpar(ref.tipo === 'capitulo' ? ref.tituloCapitulo : ref.titulo).split(/\s+/)[0] || 'Sem título'
    return [`${prim.charAt(0).toUpperCase()}${prim.slice(1).toLowerCase()}...`]
  }
  return aut.map((a) => sobrenomeCitacao(a.sobrenome))
}

function anoCitacao(ref) {
  return limpar(ref.ano) || (ref.tipo === 'legislacao' ? (limpar(ref.titulo).match(/(1[89]|20)\d{2}/) || [''])[0] : '') || 's. d.'
}

// modo: 'parentese' -> (Silva; Souza, 2020, p. 10)
//       'narrativa' -> Silva e Souza (2020, p. 10)
export function formatarCitacao(ref, modo = 'parentese', pagina = '') {
  if (!ref) return '(referência removida)'
  const nomes = nomesCitacao(ref)
  const ano = anoCitacao(ref)
  const pag = limpar(pagina) ? `, p. ${limpar(pagina).replace(/^p\.?\s*/i, '')}` : ''
  if (modo === 'narrativa') {
    let quem
    if (nomes.length > 3) quem = `${nomes[0]} et al.`
    else if (nomes.length === 1) quem = nomes[0]
    else quem = `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`
    return `${quem} (${ano}${pag})`
  }
  const quem = nomes.length > 3 ? `${nomes[0]} et al.` : nomes.join('; ')
  return `(${quem}, ${ano}${pag})`
}

export function novaReferencia(tipo = 'livro') {
  return {
    id: Math.random().toString(36).slice(2, 10),
    tipo,
    autores: [{ sobrenome: '', nome: '' }],
    entidade: '',
  }
}
