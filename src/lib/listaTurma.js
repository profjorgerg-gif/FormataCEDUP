// Lê o PDF "Estudantes da Turma" do sistema da escola e extrai
// o nome da turma e a lista de estudantes (nome e matrícula).

// Agrupa os pedaços de texto do PDF em linhas (pela altura na página)
export function linhasDoTexto(itens) {
  const linhas = []
  for (const it of itens) {
    const s = String(it.str || '')
    if (!s.trim()) continue
    const y = Math.round(it.transform[5])
    const x = it.transform[4]
    let l = linhas.find((ln) => Math.abs(ln.y - y) <= 3)
    if (!l) { l = { y, partes: [] }; linhas.push(l) }
    // O PDF da escola desenha cada texto duas vezes: ignora a cópia
    if (!l.partes.some((p) => p.s === s && Math.abs(p.x - x) < 2)) l.partes.push({ x, s })
  }
  return linhas.sort((a, b) => b.y - a.y)
    .map((l) => l.partes.sort((a, b) => a.x - b.x).map((p) => p.s).join(' ').replace(/\s+/g, ' ').trim())
}

// Interpreta as linhas: "1 BIANCA ALVES ROQUE 4550366191 03/08/26"
export function interpretarLista(linhas) {
  const alunos = []
  let turma = ''
  linhas.forEach((ln, i) => {
    const m = ln.match(/^(\d{1,3})\s+(.+?)\s+(\d{6,})(?:\s+\d{2}\/\d{2}\/\d{2,4})?$/)
    if (m) { alunos.push({ nome: m[2].trim().toUpperCase(), matricula: m[3] }); return }
    const t = ln.match(/(\d{3,}-[A-Z0-9]+-\d+\s*-\s*.+)$/)
    if (!turma && t) turma = t[1].trim()
    if (!turma && /estudantes da turma/i.test(ln) && i > 0) turma = linhas[i - 1]
  })
  const vistos = new Set()
  return { turma, alunos: alunos.filter((a) => (vistos.has(a.matricula) ? false : vistos.add(a.matricula))) }
}

export async function lerPdfTurma(arquivo) {
  const pdfjs = await import('pdfjs-dist')
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  let src = worker.default
  // Se o worker vier embutido (data:), converte em blob: (aceito por mais navegadores e páginas)
  if (src.startsWith('data:')) {
    const [cab, dados] = src.split(',')
    const texto = cab.includes(';base64') ? new TextDecoder().decode(Uint8Array.from(atob(dados), (c) => c.charCodeAt(0))) : decodeURIComponent(dados)
    src = URL.createObjectURL(new Blob([texto], { type: 'text/javascript' }))
  }
  pdfjs.GlobalWorkerOptions.workerSrc = src
  const pdf = await pdfjs.getDocument({ data: await arquivo.arrayBuffer() }).promise
  let linhas = []
  for (let p = 1; p <= pdf.numPages; p++) {
    const tc = await (await pdf.getPage(p)).getTextContent()
    linhas = linhas.concat(linhasDoTexto(tc.items))
  }
  return interpretarLista(linhas)
}

// Lista colada (uma pessoa por linha: "NOME 1234567" ou "1234567 NOME" ou "NOME;1234567")
export function interpretarColado(texto) {
  const alunos = []
  for (const bruto of String(texto || '').split('\n')) {
    const ln = bruto.replace(/^\s*\d{1,3}[.)-]?\s+(?=\D)/, '').trim()
    if (!ln) continue
    const m = ln.match(/(\d{6,})/)
    if (!m) continue
    const nome = ln.replace(m[1], '').replace(/[;,\t|]+/g, ' ').replace(/\s+\d{2}\/\d{2}\/\d{2,4}/, '').replace(/\s+/g, ' ').trim()
    if (nome) alunos.push({ nome: nome.toUpperCase(), matricula: m[1] })
  }
  return alunos
}
