'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Tarefa extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Tarefa.belongsTo(models.Usuario, { foreignKey: 'usuarioId', as: 'usuario' });
    }
  }
  Tarefa.init({
    titulo: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: "O título não pode ser vazio" },
      },
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("a fazer", "em andamento", "concluída"),
      allowNull: false,
      defaultValue: "a fazer",
      validate: {
        isIn: {
          args: [["a fazer", "em andamento", "concluída"]],
          msg: 'Status inválido. Valores permitidos: a fazer, em andamento, concluída'
        }
      }
    },
    prioridade: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "média",
      validate: {
        isIn: {
          args: [["baixa", "média", "alta"]],
          msg: 'Prioridade inválida. Valores permitidos: baixa, média, alta'
        }
      }
    },
    prazo: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      validate: {
        isDate: { msg: 'Prazo deve ser uma data válida (AAAA-MM-DD)' }
      },
      set(valor) {
        this.setDataValue('prazo', valor === '' ? null : valor);
      }
    },
    usuarioId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  }, {
    sequelize,
    modelName: 'Tarefa',
    tableName: 'tarefas'
  });
  return Tarefa;
};