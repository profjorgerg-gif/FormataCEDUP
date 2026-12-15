# FormataCEDUP — Manual de Instalação

Formatador de trabalhos acadêmicos nas normas da ABNT, de uso exclusivo de professores e alunos do CEDUP Hermann Hering.
Tudo roda nos planos **gratuitos** do Firebase (plano Spark) e do GitHub Pages.

Faça uma etapa de cada vez. Se algo na tela estiver diferente do que está escrito aqui, tire um print e mande antes de seguir.

---

## Como funciona o acesso

- **Administrador:** o e-mail definido em `src/config.js` e em `firestore.rules`.
- **Professores e coordenadores:** o administrador cadastra **nome, matrícula e status** em *Administração → Cadastro*. No primeiro acesso, a pessoa entra com a conta Google e confirma a matrícula; a conta fica vinculada e o acesso é liberado automaticamente.
- **Alunos:** liberados pelo professor no cadastro de turmas e alunos (em desenvolvimento).

---

## Etapa 1 — Criar o projeto no Firebase

1. Acesse **console.firebase.google.com** com a sua conta Google.
2. Clique em **Criar um projeto** (ou **Adicionar projeto**).
3. Nome: `formatacedup` → **Continuar**.
4. Desative o **Google Analytics** → **Criar projeto** → **Continuar**.

## Etapa 2 — Ativar o login com Google

1. No menu à esquerda: **Criação** (ou **Build**) → **Authentication** → **Vamos começar**.
2. Aba **Método de login** → **Google** → ligue a chave **Ativar**.
3. Em **E-mail de suporte do projeto**, escolha o seu e-mail → **Salvar**.
4. Ainda em Authentication, abra a aba **Configurações** → **Domínios autorizados** → **Adicionar domínio** e digite:
   `profjorgerg-gif.github.io`
   → **Adicionar**.

## Etapa 3 — Criar o banco de dados (Firestore)

1. Menu à esquerda: **Criação** → **Firestore Database** → **Criar banco de dados**.
2. Local: **southamerica-east1 (São Paulo)** → **Próxima**.
3. Escolha **Iniciar no modo de produção** → **Criar**.

## Etapa 4 — Pegar as chaves do Firebase

1. Clique na engrenagem ⚙ ao lado de **Visão geral do projeto** → **Configurações do projeto**.
2. Role até **Seus apps** e clique no ícone **`</>`** (Web).
3. Apelido: `formatacedup-web`. **Não** marque Firebase Hosting → **Registrar app**.
4. Vai aparecer um bloco `const firebaseConfig = { ... }`. Deixe esta tela aberta.
5. No pacote do projeto, abra o arquivo **`src/firebaseConfig.js`** (pode usar o Bloco de Notas) e troque cada `COLE-AQUI` pelo valor correspondente (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId). Mantenha as aspas.

> Essas chaves não são senhas: quem protege os dados são as regras da Etapa 5.

## Etapa 5 — Colocar o seu e-mail de administrador

São **dois arquivos** e o e-mail precisa ser **o mesmo** nos dois, **todo em letras minúsculas**:

1. **`src/config.js`** → troque `TROCAR-PELO-SEU-EMAIL@gmail.com` pelo seu e-mail.
2. **`firestore.rules`** → troque `trocar-pelo-seu-email@gmail.com` pelo seu e-mail.
3. No Firebase: **Firestore Database** → aba **Regras**. Apague tudo o que estiver lá, cole **todo** o conteúdo do arquivo `firestore.rules` e clique em **Publicar**.

## Etapa 6 — Subir o projeto para o GitHub

1. Em **github.com**, clique em **New repository**.
   - Nome: `FormataCEDUP`
   - Marque **Public** (o GitHub Pages gratuito exige repositório público; os trabalhos dos alunos ficam no Firebase, não no GitHub).
   - **Create repository**.
2. No **GitHub Desktop**: **File → Clone repository** → escolha `FormataCEDUP` → em **Local path** use `C:\Projetos\FormataCEDUP` (**não** use pastas do OneDrive) → **Clone**.
3. Copie **todo o conteúdo** do .zip (as pastas `src`, `public`, `.github` e os arquivos soltos) para dentro de `C:\Projetos\FormataCEDUP`.
   - Confira que a pasta **`.github`** foi junto (ela contém a publicação automática).
4. No GitHub Desktop, em **Summary** escreva `Versão inicial` → **Commit to main** → **Push origin**.

## Etapa 7 — Ligar o GitHub Pages

1. No repositório no site do GitHub: **Settings** → **Pages**.
2. Em **Source**, escolha **GitHub Actions**.
3. Abra a aba **Actions**: deve aparecer "Publicar no GitHub Pages" rodando. Espere ficar com ✓ verde (uns 2 minutos).
   - Se aparecer ✗ vermelho, clique nele e mande um print.
4. O endereço do sistema será:
   **https://profjorgerg-gif.github.io/FormataCEDUP/**

## Etapa 8 — Primeiro acesso (você, como administrador)

1. Abra o endereço acima e clique em **Entrar com a conta Google da escola**, usando o e-mail que você colocou na Etapa 5.
2. Clique em **Administração** no topo.
3. **Cadastro:** cadastre cada professor e coordenador (nome completo, matrícula e status) → **+ Cadastrar**.
4. **Dados da escola:** confira o nome da instituição e a cidade e envie a **imagem do cabeçalho oficial** (Estado de SC / CEDUP) → **Salvar dados da escola**.

## Etapa 9 — Teste com um aluno

1. Em outra janela anônima, entre com a conta Google de um professor cadastrado e confirme a matrícula.
2. Crie um trabalho, cadastre uma referência, insira uma citação e clique em **Visualizar / PDF**.
3. Clique em **Enviar para revisão** e escolha você como professor.
4. Na sua conta, abra **Trabalhos para revisar**, comente um trecho e clique em **Devolver com correções**.

---

## Perfis

| Perfil | Como recebe o acesso | O que pode fazer |
|---|---|---|
| Administrador | e-mail definido no código | tudo, e a tela de Administração |
| Coordenador(a) | matrícula cadastrada pelo administrador | criar documentos, revisar, comentar, devolver e aprovar |
| Professor(a) | matrícula cadastrada pelo administrador | criar documentos, revisar, comentar, devolver e aprovar |
| Aluno(a) | cadastro da turma pelo professor (em desenvolvimento) | criar e editar os próprios trabalhos e enviar para revisão |

Para trocar a conta Google de um professor (por exemplo, se ele confirmou a matrícula na conta errada), use **desvincular** no Cadastro: a conta antiga perde o acesso e a matrícula pode ser confirmada de novo.

## Limites do plano gratuito

- O Firebase gratuito permite cerca de **20 mil gravações** e **50 mil leituras por dia**. O sistema salva automaticamente 4 segundos depois que a pessoa para de digitar, o que atende uma ou duas turmas escrevendo ao mesmo tempo. Se um dia aparecer erro de cota, o limite volta à meia-noite (horário do Pacífico).
- Cada trabalho pode ter até cerca de **950 KB** (texto + imagens). O sistema reduz as imagens automaticamente e avisa quando o trabalho estiver perto do limite.

## Como atualizar o sistema depois

Quando eu mandar um .zip de atualização (com data e hora no nome), copie os arquivos para `C:\Projetos\FormataCEDUP`, substituindo os antigos. **Não** substitua o `src/firebaseConfig.js` nem o `src/config.js` se eles vierem em branco. Depois faça **Commit** e **Push** no GitHub Desktop.
