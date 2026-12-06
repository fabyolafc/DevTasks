const segredo = process.env.JWT_SECRET;

if (!segredo || segredo.length < 32) {
  console.error(
    '\n[ERRO] A variável de ambiente JWT_SECRET não está definida ou é curta demais (mínimo 32 caracteres).\n' +
    'Defina-a no arquivo .env (local) ou nas Environment Variables do Render.\n' +
    'Para gerar um valor: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"\n'
  );
  process.exit(1);
}

module.exports = {
  segredo,
  expiracao: process.env.JWT_EXPIRES_IN || '7d'
};
