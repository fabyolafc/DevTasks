const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Tarefas',
      version: '1.0.0',
      description: 'API para gerenciar tarefas com autenticação JWT. Faça login em POST /auth/login (conta demo: demo@devtasks.com / demo1234), copie o token e clique em **Authorize**.',
      contact: {
        name: 'Fabyola da Silva Campos',
        email: 'fabyolacampos.dev@gmail.com'
      }
    },
    servers: [
      {
        url: 'https://api-taskss.onrender.com',
        description: 'Produção (Render)'
      },
      {
        url: 'http://localhost:3000',
        description: 'Servidor de Desenvolvimento'
      }
    ],
    security: [{ bearerAuth: [] }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        Usuario: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            nome: { type: 'string' },
            email: { type: 'string', format: 'email' }
          }
        },
        Sessao: {
          type: 'object',
          properties: {
            token: { type: 'string', description: 'Token JWT (use no cabeçalho Authorization: Bearer <token>)' },
            usuario: { $ref: '#/components/schemas/Usuario' }
          }
        },
        Tarefa: {
          type: 'object',
          required: ['titulo'],
          properties: {
            id: {
              type: 'integer',
              description: 'ID da tarefa'
            },
            titulo: {
              type: 'string',
              description: 'Título da tarefa'
            },
            descricao: {
              type: 'string',
              description: 'Descrição da tarefa'
            },
            status: {
              type: 'string',
              description: 'Status da tarefa',
              enum: ['a fazer', 'em andamento', 'concluída'],
              default: 'a fazer'
            },
            prioridade: {
              type: 'string',
              description: 'Prioridade da tarefa',
              enum: ['baixa', 'média', 'alta'],
              default: 'média'
            },
            prazo: {
              type: 'string',
              format: 'date',
              nullable: true,
              description: 'Data limite (AAAA-MM-DD)'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data de criação'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data de atualização'
            }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
