export function Modal({ titulo, aberto, onFechar, children, largura = 'max-w-lg' }) {
  if (!aberto) return null
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4" onMouseDown={onFechar}>
      <div className={`mt-10 w-full ${largura} rounded-xl bg-white shadow-xl`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b px-5 py-3">
          <h2 className="text-lg font-semibold text-slate-800">{titulo}</h2>
          <button onClick={onFechar} className="rounded px-2 text-2xl leading-none text-slate-400 hover:text-slate-700" aria-label="Fechar">×</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export function Campo({ rotulo, children, dica }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{rotulo}</span>
      {children}
      {dica && <span className="mt-1 block text-xs text-slate-500">{dica}</span>}
    </label>
  )
}

export const inputCls = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200'
export const btn = 'inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition disabled:opacity-50'
export const btnPri = `${btn} bg-emerald-700 text-white hover:bg-emerald-800`
export const btnSec = `${btn} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`
export const btnPerigo = `${btn} border border-red-200 bg-white text-red-700 hover:bg-red-50`

export const STATUS = {
  rascunho: { rotulo: 'Rascunho', cor: 'bg-slate-100 text-slate-700' },
  enviado: { rotulo: 'Aguardando revisão', cor: 'bg-amber-100 text-amber-800' },
  devolvido: { rotulo: 'Devolvido com correções', cor: 'bg-red-100 text-red-800' },
  aprovado: { rotulo: 'Aprovado', cor: 'bg-emerald-100 text-emerald-800' },
}

export function Selo({ status }) {
  const s = STATUS[status] || STATUS.rascunho
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${s.cor}`}>{s.rotulo}</span>
}

export function dataBR(ts) {
  if (!ts) return ''
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
