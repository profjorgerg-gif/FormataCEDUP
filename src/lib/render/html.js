// Gera o HTML completo do trabalho (com CSS de páginas) para a
// pré-visualização paginada e para "Salvar como PDF".
import { formatarReferencia } from '../abnt/referencias'
import { naturezaTexto, MODELOS, orientadores } from '../abnt/modelos'
import { prepararDocumento, tituloCapa, listaAutores } from './estrutura'

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function marcas(texto, marks = []) {
  let h = esc(texto)
  for (const m of marks) {
    if (m.type === 'bold') h = `<strong>${h}</strong>`
    else if (m.type === 'italic') h = `<em>${h}</em>`
    else if (m.type === 'underline') h = `<u>${h}</u>`
    else if (m.type === 'strike') h = `<s>${h}</s>`
    else if (m.type === 'superscript') h = `<sup>${h}</sup>`
  }
  return h
}

const alinhar = (a) => (a?.textAlign && a.textAlign !== 'justify' ? ` style="text-align:${a.textAlign}"` : '')

function filhos(no) { return (no.content || []).map(render).join('') }

function render(no) {
  switch (no.type) {
    case 'text': return marcas(no.text, no.marks)
    case 'hardBreak': return '<br>'
    case 'citacao': return esc(no._texto)
    case 'paragraph': return `<p${alinhar(no.attrs)}>${filhos(no) || '&nbsp;'}</p>`
    case 'heading': {
      const tag = `h${no._nivel}`
      const cls = no._semNumero ? ' class="sem-numero"' : ''
      const num = no._numero ? `<span class="num">${no._numero}</span> ` : ''
      return `<${tag} id="${no._id}"${cls}>${num}${filhos(no)}</${tag}>`
    }
    case 'bulletList': return `<ul>${filhos(no)}</ul>`
    case 'orderedList': return `<ol>${filhos(no)}</ol>`
    case 'listItem': return `<li>${filhos(no)}</li>`
    case 'blockquote': return `<blockquote>${filhos(no)}</blockquote>`
    case 'horizontalRule': return '<div class="quebra"></div>'
    case 'legenda': return `<p class="legenda">${esc(no._numero)} – ${filhos(no)}</p>`
    case 'fonte': return `<p class="fonte-legenda">Fonte: ${filhos(no)}</p>`
    case 'image': {
      const w = no.attrs?.largura ? ` style="width:${Number(no.attrs.largura)}%"` : ''
      return `<div class="figura"><img src="${esc(no.attrs?.src)}" alt="${esc(no.attrs?.alt || '')}"${w}></div>`
    }
    case 'table': return `<table>${filhos(no)}</table>`
    case 'tableRow': return `<tr>${filhos(no)}</tr>`
    case 'tableHeader':
    case 'tableCell': {
      const tag = no.type === 'tableHeader' ? 'th' : 'td'
      const cs = no.attrs?.colspan > 1 ? ` colspan="${no.attrs.colspan}"` : ''
      const rs = no.attrs?.rowspan > 1 ? ` rowspan="${no.attrs.rowspan}"` : ''
      return `<${tag}${cs}${rs}>${filhos(no)}</${tag}>`
    }
    default: return filhos(no)
  }
}

function refHtml(ref) {
  return formatarReferencia(ref).map((x) => (x.b ? `<strong>${esc(x.t)}</strong>` : esc(x.t))).join('')
}

// Banca: um membro por linha, "Nome – Instituição"
export function membrosBanca(txt) {
  const linhas = String(txt || '').split('\n').map((x) => x.trim()).filter(Boolean)
  const lista = linhas.length ? linhas : ['Prof. Orientador(a)', 'Prof. Avaliador(a)', 'Prof. Avaliador(a)']
  return lista.map((l) => { const [nome, ...r] = l.split(/\s+[–-]\s+/); return { nome, inst: r.join(' – ') } })
}

export function cssAbnt(trabalho) {
  const fonte = trabalho.opcoes?.fonte === 'Times New Roman' ? "'Times New Roman', Times, serif" : 'Arial, Helvetica, sans-serif'
  const artigo = MODELOS[trabalho.tipo]?.artigo
  return `
@page { size: A4; margin: 3cm 2cm 2cm 3cm; }
@page textual { @top-right { content: counter(page); font-family: ${fonte}; font-size: 10pt; vertical-align: bottom; padding-bottom: 1cm; } }
html, body { margin: 0; }
body { font-family: ${fonte}; font-size: 12pt; line-height: 1.5; color: #000; }
.capa { page: capa; break-after: page; counter-reset: page 0; }
.pre { page: pre; break-after: page; }
.textual { page: textual; }
.capa, .rosto { height: 245mm; display: flex; flex-direction: column; justify-content: space-between; text-align: center; }
.capa .topo img { max-width: 100%; max-height: 3.5cm; display: block; margin: 0 auto 12pt; }
.capa .inst, .capa .autores, .rosto .autores { font-weight: bold; text-transform: uppercase; margin: 0; }
.titulo-capa { font-weight: bold; }
.titulo-capa .sub { font-weight: normal; }
.natureza { margin-left: 50%; text-align: justify; font-size: 10pt; line-height: 1.15; }
.natureza p { margin: 0 0 12pt; }
.natureza p.ori { margin: 0; text-indent: 0; }
.local { font-weight: bold; margin: 0; }
.aprov .assin { margin-top: 1.1cm; line-height: 1.15; }
.aprov .linha { width: 9cm; margin: 0 auto 4pt; border-top: 1px solid #000; }
p { margin: 0; text-indent: 1.25cm; text-align: justify; orphans: 2; widows: 2; }
h1, h2, h3, h4, h5 { font-size: 12pt; margin: 0 0 18pt; line-height: 1.5; text-align: left; break-after: avoid; }
* + h1, * + h2, * + h3, * + h4, * + h5 { margin-top: 18pt; }
h1 { font-weight: bold; text-transform: uppercase; ${artigo ? '' : 'break-before: page;'} }
h2 { font-weight: normal; text-transform: uppercase; }
h3 { font-weight: bold; }
h4 { font-weight: normal; font-style: italic; }
h5 { font-weight: normal; }
h1.sem-numero, p.titulo-pre { text-align: center; font-weight: bold; text-transform: uppercase; font-size: 12pt; margin: 0 0 18pt; }
ul, ol { margin: 0; padding-left: 1.6cm; }
li p { text-indent: 0; }
blockquote { margin: 18pt 0 18pt 4cm; font-size: 10pt; line-height: 1.0; }
blockquote p { text-indent: 0; }
.legenda { text-indent: 0; text-align: center; font-size: 10pt; line-height: 1.0; margin-top: 12pt; break-after: avoid; }
.fonte-legenda { text-indent: 0; text-align: center; font-size: 10pt; line-height: 1.0; margin: 4pt 0 12pt; }
.figura { text-align: center; break-inside: avoid; margin-top: 4pt; }
.figura img { max-width: 100%; max-height: 200mm; }
table { border-collapse: collapse; margin: 4pt auto 0; width: 100%; font-size: 10pt; line-height: 1.0; }
td, th { border: 1px solid #000; padding: 2pt 4pt; vertical-align: top; }
td p, th p { text-indent: 0; text-align: left; }
.quebra { break-after: page; }
.resumo p { text-indent: 0; line-height: 1.0; }
.resumo .pc { margin-top: 12pt; }
.toc { list-style: none; padding: 0; margin: 0; }
.toc li { display: flex; align-items: baseline; text-indent: 0; }
.toc li a { color: #000; text-decoration: none; display: flex; flex: 1; align-items: baseline; }
.toc li .num { min-width: 1.6cm; display: inline-block; }
.toc li .ttl { flex: 0 1 auto; }
.toc li .pontos { flex: 1; border-bottom: 1px dotted #000; margin: 0 4pt; transform: translateY(-3pt); }
.toc li a::after { content: target-counter(attr(href), page); }
.toc .n1 { font-weight: bold; text-transform: uppercase; }
.toc .n2 { text-transform: uppercase; }
.toc .n3 { font-weight: bold; }
.toc .n4 { font-style: italic; }
.referencias p { text-indent: 0; text-align: left; line-height: 1.0; margin-bottom: 12pt; }
.artigo-cab { text-align: center; margin-bottom: 18pt; }
.artigo-cab .tit { font-weight: bold; text-transform: uppercase; }
.artigo-cab .autores { text-align: right; margin-top: 18pt; }
.artigo-cab .autores p { text-indent: 0; text-align: right; }
`
}

export function gerarHtml(trabalho, escola) {
  const prep = prepararDocumento(trabalho)
  const modelo = MODELOS[trabalho.tipo] || MODELOS.trabalho
  const op = trabalho.opcoes || {}
  const { titulo, subtitulo } = tituloCapa(trabalho)
  const autores = listaAutores(trabalho)
  const m = trabalho.meta || {}
  const cidade = (m.cidade || escola?.cidade || '').toUpperCase()
  const tituloHtml = `<p class="titulo-capa" style="text-indent:0;text-align:center">${esc(titulo)}${subtitulo ? `<span class="sub">: ${esc(subtitulo)}</span>` : ''}</p>`
  const autoresHtml = autores.map((a) => `<p class="autores" style="text-indent:0;text-align:center">${esc(a)}</p>`).join('')
  const localAno = `<div><p class="local" style="text-indent:0;text-align:center">${esc(cidade)}</p><p class="local" style="text-indent:0;text-align:center">${esc(m.ano)}</p></div>`
  let html = ''

  const resumoHtml = (tituloResumo) => `
    <p class="titulo-pre">${tituloResumo}</p>
    <div class="resumo">${String(trabalho.resumo || '').split(/\n+/).filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join('') || '<p>&nbsp;</p>'}
    <p class="pc"><strong>Palavras-chave:</strong> ${esc(trabalho.palavrasChave)}</p></div>`

  if (modelo.artigo) {
    html += `<section class="textual">
      <div class="artigo-cab"><p class="tit" style="text-indent:0;text-align:center">${esc(titulo)}${subtitulo ? `: <span style="font-weight:normal;text-transform:none">${esc(subtitulo)}</span>` : ''}</p>
      <div class="autores">${autores.map((a) => `<p>${esc(a)}</p>`).join('')}</div></div>
      ${op.resumo ? `<div style="margin-bottom:18pt">${resumoHtml('RESUMO')}</div>` : ''}
      ${(prep.textual.content || []).map(render).join('')}`
  } else {
    const topo = escola?.cabecalhoImg ? `<img src="${escola.cabecalhoImg}" alt="">` : ''
    html += `<section class="capa">
      <div class="topo">${topo}<p class="inst" style="text-indent:0;text-align:center">${esc(escola?.instituicao || '')}</p>
      ${m.curso ? `<p class="inst" style="text-indent:0;text-align:center">CURSO TÉCNICO EM ${esc(m.curso).toUpperCase()}</p>` : ''}
      <div style="height:1.5cm"></div>${autoresHtml}</div>
      ${tituloHtml}
      ${localAno}
    </section>`
    if (op.folhaRosto) {
      html += `<section class="pre rosto">
        <div>${autoresHtml}</div>
        ${tituloHtml}
        <div class="natureza"><p>${esc(naturezaTexto(trabalho, escola))}</p>
        ${(() => { const o = orientadores(trabalho); return !o.nomes.length ? '' : o.nomes.length === 1 ? `<p>${o.rotulo}: ${esc(o.nomes[0])}</p>` : `<p class="ori">${o.rotulo}:</p>${o.nomes.map((n) => `<p class="ori">${esc(n)}</p>`).join('')}` })()}</div>
        ${localAno}
      </section>`
    }
    if (op.folhaAprovacao) {
      const banca = membrosBanca(m.banca)
      const c = 'style="text-indent:0;text-align:center"'
      html += `<section class="pre rosto aprov">
        <div>${autoresHtml}</div>
        ${tituloHtml}
        <div class="natureza"><p>${esc(naturezaTexto(trabalho, escola))}</p></div>
        <p ${c}>Aprovado em: ${esc(m.dataAprovacao || '____/____/________')}</p>
        <div><p ${c}><strong>BANCA EXAMINADORA</strong></p>
        ${banca.map((b) => `<div class="assin"><div class="linha"></div><p ${c}>${esc(b.nome)}</p>${b.inst ? `<p ${c}>${esc(b.inst)}</p>` : ''}</div>`).join('')}</div>
        <div></div>
      </section>`
    }
    if (op.agradecimentos) html += `<section class="pre"><p class="titulo-pre">AGRADECIMENTOS</p><div class="agradec">${String(trabalho.agradecimentos || '').split(/\n+/).filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join('') || '<p>&nbsp;</p>'}</div></section>`
    if (op.resumo) html += `<section class="pre">${resumoHtml('RESUMO')}</section>`
    if (op.sumario) {
      const itens = prep.sumario.map((s) => `<li class="n${s.nivel}${s.semNumero ? ' sn' : ''}"><a href="#${s.id}"><span class="num">${esc(s.numero)}</span><span class="ttl">${esc(s.texto)}</span><span class="pontos"></span></a></li>`).join('')
      html += `<section class="pre"><p class="titulo-pre">SUMÁRIO</p><ul class="toc">${itens}</ul></section>`
    }
    html += `<section class="textual">${(prep.textual.content || []).map(render).join('')}`
  }

  html += `<h1 id="${prep.idRefs}" class="sem-numero">REFERÊNCIAS</h1>
    <div class="referencias">${prep.referencias.map((r) => `<p>${refHtml(r)}</p>`).join('') || '<p>&nbsp;</p>'}</div>`
  html += (prep.pos.content || []).map(render).join('')
  html += '</section>'
  return { html, css: cssAbnt(trabalho), prep }
}

// Documento completo para o iframe de pré-visualização (com Paged.js)
export function documentoPaginado(trabalho, escola, urlPagedJs) {
  const { html, css } = gerarHtml(trabalho, escola)
  const titulo = esc(trabalho.titulo || 'Trabalho')
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${titulo}</title>
<style>${css}</style>
<style data-pagedjs-ignore>
@media screen {
  html, body { background: #cbd5e1; }
  .pagedjs_pages { display: flex; flex-direction: column; align-items: center; padding: 24px 0; }
  .pagedjs_page { background: #fff; box-shadow: 0 2px 10px rgba(0,0,0,.25); margin: 0 auto 24px; flex: none; }
  .pagedjs_pages { zoom: var(--zoom, 1); }
  body.duas .pagedjs_pages { flex-direction: row; flex-wrap: wrap; justify-content: center; align-items: flex-start;
    gap: 24px; width: calc(2 * 210mm + 24px); margin: 0 auto; padding: 24px 0; }
  body.duas .pagedjs_page { margin: 0; }
}
</style>
<script>
window.PagedConfig = { auto: true, after: (flow) => { parent.postMessage({ tipo: 'paginado', paginas: flow.total }, '*') } };
</script>
<script src="${urlPagedJs}"></script>
</head><body>${html}</body></html>`
}
