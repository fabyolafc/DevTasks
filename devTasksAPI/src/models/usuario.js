'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Usuario extends Model {
    static associate(models) {
      Usuario.hasMany(models.Tarefa, { foreignKey: 'usuarioId', as: 'tarefas' });
    }

    /** Dados seguros para enviar ao cliente (nunca o hash da senha). */
    toPublico() {
      return { id: this.id, nome: this.nome, email: this.email };
    }
  }

  Usuario.init({
    nome: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'O nome não pode ser vazio' },
        len: { args: [2, 60], msg: 'O nome deve ter entre 2 e 60 caracteres' }
      },
      set(valor) {
        this.setDataValue('nome', typeof valor === 'string' ? valor.trim() : valor);
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: { msg: 'Este e-mail já está cadastrado' },
      validate: {
        isEmail: { msg: 'Informe um e-mail válido' }
      },
      set(valor) {
        this.setDataValue('email', typeof valor === 'string' ? valor.trim().toLowerCase() : valor);
      }
    },
    senhaHash: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Usuario',
    tableName: 'usuarios',
    defaultScope: { attributes: { exclude: ['senhaHash'] } },
    scopes: { comSenha: { attributes: { include: ['senhaHash'] } } }
  });

  return Usuario;
};
