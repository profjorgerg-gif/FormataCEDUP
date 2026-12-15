// Prepara o trabalho para exportação: numera títulos (NBR 6024),
// numera legendas (Figura 1, Tabela 1...), resolve o texto das citações
// e monta a lista do sumário. Usado pelo PDF e pelo Word.
import { formatarCitacao, ordenarReferencias } from '../abnt/referencias'

export function lerConteudo(str) {
  if (!str) return { type: 'doc', content: [] }
  if (typeof str === 'object') return str
  try { return JSON.parse(str) } catch { return { type: 'doc', content: [] } }
}

export function textoDoNo(no) {
  if (!no) return ''
  if (no.type === 'text') return no.text || ''
  if (no.type === 'citacao') return no._texto || ''
  if (no.type === 'hardBreak') return ' '
  return (no.content || []).map(textoDoNo).join('')
}

export function prepararDocumento(trabalho) {
  const refs = trabalho.referencias || []
  const porId = Object.fromEntries(refs.map((r) => [r.id, r]))
  const textual = lerConteudo(trabalho.conteudo)
  const pos = lerConteudo(trabalho.posTextual)
  const sumario = []
  const cont = [0, 0, 0, 0, 0]
  const leg = {}
  const citados = new Set()
  let idSeq = 0

  function visitar(no, ehPos) {
    if (no.type === 'citacao') {
      const ref = porId[no.attrs?.refId]
      if (ref) citados.add(ref.id)
      no._texto = formatarCitacao(ref, no.attrs?.modo, no.attrs?.pagina)
    }
    if (no.type === 'legenda') {
      const k = no.attrs?.kind || 'Figura'
      leg[k] = (leg[k] || 0) + 1
      no._numero = `${k} ${leg[k]}`
    }
    ;(no.content || []).forEach((f) => visitar(f, ehPos))
    if (no.type === 'heading') {
      const nivel = Math.min(5, Math.max(1, no.attrs?.level || 1))
      const semNumero = ehPos || !!no.attrs?.semNumero
      let numero = ''
      if (!semNumero) {
        cont[nivel - 1] += 1
        for (let i = nivel; i < 5; i++) cont[i] = 0
        numero = cont.slice(0, nivel).map((n) => n || 1).join('.')
      }
      no._numero = numero
      no._id = `sec-${++idSeq}`
      no._nivel = nivel
      no._semNumero = semNumero
      sumario.push({ id: no._id, nivel, numero, texto: textoDoNo(no), semNumero })
    }
  }
  ;(textual.content || []).forEach((n) => visitar(n, false))
  const idRefs = `sec-${++idSeq}`
  sumario.push({ id: idRefs, nivel: 1, numero: '', texto: 'REFERÊNCIAS', semNumero: true })
  ;(pos.content || []).forEach((n) => visitar(n, true))

  // Ordem correta do sumário: textual, referências, pós-textual (já está)
  const referencias = ordenarReferencias(refs)
  const naoCitadas = refs.filter((r) => !citados.has(r.id))
  return { textual, pos, sumario, idRefs, referencias, naoCitadas }
}

// Título do trabalho em maiúsculas para capa/folha de rosto
export function tituloCapa(trabalho) {
  const t = (trabalho.titulo || 'TÍTULO DO TRABALHO').trim().toUpperCase()
  const s = (trabalho.meta?.subtitulo || '').trim()
  return { titulo: t, subtitulo: s }
}

export function listaAutores(trabalho) {
  return String(trabalho.meta?.autores || '').split('\n').map((s) => s.trim()).filter(Boolean)
}
