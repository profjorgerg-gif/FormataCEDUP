// Extensões do editor (TipTap): citação, legenda, fonte, título sem número
import { Node, Extension, mergeAttributes } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Image from '@tiptap/extension-image'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'
import Placeholder from '@tiptap/extension-placeholder'
import { formatarCitacao } from '../lib/abnt/referencias'

// Guarda as referências atuais para as citações mostrarem o texto certo
export const refsAtuais = { lista: [], ouvintes: new Set() }
export function definirRefs(lista) {
  refsAtuais.lista = lista || []
  refsAtuais.ouvintes.forEach((f) => f())
}

export const Citacao = Node.create({
  name: 'citacao',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      refId: { default: null, parseHTML: (el) => el.getAttribute('data-ref') },
      modo: { default: 'parentese', parseHTML: (el) => el.getAttribute('data-modo') || 'parentese' },
      pagina: { default: '', parseHTML: (el) => el.getAttribute('data-pagina') || '' },
    }
  },
  parseHTML() { return [{ tag: 'span[data-citacao]' }] },
  renderHTML({ node, HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes, {
      'data-citacao': '', 'data-ref': node.attrs.refId, 'data-modo': node.attrs.modo, 'data-pagina': node.attrs.pagina,
    })]
  },
  addNodeView() {
    return ({ node }) => {
      let atual = node
      const dom = document.createElement('span')
      dom.className = 'citacao-chip'
      dom.contentEditable = 'false'
      const pintar = () => {
        const ref = refsAtuais.lista.find((r) => r.id === atual.attrs.refId)
        dom.textContent = formatarCitacao(ref, atual.attrs.modo, atual.attrs.pagina)
        dom.title = ref ? 'Citação (clique duas vezes para remover com Delete)' : 'A referência desta citação foi excluída'
        dom.style.color = ref ? '' : '#b91c1c'
      }
      pintar()
      refsAtuais.ouvintes.add(pintar)
      return {
        dom,
        update: (n) => { if (n.type.name !== 'citacao') return false; atual = n; pintar(); return true },
        destroy: () => refsAtuais.ouvintes.delete(pintar),
      }
    }
  },
})

export const Legenda = Node.create({
  name: 'legenda',
  group: 'block',
  content: 'inline*',
  defining: true,
  addAttributes() {
    return { kind: { default: 'Figura', parseHTML: (el) => el.getAttribute('data-legenda') || 'Figura' } }
  },
  parseHTML() { return [{ tag: 'p[data-legenda]' }] },
  renderHTML({ node, HTMLAttributes }) {
    return ['p', mergeAttributes(HTMLAttributes, { class: 'legenda', 'data-legenda': node.attrs.kind }), 0]
  },
})

export const Fonte = Node.create({
  name: 'fonte',
  group: 'block',
  content: 'inline*',
  defining: true,
  parseHTML() { return [{ tag: 'p[data-fonte]' }] },
  renderHTML({ HTMLAttributes }) { return ['p', mergeAttributes(HTMLAttributes, { class: 'fonte-legenda', 'data-fonte': '' }), 0] },
})

// Atributo "semNumero" nos títulos (ex.: APÊNDICE A, ANEXO A)
const TituloSemNumero = Extension.create({
  name: 'tituloSemNumero',
  addGlobalAttributes() {
    return [{
      types: ['heading'],
      attributes: {
        semNumero: {
          default: false,
          parseHTML: (el) => el.hasAttribute('data-sem-numero'),
          renderHTML: (attrs) => (attrs.semNumero ? { 'data-sem-numero': '' } : {}),
        },
      },
    }]
  },
})

const Imagem = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      w: { default: null, renderHTML: () => ({}) },
      h: { default: null, renderHTML: () => ({}) },
      largura: { default: 100, renderHTML: (a) => ({ style: `width:${a.largura || 100}%` }) },
    }
  },
})

export function extensoes(placeholder) {
  return [
    StarterKit.configure({ heading: { levels: [1, 2, 3, 4, 5] }, code: false, codeBlock: false }),
    Underline,
    TextAlign.configure({ types: ['paragraph'], alignments: ['left', 'center', 'right', 'justify'] }),
    Imagem.configure({ allowBase64: true, inline: false }),
    Table.configure({ resizable: false }),
    TableRow, TableHeader, TableCell,
    Placeholder.configure({ placeholder }),
    Citacao, Legenda, Fonte, TituloSemNumero,
  ]
}
