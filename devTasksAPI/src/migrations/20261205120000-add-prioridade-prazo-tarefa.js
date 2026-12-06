'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('tarefas', 'prioridade', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: 'média'
    });
    await queryInterface.addColumn('tarefas', 'prazo', {
      type: Sequelize.DATEONLY,
      allowNull: true
    });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('tarefas', 'prazo');
    await queryInterface.removeColumn('tarefas', 'prioridade');
  }
};
