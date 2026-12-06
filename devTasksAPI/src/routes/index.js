const express = require('express');
const tarefas = require('./tarefasRoute.js');
const auth = require('./authRoute.js');

module.exports = (app) => {
    // Rota inicial - apresentação do projeto
    app.get('/', (req, res) => {
        res.status(200).json({
            message: 'Bem-vindo à API de Tarefas',
            version: '1.0.0',
            description: 'API para gerenciar tarefas',
            author: 'Fabyola da Silva Campos',
            email: 'fabyolacampos.dev@gmail.com',
            endpoints: {
                documentation: 'https://api-taskss.onrender.com/api-docs',
                cadastro: 'POST /auth/cadastro',
                login: 'POST /auth/login',
                usuarioLogado: 'GET /auth/eu',
                tarefas: '/tarefas (requer token JWT)'
            },
            features: [
                'Cadastro e login com JWT',
                'Cada usuário vê apenas as próprias tarefas',
                'Criar tarefas',
                'Listar todas as tarefas',
                'Buscar tarefa por ID',
                'Atualizar tarefa completa',
                'Atualizar apenas o status',
                'Deletar tarefa'
            ]
        });
    });

    app.use(auth);
    app.use(tarefas);
};