const Item = ({ t, children }) => (
  <div className="rounded-xl bg-white p-5 shadow-sm">
    <h2 className="mb-2 font-semibold text-emerald-800">{t}</h2>
    <div className="space-y-2 text-sm leading-relaxed text-slate-700">{children}</div>
  </div>
)

export default function Ajuda() {
  return (
    <main className="mx-auto max-w-4xl space-y-4 p-4">
      <h1 className="text-xl font-bold text-slate-800">Guia rápido: como usar e o que a ABNT pede</h1>
      <Item t="1. Comece pela aba “Capa e dados”">
        <p>Preencha título, autores (um por linha), curso, turma, professor/orientador, cidade e ano. A capa e a folha de rosto são montadas sozinhas.</p>
      </Item>
      <Item t="2. Escreva na aba “Texto”">
        <p>Use o seletor de estilo: <b>Título 1</b> para as seções principais (INTRODUÇÃO, DESENVOLVIMENTO...), <b>Título 2</b> e <b>Título 3</b> para as subseções. A numeração (1, 1.1, 1.1.1) é automática — não digite os números.</p>
        <p>Cada Título 1 começa em uma página nova no PDF e no Word.</p>
        <p><b>Citação longa</b> (mais de 3 linhas, copiada do autor): escolha o estilo “Citação longa”. Ela fica com recuo de 4 cm, letra menor e espaço simples.</p>
      </Item>
      <Item t="3. Cadastre as referências e cite">
        <p>Na aba <b>Referências</b>, cadastre cada livro, artigo, site ou lei usado. A referência é formatada pela NBR 6023 e vai para a lista em ordem alfabética.</p>
        <p>No texto, clique em <b>❝ Citação</b>, escolha a obra e o formato: <i>(Silva, 2020, p. 15)</i> ou <i>Segundo Silva (2020)</i>. A página é obrigatória quando você copia as palavras do autor (citação direta).</p>
        <p>Se você corrigir a referência, todas as citações dela no texto se atualizam.</p>
      </Item>
      <Item t="4. Figuras, gráficos, tabelas e quadros">
        <p>Use <b>🖼 Figura</b> e <b>▦ Tabela</b>. O sistema cria a legenda numerada <b>acima</b> (Figura 1 – ...) e a <b>Fonte</b> abaixo, como a ABNT pede.</p>
      </Item>
      <Item t="5. Visualize e baixe">
        <p><b>Visualizar / PDF</b> mostra o trabalho paginado: margens 3 cm (superior e esquerda) e 2 cm (inferior e direita), letra 12, espaço 1,5, números de página no canto superior direito a partir da Introdução e sumário com as páginas.</p>
        <p><b>⬇ Word</b> baixa um arquivo .docx editável. Ao abrir, se o Word perguntar sobre atualizar campos, clique em <b>Sim</b> para o sumário receber os números de página.</p>
      </Item>
      <Item t="6. Revisão do professor">
        <p>Quando terminar, clique em <b>Enviar para revisão</b> e escolha o professor. Ele pode comentar trechos, devolver com correções ou aprovar. Os comentários aparecem no botão <b>💬 Comentários</b>. Enquanto o trabalho está em revisão, a edição fica travada; se precisar mudar algo antes, use <b>Retirar da revisão</b>.</p>
      </Item>
      <Item t="Normas utilizadas">
        <p>NBR 14724 (trabalhos acadêmicos), NBR 6022 (artigo), NBR 6023:2018 (referências), NBR 10520:2023 (citações), NBR 6024 (numeração progressiva) e NBR 6027 (sumário).</p>
        <p className="text-slate-500">O sistema cuida da forma. O conteúdo, as fontes e a autoria são responsabilidade de quem escreve.</p>
      </Item>
    </main>
  )
}
