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

## 👩‍💻 Autora

Desenvolvido por **Fabyola Campos**.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/fabyola-campos)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/fabyolafc)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/fabyolacampos)
