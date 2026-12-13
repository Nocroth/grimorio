# Grimório

A mesa de RPG de Solan e Elandril: fichas interativas, combate ao vivo, crônicas e iluminuras.

Site: **https://nocroth.github.io/grimorio/** (depois de ligar o GitHub Pages, passo 6).

## Como ligar o login com Google (uma vez só, uns 10 minutos)

1. **Criar o projeto**: entre em https://console.firebase.google.com com a sua conta Google →
   **Criar um projeto** → nome `grimorio` → pode desligar o Google Analytics → **Criar**.
2. **Registrar o site**: na página do projeto, clique no ícone **`</>` (Web)** → apelido `grimorio` →
   **não** marque Firebase Hosting → **Registrar app**. Vai aparecer um bloco `firebaseConfig`.
   Copie esses valores (ou mande para o Claude colocar no `firebase-config.js`).
3. **Ligar o login do Google**: menu **Criação → Authentication → Vamos começar →
   Método de login → Google → Ativar** → escolha o e-mail de suporte → **Salvar**.
   Depois, em **Authentication → Configurações → Domínios autorizados → Adicionar domínio**:
   `nocroth.github.io`.
4. **Criar o banco**: menu **Criação → Firestore Database → Criar banco de dados** →
   local `southamerica-east1 (São Paulo)` → **Iniciar no modo de produção** → **Criar**.
5. **Regras de segurança**: na aba **Regras** do Firestore, apague tudo, cole o conteúdo de
   `firestore.rules` (com os e-mails da mesa no lugar dos exemplos) e clique em **Publicar**.
6. **Publicar o site**: aqui no GitHub, **Settings → Pages → Build and deployment →
   Source: Deploy from a branch → Branch: `main` / `(root)` → Save**. Em um ou dois minutos o
   site aparece no endereço acima.

Tudo isso cabe no plano gratuito (Spark) do Firebase, sem cartão.

## Sem a configuração

Se o `firebase-config.js` ainda estiver com `COLE_AQUI`, o site funciona só no aparelho de cada
um (salvo no navegador), sem login e sem mesa compartilhada.
