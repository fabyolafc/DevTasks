const { Router } = require('express');
const { rateLimit } = require('express-rate-limit');
const AuthController = require('../controllers/AuthController.js');
const autenticar = require('../middlewares/autenticar.js');

const authController = new AuthController();
const router = Router();

// Limita tentativas de login/cadastro por IP (proteção contra força bruta)
const limiteAuth = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { erros: ['Muitas tentativas. Aguarde alguns minutos e tente novamente'] }
});

/**
 * @swagger
 * /auth/cadastro:
 *   post:
 *     summary: Cria uma conta
 *     security: []
 *     tags:
 *       - Autenticação
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, email, senha]
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Ana Souza
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ana@email.com
 *               senha:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *                 example: minhasenha
 *     responses:
 *       201:
 *         description: Conta criada; retorna o token e os dados do usuário
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Sessao'
 *       400:
 *         description: Dados inválidos
 *       409:
 *         description: E-mail já cadastrado
 *       429:
 *         description: Muitas tentativas
 */
router.post('/auth/cadastro', limiteAuth, (req, res) => authController.cadastrar(req, res));

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Faz login e retorna um token JWT
 *     security: []
 *     tags:
 *       - Autenticação
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, senha]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: demo@devtasks.com
 *               senha:
 *                 type: string
 *                 format: password
 *                 example: demo1234
 *     responses:
 *       200:
 *         description: Login realizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Sessao'
 *       401:
 *         description: E-mail ou senha incorretos
 *       429:
 *         description: Muitas tentativas
 */
router.post('/auth/login', limiteAuth, (req, res) => authController.entrar(req, res));

/**
 * @swagger
 * /auth/eu:
 *   get:
 *     summary: Retorna o usuário logado
 *     tags:
 *       - Autenticação
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dados do usuário
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       401:
 *         description: Token ausente, inválido ou expirado
 */
router.get('/auth/eu', autenticar, (req, res) => authController.eu(req, res));

module.exports = router;
