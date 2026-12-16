// Exporta o trabalho para Word (.docx) seguindo a ABNT:
// A4, margens 3/2 cm, Arial/Times 12, espaço 1,5, recuo 1,25 cm,
// capa sem número, pré-textuais contadas e não numeradas,
// numeração no canto superior direito a partir da Introdução.
import {
  AlignmentType, BorderStyle, Document, Footer, Header, HeadingLevel, ImageRun, LevelFormat,
  Packer, PageNumber, Paragraph, Table, TableCell, TableOfContents, TableRow, TextRun, WidthType, TabStopType,
  LeaderType,
} from 'docx'
import { formatarReferencia } from '../abnt/referencias'
import { naturezaTexto, MODELOS, orientadores } from '../abnt/modelos'
import { prepararDocumento, tituloCapa, listaAutores } from '../render/estrutura'
import { membrosBanca } from '../render/html'

const CM = 567 // twips por centímetro
const ESP15 = 360
const ESP1 = 240

function base64ParaBytes(dataUrl) {
  const b64 = String(dataUrl).split(',')[1] || ''
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

function runsDe(no, extra = {}) {
  const runs = []
  const percorrer = (n) => {
    if (n.type === 'text') {
      const ms = (n.marks || []).map((m) => m.type)
      runs.push(new TextRun({
        text: n.text,
        bold: extra.bold || ms.includes('bold') || undefined,
        italics: extra.italics || ms.includes('italic') || undefined,
        underline: ms.includes('underline') ? {} : undefined,
        strike: ms.includes('strike') || undefined,
        allCaps: extra.allCaps || undefined,
        size: extra.size,
      }))
    } else if (n.type === 'citacao') {
      runs.push(new TextRun({ text: n._texto || '', size: extra.size, bold: extra.bold, allCaps: extra.allCaps }))
    } else if (n.type === 'hardBreak') {
      runs.push(new TextRun({ break: 1 }))
    } else {
      ;(n.content || []).forEach(percorrer)
    }
  }
  ;(no.content || []).forEach(percorrer)
  return runs
}

const ALIN = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT, justify: AlignmentType.JUSTIFIED }

function construirBlocos(nos, ctx) {
  const out = []
  for (const no of nos || []) {
    switch (no.type) {
      case 'paragraph':
        out.push(new Paragraph({
          children: runsDe(no),
          alignment: ALIN[no.attrs?.textAlign] || AlignmentType.JUSTIFIED,
          indent: { firstLine: Math.round(1.25 * CM) },
          spacing: { line: ESP15 },
        }))
        break
      case 'heading': {
        const nivel = no._nivel
        const estilos = {
          1: { bold: true, allCaps: true }, 2: { allCaps: true }, 3: { bold: true }, 4: { italics: true }, 5: {},
        }
        const est = no._semNumero && nivel === 1 ? { bold: true, allCaps: true } : estilos[nivel]
        const filhos = []
        if (no._numero) filhos.push(new TextRun({ text: no._numero + ' ', ...est }))
        filhos.push(...runsDe(no, est))
        const quebra = nivel === 1 && !ctx.artigo && ctx.jaTeveH1
        if (nivel === 1) ctx.jaTeveH1 = true
        out.push(new Paragraph({
          heading: [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3, HeadingLevel.HEADING_4, HeadingLevel.HEADING_5][nivel - 1],
          children: filhos,
          alignment: no._semNumero ? AlignmentType.CENTER : AlignmentType.LEFT,
          pageBreakBefore: quebra,
          keepNext: true,
          spacing: { line: ESP15, before: quebra || out.length === 0 ? 0 : 360, after: 360 },
        }))
        break
      }
      case 'bulletList':
      case 'orderedList': {
        const ref = no.type === 'bulletList' ? 'marcadores' : `numeros-${Math.min(49, ctx.listaSeq++)}`
        for (const li of no.content || []) {
          for (const p of li.content || []) {
            if (p.type !== 'paragraph') { out.push(...construirBlocos([p], ctx)); continue }
            out.push(new Paragraph({ children: runsDe(p), numbering: { reference: ref, level: 0 }, spacing: { line: ESP15 } }))
          }
        }
        break
      }
      case 'blockquote':
        for (const p of no.content || []) {
          out.push(new Paragraph({
            children: runsDe(p, { size: 20 }),
            alignment: AlignmentType.JUSTIFIED,
            indent: { left: 4 * CM },
            spacing: { line: ESP1, before: 240, after: 240 },
          }))
        }
        break
      case 'legenda':
        out.push(new Paragraph({
          children: [new TextRun({ text: `${no._numero} – `, size: 20 }), ...runsDe(no, { size: 20 })],
          alignment: AlignmentType.CENTER, keepNext: true,
          spacing: { line: ESP1, before: 240, after: 60 },
        }))
        break
      case 'fonte':
        out.push(new Paragraph({
          children: [new TextRun({ text: 'Fonte: ', size: 20 }), ...runsDe(no, { size: 20 })],
          alignment: AlignmentType.CENTER,
          spacing: { line: ESP1, before: 60, after: 240 },
        }))
        break
      case 'horizontalRule':
        out.push(new Paragraph({ children: [], pageBreakBefore: true }))
        break
      case 'image': {
        const src = no.attrs?.src || ''
        if (!src.startsWith('data:image')) break
        const tipo = src.startsWith('data:image/png') ? 'png' : 'jpg'
        const w0 = Number(no.attrs?.w) || 600
        const h0 = Number(no.attrs?.h) || 400
        const maxW = 600 * ((Number(no.attrs?.largura) || 100) / 100) // 16 cm ≈ 605 px
        const esc = Math.min(1, maxW / w0)
        out.push(new Paragraph({
          alignment: AlignmentType.CENTER, keepNext: true,
          children: [new ImageRun({ type: tipo, data: base64ParaBytes(src), transformation: { width: Math.round(w0 * esc), height: Math.round(h0 * esc) } })],
        }))
        break
      }
      case 'table': {
        const borda = { style: BorderStyle.SINGLE, size: 4, color: '000000' }
        const linhas = (no.content || []).map((tr) => new TableRow({
          children: (tr.content || []).map((td) => new TableCell({
            columnSpan: td.attrs?.colspan > 1 ? td.attrs.colspan : undefined,
            rowSpan: td.attrs?.rowspan > 1 ? td.attrs.rowspan : undefined,
            borders: { top: borda, bottom: borda, left: borda, right: borda },
            margins: { left: 80, right: 80, top: 40, bottom: 40 },
            children: (td.content || []).map((p) => new Paragraph({
              children: runsDe(p, { size: 20, bold: td.type === 'tableHeader' || undefined }),
              spacing: { line: ESP1 },
            })),
          })),
        }))
        if (linhas.length) out.push(new Table({ rows: linhas, width: { size: 100, type: WidthType.PERCENTAGE } }))
        break
      }
      default:
        if (no.content) out.push(...construirBlocos(no.content, ctx))
    }
  }
  return out
}

const centro = (texto, opts = {}) => new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { line: ESP15 },
  children: [new TextRun({ text: texto, bold: opts.bold, allCaps: opts.allCaps })],
})
const vazio = (n = 1) => Array.from({ length: n }, () => new Paragraph({ children: [], spacing: { line: ESP15 } }))

function tituloParagrafo(titulo, subtitulo) {
  return new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { line: ESP15 },
    children: [new TextRun({ text: titulo, bold: true }), ...(subtitulo ? [new TextRun({ text: `: ${subtitulo}` })] : [])],
  })
}

function referenciasParagrafos(refs) {
  return refs.map((r) => new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { line: ESP1, after: 240 },
    children: formatarReferencia(r).map((x) => new TextRun({ text: x.t, bold: x.b || undefined })),
  }))
}

export async function gerarWord(trabalho, escola) {
  const prep = prepararDocumento(trabalho)
  const modelo = MODELOS[trabalho.tipo] || MODELOS.trabalho
  const op = trabalho.opcoes || {}
  const fonte = op.fonte === 'Times New Roman' ? 'Times New Roman' : 'Arial'
  const { titulo, subtitulo } = tituloCapa(trabalho)
  const autores = listaAutores(trabalho)
  const m = trabalho.meta || {}
  const cidade = (m.cidade || escola?.cidade || '').toUpperCase()
  const ctx = { artigo: modelo.artigo, jaTeveH1: false, listaSeq: 0 }

  const pagina = {
    size: { width: 11906, height: 16838 },
    margin: { top: 3 * CM, left: 3 * CM, bottom: 2 * CM, right: 2 * CM, header: 2 * CM - 300, footer: CM },
  }
  const cabecalhoNumero = new Header({
    children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: [PageNumber.CURRENT], size: 20 })] })],
  })
  const cabecalhoVazio = new Header({ children: [new Paragraph({ children: [] })] })
  const rodapeVazio = new Footer({ children: [new Paragraph({ children: [] })] })

  const secoes = []
  const resumoBloco = () => [
    centro('RESUMO', { bold: true }), ...vazio(1),
    ...String(trabalho.resumo || '').split(/\n+/).filter(Boolean).map((x) => new Paragraph({
      alignment: AlignmentType.JUSTIFIED, spacing: { line: ESP1 }, children: [new TextRun(x)],
    })),
    new Paragraph({ spacing: { before: 240, line: ESP1 }, children: [new TextRun({ text: 'Palavras-chave: ', bold: true }), new TextRun(trabalho.palavrasChave || '')] }),
  ]

  const textuais = construirBlocos(prep.textual.content, ctx)
  const refsTitulo = new Paragraph({
    heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER, pageBreakBefore: !modelo.artigo,
    spacing: { line: ESP15, before: modelo.artigo ? 360 : 0, after: 360 },
    children: [new TextRun({ text: 'REFERÊNCIAS', bold: true })],
  })
  ctx.jaTeveH1 = true
  const posTextuais = construirBlocos(prep.pos.content, ctx)

  if (modelo.artigo) {
    secoes.push({
      properties: { page: pagina },
      headers: { default: cabecalhoNumero }, footers: { default: rodapeVazio },
      children: [
        tituloParagrafo(titulo, subtitulo), ...vazio(1),
        ...autores.map((a) => new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(a)] })), ...vazio(1),
        ...(op.resumo ? [...resumoBloco(), ...vazio(1)] : []),
        ...textuais, refsTitulo, ...referenciasParagrafos(prep.referencias), ...posTextuais,
      ],
    })
  } else {
    // CAPA
    const capa = []
    if (escola?.cabecalhoImg?.startsWith('data:image')) {
      const img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = escola.cabecalhoImg })
      if (img) {
        const esc = Math.min(1, 600 / img.width, 130 / img.height)
        capa.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({
          type: escola.cabecalhoImg.startsWith('data:image/png') ? 'png' : 'jpg',
          data: base64ParaBytes(escola.cabecalhoImg), transformation: { width: Math.round(img.width * esc), height: Math.round(img.height * esc) } })] }))
      }
    }
    capa.push(centro(escola?.instituicao || '', { bold: true, allCaps: true }))
    if (m.curso) capa.push(centro(`CURSO TÉCNICO EM ${m.curso}`, { bold: true, allCaps: true }))
    capa.push(...vazio(2), ...autores.map((a) => centro(a, { bold: true, allCaps: true })))
    capa.push(...vazio(escola?.cabecalhoImg ? 6 : 8), tituloParagrafo(titulo, subtitulo))
    capa.push(...vazio(escola?.cabecalhoImg ? 9 : 11), centro(cidade, { bold: true }), centro(m.ano || '', { bold: true }))
    secoes.push({ properties: { page: pagina, titlePage: false }, headers: { default: cabecalhoVazio }, footers: { default: rodapeVazio }, children: capa })

    // PRÉ-TEXTUAIS (contadas, não numeradas)
    const pre = []
    if (op.folhaRosto) {
      pre.push(...autores.map((a) => centro(a, { bold: true, allCaps: true })), ...vazio(8), tituloParagrafo(titulo, subtitulo), ...vazio(4))
      pre.push(new Paragraph({
        indent: { left: 8 * CM }, alignment: AlignmentType.JUSTIFIED, spacing: { line: ESP1, after: 240 },
        children: [new TextRun({ text: naturezaTexto(trabalho, escola), size: 20 })],
      }))
      const ori = orientadores(trabalho)
      const linhaOri = (t) => new Paragraph({ indent: { left: 8 * CM }, spacing: { line: ESP1 }, children: [new TextRun({ text: t, size: 20 })] })
      if (ori.nomes.length === 1) pre.push(linhaOri(`${ori.rotulo}: ${ori.nomes[0]}`))
      else if (ori.nomes.length > 1) pre.push(linhaOri(`${ori.rotulo}:`), ...ori.nomes.map(linhaOri))
      pre.push(...vazio(9), centro(cidade, { bold: true }), centro(m.ano || '', { bold: true }))
    }
    if (op.folhaAprovacao) {
      if (pre.length) pre.push(new Paragraph({ children: [], pageBreakBefore: true }))
      pre.push(...autores.map((a) => centro(a, { bold: true, allCaps: true })), ...vazio(3), tituloParagrafo(titulo, subtitulo), ...vazio(2))
      pre.push(new Paragraph({
        indent: { left: 8 * CM }, alignment: AlignmentType.JUSTIFIED, spacing: { line: ESP1, after: 240 },
        children: [new TextRun({ text: naturezaTexto(trabalho, escola), size: 20 })],
      }))
      pre.push(...vazio(1), centro(`Aprovado em: ${m.dataAprovacao || '____/____/________'}`), ...vazio(1), centro('BANCA EXAMINADORA', { bold: true }))
      for (const b of membrosBanca(m.banca)) {
        pre.push(...vazio(2), centro('_______________________________________'), centro(b.nome))
        if (b.inst) pre.push(centro(b.inst))
      }
    }
    if (op.agradecimentos) {
      if (pre.length) pre.push(new Paragraph({ children: [], pageBreakBefore: true }))
      pre.push(centro('AGRADECIMENTOS', { bold: true }), ...vazio(1),
        ...String(trabalho.agradecimentos || '').split(/\n+/).filter(Boolean).map((x) => new Paragraph({
          alignment: AlignmentType.JUSTIFIED, indent: { firstLine: 1.25 * CM }, spacing: { line: ESP15 }, children: [new TextRun(x)],
        })))
    }
    if (op.resumo) {
      if (pre.length) pre.push(new Paragraph({ children: [], pageBreakBefore: true }))
      pre.push(...resumoBloco())
    }
    if (op.sumario) {
      if (pre.length) pre.push(new Paragraph({ children: [], pageBreakBefore: true }))
      pre.push(centro('SUMÁRIO', { bold: true }), ...vazio(1))
      pre.push(new TableOfContents('Sumário', { hyperlink: true, headingStyleRange: '1-5' }))
      // Prévia do sumário (substituída ao atualizar o campo no Word)
      pre.push(new Paragraph({
        spacing: { before: 240 }, children: [new TextRun({ text: 'Se o sumário aparecer vazio: clique sobre ele com o botão direito e escolha "Atualizar campo" > "Atualizar o índice inteiro".', italics: true, size: 16, color: '888888' })],
      }))
    }
    if (pre.length) {
      secoes.push({
        properties: { page: { ...pagina, pageNumbers: { start: 1 } } },
        headers: { default: cabecalhoVazio }, footers: { default: rodapeVazio }, children: pre,
      })
    }
    secoes.push({
      properties: { page: pre.length ? pagina : { ...pagina, pageNumbers: { start: 1 } } },
      headers: { default: cabecalhoNumero }, footers: { default: rodapeVazio },
      children: [...textuais, refsTitulo, ...referenciasParagrafos(prep.referencias), ...posTextuais],
    })
  }

  const docx = new Document({
    creator: 'FormataCEDUP',
    title: trabalho.titulo || 'Trabalho',
    features: { updateFields: true },
    styles: {
      default: { document: { run: { font: fonte, size: 24 }, paragraph: { spacing: { line: ESP15 } } } },
      paragraphStyles: [1, 2, 3, 4, 5].map((n) => ({
        id: `Heading${n}`, name: `Heading ${n}`, basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: fonte, size: 24, color: '000000', bold: false, italics: false },
        paragraph: { spacing: { before: 360, after: 360, line: ESP15 }, keepNext: true },
      })).concat([{
        id: 'TOC1', name: 'toc 1', basedOn: 'Normal', next: 'Normal', run: { bold: true, allCaps: true },
        paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: 9070, leader: LeaderType.DOT }] },
      }, ...[2, 3, 4, 5].map((n) => ({
        id: `TOC${n}`, name: `toc ${n}`, basedOn: 'Normal', next: 'Normal',
        run: n === 2 ? { allCaps: true } : n === 3 ? { bold: true } : n === 4 ? { italics: true } : {},
        paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: 9070, leader: LeaderType.DOT }] },
      }))]),
    },
    numbering: {
      config: [
        { reference: 'marcadores', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 900, hanging: 300 } } } }] },
        ...Array.from({ length: 50 }, (_, i) => ({
          reference: `numeros-${i}`,
          levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 900, hanging: 360 } } } }],
        })),
      ],
    },
    sections: secoes,
  })
  return Packer.toBlob(docx)
}
