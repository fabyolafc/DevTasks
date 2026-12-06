'use strict';
const bcrypt = require('bcryptjs');

// Conta de demonstração para quem visita o portfólio.
// As tarefas que existiam antes do login (sem dono) passam a pertencer a ela.
const DEMO = { nome: 'Visitante Demo', email: 'demo@devtasks.com', senha: 'demo1234' };

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert('usuarios', [{
      nome: DEMO.nome,
      email: DEMO.email,
      senhaHash: await bcrypt.hash(DEMO.senha, 10),
      createdAt: agora,
      updatedAt: agora
    }]);

    const [[demo]] = await queryInterface.sequelize.query(
      'SELECT id FROM usuarios WHERE email = ?', { replacements: [DEMO.email] }
    );
    await queryInterface.sequelize.query(
      'UPDATE tarefas SET usuarioId = ? WHERE usuarioId IS NULL', { replacements: [demo.id] }
    );
  },

  async down(queryInterface) {
    const [[demo]] = await queryInterface.sequelize.query(
      'SELECT id FROM usuarios WHERE email = ?', { replacements: [DEMO.email] }
    );
    if (!demo) return;
    await queryInterface.sequelize.query('UPDATE tarefas SET usuarioId = NULL WHERE usuarioId = ?', { replacements: [demo.id] });
    await queryInterface.bulkDelete('usuarios', { id: demo.id });
  }
};
