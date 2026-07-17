# Bússola Vocacional — Escolha Certa

Plataforma de teste vocacional (modelo RIASEC/Holland) com relatórios de carreira personalizados gerados por IA (Google Gemini), backend em Node.js/Express, banco de dados Firebase Firestore, e liberação do relatório completo via código de acesso único, obtido após pagamento confirmado manualmente pelo WhatsApp.

---

## Sumário

1. [Pré-requisitos](#pré-requisitos)
2. [Instalação](#instalação)
3. [Configuração do `.env`](#configuração-do-env)
4. [Rodando localmente (desenvolvimento)](#rodando-localmente-desenvolvimento)
5. [Build de produção e preview](#build-de-produção-e-preview)
6. [Deploy em hospedagem gratuita](#deploy-em-hospedagem-gratuita)
7. [Endpoints da API](#endpoints-da-api)
8. [Estrutura do projeto](#estrutura-do-projeto)
9. [Segurança](#segurança)
10. [Checklist de QA (testes manuais)](#checklist-de-qa-testes-manuais)

---

## Pré-requisitos

- **Node.js** 18 ou superior (recomendado: 20+)
- Uma **conta Google Cloud / Firebase** com um projeto Firestore já criado (os dados de projeto já vêm configurados em `firebase-applet-config.json`)
- Uma **chave de API do Google Gemini** (gratuita, com cota limitada): https://aistudio.google.com/apikey
- No Windows, recomenda-se usar o **Prompt de Comando (cmd.exe)** em vez do PowerShell, para evitar problemas de política de execução de scripts.

---

## Instalação

```
npm install
```

Isso instala todas as dependências de frontend (React/Vite) e backend (Express/Firebase Admin) de uma só vez — é um projeto full-stack em um único `package.json`.

---

## Configuração do `.env`

1. Copie o arquivo de exemplo:

   - Linux/macOS: `cp .env.example .env`
   - Windows (cmd): `copy .env.example .env`

2. Preencha as variáveis no `.env` (veja comentários detalhados dentro do próprio arquivo `.env.example`):

   | Variável | Obrigatória? | Descrição |
   |---|---|---|
   | `GEMINI_API_KEY` | Sim | Chave da API do Google Gemini, usada para gerar os relatórios de carreira. |
   | `FIREBASE_PROJECT_ID` | Não (normalmente) | Só necessário se `firebase-applet-config.json` não existir. |
   | `GOOGLE_APPLICATION_CREDENTIALS` | Sim (rodando localmente) | Caminho para o arquivo JSON de credenciais de uma conta de serviço do Firebase. |
   | `JWT_SECRET` | Sim (obrigatório em produção) | String aleatória usada para assinar tokens de sessão/desbloqueio. |
   | `ADMIN_SECRET` | Sim (para usar rotas administrativas) | Segredo exigido para chamar `/api/admin/*`. Sem ele, essas rotas ficam desativadas. |
   | `SEED_DEMO_CODES` | Não | `true` para popular códigos de demonstração em desenvolvimento (nunca roda em produção). |
   | `NODE_ENV` | Recomendado | `development` ou `production`. |
   | `PORT` | Não | Porta do servidor (padrão 3000; hospedagens gratuitas geralmente definem isso automaticamente). |
   | `APP_URL` | Não | URL pública da aplicação, para referência. |

### Obtendo as credenciais do Firebase (`GOOGLE_APPLICATION_CREDENTIALS`)

1. Acesse o [Firebase Console](https://console.firebase.google.com/) → selecione o projeto (`gen-lang-client-0759697943`, conforme `firebase-applet-config.json`).
2. Vá em **Configurações do Projeto → Contas de Serviço**.
3. Clique em **Gerar nova chave privada** — isso baixa um arquivo `.json`.
4. Salve esse arquivo na raiz do projeto (ex: `serviceAccountKey.json`) — **ele já está protegido pelo `.gitignore` por padrão de arquivos `.json` de credenciais; confirme antes de commitar**.
5. Aponte `GOOGLE_APPLICATION_CREDENTIALS` no `.env` para esse caminho.

### Gerando `JWT_SECRET` e `ADMIN_SECRET`

Rode isto no terminal (Node.js) para gerar uma string aleatória segura:

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Gere **duas strings diferentes** — uma para `JWT_SECRET` e outra para `ADMIN_SECRET`. Nunca reutilize a mesma string para os dois, e nunca as exponha no código do frontend.

---

## Rodando localmente (desenvolvimento)

```
npm run dev
```

Isso inicia o servidor Express com o Vite em modo *middleware* (hot-reload do frontend + API na mesma porta). Acesse:

```
http://localhost:3000
```

Se `SEED_DEMO_CODES=true` no `.env`, o Firestore será populado automaticamente com códigos de teste na primeira execução (ex: `BUSSOLA2026`), úteis para testar o fluxo de desbloqueio sem pagar de verdade.

---

## Build de produção e preview

Gerar o build otimizado (frontend estático + servidor empacotado):

```
npm run build
```

Isso roda `vite build` (gera `dist/` com o frontend) e empacota `server.ts` em `dist/server.cjs` via esbuild.

Rodar o build de produção localmente para conferir antes do deploy:

```
npm run preview
```

(equivalente a rodar `build` seguido de `start`, com `NODE_ENV=production`)

Ou, se o build já foi feito:

```
npm run start
```

Limpar a pasta `dist/`:

```
npm run clean
```

Checar tipos TypeScript (sem gerar arquivos):

```
npm run lint
```

---

## Deploy em hospedagem gratuita

Este projeto é um servidor Node.js/Express único que serve tanto a API quanto o frontend — por isso, ele precisa de uma hospedagem que rode **processos Node de longa duração** (não apenas arquivos estáticos). Algumas opções gratuitas:

### Opção recomendada: Render (plano gratuito)

1. Crie uma conta gratuita em render.com.
2. Crie um novo **Web Service**, conectando o repositório Git do projeto (GitHub, GitLab, etc.).
3. Configure:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`
   - **Runtime/Environment:** Node
4. Em **Environment Variables**, adicione todas as variáveis do seu `.env` (GEMINI_API_KEY, JWT_SECRET, ADMIN_SECRET, NODE_ENV=production, etc.). Para `GOOGLE_APPLICATION_CREDENTIALS`, hospedagens gratuitas normalmente não permitem enviar um arquivo — nesse caso, cole o conteúdo JSON da conta de serviço em uma variável (ex: `FIREBASE_SERVICE_ACCOUNT_JSON`) e ajuste a inicialização do Firebase Admin para lê-la a partir dessa variável, ou use a opção de "Secret Files" do Render para subir o `.json` diretamente.
5. Publique o serviço. O Render atribui a porta automaticamente via variável `PORT`, que o servidor já lê corretamente.

### Alternativas gratuitas

- **Railway** — funciona de forma parecida ao Render (Build/Start command + variáveis de ambiente), com cota gratuita mensal.
- **Fly.io** — requer `Dockerfile` ou build automático via `fly launch`; também tem camada gratuita.
- Evite Vercel/Netlify "puros" para este projeto: eles são otimizados para funções serverless e sites estáticos, e o backend aqui roda como um processo Express contínuo (rotas com estado, JWT, Firestore) — funcionaria apenas com adaptação significativa para funções serverless.

Em qualquer plataforma, os passos gerais são sempre:

1. Criar conta gratuita na hospedagem escolhida.
2. Conectar o repositório Git do projeto.
3. Definir o comando de build (`npm install && npm run build`) e de start (`npm run start`).
4. Preencher todas as variáveis de ambiente do `.env.example` no painel da hospedagem.
5. Publicar e testar a URL gerada usando o checklist de QA abaixo.

---

## Endpoints da API

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `POST` | `/api/session` | — | Registra uma sessão anônima e devolve um JWT de sessão. |
| `POST` | `/api/validate-code` | `Authorization: Bearer <token de sessão>` | Valida um código de acesso (transação atômica no Firestore) e devolve um token de desbloqueio. |
| `POST` | `/api/generate-report` | Header `x-unlock-token` | Gera o relatório completo via Gemini, usando o token de desbloqueio. |
| `POST` | `/api/submit-receipt` | — | Registra uma notificação de "comprovante enviado" (não libera o relatório sozinho — apenas cria um registro para revisão manual/OCR). |
| `POST` | `/api/admin/reset-codes` | Header `x-admin-secret` | **Admin.** Reseta todos os códigos de acesso para "não utilizado". |
| `POST` | `/api/admin/generate-code` | Header `x-admin-secret` | **Admin.** Gera um novo código de acesso aleatório e seguro para um perfil. |

---

## Estrutura do projeto

```
.
├── App.tsx                     # Componente principal React (todo o fluxo do teste)
├── main.tsx                    # Ponto de entrada do frontend
├── server.ts                   # Servidor Express (API + serving do frontend)
├── types.ts                    # Tipos TypeScript compartilhados
├── questions.ts                # Perguntas do teste + metadados RIASEC
├── profileDetails.ts           # Conteúdo detalhado de cada perfil
├── personalitySections.ts      # Seções de relatório de personalidade
├── sophisticatedInsights.ts    # Insights avançados por perfil
├── components/
│   └── Banner.tsx              # Componente reutilizável de banner de perfil
├── services/
│   └── paymentService.ts       # Chamadas de rede centralizadas (sessão, código, comprovante, relatório)
├── utils/
│   └── validators.ts           # Validação e sanitização de inputs do usuário
├── scripts/
│   └── generate_assets.py      # Script Python/Pillow que gerou os banners e ícones
├── public/assets/
│   ├── banners/                # Banners 1600×500 de cada perfil (+ fallback.jpg)
│   └── icons/                  # Ícones 256×256 de cada perfil (+ fallback-icon.png)
├── .env.example                # Modelo de variáveis de ambiente
└── firebase-applet-config.json # Configuração do projeto Firebase (não sensível)
```

---

## Segurança

Resumo das proteções já implementadas — importante para quem for manter o projeto:

- **Rotas administrativas protegidas:** `/api/admin/reset-codes` e `/api/admin/generate-code` exigem o header `x-admin-secret`, validado contra a variável de ambiente `ADMIN_SECRET`. Sem essa variável configurada no servidor, as rotas ficam completamente desativadas (HTTP 503) em vez de abertas por padrão.
- **Códigos de acesso gerados com segurança:** novos códigos usam `crypto.randomBytes` (ver `generateAccessCode()` em `server.ts`), nunca sequenciais ou previsíveis.
- **Sem códigos reais no frontend:** o único conjunto de códigos embutido no bundle do cliente (`DEMO_CODES` em `App.tsx`) é exclusivamente para o painel de QA/admin local, e só funciona se `SEED_DEMO_CODES=true` — que, por sua vez, nunca roda quando `NODE_ENV=production`.
- **`JWT_SECRET` obrigatório em produção:** o servidor recusa iniciar em produção sem essa variável definida (evita tokens forjáveis).
- **Validação de código de único uso:** feita via transação atômica no Firestore (`/api/validate-code`), prevenindo condições de corrida onde dois usuários usam o mesmo código simultaneamente.
- **Sanitização básica de inputs:** nome, idade, interesses e campos de comprovante passam por `utils/validators.ts` antes de serem enviados ao servidor.
- **Aviso de segurança ao usuário:** o modal de pagamento exibe claramente "Não paguem links enviados por desconhecidos", orientando o cliente a usar apenas os dados oficiais e o WhatsApp oficial do negócio.

### Pendências recomendadas para produção (fora do escopo deste ciclo)

- Substituir `GOOGLE_APPLICATION_CREDENTIALS` por um mecanismo compatível com a hospedagem escolhida (ex: variável de ambiente contendo o JSON, ou "Secret Files" da plataforma).
- Adicionar um preço/valor esperado ao `/api/submit-receipt` e cruzar com OCR do bot do WhatsApp, para reduzir a dependência de revisão manual.
- Considerar expiração automática (`expiresAt`) para todos os códigos gerados via `/api/admin/generate-code`.

---

## Checklist de QA (testes manuais)

Use esta lista para validar o projeto antes de considerar pronto para o cliente final.

### 1. Instalação e build
- [ ] `npm install` roda sem erros.
- [ ] `npm run lint` (type-check) roda sem erros.
- [ ] `npm run build` gera `dist/` sem erros.
- [ ] `npm run dev` inicia o servidor e abre `http://localhost:3000` sem tela branca.

### 2. Fluxo do teste vocacional
- [ ] A página inicial carrega com hero, seção de benefícios, depoimentos e cards dos 6 perfis.
- [ ] O formulário de registro exige nome e idade, aceita o novo campo opcional de **interesses/hobbies**, e inicia o teste ao ser enviado.
- [ ] As 18 perguntas do quiz aparecem corretamente e o progresso avança.
- [ ] Ao final do quiz, a tela de resultado exibe o perfil dominante calculado corretamente.

### 3. Identidade visual (banners e ícones)
- [ ] Na tela de checkout, o banner do perfil correspondente aparece no topo (não a imagem de fallback), com título e selo sobre gradiente legível.
- [ ] Ao clicar em qualquer um dos 6 perfis na seção "Explorar Perfis" da home, a página de detalhe do perfil mostra o banner no topo e o ícone ao lado do título.
- [ ] Testar com um perfil inexistente/erro proposital (ex: via admin) confirma que a imagem de fallback (`fallback.jpg`) aparece corretamente em vez de imagem quebrada.
- [ ] As imagens têm contraste suficiente para leitura do texto sobreposto, em desktop e mobile.

### 4. Pagamento e liberação de acesso
- [ ] O botão "Ver Instruções de Pagamento" abre o modal com os 3 métodos (Multicaixa Express, IBAN, Kwik PayPay).
- [ ] O aviso "Não paguem links enviados por desconhecidos" está visível e destacado no modal.
- [ ] O botão "Enviar Comprovante pelo WhatsApp" abre o WhatsApp com a mensagem pré-formatada correta.
- [ ] O formulário "Já enviou o comprovante?" dentro do modal envia com sucesso e mostra a referência de acompanhamento (tracking ID).
- [ ] Inserir um código de acesso válido (gerado via `/api/admin/generate-code` ou seed de demonstração) libera o relatório completo.
- [ ] Inserir um código inválido, já utilizado, ou de outro perfil mostra a mensagem de erro apropriada (não trava a tela).

### 5. Painel administrativo (QA local apenas)
- [ ] Acessar a aplicação com `?admin=true` na URL exibe o painel de configurações.
- [ ] O botão "Resetar Códigos no Firestore" pede o `ADMIN_SECRET` antes de agir, e falha com mensagem clara se o segredo estiver errado ou ausente.
- [ ] Sem `ADMIN_SECRET` configurado no servidor, as rotas `/api/admin/*` retornam erro 503 (desativadas), nunca uma ação silenciosa.

### 6. Geral
- [ ] Nenhum erro crítico aparece no console do navegador durante o fluxo completo.
- [ ] O layout é responsivo em telas mobile (largura ~375px) e desktop.
- [ ] O README e o `.env.example` refletem exatamente as variáveis que o servidor espera.
