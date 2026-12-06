'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('tarefas', 'usuarioId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'usuarios', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
    await queryInterface.addIndex('tarefas', ['usuarioId']);
  },
  async down(queryInterface) {
    await queryInterface.removeIndex('tarefas', ['usuarioId']);
    await queryInterface.removeColumn('tarefas', 'usuarioId');
  }
};
