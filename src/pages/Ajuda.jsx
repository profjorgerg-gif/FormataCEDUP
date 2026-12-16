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
      <Item t="1. Escolha o modelo">
        <p>Em <b>+ Novo trabalho</b>, escolha o modelo: <b>Trabalho escolar</b>, <b>Relatório de estágio</b>, <b>TCC / Projeto integrador</b>, <b>Artigo científico</b> ou <b>Plano de negócio</b>. Cada um já vem com as seções certas. Escolha também a turma: o trabalho fica ligado ao professor dela.</p>
      </Item>
      <Item t="2. Elementos pré-textuais">
        <p>Preencha título, autores (um por linha), curso, cidade e ano. Na folha de rosto, escreva o professor ou orientador; se houver mais de um, um nome por linha. A capa e a folha de rosto são montadas sozinhas.</p>
        <p><b>Folha de aprovação</b> e <b>Agradecimentos</b> são opcionais: marque “Incluir no trabalho” só se o professor pedir. O resumo é obrigatório no TCC, e o sumário é montado a partir dos títulos.</p>
      </Item>
      <Item t="3. Elementos textuais">
        <p>Cada bloco é uma seção principal (Título 1), com uma dica do que escrever. Use <b>Título 2</b> a <b>Título 5</b> para as subseções. A numeração (1, 1.1, 1.1.1) é automática — não digite os números.</p>
        <p>Cada seção principal começa em uma página nova no PDF e no Word.</p>
        <p><b>Citação longa</b> (mais de 3 linhas, copiada do autor): escolha o estilo “Citação longa”. Ela fica com recuo de 4 cm, letra menor e espaço simples.</p>
      </Item>
      <Item t="4. Elementos pós-textuais: referências e citações">
        <p>Em <b>Elementos pós-textuais</b>, cadastre cada livro, artigo, site ou lei usado. A referência é formatada pela NBR 6023 e vai para a lista em ordem alfabética. Ali também ficam os apêndices e anexos.</p>
        <p>No texto, clique em <b>❝ Citação</b>, escolha a obra e o formato: <i>(Silva, 2020, p. 15)</i> ou <i>Segundo Silva (2020)</i>. A página é obrigatória quando você copia as palavras do autor (citação direta).</p>
        <p>Se você corrigir a referência, todas as citações dela no texto se atualizam.</p>
      </Item>
      <Item t="5. Figuras, gráficos, tabelas e quadros">
        <p>Use <b>🖼 Figura</b> e <b>▦ Tabela</b>. O sistema cria a legenda numerada <b>acima</b> (Figura 1 – ...) e a <b>Fonte</b> abaixo, como a ABNT pede.</p>
      </Item>
      <Item t="6. Visualize e baixe">
        <p><b>Visualizar trabalho</b> mostra o trabalho paginado, em uma ou duas páginas e em tela cheia: margens 3 cm (superior e esquerda) e 2 cm (inferior e direita), letra 12, espaço 1,5, números de página no canto superior direito a partir da Introdução e sumário com as páginas.</p>
        <p><b>⬇ Word</b> baixa um arquivo .docx editável. Ao abrir, se o Word perguntar sobre atualizar campos, clique em <b>Sim</b> para o sumário receber os números de página.</p>
      </Item>
      <Item t="7. Revisão do professor">
        <p>Quando terminar, clique em <b>Enviar para revisão</b> e escolha o professor. Ele pode comentar trechos, devolver com correções ou aprovar. Os comentários aparecem no botão <b>💬 Comentários</b>. Enquanto o trabalho está em revisão, a edição fica travada; se precisar mudar algo antes, use <b>Retirar da revisão</b>.</p>
      </Item>
      <Item t="Normas utilizadas">
        <p>NBR 14724 (trabalhos acadêmicos), NBR 6022 (artigo), NBR 6023:2018 (referências), NBR 10520:2023 (citações), NBR 6024 (numeração progressiva) e NBR 6027 (sumário).</p>
        <p className="text-slate-500">O sistema cuida da forma. O conteúdo, as fontes e a autoria são responsabilidade de quem escreve.</p>
      </Item>
    </main>
  )
}
