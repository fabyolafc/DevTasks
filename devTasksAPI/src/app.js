const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const app = express();

// O Render fica atrás de um proxy: necessário para o rate limit identificar o IP real
app.set('trust proxy', 1);

// Configurar CORS
app.use(cors({
    origin: [
        "https://dev-taskss.vercel.app",
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Middleware para JSON
app.use(express.json({ limit: '100kb' }));

// Configurar Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

routes(app);

module.exports = app;