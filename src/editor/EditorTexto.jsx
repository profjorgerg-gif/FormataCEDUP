import { useEffect, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import { extensoes } from './extensoes'
import { Modal, Campo, inputCls, btnPri, btnSec } from '../components/ui'
import { formatarCitacao, referenciaTexto, ordenarReferencias } from '../lib/abnt/referencias'
import { comprimirImagem } from '../lib/imagem'

const ler = (s) => { try { return s ? JSON.parse(s) : '' } catch { return '' } }

function Botao({ ativo, onClick, titulo, children, disabled }) {
  return (
    <button type="button" title={titulo} disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className={`min-w-[2rem] rounded px-2 py-1 text-sm ${ativo ? 'bg-emerald-100 text-emerald-900' : 'text-slate-700 hover:bg-slate-100'} disabled:opacity-40`}>
      {children}
    </button>
  )
}

const Sep = () => <span className="mx-1 h-6 w-px bg-slate-200" />

export default function EditorTexto({ valor, onChange, somenteLeitura, referencias, placeholder, onSelecao, fonte, secao }) {
  const [dlg, setDlg] = useState(null)
  const primeira = useRef(true)
  const editor = useEditor({
    extensions: extensoes(placeholder || 'Comece a escrever...'),
    content: ler(valor),
    editable: !somenteLeitura,
    // Só salva mudanças feitas pela pessoa (ignora ajustes automáticos ao abrir)
    onUpdate: ({ editor, transaction }) => { if (transaction.docChanged && editor.isFocused) onChange?.(JSON.stringify(editor.getJSON())) },
    onSelectionUpdate: ({ editor }) => {
      const { from, to } = editor.state.selection
      onSelecao?.(from !== to ? editor.state.doc.textBetween(from, to, ' ') : '')
    },
  })

  useEffect(() => { editor?.setEditable(!somenteLeitura) }, [editor, somenteLeitura])

  // Quando o conteúdo muda por fora (ex.: professor vendo atualização), recarrega
  useEffect(() => {
    if (!editor) return
    if (primeira.current) { primeira.current = false; return }
    if (somenteLeitura && valor !== JSON.stringify(editor.getJSON())) editor.commands.setContent(ler(valor), false)
  }, [valor, somenteLeitura, editor])

  if (!editor) return null
  const nivelAtual = [1, 2, 3, 4, 5].find((l) => editor.isActive('heading', { level: l })) || 0
  const semNumero = editor.isActive('heading') && editor.getAttributes('heading').semNumero

  const definirEstilo = (v) => {
    const c = editor.chain().focus()
    if (v === '0') c.setParagraph().run()
    else if (v === 'citacao') c.setParagraph().toggleBlockquote().run()
    else c.setHeading({ level: Number(v) }).run()
  }

  return (
    <div className={`${fonte === 'Times New Roman' ? 'fonte-times' : ''} ${secao ? 'modo-secao' : ''}`}
      style={secao ? { counterReset: `h1 ${secao.numero} Figura ${secao.cont.Figura} Tabela ${secao.cont.Tabela} Quadro ${secao.cont.Quadro} Gráfico ${secao.cont['Gráfico']}` } : undefined}>
      {!somenteLeitura && (
        <div className="sticky top-[168px] z-20 mb-3 flex flex-wrap items-center gap-0.5 rounded-lg border bg-white p-1.5 shadow-sm">
          <select className="rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900" title="Estilo do parágrafo"
            value={editor.isActive('blockquote') ? 'citacao' : String(nivelAtual)} onChange={(e) => definirEstilo(e.target.value)}>
            <option value="0">Texto normal</option>
            {!secao && <option value="1">Título 1 – SEÇÃO PRIMÁRIA</option>}
            <option value="2">{secao ? `Título 2 – SUBSEÇÃO (${secao.numero}.1)` : 'Título 2 – SEÇÃO SECUNDÁRIA'}</option>
            <option value="3">Título 3 – Seção terciária</option>
            <option value="4">Título 4 – Seção quaternária</option>
            <option value="5">Título 5 – Seção quinária</option>
            <option value="citacao">Citação longa (+ de 3 linhas)</option>
          </select>
          {nivelAtual === 1 && !secao && (
            <Botao ativo={semNumero} titulo="Título sem número, centralizado (ex.: APÊNDICE A, ANEXO A)"
              onClick={() => editor.chain().focus().updateAttributes('heading', { semNumero: !semNumero }).run()}>Sem nº</Botao>
          )}
          <Sep />
          <Botao ativo={editor.isActive('bold')} titulo="Negrito (Ctrl+B)" onClick={() => editor.chain().focus().toggleBold().run()}><b>N</b></Botao>
          <Botao ativo={editor.isActive('italic')} titulo="Itálico (Ctrl+I)" onClick={() => editor.chain().focus().toggleItalic().run()}><i>I</i></Botao>
          <Botao ativo={editor.isActive('underline')} titulo="Sublinhado (Ctrl+U)" onClick={() => editor.chain().focus().toggleUnderline().run()}><u>S</u></Botao>
          <Sep />
          <Botao ativo={editor.isActive('bulletList')} titulo="Lista com marcadores" onClick={() => editor.chain().focus().toggleBulletList().run()}>• Lista</Botao>
          <Botao ativo={editor.isActive('orderedList')} titulo="Lista numerada" onClick={() => editor.chain().focus().toggleOrderedList().run()}>1. Lista</Botao>
          <Botao ativo={editor.isActive({ textAlign: 'center' })} titulo="Centralizar parágrafo" onClick={() => editor.chain().focus().setTextAlign(editor.isActive({ textAlign: 'center' }) ? 'justify' : 'center').run()}>≡</Botao>
          <Sep />
          <Botao titulo="Inserir citação de uma referência cadastrada" onClick={() => setDlg('citacao')}>❝ Citação</Botao>
          <Botao titulo="Inserir figura (imagem) com legenda e fonte" onClick={() => setDlg('figura')}>🖼 Figura</Botao>
          <Botao titulo="Inserir tabela ou quadro com legenda e fonte" onClick={() => setDlg('tabela')}>▦ Tabela</Botao>
          <Botao titulo="Forçar quebra de página" onClick={() => editor.chain().focus().setHorizontalRule().run()}>⤓ Quebra</Botao>
          {editor.isActive('table') && (
            <>
              <Sep />
              <Botao titulo="Adicionar linha abaixo" onClick={() => editor.chain().focus().addRowAfter().run()}>+ Linha</Botao>
              <Botao titulo="Adicionar coluna à direita" onClick={() => editor.chain().focus().addColumnAfter().run()}>+ Coluna</Botao>
              <Botao titulo="Excluir linha" onClick={() => editor.chain().focus().deleteRow().run()}>− Linha</Botao>
              <Botao titulo="Excluir coluna" onClick={() => editor.chain().focus().deleteColumn().run()}>− Coluna</Botao>
              <Botao titulo="Excluir tabela" onClick={() => editor.chain().focus().deleteTable().run()}>✕ Tabela</Botao>
            </>
          )}
          {editor.isActive('image') && (
            <>
              <Sep />
              <span className="text-xs text-slate-500">Largura:</span>
              {[40, 60, 80, 100].map((p) => (
                <Botao key={p} ativo={editor.getAttributes('image').largura === p} onClick={() => editor.chain().focus().updateAttributes('image', { largura: p }).run()}>{p}%</Botao>
              ))}
            </>
          )}
          <Sep />
          <Botao titulo="Desfazer (Ctrl+Z)" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>↶</Botao>
          <Botao titulo="Refazer (Ctrl+Y)" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>↷</Botao>
        </div>
      )}
      {/* Em modo de leitura (professor), o trecho selecionado vem da seleção do navegador */}
      <div className={secao ? 'folha folha-secao' : 'folha'}
        onMouseUp={() => { if (somenteLeitura) setTimeout(() => onSelecao?.(String(window.getSelection?.() || '').replace(/\s+/g, ' ').trim()), 0) }}>
        <EditorContent editor={editor} />
      </div>
      <DialogoCitacao aberto={dlg === 'citacao'} onFechar={() => setDlg(null)} referencias={referencias}
        onInserir={(attrs) => { editor.chain().focus().insertContent({ type: 'citacao', attrs }).run(); setDlg(null) }} />
      <DialogoFigura aberto={dlg === 'figura'} onFechar={() => setDlg(null)}
        onInserir={(nos) => { editor.chain().focus().insertContent(nos).run(); setDlg(null) }} />
      <DialogoTabela aberto={dlg === 'tabela'} onFechar={() => setDlg(null)}
        onInserir={(nos) => { editor.chain().focus().insertContent(nos).run(); setDlg(null) }} />
    </div>
  )
}

function DialogoCitacao({ aberto, onFechar, referencias, onInserir }) {
  const [refId, setRefId] = useState('')
  const [modo, setModo] = useState('parentese')
  const [pagina, setPagina] = useState('')
  useEffect(() => { if (aberto) { setRefId(''); setPagina(''); setModo('parentese') } }, [aberto])
  const refs = ordenarReferencias(referencias)
  const ref = refs.find((r) => r.id === refId)
  return (
    <Modal titulo="Inserir citação" aberto={aberto} onFechar={onFechar} largura="max-w-2xl">
      {!refs.length ? (
        <p className="text-sm text-slate-600">Cadastre primeiro a referência na aba <b>Referências</b>. Depois volte aqui para citá-la no texto.</p>
      ) : (
        <div className="space-y-4">
          <Campo rotulo="Qual obra você está citando?">
            <select className={inputCls} value={refId} onChange={(e) => setRefId(e.target.value)}>
              <option value="">Escolha uma referência...</option>
              {refs.map((r) => <option key={r.id} value={r.id}>{referenciaTexto(r).slice(0, 140)}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Como a citação aparece no texto?">
            <div className="space-y-1 text-sm">
              <label className="flex gap-2"><input type="radio" checked={modo === 'parentese'} onChange={() => setModo('parentese')} />
                Entre parênteses, no fim da frase — ex.: ... no período (Silva, 2020).</label>
              <label className="flex gap-2"><input type="radio" checked={modo === 'narrativa'} onChange={() => setModo('narrativa')} />
                Autor no meio da frase — ex.: Segundo Silva (2020), ...</label>
            </div>
          </Campo>
          <Campo rotulo="Página (obrigatória em citação direta, com as palavras do autor)" dica="Deixe vazio em citação indireta (quando você explica com suas palavras).">
            <input className={inputCls} value={pagina} onChange={(e) => setPagina(e.target.value)} placeholder="ex.: 45 ou 45-47" />
          </Campo>
          {ref && <div className="rounded-lg bg-emerald-50 p-3 text-sm">Vai aparecer assim: <b>{formatarCitacao(ref, modo, pagina)}</b></div>}
          <div className="flex justify-end gap-2">
            <button className={btnSec} onClick={onFechar}>Cancelar</button>
            <button className={btnPri} disabled={!ref} onClick={() => onInserir({ refId, modo, pagina })}>Inserir citação</button>
          </div>
        </div>
      )}
    </Modal>
  )
}

function DialogoFigura({ aberto, onFechar, onInserir }) {
  const [img, setImg] = useState(null)
  const [tipo, setTipo] = useState('Figura')
  const [titulo, setTitulo] = useState('')
  const [fonte, setFonte] = useState('')
  const [erro, setErro] = useState('')
  useEffect(() => { if (aberto) { setImg(null); setTitulo(''); setFonte(''); setErro(''); setTipo('Figura') } }, [aberto])
  const escolher = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    try { setErro(''); setImg(await comprimirImagem(f, { png: f.type === 'image/png' && f.size < 300000 })) } catch (x) { setErro(x.message) }
  }
  const t = (text) => (text ? [{ type: 'text', text }] : [])
  return (
    <Modal titulo="Inserir figura" aberto={aberto} onFechar={onFechar}>
      <div className="space-y-4">
        <Campo rotulo="Imagem (foto, gráfico, organograma...)">
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={escolher} className="text-sm" />
        </Campo>
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        {img && <img src={img.src} alt="" className="max-h-48 rounded border" />}
        <Campo rotulo="Tipo">
          <select className={inputCls} value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option>Figura</option><option>Gráfico</option><option>Quadro</option>
          </select>
        </Campo>
        <Campo rotulo="Título da legenda" dica={`Aparece acima da imagem: "${tipo} 1 – ${titulo || 'título'}"`}>
          <input className={inputCls} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="ex.: Organograma da empresa" />
        </Campo>
        <Campo rotulo="Fonte" dica="Aparece abaixo da imagem. Ex.: Elaborado pelo autor (2026) ou Sebrae (2024).">
          <input className={inputCls} value={fonte} onChange={(e) => setFonte(e.target.value)} />
        </Campo>
        <div className="flex justify-end gap-2">
          <button className={btnSec} onClick={onFechar}>Cancelar</button>
          <button className={btnPri} disabled={!img || !titulo.trim()} onClick={() => onInserir([
            { type: 'legenda', attrs: { kind: tipo }, content: t(titulo.trim()) },
            { type: 'image', attrs: { src: img.src, w: img.w, h: img.h, largura: 80 } },
            { type: 'fonte', content: t(fonte.trim() || 'Elaborado pelo autor') },
            { type: 'paragraph' },
          ])}>Inserir</button>
        </div>
      </div>
    </Modal>
  )
}

function DialogoTabela({ aberto, onFechar, onInserir }) {
  const [tipo, setTipo] = useState('Tabela')
  const [linhas, setLinhas] = useState(3)
  const [colunas, setColunas] = useState(3)
  const [titulo, setTitulo] = useState('')
  const [fonte, setFonte] = useState('')
  useEffect(() => { if (aberto) { setTitulo(''); setFonte('') } }, [aberto])
  const t = (text) => (text ? [{ type: 'text', text }] : [])
  const celula = (cab) => ({ type: cab ? 'tableHeader' : 'tableCell', content: [{ type: 'paragraph' }] })
  const tabela = () => ({
    type: 'table',
    content: Array.from({ length: Math.max(1, linhas) }, (_, i) => ({
      type: 'tableRow', content: Array.from({ length: Math.max(1, colunas) }, () => celula(i === 0)),
    })),
  })
  return (
    <Modal titulo="Inserir tabela ou quadro" aberto={aberto} onFechar={onFechar}>
      <div className="space-y-4">
        <Campo rotulo="Tipo" dica="Tabela: dados numéricos. Quadro: informações em texto.">
          <select className={inputCls} value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option>Tabela</option><option>Quadro</option>
          </select>
        </Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo rotulo="Linhas (com o cabeçalho)"><input type="number" min="1" max="40" className={inputCls} value={linhas} onChange={(e) => setLinhas(Number(e.target.value))} /></Campo>
          <Campo rotulo="Colunas"><input type="number" min="1" max="10" className={inputCls} value={colunas} onChange={(e) => setColunas(Number(e.target.value))} /></Campo>
        </div>
        <Campo rotulo="Título da legenda"><input className={inputCls} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="ex.: Indicadores de liquidez (2024-2026)" /></Campo>
        <Campo rotulo="Fonte"><input className={inputCls} value={fonte} onChange={(e) => setFonte(e.target.value)} placeholder="ex.: Dados da pesquisa (2026)" /></Campo>
        <div className="flex justify-end gap-2">
          <button className={btnSec} onClick={onFechar}>Cancelar</button>
          <button className={btnPri} disabled={!titulo.trim()} onClick={() => onInserir([
            { type: 'legenda', attrs: { kind: tipo }, content: t(titulo.trim()) },
            tabela(),
            { type: 'fonte', content: t(fonte.trim() || 'Elaborado pelo autor') },
            { type: 'paragraph' },
          ])}>Inserir</button>
        </div>
      </div>
    </Modal>
  )
}
