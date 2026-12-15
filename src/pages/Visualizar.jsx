// Pré-visualização em tela cheia (versão salva do trabalho)
import { Link, useParams } from 'react-router-dom'
import { useTrabalho, useEscola } from '../lib/dados'
import PreviaPaginada from '../components/PreviaPaginada'
import { btnSec } from '../components/ui'

export default function Visualizar() {
  const { id } = useParams()
  const { carregando, dados, erro } = useTrabalho(id)
  const escola = useEscola()
  if (carregando) return <p className="p-8 text-slate-500">Carregando...</p>
  if (erro) return <p className="p-8 text-red-700">{erro}</p>
  return (
    <div className="p-2">
      <PreviaPaginada trabalho={dados} escola={escola} altura="calc(100vh - 80px)" extras={<Link to={`/doc/${id}`} className={btnSec}>← Voltar ao editor</Link>} />
    </div>
  )
}
