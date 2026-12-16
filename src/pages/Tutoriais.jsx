// Página de vídeos tutoriais (narração: voz Alex)
import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { TUTORIAIS } from '../lib/tutoriais'

export default function Tutoriais() {
  const { perfil } = useAuth()
  const publico = perfil.role === 'aluno' ? 'aluno' : 'professor'
  const lista = TUTORIAIS[publico] || []
  const [atual, setAtual] = useState(lista[0]?.id)
  const video = lista.find((v) => v.id === atual)
  const base = `tutoriais/${publico}/`

  return (
    <main className="mx-auto max-w-7xl space-y-4 p-4">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Tutoriais {publico === 'aluno' ? 'para alunos' : 'para professores'}</h1>
        <p className="text-sm text-slate-500">Vídeos curtos, na ordem em que você usa o sistema. Clique em um vídeo da lista para assistir.</p>
      </div>
      {!lista.length ? (
        <div className="rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">Os tutoriais em vídeo estão sendo preparados.</div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="self-start overflow-hidden rounded-xl border bg-black shadow-sm">
            {video && (
              <video key={video.id} controls autoPlay playsInline preload="metadata" poster={`${base}${video.id}.jpg`}
                className="aspect-video w-full bg-black" src={`${base}${video.id}.mp4`} />
            )}
            {video && (
              <div className="bg-white p-4">
                <h2 className="font-semibold text-slate-800">{lista.indexOf(video) + 1}. {video.titulo}</h2>
                <p className="text-sm text-slate-500">{video.resumo}</p>
              </div>
            )}
          </div>
          <ol className="space-y-2">
            {lista.map((v, i) => (
              <li key={v.id}>
                <button onClick={() => setAtual(v.id)}
                  className={`flex w-full gap-3 rounded-xl border bg-white p-2 text-left hover:border-emerald-600 ${v.id === atual ? 'border-emerald-600 ring-1 ring-emerald-600' : ''}`}>
                  <img src={`${base}${v.id}.jpg`} alt="" className="aspect-video w-28 shrink-0 rounded object-cover" loading="lazy" />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-slate-800">{i + 1}. {v.titulo}</span>
                    <span className="block text-xs text-slate-500">{v.resumo}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </main>
  )
}
