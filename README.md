# ✅ DevTasks – Gerenciador de Tarefas Full Stack

Aplicação **full stack** para gerenciamento de tarefas, composta por um **frontend em HTML, CSS e JavaScript puro** e uma **API REST em Node.js + Express**, com persistência via **Sequelize/SQLite** e documentação interativa com **Swagger**.

O objetivo do projeto é permitir criar, listar, editar, filtrar e excluir tarefas de forma simples e intuitiva, aplicando boas práticas de arquitetura (camadas Controller → Service → Model) e integração entre front e back. Cada pessoa cria sua conta e **vê apenas as próprias tarefas** (autenticação com **JWT** e senhas com **bcrypt**).

| | Link |
|---|---|
| 🌐 **Aplicação (Frontend)** | https://dev-taskss.vercel.app |
| ⚙️ **API (Backend)** | https://api-taskss.onrender.com |
| 📄 **Documentação Swagger** | https://api-taskss.onrender.com/api-docs |

> 🔑 **Quer testar sem criar conta?** Clique em **"Entrar com a conta demo"** na tela de login
> (ou use `demo@devtasks.com` / `demo1234`).

> ℹ️ A API está hospedada no plano gratuito do Render; a primeira requisição pode levar alguns segundos enquanto o servidor "acorda".

---

## 📑 Sumário

- [Funcionalidades](#-funcionalidades)
- [Tecnologias](#️-tecnologias)
- [Arquitetura](#️-arquitetura)
- [Estrutura de pastas](#-estrutura-de-pastas)
- [Modelo de dados](#️-modelo-de-dados)
- [Endpoints da API](#-endpoints-da-api)
- [Como executar localmente](#️-como-executar-localmente)
- [CORS e segurança](#-cors-e-segurança)
- [Deploy](#-deploy)
- [Repositórios](#-repositórios)
- [Autora](#-autora)

---

## 📌 Funcionalidades

### Contas e privacidade
- 🔐 **Cadastro e login** com e-mail e senha
- 👤 **Cada usuário vê, edita e exclui apenas as próprias tarefas**
- 🧪 **Conta demo** com um clique, para quem visita o portfólio
- 🔁 Sessão mantida entre visitas e encerrada automaticamente quando o token expira
- 👋 Saudação com o nome do usuário e botão **Sair**

### Frontend
- 📊 **Painel de resumo** com total, a fazer, em andamento, concluídas e atrasadas
- 📈 **Barra de progresso** com a porcentagem de tarefas concluídas
- ➕ Criar tarefas com **título, descrição, status, prioridade e prazo**
- ✅ **Concluir com um clique** (check no card) e troca rápida de status direto no card
- ✏️ Editar tarefas com **modo de edição destacado** e botão de cancelar
- 🗑️ Excluir com **modal de confirmação**
- ⏰ **Prazos inteligentes**: "Vence hoje", "Vence amanhã" e destaque para tarefas **atrasadas**
- 🔎 Busca em tempo real por **título ou descrição**, combinada com os filtros
- 🏷️ Filtros por status com contadores: Todas, A fazer, Em andamento, Concluídas e Atrasadas
- ↕️ **Ordenação**: mais recentes, mais antigas, prazo, prioridade ou título
- 🌙 **Tema claro e escuro** (respeita a preferência do sistema e fica salvo)
- 💾 Filtro, ordenação e tema lembrados entre visitas (`localStorage`)
- ⏳ Tela de carregamento (skeleton), aviso quando o servidor está "acordando" e estados de lista vazia e de erro
- ⌨️ Atalhos: `/` busca, `N` nova tarefa, `Esc` cancela edição ou fecha o modal
- 🔔 Notificações com **Toastify**, incluindo as mensagens de validação da API
- 🛡️ Conteúdo escapado antes de ir para a tela (proteção contra XSS)
- 📱 Layout responsivo e acessível (rótulos ARIA, foco visível, `prefers-reduced-motion`)

### Backend (API)
- **Autenticação JWT**: `POST /auth/cadastro`, `POST /auth/login` e `GET /auth/eu`
- Senhas armazenadas com hash **bcrypt** (nunca em texto puro, nunca retornadas pela API)
- Rotas de tarefas protegidas por middleware e **filtradas pelo dono** (`usuarioId`)
- Lista branca de campos editáveis (o cliente não consegue trocar o dono de uma tarefa)
- **Limite de tentativas** no login e no cadastro (proteção contra força bruta)
- CRUD completo de tarefas
- Atualização completa (`PUT`) e atualização apenas do status (`PATCH`)
- Validações no model (título obrigatório; status, prioridade e prazo validados)
- Tratamento de erros com respostas padronizadas (`400`, `401`, `404`, `409`, `429`, `500`)
- Migrations e seeders com **Sequelize CLI**
- Documentação interativa com **Swagger UI**
- Controle de acesso via **CORS**

---

## 🛠️ Tecnologias

### Frontend — `devTasksWeb`
| Tecnologia | Uso |
|---|---|
| **HTML5** | Estrutura semântica da página |
| **CSS3** | Estilização e responsividade |
| **JavaScript (ES Modules)** | Lógica, manipulação do DOM e eventos |
| **Fetch API** | Consumo da API REST |
| **Toastify.js** | Notificações |
| **Font Awesome** | Ícones |
| **Vercel** | Hospedagem |

### Backend — `devTasksAPI`
| Tecnologia | Uso |
|---|---|
| **Node.js** | Ambiente de execução |
| **Express 5** | Framework HTTP |
| **Sequelize 6** + **Sequelize CLI** | ORM, migrations e seeders |
| **SQLite3** | Banco de dados (desenvolvimento/produção) |
| **MySQL2** | Driver opcional para ambiente de teste |
| **swagger-jsdoc** + **swagger-ui-express** | Documentação da API |
| **jsonwebtoken** | Geração e validação dos tokens JWT |
| **bcryptjs** | Hash das senhas |
| **express-rate-limit** | Limite de tentativas de login/cadastro |
| **CORS** | Controle de origens permitidas |
| **Dotenv** | Variáveis de ambiente |
| **Nodemon** | Reload automático em desenvolvimento |
| **Render** | Hospedagem |

---

## 🏗️ Arquitetura

```
┌──────────────────────────┐        HTTP / JSON        ┌───────────────────────────────┐
│   Frontend (Vercel)      │  ───────────────────────▶ │   API REST (Render)           │
│   HTML + CSS + JS        │  Authorization: Bearer …  │   Express                     │
│                          │  ◀─────────────────────── │   Routes → [autenticar]       │
│   auth.js (login)        │                           │          → Controller         │
│   api.js  (requisições)  │                           │          → Service            │
│   dom.js  (renderização) │                           │          → Model (Sequelize)  │
│   script.js (eventos)    │                           │          → SQLite             │
└──────────────────────────┘                           └───────────────────────────────┘
```

**Fluxo de autenticação:** o usuário faz login → a API confere a senha com bcrypt e devolve um **token JWT** (válido por 7 dias) → o front guarda o token e o envia no cabeçalho `Authorization` de cada requisição → o middleware `autenticar` valida o token e a consulta ao banco é sempre filtrada por `usuarioId`. Se o token expirar, a API responde `401` e o front volta para a tela de login.

A API segue uma organização em camadas:

- **Routes** (`src/routes`) — definem os endpoints e contêm as anotações Swagger.
- **Middlewares** (`src/middlewares`) — `autenticar` exige um token JWT válido e identifica o usuário.
- **Controllers** (`src/controllers`) — recebem a requisição, validam parâmetros e montam a resposta HTTP. Um `Controller` genérico é estendido por `TarefaController`, que define o **escopo** (`usuarioId`) aplicado a todas as operações. `AuthController` cuida do cadastro e do login.
- **Services** (`src/services`) — concentram o acesso aos dados. Um `Services` genérico é estendido por `TarefaServices`.
- **Models** (`src/models`) — definem as entidades e validações com Sequelize.

Essa estrutura genérica facilita adicionar novas entidades reaproveitando a mesma lógica de CRUD.

---

## 📁 Estrutura de pastas

```
DevTasks/
├── README.md
├── devTasksAPI/                 # Backend (Node.js + Express)
│   ├── server.js                # Ponto de entrada (sobe o servidor)
│   ├── package.json
│   ├── .env.example             # Modelo das variáveis de ambiente
│   ├── database.sqlite          # Banco SQLite (já com a conta demo)
│   ├── .sequelizerc             # Caminhos usados pelo Sequelize CLI
│   ├── SWAGGER_DOCS.md
│   └── src/
│       ├── app.js               # Configuração do Express, CORS e Swagger
│       ├── config/
│       │   ├── auth.js          # Segredo e validade do JWT
│       │   ├── config.js
│       │   ├── config.json      # Configuração de banco por ambiente
│       │   └── swagger.js       # Especificação OpenAPI
│       ├── controllers/
│       │   ├── Controller.js    # Controller genérico (CRUD com escopo)
│       │   ├── AuthController.js# Cadastro, login e usuário logado
│       │   └── TarefaController.js
│       ├── middlewares/
│       │   └── autenticar.js    # Valida o token JWT
│       ├── services/
│       │   ├── Services.js      # Service genérico (acesso ao banco)
│       │   └── TarefaServices.js
│       ├── models/
│       │   ├── index.js
│       │   ├── tarefa.js        # Model Tarefa
│       │   └── usuario.js       # Model Usuario
│       ├── routes/
│       │   ├── index.js         # Rota "/" + registro das rotas
│       │   ├── authRoute.js     # Rotas de /auth
│       │   └── tarefasRoute.js  # Rotas de /tarefas (protegidas)
│       ├── migrations/          # Tabelas tarefas e usuarios, prioridade/prazo, dono da tarefa
│       └── seeders/             # Tarefas de exemplo e conta demo
│
└── devTasksWeb/                 # Frontend (HTML, CSS, JS)
    ├── index.html
    ├── css/style.css
    ├── img/
    └── js/
        ├── tema.js              # Tema claro/escuro e tela inicial (carregado no <head>)
        ├── sessao.js            # Token JWT e dados do usuário no localStorage
        ├── auth.js              # Tela de login e cadastro
        ├── api.js               # Comunicação com a API (fetch + token + tratamento de erros)
        ├── dom.js               # Renderização: cards, resumo, estados de carregando/vazio/erro
        ├── utils.js             # Escape de HTML, datas/prazos, notificações
        └── script.js            # Estado, sessão, eventos, filtros, ordenação e atalhos
```

---

## 🗃️ Modelo de dados

```
usuarios 1 ──── N tarefas
```

Tabela **`usuarios`**:

| Campo | Tipo | Regras |
|---|---|---|
| `id` | INTEGER | Chave primária, auto incremento |
| `nome` | STRING | Obrigatório, 2 a 60 caracteres |
| `email` | STRING | Obrigatório, único, formato de e-mail (salvo em minúsculas) |
| `senhaHash` | STRING | Hash bcrypt da senha (nunca é retornado pela API) |
| `createdAt` / `updatedAt` | DATE | Gerados automaticamente |

Tabela **`tarefas`**:

| Campo | Tipo | Regras |
|---|---|---|
| `id` | INTEGER | Chave primária, auto incremento |
| `titulo` | STRING | Obrigatório, não pode ser vazio |
| `descricao` | TEXT | Opcional |
| `status` | ENUM | `"a fazer"` (padrão), `"em andamento"` ou `"concluída"` |
| `prioridade` | STRING | `"baixa"`, `"média"` (padrão) ou `"alta"` |
| `prazo` | DATEONLY | Opcional, formato `AAAA-MM-DD` |
| `usuarioId` | INTEGER | Dono da tarefa (FK para `usuarios.id`, exclusão em cascata) |
| `createdAt` | DATE | Gerado automaticamente |
| `updatedAt` | DATE | Gerado automaticamente |

---

## 🔌 Endpoints da API

URL base: `https://api-taskss.onrender.com` (ou `http://localhost:3000` localmente)

| Método | Rota | Token | Descrição |
|---|---|:---:|---|
| `GET` | `/` | — | Informações gerais da API |
| `POST` | `/auth/cadastro` | — | Cria uma conta e já retorna o token |
| `POST` | `/auth/login` | — | Faz login e retorna o token |
| `GET` | `/auth/eu` | 🔒 | Dados do usuário logado |
| `GET` | `/tarefas` | 🔒 | Lista as tarefas **do usuário** |
| `GET` | `/tarefas/:id` | 🔒 | Busca uma tarefa do usuário pelo ID |
| `POST` | `/tarefas` | 🔒 | Cria uma tarefa para o usuário |
| `PUT` | `/tarefas/:id` | 🔒 | Atualiza uma tarefa do usuário |
| `PATCH` | `/tarefas/:id/status` | 🔒 | Atualiza apenas o status |
| `DELETE` | `/tarefas/:id` | 🔒 | Remove uma tarefa do usuário |

🔒 = exige o cabeçalho `Authorization: Bearer <token>`. Tarefas de outros usuários respondem `404`, como se não existissem.

### Exemplos

**Login**
```http
POST /auth/login
Content-Type: application/json

{ "email": "demo@devtasks.com", "senha": "demo1234" }
```

**Resposta** (`200 OK`)
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": { "id": 1, "nome": "Visitante Demo", "email": "demo@devtasks.com" }
}
```

**Criar tarefa**
```http
POST /tarefas
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "titulo": "Estudar JavaScript",
  "descricao": "Revisar funções, arrays e objetos",
  "status": "a fazer",
  "prioridade": "alta",
  "prazo": "2026-12-20"
}
```

**Resposta** (`201 Created`)
```json
{
  "id": 1,
  "titulo": "Estudar JavaScript",
  "descricao": "Revisar funções, arrays e objetos",
  "status": "a fazer",
  "prioridade": "alta",
  "prazo": "2026-12-20",
  "usuarioId": 1,
  "createdAt": "2026-01-10T14:32:00.000Z",
  "updatedAt": "2026-01-10T14:32:00.000Z"
}
```

**Atualizar apenas o status**
```http
PATCH /tarefas/1/status
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{ "status": "concluída" }
```

**Possíveis erros**
```json
{ "mensagem": "ID inválido" }                       // 400
{ "erros": ["O título não pode ser vazio"] }        // 400
{ "mensagem": "Faça login para continuar" }         // 401 (sem token)
{ "erros": ["E-mail ou senha incorretos"] }         // 401 (login)
{ "mensagem": "Registro não encontrado" }           // 404
{ "erros": ["Este e-mail já está cadastrado"] }     // 409
{ "erros": ["Muitas tentativas. Aguarde..."] }      // 429
{ "mensagem": "Erro ao buscar registros" }          // 500
```

A documentação completa e interativa está disponível em **[/api-docs](https://api-taskss.onrender.com/api-docs)**. Para testar as rotas protegidas por lá: faça login em `POST /auth/login`, copie o `token` e clique em **Authorize**.

---

## ▶️ Como executar localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) 18 ou superior
- npm
- Git

### 1. Backend

```bash
# Clonar o repositório
git clone https://github.com/fabyolafc/DevTasks.git
cd DevTasks/devTasksAPI

# Instalar as dependências
npm install

# Criar o arquivo .env a partir do modelo
cp .env.example .env
# ...e preencher JWT_SECRET com um valor aleatório. Para gerar um:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# Aplicar as migrations (o banco do repositório já vem atualizado e com a conta demo)
npx sequelize-cli db:migrate

# Iniciar em modo desenvolvimento
npm run dev
```

A API ficará disponível em `http://localhost:3000` e o Swagger em `http://localhost:3000/api-docs`.

> 💡 Para começar com um banco do zero: apague `database.sqlite` e rode `npx sequelize-cli db:migrate` seguido de `npx sequelize-cli db:seed:all` (cria as tarefas de exemplo e a conta demo).
>
> ⚠️ Sem `JWT_SECRET` (mínimo de 32 caracteres) a API não inicia — de propósito, para nunca rodar com um segredo fraco.

> ⚠️ O CORS já libera `http://localhost:5500` e `http://127.0.0.1:5500` (porta padrão do Live Server). Para outra porta, adicione a origem em `src/app.js`.

### 2. Frontend

Em outro terminal, entre em `DevTasks/devTasksWeb` e abra o `index.html` com um servidor local (por exemplo, a extensão **Live Server** do VS Code). Como o projeto usa ES Modules, abrir o arquivo diretamente pelo navegador (`file://`) não funciona.

Aberto em `localhost`/`127.0.0.1`, o front usa automaticamente a API local (`http://localhost:3000`). Para usar a API de produção a partir do front local, abra a página com `?api=producao`.

---

## 🔐 CORS e segurança

- **Senhas** com hash **bcrypt** (custo 10); o hash nunca sai da API.
- **JWT** assinado com `JWT_SECRET` (variável de ambiente, fora do Git) e validade de 7 dias.
- **Isolamento por usuário**: toda consulta de tarefas é filtrada por `usuarioId` no servidor; o `usuarioId` enviado pelo cliente é ignorado.
- **Login sem vazamento**: a mesma mensagem para e-mail inexistente e senha errada.
- **Rate limit**: até 20 tentativas de login/cadastro a cada 15 minutos por IP.
- **XSS**: o front escapa todo texto do usuário antes de exibir.
- **CORS**: a API aceita requisições apenas do frontend publicado e do ambiente local:

```js
app.use(cors({
  origin: [
    "https://dev-taskss.vercel.app",
    "http://localhost:5500",
    "http://127.0.0.1:5500"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
```

---

## 🚀 Deploy

- **Frontend:** [Vercel](https://vercel.com) — site estático com **Root Directory** `devTasksWeb`.
- **Backend:** [Render](https://render.com) — Web Service com **Root Directory** `devTasksAPI`, Build Command `npm install && npx sequelize-cli db:migrate` e Start Command `npm start`.
  - **Variável de ambiente obrigatória:** `JWT_SECRET` (valor aleatório com 32+ caracteres). A porta (`PORT`) é definida pelo próprio Render.
  - No plano gratuito o disco não é persistente: a cada deploy/reinício o banco volta ao `database.sqlite` do repositório (com a conta demo).

---

## 📦 Repositórios

<a href="https://github.com/fabyolafc/DevTasks"><img width="400" src="https://denvercoder1-github-readme-stats.vercel.app/api/pin/?username=fabyolafc&repo=DevTasks&theme=tokyonight" alt="DevTasks"></a>

| | Link |
|---|---|
| 💻 **Código (front + API)** | https://github.com/fabyolafc/DevTasks |
| 🌐 **Aplicação** | https://dev-taskss.vercel.app |
| ⚙️ **API** | https://api-taskss.onrender.com |
| 📄 **Swagger** | https://api-taskss.onrender.com/api-docs |

---

## 👩‍💻 Autora

Desenvolvido por **Fabyola Campos**.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/fabyola-campos)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/fabyolafc)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/fabyolacampos)
