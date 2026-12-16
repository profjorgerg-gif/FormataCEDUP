// Tutorial institucional (visão geral do sistema), visível só para o administrador,
// para baixar e enviar aos professores pelo WhatsApp.
import { useState } from 'react'
import { salvarArquivo } from '../lib/plataforma'
import { btnPri, btnSec } from './ui'

const ARQ = 'tutoriais/institucional/formatacedup-institucional.mp4'
const NOME = 'FormataCEDUP - Tutorial institucional.mp4'

export default function TutorialInstitucional() {
  const [msg, setMsg] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const aviso = (t) => { setMsg(t); setTimeout(() => setMsg(''), 6000) }
  const urlVideo = new URL(ARQ, window.location.href).href
  const urlSistema = window.location.href.split('#')[0]
  const texto = `Olá, professor(a)! Conheça o FormataCEDUP, o sistema do CEDUP Hermann Hering que formata os trabalhos acadêmicos nas normas da ABNT. É gratuito e de uso exclusivo de professores e alunos da escola.\n\n▶ Tutorial em vídeo (4 min): ${urlVideo}\n🔗 Acesse o sistema: ${urlSistema}\n\nNo primeiro acesso, entre com a sua conta Google e confirme a sua matrícula.`
  const arquivo = async () => new File([await (await fetch(ARQ)).blob()], NOME, { type: 'video/mp4' })
  const podeArquivo = typeof navigator !== 'undefined' && !!navigator.canShare

  const baixar = async () => {
    setOcupado(true)
    try { const f = await arquivo(); await salvarArquivo(f, NOME) } catch { aviso('Não foi possível baixar o vídeo.') } finally { setOcupado(false) }
  }
  const compartilharVideo = async () => {
    setOcupado(true)
    try {
      const f = await arquivo()
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], text: texto })
      else aviso('Este navegador não envia arquivos direto. Use "Baixar o vídeo" e anexe no WhatsApp, ou envie o link.')
    } catch (e) { if (e?.name !== 'AbortError') aviso('Não foi possível compartilhar o vídeo.') } finally { setOcupado(false) }
  }
  const enviarLink = () => window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank', 'noopener')
  const copiar = async () => { try { await navigator.clipboard.writeText(texto); aviso('✓ Mensagem copiada.') } catch { aviso('Não foi possível copiar.') } }

  return (
    <section className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold">Tutorial institucional</h2>
        <p className="text-sm text-slate-500">Vídeo de apresentação geral do sistema (administração, professor, aluno e revisão), para divulgar aos professores. Só o administrador vê esta área.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_17rem]">
        <video controls playsInline preload="metadata" poster={ARQ.replace('.mp4', '.jpg')} src={ARQ} className="aspect-video w-full rounded-lg bg-black" />
        <div className="flex flex-col gap-2">
          <button disabled={ocupado} onClick={baixar} className={btnSec}>⬇ Baixar o vídeo (10 MB)</button>
          {podeArquivo && <button disabled={ocupado} onClick={compartilharVideo} className={`${btnPri} !bg-[#1fa855] hover:!bg-[#178a45]`}>📲 Enviar o vídeo pelo WhatsApp</button>}
          <button onClick={enviarLink} className={`${btnPri} !bg-[#1fa855] hover:!bg-[#178a45]`}>💬 Enviar o link pelo WhatsApp</button>
          <button onClick={copiar} className={btnSec}>Copiar a mensagem</button>
          {msg && <p className="text-sm text-emerald-700">{msg}</p>}
          <p className="mt-1 text-xs text-slate-500"><b>Enviar o vídeo</b> abre a janela de compartilhamento do aparelho (no celular, escolha o WhatsApp). <b>Enviar o link</b> abre o WhatsApp com a mensagem pronta e o link do vídeo; basta escolher o contato ou o grupo.</p>
        </div>
      </div>
      <details className="text-sm text-slate-600"><summary className="cursor-pointer text-emerald-700">Ver a mensagem que acompanha o envio</summary>
        <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-sans">{texto}</pre></details>
    </section>
  )
}
