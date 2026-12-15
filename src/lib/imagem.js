// Reduz a imagem para caber no banco de dados (limite de 1 MB por trabalho)
export function comprimirImagem(arquivo, { maxLado = 1400, qualidade = 0.8, png = false } = {}) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader()
    leitor.onerror = () => reject(new Error('Não foi possível ler a imagem.'))
    leitor.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'))
      img.onload = () => {
        const esc = Math.min(1, maxLado / Math.max(img.width, img.height))
        const w = Math.round(img.width * esc)
        const h = Math.round(img.height * esc)
        const c = document.createElement('canvas')
        c.width = w; c.height = h
        const ctx = c.getContext('2d')
        if (!png) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h) }
        ctx.drawImage(img, 0, 0, w, h)
        const src = png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', qualidade)
        resolve({ src, w, h })
      }
      img.src = leitor.result
    }
    leitor.readAsDataURL(arquivo)
  })
}

export const tamanhoKB = (obj) => Math.round(new Blob([JSON.stringify(obj)]).size / 1024)
