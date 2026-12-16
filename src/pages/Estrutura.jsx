// Abas organizadas pela estrutura da ABNT NBR 14724:
// elementos pré-textuais, textuais e pós-textuais
import { useEffect, useRef, useState } from 'react'
import { dividirSecoes, juntarSecoes, contadoresAntes, dicaSecao, tipoSecao, SUGESTOES_SECAO } from '../lib/render/secoes'
import { MODELOS, naturezaTexto } from '../lib/abnt/modelos'
import EditorTexto from '../editor/EditorTexto'
import PainelReferencias from '../components/PainelReferencias'
import { Campo, inputCls } from '../components/ui'

export const PARTES = [
  { id: 'pre', nome: 'Elementos pré-textuais', resumo: 'Capa, folha de rosto, resumo e sumário' },
  { id: 'texto', nome: 'Elementos textuais', resumo: 'Introdução, desenvolvimento e conclusão' },
  { id: 'pos', nome: 'Elementos pós-textuais', resumo: 'Referências, apêndices e anexos' },
  { id: 'previa', nome: 'Visualizar trabalho', resumo: 'Páginas prontas, atualizadas a cada mudança' },
]
export const PARTES_ARTIGO = [
  { id: 'pre', nome: 'Elementos pré-textuais', resumo: 'Título, autoria, resumo e palavras-chave' },
  { id: 'texto', nome: 'Elementos textuais', resumo: 'Introdução, desenvolvimento e considerações finais' },
  { id: 'pos', nome: 'Elementos pós-textuais', resumo: 'Referências, apêndices e anexos' },
  { id: 'previa', nome: 'Visualizar trabalho', resumo: 'Páginas prontas, atualizadas a cada mudança' },
]

function Selo({ tipo }) {
  const cls = tipo === 'Obrigatório' ? 'bg-emerald-100 text-emerald-800' : tipo === 'Automático' ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-600'
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{tipo}</span>
}

function Bloco({ id, ordem, titulo, tipo, ativo = true, onAlternar, dica, children }) {
  return (
    <section id={`el-${id}`} className={`scroll-mt-40 rounded-xl border bg-white shadow-sm ${ativo ? '' : 'opacity-70'}`}>
      <header className="flex flex-wrap items-center gap-2 border-b px-5 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-sm font-semibold text-white">{ordem}</span>
        <h3 className="font-semibold text-slate-800">{titulo}</h3>
        <Selo tipo={tipo} />
        {onAlternar && (
          <label className="ml-auto flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={ativo} onChange={(e) => onAlternar(e.target.checked)} /> Incluir no trabalho
          </label>
        )}
      </header>
      {dica && <p className="px-5 pt-3 text-xs text-slate-500">{dica}</p>}
      {ativo && children && <div className="space-y-4 p-5">{children}</div>}
    </section>
  )
}

function Indice({ itens, titulo = 'Ordem no trabalho', onIr, vazio }) {
  return (
    <nav className="sticky top-40 hidden max-h-[calc(100vh-11rem)] w-60 shrink-0 self-start overflow-y-auto rounded-xl border bg-white p-3 text-sm lg:block">
      <div className="mb-2 text-xs font-semibold uppercase text-slate-500">{titulo}</div>
      {!itens.length && vazio && <p className="px-2 text-xs text-slate-400">{vazio}</p>}
      <ol className="space-y-1">
        {itens.map((i, n) => (
          <li key={i.id}>
            <a href={`#el-${i.id}`} onClick={(e) => { e.preventDefault(); onIr ? onIr(n) : document.getElementById(`el-${i.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}
              style={{ paddingLeft: `${0.5 + (i.recuo || 0) * 0.75}rem` }}
              className={`flex items-baseline gap-2 rounded py-1 pr-2 hover:bg-slate-50 ${i.ativo === false ? 'text-slate-400 line-through' : 'text-slate-700'} ${i.forte ? 'font-semibold' : ''}`}>
              <span className="shrink-0 text-xs text-slate-400">{i.num ?? n + 1}</span><span className="min-w-0 break-words">{i.nome}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

// ======================= PRÉ-TEXTUAIS =======================
export function AbaPreTextuais({ trabalho, alterar, somenteLeitura, escola, sumario }) {
  const m = trabalho.meta || {}
  const op = trabalho.opcoes || {}
  const modelo = MODELOS[trabalho.tipo] || MODELOS.trabalho
  const setMeta = (k, v) => alterar({ meta: { ...m, [k]: v } })
  const setOp = (k, v) => alterar({ opcoes: { ...op, [k]: v } })
  const ehTcc = trabalho.tipo === 'tcc'
  const palavras = String(trabalho.resumo || '').trim().split(/\s+/).filter(Boolean).length

  const campoTitulo = (
    <>
      <Campo rotulo="Título"><input className={inputCls} value={trabalho.titulo || ''} onChange={(e) => alterar({ titulo: e.target.value })} /></Campo>
      <Campo rotulo="Subtítulo (opcional)" dica="Aparece depois de dois-pontos, sem negrito."><input className={inputCls} value={m.subtitulo || ''} onChange={(e) => setMeta('subtitulo', e.target.value)} /></Campo>
    </>
  )
  const campoAutores = (
    <Campo rotulo="Autor(es) — um nome completo por linha"><textarea rows={3} className={inputCls} value={m.autores || ''} onChange={(e) => setMeta('autores', e.target.value)} /></Campo>
  )
  const blocoResumo = (
    <>
      <Campo rotulo="Resumo" dica="Parágrafo único, de 150 a 500 palavras (artigo: 100 a 250): objetivo, método, resultados e conclusões.">
        <textarea rows={8} className={inputCls} value={trabalho.resumo || ''} onChange={(e) => alterar({ resumo: e.target.value })} />
      </Campo>
      <p className={`text-xs ${palavras && (palavras < (modelo.artigo ? 100 : 150) || palavras > (modelo.artigo ? 250 : 500)) ? 'text-amber-700' : 'text-slate-500'}`}>{palavras} palavras</p>
      <Campo rotulo="Palavras-chave" dica="De 3 a 5, separadas por ponto. Ex.: Capital de giro. Fluxo de caixa. Pequenas empresas.">
        <input className={inputCls} value={trabalho.palavrasChave || ''} onChange={(e) => alterar({ palavrasChave: e.target.value })} />
      </Campo>
    </>
  )

  const formatacao = (n) => (
    <Bloco id="formatacao" ordem={n} titulo="Formatação geral" tipo="Automático"
      dica="A4, margens 3 cm (superior e esquerda) e 2 cm (inferior e direita), letra 12, espaço 1,5 e recuo de 1,25 cm são aplicados automaticamente.">
      <Campo rotulo="Fonte do texto">
        <select className={inputCls} value={op.fonte || 'Arial'} onChange={(e) => setOp('fonte', e.target.value)}>
          <option>Arial</option><option>Times New Roman</option>
        </select>
      </Campo>
    </Bloco>
  )

  if (modelo.artigo) {
    const itens = [{ id: 'titulo', nome: 'Título e subtítulo' }, { id: 'autoria', nome: 'Autoria' }, { id: 'resumo', nome: 'Resumo e palavras-chave', ativo: !!op.resumo }]
    return (
      <div className="flex gap-4">
        <Indice itens={itens} />
        <fieldset disabled={somenteLeitura} className="min-w-0 flex-1 space-y-4">
          <Bloco id="titulo" ordem={1} titulo="Título e subtítulo" tipo="Obrigatório">{campoTitulo}</Bloco>
          <Bloco id="autoria" ordem={2} titulo="Autoria" tipo="Obrigatório" dica="Os nomes aparecem alinhados à direita, abaixo do título.">{campoAutores}</Bloco>
          <Bloco id="aprovacao" ordem={3} titulo="Folha de aprovação" tipo="Opcional" ativo={!!op.folhaAprovacao} onAlternar={(v) => setOp('folhaAprovacao', v)}
          dica="Usada quando o trabalho é apresentado a uma banca. Traz autores, título, natureza, data de aprovação e os nomes da banca, com linha para assinatura. Marque “Incluir no trabalho” para usar.">
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo rotulo="Data de aprovação" dica="Vazio: deixa a linha para preencher à mão.">
              <input className={inputCls} value={m.dataAprovacao || ''} onChange={(e) => setMeta('dataAprovacao', e.target.value)} placeholder="ex.: 10/12/2026" />
            </Campo>
            <div className="sm:col-span-2">
              <Campo rotulo="Banca examinadora — um membro por linha" dica="Formato: Nome – Instituição. Ex.: Prof. Maria Souza – CEDUP Hermann Hering">
                <textarea rows={3} className={inputCls} value={m.banca || ''} onChange={(e) => setMeta('banca', e.target.value)}
                  placeholder={`${m.orientador || 'Prof. Orientador(a)'} – ${escola?.sigla || 'CEDUP Hermann Hering'}\nProf. Avaliador(a) – ${escola?.sigla || 'CEDUP Hermann Hering'}`} />
              </Campo>
            </div>
          </div>
        </Bloco>

        <Bloco id="resumo" ordem={4} titulo="Resumo e palavras-chave" tipo="Obrigatório" ativo={!!op.resumo} onAlternar={(v) => setOp('resumo', v)}>{blocoResumo}</Bloco>
          {formatacao(4)}
        </fieldset>
      </div>
    )
  }

  const itens = [
    { id: 'capa', nome: 'Capa' },
    { id: 'rosto', nome: 'Folha de rosto', ativo: !!op.folhaRosto },
    { id: 'aprovacao', nome: 'Folha de aprovação', ativo: !!op.folhaAprovacao },
    { id: 'agradecimentos', nome: 'Agradecimentos', ativo: !!op.agradecimentos },
    { id: 'resumo', nome: 'Resumo', ativo: !!op.resumo },
    { id: 'sumario', nome: 'Sumário', ativo: !!op.sumario },
  ]
  return (
    <div className="flex gap-4">
      <Indice itens={itens} />
      <fieldset disabled={somenteLeitura} className="min-w-0 flex-1 space-y-4">
        <Bloco id="capa" ordem={1} titulo="Capa" tipo="Obrigatório"
          dica={`Leva o cabeçalho oficial da escola, ${escola?.instituicao || 'a instituição'}, o curso, os autores, o título, a cidade e o ano.`}>
          {campoTitulo}
          {campoAutores}
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Curso técnico em..." dica="ex.: Administração, Contabilidade"><input className={inputCls} value={m.curso || ''} onChange={(e) => setMeta('curso', e.target.value)} /></Campo>
            <Campo rotulo="Turma" dica="Não aparece no trabalho; ajuda o professor a localizar."><input className={inputCls} value={m.turma || ''} onChange={(e) => setMeta('turma', e.target.value)} placeholder="ex.: ADM 201" /></Campo>
            <Campo rotulo="Cidade"><input className={inputCls} value={m.cidade || ''} onChange={(e) => setMeta('cidade', e.target.value)} /></Campo>
            <Campo rotulo="Ano"><input className={inputCls} value={m.ano || ''} onChange={(e) => setMeta('ano', e.target.value)} /></Campo>
          </div>
        </Bloco>

        <Bloco id="rosto" ordem={2} titulo="Folha de rosto" tipo="Obrigatório" ativo={!!op.folhaRosto} onAlternar={(v) => setOp('folhaRosto', v)}
          dica="Repete autores, título, cidade e ano da capa e acrescenta a natureza do trabalho e o professor ou orientador.">
          <div className="grid gap-4 sm:grid-cols-2">
            {trabalho.tipo === 'trabalho' && <Campo rotulo="Componente curricular (disciplina)"><input className={inputCls} value={m.disciplina || ''} onChange={(e) => setMeta('disciplina', e.target.value)} /></Campo>}
            <Campo rotulo={`${trabalho.tipo === 'trabalho' ? 'Professor(a)' : 'Orientador(a)'} — um nome por linha`} dica="Mais de um professor? Escreva um nome em cada linha.">
              <textarea rows={trabalho.tipo === 'plano' ? 4 : 2} className={inputCls} value={m.orientador || ''} onChange={(e) => setMeta('orientador', e.target.value)} placeholder="ex.: Prof. Nome Sobrenome" /></Campo>
          </div>
          <Campo rotulo="Natureza do trabalho" dica="Deixe em branco para usar o texto padrão (mostrado em cinza).">
            <textarea rows={3} className={inputCls} value={m.natureza || ''} onChange={(e) => setMeta('natureza', e.target.value)} placeholder={naturezaTexto({ ...trabalho, meta: { ...m, natureza: '' } }, escola)} />
          </Campo>
        </Bloco>

        <Bloco id="aprovacao" ordem={3} titulo="Folha de aprovação" tipo="Opcional" ativo={!!op.folhaAprovacao} onAlternar={(v) => setOp('folhaAprovacao', v)}
          dica="Usada quando o trabalho é apresentado a uma banca. Traz autores, título, natureza, data de aprovação e os nomes da banca, com linha para assinatura. Marque “Incluir no trabalho” para usar.">
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo rotulo="Data de aprovação" dica="Vazio: deixa a linha para preencher à mão.">
              <input className={inputCls} value={m.dataAprovacao || ''} onChange={(e) => setMeta('dataAprovacao', e.target.value)} placeholder="ex.: 10/12/2026" />
            </Campo>
            <div className="sm:col-span-2">
              <Campo rotulo="Banca examinadora — um membro por linha" dica="Formato: Nome – Instituição. Ex.: Prof. Maria Souza – CEDUP Hermann Hering">
                <textarea rows={3} className={inputCls} value={m.banca || ''} onChange={(e) => setMeta('banca', e.target.value)}
                  placeholder={`${m.orientador || 'Prof. Orientador(a)'} – ${escola?.sigla || 'CEDUP Hermann Hering'}\nProf. Avaliador(a) – ${escola?.sigla || 'CEDUP Hermann Hering'}`} />
              </Campo>
            </div>
          </div>
        </Bloco>

        <Bloco id="agradecimentos" ordem={4} titulo="Agradecimentos" tipo="Opcional" ativo={!!op.agradecimentos} onAlternar={(v) => setOp('agradecimentos', v)}
          dica="Texto curto dirigido a quem contribuiu com o trabalho. Fica numa página própria, antes do resumo. Marque “Incluir no trabalho” para usar.">
          <Campo rotulo="Texto dos agradecimentos" dica="Cada parágrafo em uma linha (tecle Enter para começar outro).">
            <textarea rows={5} className={inputCls} value={trabalho.agradecimentos || ''} onChange={(e) => alterar({ agradecimentos: e.target.value })} />
          </Campo>
        </Bloco>

        <Bloco id="resumo" ordem={5} titulo="Resumo" tipo={ehTcc ? 'Obrigatório' : 'Opcional'} ativo={!!op.resumo} onAlternar={(v) => setOp('resumo', v)}
          dica={ehTcc ? undefined : 'Obrigatório em TCC; opcional em trabalhos escolares e relatórios.'}>
          {blocoResumo}
        </Bloco>

        <Bloco id="sumario" ordem={6} titulo="Sumário" tipo="Automático" ativo={!!op.sumario} onAlternar={(v) => setOp('sumario', v)}
          dica="Montado a partir dos títulos dos elementos textuais, com os números de página. Para mudar, altere os títulos no texto.">
          <ul className="space-y-0.5 rounded-lg bg-slate-50 p-3 font-[Arial] text-sm">
            {sumario.map((s) => (
              <li key={s.id} className={`flex gap-3 ${s.nivel === 1 ? 'font-bold uppercase' : s.nivel === 2 ? 'uppercase' : s.nivel === 3 ? 'font-semibold' : s.nivel === 4 ? 'italic' : ''}`}>
                <span className="w-12 shrink-0 text-slate-500">{s.numero}</span><span>{s.texto}</span>
              </li>
            ))}
          </ul>
        </Bloco>

        {formatacao(7)}
      </fieldset>
    </div>
  )
}

// ======================= TEXTUAIS =======================
export function AbaTextuais({ trabalho, alterar, podeEditar, setTrecho, sumario }) {
  const artigo = MODELOS[trabalho.tipo]?.artigo
  const area = useRef(null)
  const [secoes, setSecoes] = useState(() => dividirSecoes(trabalho.conteudo))
  const [nova, setNova] = useState('')

  // Quem só lê (professor) acompanha sempre a versão mais recente
  useEffect(() => { if (!podeEditar) setSecoes(dividirSecoes(trabalho.conteudo)) }, [trabalho.conteudo, podeEditar])

  const aplicar = (lista) => { setSecoes(lista); alterar({ conteudo: juntarSecoes(lista) }) }
  const mudar = (id, campos) => aplicar(secoes.map((x) => (x.id === id ? { ...x, ...campos } : x)))
  const mover = (i, d) => { const l = [...secoes]; const [x] = l.splice(i, 1); l.splice(i + d, 0, x); aplicar(l) }
  const remover = (i) => { if (confirm(`Excluir a seção "${secoes[i].titulo || 'sem título'}" e todo o seu texto?`)) aplicar(secoes.filter((_, j) => j !== i)) }
  const adicionar = (titulo) => {
    const l = [...secoes]
    const pos = l.length > 1 ? l.length - 1 : l.length // antes da conclusão
    l.splice(pos, 0, { id: Math.random().toString(36).slice(2, 10), titulo: titulo || 'Nova seção', corpo: JSON.stringify({ type: 'doc', content: [{ type: 'paragraph' }] }) })
    aplicar(l); setNova('')
    setTimeout(() => document.getElementById(`el-sec-${pos}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
  }

  const contadores = contadoresAntes(secoes)
  let num = 0
  const numeros = secoes.map((x) => (x.titulo.trim() ? ++num : ''))

  const fim = sumario.findIndex((x) => x.texto === 'REFERÊNCIAS' && x.semNumero)
  const titulos = (fim === -1 ? sumario : sumario.slice(0, fim)).map((x) => ({
    id: x.id, nome: x.texto, num: x.numero || '–', recuo: x.nivel - 1, forte: x.nivel === 1, nivel: x.nivel,
  }))
  const ir = (n) => {
    const alvo = titulos[n]
    let el
    if (alvo.nivel === 1) {
      const k = titulos.slice(0, n).filter((t) => t.nivel === 1).length
      el = document.getElementById(`el-sec-${secoes.findIndex((x, i) => x.titulo.trim() && numeros[i] === k + 1)}`)
    } else {
      const k = titulos.slice(0, n).filter((t) => t.nivel > 1).length
      el = area.current?.querySelectorAll('.ProseMirror h2, .ProseMirror h3, .ProseMirror h4, .ProseMirror h5')[k]
    }
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 180, behavior: 'smooth' })
  }

  return (
    <div className="flex gap-4">
      <Indice itens={titulos} titulo="Seções do texto" onIr={ir} vazio="Nenhuma seção ainda." />
      <div ref={area} className="min-w-0 flex-1 space-y-4">
        <p className="rounded-lg bg-white px-4 py-2.5 text-sm text-slate-600 shadow-sm">
          Parte principal do trabalho: <b>introdução</b>, <b>desenvolvimento</b> e <b>{artigo ? 'considerações finais' : 'conclusão'}</b>.
          Cada bloco abaixo é uma seção numerada{artigo ? '' : ' que começa em página nova'}. Dentro dela, use <b>Título 2 a 5</b> para as subseções.
        </p>
        {secoes.map((sec, i) => (
          <section key={sec.id} id={`el-sec-${i}`} className="scroll-mt-44 rounded-xl border bg-white shadow-sm">
            <header className="flex flex-wrap items-center gap-2 border-b px-5 py-3">
              <span className="flex h-7 min-w-[1.75rem] items-center justify-center rounded-full bg-emerald-700 px-1 text-sm font-semibold text-white">{numeros[i] || '–'}</span>
              <input value={sec.titulo} disabled={!podeEditar} onChange={(e) => mudar(sec.id, { titulo: e.target.value })}
                placeholder="Título da seção" aria-label="Título da seção"
                className="min-w-0 flex-1 rounded-lg border border-transparent bg-white px-2 py-1 text-base font-semibold uppercase text-slate-800 hover:border-slate-200 focus:border-emerald-500 focus:outline-none disabled:bg-white" />
              <Selo tipo={tipoSecao(sec.titulo, i, secoes.length)} />
              {podeEditar && (
                <span className="flex gap-1">
                  <button className="rounded px-2 py-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30" title="Mover para cima" disabled={i === 0} onClick={() => mover(i, -1)}>↑</button>
                  <button className="rounded px-2 py-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30" title="Mover para baixo" disabled={i === secoes.length - 1} onClick={() => mover(i, 1)}>↓</button>
                  <button className="rounded px-2 py-1 text-red-600 hover:bg-red-50" title="Excluir seção" onClick={() => remover(i)}>✕</button>
                </span>
              )}
            </header>
            <p className="px-5 pt-3 text-xs text-slate-500">{dicaSecao(sec.titulo)}</p>
            <div className="p-5 pt-3">
              <EditorTexto valor={sec.corpo} onChange={(v) => mudar(sec.id, { corpo: v })} somenteLeitura={!podeEditar}
                referencias={trabalho.referencias || []} fonte={trabalho.opcoes?.fonte} onSelecao={setTrecho}
                secao={{ numero: numeros[i] || 0, cont: contadores[i] }}
                placeholder={`Escreva aqui o texto de ${sec.titulo || 'esta seção'}...`} />
            </div>
          </section>
        ))}
        {podeEditar && (
          <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white/60 p-4">
            <div className="mb-2 text-sm font-medium text-slate-700">+ Adicionar seção (entra antes da {artigo ? 'última seção' : 'conclusão'})</div>
            <div className="flex flex-wrap gap-2">
              {SUGESTOES_SECAO.filter((x) => !secoes.some((sc) => sc.titulo.trim().toLowerCase() === x.toLowerCase())).map((x) => (
                <button key={x} className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm hover:border-emerald-600 hover:bg-emerald-50" onClick={() => adicionar(x)}>{x}</button>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input className={inputCls} value={nova} onChange={(e) => setNova(e.target.value)} placeholder="Ou digite o título de outra seção" onKeyDown={(e) => e.key === 'Enter' && nova.trim() && adicionar(nova.trim())} />
              <button className="shrink-0 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50" disabled={!nova.trim()} onClick={() => adicionar(nova.trim())}>Adicionar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ======================= PÓS-TEXTUAIS =======================
export function AbaPosTextuais({ trabalho, alterar, podeEditar, setTrecho, naoCitadas }) {
  const refs = trabalho.referencias || []
  const itens = [{ id: 'referencias', nome: `Referências (${refs.length})` }, { id: 'apendices', nome: 'Apêndices e anexos' }]
  return (
    <div className="flex gap-4">
      <Indice itens={itens} />
      <div className="min-w-0 flex-1 space-y-4">
        <Bloco id="referencias" ordem={1} titulo="Referências" tipo="Obrigatório"
          dica="Lista de todas as obras citadas, em ordem alfabética, formatada pela NBR 6023. Cadastre aqui e cite no texto pelo botão ❝ Citação.">
          <PainelReferencias referencias={refs} onChange={(r) => alterar({ referencias: r })} somenteLeitura={!podeEditar} naoCitadas={naoCitadas} />
        </Bloco>
        <Bloco id="apendices" ordem={2} titulo="Apêndices e anexos" tipo="Opcional"
          dica="Apêndice: material elaborado por você (ex.: questionário). Anexo: material de outro autor (ex.: contrato social). Crie cada um com Título 1 e o botão Sem nº: APÊNDICE A – Título, ANEXO A – Título.">
          <EditorTexto valor={trabalho.posTextual} onChange={(v) => alterar({ posTextual: v })} somenteLeitura={!podeEditar}
            referencias={refs} fonte={trabalho.opcoes?.fonte} onSelecao={setTrecho} placeholder="Apêndices e anexos (opcional). Deixe vazio se não houver." />
        </Bloco>
      </div>
    </div>
  )
}
