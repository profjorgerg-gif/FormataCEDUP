// =====================================================================
//  CONFIGURAÇÕES GERAIS DO FORMATACEDUP
//  Os domínios de e-mail permitidos (alunos e professores) são
//  cadastrados pela tela "Administração" do próprio sistema.
//  Aqui fica apenas o e-mail do(s) administrador(es) principal(is).
//  IMPORTANTE: o mesmo e-mail precisa estar no arquivo firestore.rules.
// =====================================================================

export const ADMIN_EMAILS = [
  'TROCAR-PELO-SEU-EMAIL@gmail.com',
]

export const APP_NOME = 'FormataCEDUP'

// Valores iniciais (podem ser alterados na tela de Administração)
export const PADRAO_ESCOLA = {
  instituicao: 'CENTRO DE EDUCAÇÃO PROFISSIONAL HERMANN HERING',
  sigla: 'CEDUP Hermann Hering',
  cidade: 'Blumenau',
}
