const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');
const { segredo, expiracao } = require('../config/auth.js');

const SENHA_MIN = 6;
const SENHA_MAX = 72; // limite do bcrypt

function gerarToken(usuario) {
  return jwt.sign({ sub: String(usuario.id), nome: usuario.nome }, segredo, { expiresIn: expiracao });
}

function respostaSessao(res, status, usuario) {
  return res.status(status).json({ token: gerarToken(usuario), usuario: usuario.toPublico() });
}

class AuthController {
  async cadastrar(req, res) {
    const { nome, email, senha } = req.body || {};

    if (typeof senha !== 'string' || senha.length < SENHA_MIN || senha.length > SENHA_MAX) {
      return res.status(400).json({ erros: [`A senha deve ter entre ${SENHA_MIN} e ${SENHA_MAX} caracteres`] });
    }

    try {
      const senhaHash = await bcrypt.hash(senha, 10);
      const usuario = await Usuario.create({ nome, email, senhaHash });
      return respostaSessao(res, 201, usuario);
    } catch (erro) {
      if (erro.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ erros: ['Este e-mail já está cadastrado'] });
      }
      if (erro.name === 'SequelizeValidationError') {
        return res.status(400).json({ erros: erro.errors.map(e => e.message) });
      }
      return res.status(500).json({ mensagem: 'Erro ao criar a conta' });
    }
  }

  async entrar(req, res) {
    const { email, senha } = req.body || {};
    if (typeof email !== 'string' || typeof senha !== 'string' || !email || !senha) {
      return res.status(400).json({ erros: ['Informe e-mail e senha'] });
    }

    try {
      const usuario = await Usuario.scope('comSenha').findOne({ where: { email: email.trim().toLowerCase() } });
      // mesma mensagem para e-mail inexistente e senha errada (não revela quais e-mails existem)
      const senhaConfere = usuario ? await bcrypt.compare(senha, usuario.senhaHash) : false;
      if (!senhaConfere) {
        return res.status(401).json({ erros: ['E-mail ou senha incorretos'] });
      }
      return respostaSessao(res, 200, usuario);
    } catch (erro) {
      return res.status(500).json({ mensagem: 'Erro ao fazer login' });
    }
  }

  async eu(req, res) {
    try {
      const usuario = await Usuario.findByPk(req.usuarioId);
      if (!usuario) return res.status(401).json({ mensagem: 'Usuário não encontrado' });
      return res.status(200).json(usuario.toPublico());
    } catch (erro) {
      return res.status(500).json({ mensagem: 'Erro ao buscar o usuário' });
    }
  }
}

module.exports = AuthController;
