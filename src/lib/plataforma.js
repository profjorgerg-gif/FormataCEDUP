// Recursos que dependem de onde o sistema roda (no navegador comum)
import { saveAs } from 'file-saver'

// Troca o marcador pelo script do Paged.js (paginação do PDF)
export function embutirPaginacao(html) {
  const url = new URL('paged.polyfill.js', document.baseURI).href
  return html.replace('<script src="__PAGED__"></script>', () => `<script src="${url}"></script>`)
}

// Abre a janela de impressão do navegador ("Salvar como PDF")
export function imprimir(iframe) { iframe?.contentWindow?.print() }
export const rotuloImprimir = '⬇ Salvar em PDF / Imprimir'
export const dicaImprimir = 'Escolha o destino “Salvar como PDF”, Margens: Padrão, e desmarque “Cabeçalhos e rodapés”. Funciona melhor no Chrome ou no Edge.'

export function salvarArquivo(blob, nome) { saveAs(blob, nome) }
