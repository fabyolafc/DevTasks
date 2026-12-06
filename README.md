# ✅ DevTasks – Gerenciador de Tarefas Full Stack

Aplicação **full stack** para gerenciamento de tarefas, composta por um **frontend em HTML, CSS e JavaScript puro** e uma **API REST em Node.js + Express**, com persistência via **Sequelize/SQLite** e documentação interativa com **Swagger**.

O objetivo do projeto é permitir criar, listar, editar, filtrar e excluir tarefas de forma simples e intuitiva, aplicando boas práticas de arquitetura (camadas Controller → Service → Model) e integração entre front e back.

| | Link |
|---|---|
| 🌐 **Aplicação (Frontend)** | https://dev-taskss.vercel.app |
| ⚙️ **API (Backend)** | https://api-taskss.onrender.com |
| 📄 **Documentação Swagger** | https://api-taskss.onrender.com/api-docs |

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

### Frontend
- ➕ Criar novas tarefas (título, descrição e status)
- 📋 Listar todas as tarefas com data e hora de criação
- ✏️ Editar tarefas (o formulário é preenchido automaticamente ao clicar em editar)
- 🗑️ Excluir tarefas
- 🔎 Pesquisar tarefas pelo título em tempo real
- 🏷️ Filtrar por status: **Todos**, **A fazer**, **Em andamento** e **Concluídas**
- 🔢 Contador dinâmico de tarefas exibidas
- 🔔 Notificações visuais de sucesso e erro com **Toastify**
- 🎨 Status com cores diferentes para identificação rápida

### Backend (API)
- CRUD completo de tarefas
- Atualização completa (`PUT`) e atualização apenas do status (`PATCH`)
- Validações no model (título obrigatório e status restrito a valores permitidos)
- Tratamento de erros com respostas padronizadas (`400`, `404`, `500`)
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
| **CORS** | Controle de origens permitidas |
| **Dotenv** | Variáveis de ambiente |
| **Nodemon** | Reload automático em desenvolvimento |
| **Render** | Hospedagem |

---

## 🏗️ Arquitetura

```
┌──────────────────────────┐        HTTP / JSON        ┌───────────────────────────────┐
│   Frontend (Vercel)      │  ───────────────────────▶ │   API REST (Render)           │
│   HTML + CSS + JS        │      fetch /tarefas       │   Express                     │
│                          │  ◀─────────────────────── │   Routes → Controller         │
│   api.js  (requisições)  │                           │          → Service            │
│   dom.js  (renderização) │                           │          → Model (Sequelize)  │
│   script.js (eventos)    │                           │          → SQLite             │
└──────────────────────────┘                           └───────────────────────────────┘
```

A API segue uma organização em camadas:

- **Routes** (`src/routes`) — definem os endpoints e contêm as anotações Swagger.
- **Controllers** (`src/controllers`) — recebem a requisição, validam parâmetros e montam a resposta HTTP. Um `Controller` genérico é estendido por `TarefaController`.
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
│   ├── .sequelizerc             # Caminhos usados pelo Sequelize CLI
│   ├── SWAGGER_DOCS.md
│   └── src/
│       ├── app.js               # Configuração do Express, CORS e Swagger
│       ├── config/
│       │   ├── config.js
│       │   ├── config.json      # Configuração de banco por ambiente
│       │   └── swagger.js       # Especificação OpenAPI
│       ├── controllers/
│       │   ├── Controller.js    # Controller genérico (CRUD)
│       │   └── TarefaController.js
│       ├── services/
│       │   ├── Services.js      # Service genérico (acesso ao banco)
│       │   └── TarefaServices.js
│       ├── models/
│       │   ├── index.js
│       │   └── tarefa.js        # Model Tarefa
│       ├── routes/
│       │   ├── index.js         # Rota "/" + registro das rotas
│       │   └── tarefasRoute.js  # Rotas de /tarefas
│       ├── migrations/          # Criação da tabela tarefas
│       └── seeders/             # Tarefas de exemplo
│
└── devTasksWeb/                 # Frontend (HTML, CSS, JS)
    ├── index.html
    ├── css/style.css
    ├── img/
    └── js/
        ├── api.js               # Funções de comunicação com a API
        ├── dom.js               # Renderização da lista, contador e filtro por status
        └── script.js            # Eventos: criar, editar, excluir e pesquisar
```

---

## 🗃️ Modelo de dados

Tabela **`tarefas`**:

| Campo | Tipo | Regras |
|---|---|---|
| `id` | INTEGER | Chave primária, auto incremento |
| `titulo` | STRING | Obrigatório, não pode ser vazio |
| `descricao` | TEXT | Opcional |
| `status` | ENUM | `"a fazer"` (padrão), `"em andamento"` ou `"concluída"` |
| `createdAt` | DATE | Gerado automaticamente |
| `updatedAt` | DATE | Gerado automaticamente |

---

## 🔌 Endpoints da API

URL base: `https://api-taskss.onrender.com` (ou `http://localhost:3000` localmente)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/` | Informações gerais da API |
| `GET` | `/tarefas` | Lista todas as tarefas |
| `GET` | `/tarefas/:id` | Busca uma tarefa pelo ID |
| `POST` | `/tarefas` | Cria uma nova tarefa |
| `PUT` | `/tarefas/:id` | Atualiza os dados de uma tarefa |
| `PATCH` | `/tarefas/:id/status` | Atualiza apenas o status |
| `DELETE` | `/tarefas/:id` | Remove uma tarefa |

### Exemplos

**Criar tarefa**
```http
POST /tarefas
Content-Type: application/json

{
  "titulo": "Estudar JavaScript",
  "descricao": "Revisar funções, arrays e objetos",
  "status": "a fazer"
}
```

**Resposta**
```json
{
  "id": 1,
  "titulo": "Estudar JavaScript",
  "descricao": "Revisar funções, arrays e objetos",
  "status": "a fazer",
  "createdAt": "2026-01-10T14:32:00.000Z",
  "updatedAt": "2026-01-10T14:32:00.000Z"
}
```

**Atualizar apenas o status**
```http
PATCH /tarefas/1/status
Content-Type: application/json

{ "status": "concluída" }
```

**Possíveis erros**
```json
{ "mensagem": "ID inválido" }                       // 400
{ "erros": ["O título não pode ser vazio"] }        // 400
{ "mensagem": "Registro não encontrado" }           // 404
{ "mensagem": "Erro ao buscar registros" }          // 500
```

A documentação completa e interativa está disponível em **[/api-docs](https://api-taskss.onrender.com/api-docs)**.

---

## ▶️ Como executar localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) 18 ou superior
- npm
- Git

### 1. Backend

```bash
# Clonar o repositório da API
git clone https://github.com/fabyolafc/api-tarefas.git devTasksAPI
cd devTasksAPI

# Instalar as dependências
npm install

# Criar o arquivo .env
echo "PORT=3000" > .env

# Criar a tabela e popular com tarefas de exemplo
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all

# Iniciar em modo desenvolvimento
npm run dev
```

A API ficará disponível em `http://localhost:3000` e o Swagger em `http://localhost:3000/api-docs`.

> ⚠️ Para usar o frontend com a API local, adicione a origem do frontend (ex.: `http://127.0.0.1:5500`) na configuração de CORS em `src/app.js`.

### 2. Frontend

```bash
# Clonar o repositório do frontend
git clone https://github.com/fabyolafc/dev-tasks.git devTasksWeb
cd devTasksWeb
```

Abra o `index.html` com um servidor local (por exemplo, a extensão **Live Server** do VS Code). Como o projeto usa ES Modules, abrir o arquivo diretamente pelo navegador (`file://`) não funciona.

Para apontar para a API local, altere a constante em `js/api.js`:

```js
const API_URL = 'http://localhost:3000/tarefas';
```

---

## 🔐 CORS e segurança

A API aceita requisições apenas do frontend autorizado:

```js
app.use(cors({
  origin: "https://dev-taskss.vercel.app",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));
```

---

## 🚀 Deploy

- **Frontend:** [Vercel](https://vercel.com) — site estático servido a partir de `devTasksWeb`.
- **Backend:** [Render](https://render.com) — serviço Node.js executando `server.js`, com a porta definida pela variável `PORT`.

---

## 📦 Repositórios

<a href="https://github.com/fabyolafc/dev-tasks"><img width="282" src="https://denvercoder1-github-readme-stats.vercel.app/api/pin/?username=fabyolafc&repo=dev-tasks&theme=tokyonight" alt="dev-tasks"></a>
<a href="https://github.com/fabyolafc/api-tarefas"><img width="282" src="https://denvercoder1-github-readme-stats.vercel.app/api/pin/?username=fabyolafc&repo=api-tarefas&theme=tokyonight" alt="api-tarefas"></a>

---

## 👩‍💻 Autora

Desenvolvido por **Fabyola Campos**.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/fabyola-campos)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/fabyolafc)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/fabyolacampos)
