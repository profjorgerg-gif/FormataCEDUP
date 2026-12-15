import { useState } from 'react'
import { Modal, Campo, inputCls, btnPri, btnSec, btnPerigo } from './ui'
import {
  TIPOS_REFERENCIA, CAMPOS_REFERENCIA, ROTULOS, formatarReferencia, novaReferencia, ordenarReferencias, formatarCitacao,
} from '../lib/abnt/referencias'

export function RefFormatada({ ref_ }) {
  return <>{formatarReferencia(ref_).map((x, i) => (x.b ? <b key={i}>{x.t}</b> : <span key={i}>{x.t}</span>))}</>
}

export default function PainelReferencias({ referencias, onChange, somenteLeitura, naoCitadas = [] }) {
  const [editando, setEditando] = useState(null)
  const lista = ordenarReferencias(referencias)
  const naoCitadasIds = new Set(naoCitadas.map((r) => r.id))

  const salvar = (ref) => {
    const existe = referencias.some((r) => r.id === ref.id)
    onChange(existe ? referencias.map((r) => (r.id === ref.id ? ref : r)) : [...referencias, ref])
    setEditando(null)
  }
  const excluir = (id) => {
    if (!confirm('Excluir esta referência? As citações dela no texto ficarão marcadas em vermelho.')) return
    onChange(referencias.filter((r) => r.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-500">{lista.length} {lista.length === 1 ? 'referência cadastrada' : 'referências cadastradas'}</p>
        {!somenteLeitura && <button className={btnPri} onClick={() => setEditando(novaReferencia())}>+ Nova referência</button>}
      </div>
      {!lista.length && <div className="rounded-xl border border-dashed bg-white p-8 text-center text-slate-500">Nenhuma referência cadastrada ainda.</div>}
      <ul className="space-y-2">
        {lista.map((r) => (
          <li key={r.id} className="rounded-xl border bg-white p-4">
            <p className="text-sm leading-relaxed text-slate-800"><RefFormatada ref_={r} /></p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="rounded bg-slate-100 px-2 py-0.5">{TIPOS_REFERENCIA[r.tipo]}</span>
              <span>Citação: {formatarCitacao(r, 'parentese')} · {formatarCitacao(r, 'narrativa')}</span>
              {naoCitadasIds.has(r.id) && <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800">ainda não citada no texto</span>}
              {!somenteLeitura && (
                <span className="ml-auto flex gap-2">
                  <button className={btnSec} onClick={() => setEditando(structuredClone(r))}>Editar</button>
                  <button className={btnPerigo} onClick={() => excluir(r.id)}>Excluir</button>
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
      {editando && <FormReferencia inicial={editando} onFechar={() => setEditando(null)} onSalvar={salvar} />}
    </div>
  )
}

function FormReferencia({ inicial, onFechar, onSalvar }) {
  const [r, setR] = useState(inicial)
  const [usaEntidade, setUsaEntidade] = useState(!!inicial.entidade)
  const set = (k, v) => setR((x) => ({ ...x, [k]: v }))
  const setAutor = (i, k, v) => setR((x) => ({ ...x, autores: x.autores.map((a, j) => (j === i ? { ...a, [k]: v } : a)) }))
  const campos = CAMPOS_REFERENCIA[r.tipo] || CAMPOS_REFERENCIA.livro
  const valido = (r.titulo || '').trim() || (r.tituloCapitulo || '').trim()

  return (
    <Modal titulo={inicial.titulo ? 'Editar referência' : 'Nova referência'} aberto onFechar={onFechar} largura="max-w-3xl">
      <div className="space-y-4">
        <Campo rotulo="Tipo de documento">
          <select className={inputCls} value={r.tipo} onChange={(e) => set('tipo', e.target.value)}>
            {Object.entries(TIPOS_REFERENCIA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Campo>

        <div className="rounded-lg border p-3">
          <div className="mb-2 flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="radio" checked={!usaEntidade} onChange={() => { setUsaEntidade(false); set('entidade', '') }} /> Autor(es) pessoa(s)</label>
            <label className="flex items-center gap-2"><input type="radio" checked={usaEntidade} onChange={() => setUsaEntidade(true)} /> Instituição / órgão (ex.: SEBRAE, IBGE, BRASIL)</label>
          </div>
          {usaEntidade ? (
            <input className={inputCls} value={r.entidade} onChange={(e) => set('entidade', e.target.value)} placeholder="ex.: INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA" />
          ) : (
            <div className="space-y-2">
              {r.autores.map((a, i) => (
                <div key={i} className="flex gap-2">
                  <input className={inputCls} value={a.sobrenome} onChange={(e) => setAutor(i, 'sobrenome', e.target.value)} placeholder="Sobrenome (ex.: Silva)" />
                  <input className={inputCls} value={a.nome} onChange={(e) => setAutor(i, 'nome', e.target.value)} placeholder="Prenome(s) (ex.: João Carlos)" />
                  {r.autores.length > 1 && <button className={btnSec} onClick={() => set('autores', r.autores.filter((_, j) => j !== i))} title="Remover autor">✕</button>}
                </div>
              ))}
              <button className={btnSec} onClick={() => set('autores', [...r.autores, { sobrenome: '', nome: '' }])}>+ Autor</button>
              <p className="text-xs text-slate-500">Deixe em branco se a obra não tiver autor: a referência começa pelo título.</p>
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {campos.map((c) => (
            <div key={c} className={['titulo', 'tituloCapitulo', 'ementa', 'url', 'tipoTrabalho', 'detalhesPublicacao', 'organizadores'].includes(c) ? 'sm:col-span-2' : ''}>
              <Campo rotulo={ROTULOS[c]}>
                {c === 'acesso'
                  ? <input type="date" className={inputCls} value={r[c] || ''} onChange={(e) => set(c, e.target.value)} />
                  : <input className={inputCls} value={r[c] || ''} onChange={(e) => set(c, e.target.value)} />}
              </Campo>
            </div>
          ))}
        </div>

        <div className="rounded-lg bg-emerald-50 p-3 text-sm">
          <div className="mb-1 text-xs font-medium uppercase text-emerald-800">Como vai ficar</div>
          <RefFormatada ref_={r} />
        </div>
        <div className="flex justify-end gap-2">
          <button className={btnSec} onClick={onFechar}>Cancelar</button>
          <button className={btnPri} disabled={!valido} onClick={() => onSalvar({ ...r, autores: usaEntidade ? [] : r.autores })}>Salvar referência</button>
        </div>
      </div>
    </Modal>
  )
}
