// Pré-visualização paginada (Paged.js) que se atualiza a cada modificação,
// com modo de uma ou duas páginas, zoom e tela cheia
import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { documentoPaginado } from '../lib/render/html'
import { embutirPaginacao, imprimir, rotuloImprimir, dicaImprimir } from '../lib/plataforma'
import { btnPri } from './ui'

const LARG_PAGINA = 794 // 210 mm em pixels
const ZOOMS = [['ajustar', 'Ajustar à largura'], ['0.5', '50%'], ['0.75', '75%'], ['1', '100%'], ['1.25', '125%'], ['1.5', '150%']]

function Alternar({ valor, opcoes, onChange }) {
  return (
    <div className="flex rounded-lg border border-slate-300 bg-white p-0.5 text-sm">
      {opcoes.map(([v, r]) => (
        <button key={v} onClick={() => onChange(v)} className={`rounded-md px-2.5 py-1 ${valor === v ? 'bg-emerald-700 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>{r}</button>
      ))}
    </div>
  )
}

export default function PreviaPaginada({ trabalho, escola, altura = 'calc(100vh - 230px)', extras }) {
  const caixa = useRef(null)
  const frame = useRef(null)
  const rolagem = useRef(0)
  const [srcdoc, setSrcdoc] = useState('')
  const [paginas, setPaginas] = useState(null)
  const [hora, setHora] = useState('')
  const [modo, setModo] = useState(() => { try { return localStorage.getItem('previa-modo') || 'uma' } catch { return 'uma' } })
  const [zoom, setZoom] = useState('ajustar')
  const [cheia, setCheia] = useState(false) // tela cheia (API do navegador ou sobreposição)

  const t0 = trabalho
  const assinatura = useMemo(() => JSON.stringify([t0.tipo, t0.titulo, t0.meta, t0.opcoes, t0.resumo, t0.palavrasChave, t0.conteudo, t0.posTextual, t0.referencias]),
    [t0.tipo, t0.titulo, t0.meta, t0.opcoes, t0.resumo, t0.palavrasChave, t0.conteudo, t0.posTextual, t0.referencias])

  // Regera 1 segundo depois da última alteração
  useEffect(() => {
    const t = setTimeout(() => {
      try { rolagem.current = frame.current?.contentWindow?.scrollY || 0 } catch { rolagem.current = 0 }
      setSrcdoc(embutirPaginacao(documentoPaginado(trabalho, escola, '__PAGED__')))
      setPaginas(null)
    }, srcdoc ? 1000 : 0)
    return () => clearTimeout(t)
  }, [assinatura, JSON.stringify(escola || {})]) // eslint-disable-line

  // Aplica modo (uma/duas páginas) e zoom dentro da pré-visualização
  const aplicarLayout = useCallback(() => {
    const doc = frame.current?.contentDocument
    if (!doc?.body) return
    doc.body.classList.toggle('duas', modo === 'duas')
    const n = modo === 'duas' ? 2 : 1
    const disponivel = (frame.current.clientWidth || 800) - 48
    const z = zoom === 'ajustar' ? Math.min(2, disponivel / (LARG_PAGINA * n + (n - 1) * 24)) : Number(zoom)
    doc.documentElement.style.setProperty('--zoom', String(z))
  }, [modo, zoom])

  useEffect(() => { aplicarLayout(); try { localStorage.setItem('previa-modo', modo) } catch { /* */ } }, [aplicarLayout, modo, cheia])
  useEffect(() => {
    const ro = new ResizeObserver(() => aplicarLayout())
    if (frame.current) ro.observe(frame.current)
    return () => ro.disconnect()
  }, [aplicarLayout, srcdoc])

  useEffect(() => {
    const ouvir = (e) => {
      if (e.data?.tipo !== 'paginado' || e.source !== frame.current?.contentWindow) return
      setPaginas(e.data.paginas)
      setHora(new Date().toLocaleTimeString('pt-BR'))
      aplicarLayout()
      try { frame.current.contentWindow.scrollTo(0, rolagem.current) } catch { /* */ }
    }
    window.addEventListener('message', ouvir)
    return () => window.removeEventListener('message', ouvir)
  }, [aplicarLayout])

  // Tela cheia: tenta a do navegador; se não for permitida, cobre a janela
  useEffect(() => {
    const sair = () => { if (!document.fullscreenElement) setCheia((c) => (c === 'api' ? false : c)) }
    const esc = (e) => { if (e.key === 'Escape') setCheia((c) => (c === 'sobrepor' ? false : c)) }
    document.addEventListener('fullscreenchange', sair)
    window.addEventListener('keydown', esc)
    return () => { document.removeEventListener('fullscreenchange', sair); window.removeEventListener('keydown', esc) }
  }, [])
  const alternarTelaCheia = async () => {
    if (cheia) {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {})
      setCheia(false)
      return
    }
    try { await caixa.current.requestFullscreen(); setCheia('api') } catch { setCheia('sobrepor') }
  }

  const nome = (trabalho.titulo || 'trabalho').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 60).trim() || 'trabalho'
  const alturaFrame = cheia ? 'calc(100vh - 56px)' : altura
  return (
    <div ref={caixa} className={`overflow-hidden bg-white ${cheia ? 'fixed inset-0 z-[100] flex flex-col' : 'rounded-xl border shadow-sm'}`}>
      <div className="border-b px-4 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-auto whitespace-nowrap text-sm text-slate-600">
            {paginas ? <><b>{paginas} páginas</b> · atualizado às {hora}</> : 'Montando as páginas...'}
          </div>
          <Alternar valor={modo} onChange={setModo} opcoes={[['uma', 'Uma página'], ['duas', 'Duas páginas']]} />
          <select value={zoom} onChange={(e) => setZoom(e.target.value)} title="Zoom"
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800">
            {ZOOMS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
          </select>
          <button onClick={alternarTelaCheia} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
            {cheia ? '✕ Sair da tela cheia' : '⛶ Tela cheia'}
          </button>
          {!cheia && extras}
          {!cheia && <button className={btnPri} disabled={!paginas} onClick={() => imprimir(frame.current, srcdoc, nome)}>{rotuloImprimir}</button>}
        </div>
        {!cheia && <p className="mt-1 text-xs text-slate-500">{dicaImprimir}</p>}
      </div>
      {srcdoc && <iframe ref={frame} title="Pré-visualização do trabalho" srcDoc={srcdoc} className="w-full flex-1 border-0 bg-slate-300" style={{ height: alturaFrame }} />}
    </div>
  )
}
