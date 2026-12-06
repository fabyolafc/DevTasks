const jwt = require('jsonwebtoken');
const { segredo } = require('../config/auth.js');

/**
 * Exige um token JWT válido no cabeçalho "Authorization: Bearer <token>".
 * Em caso de sucesso, disponibiliza o id do usuário em req.usuarioId.
 */
function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || '';
  const [tipo, token] = cabecalho.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensagem: 'Faça login para continuar' });
  }

  try {
    const payload = jwt.verify(token, segredo);
    req.usuarioId = Number(payload.sub);
    return next();
  } catch (erro) {
    const mensagem = erro.name === 'TokenExpiredError'
      ? 'Sua sessão expirou. Faça login novamente'
      : 'Token inválido';
    return res.status(401).json({ mensagem });
  }
}

module.exports = autenticar;
