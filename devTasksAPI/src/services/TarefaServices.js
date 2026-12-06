const Services = require('./Services.js');

const CAMPOS_EDITAVEIS = ['titulo', 'descricao', 'status', 'prioridade', 'prazo'];

class TarefaServices extends Services {
  constructor() {
    super('Tarefa', CAMPOS_EDITAVEIS);
  }
}

module.exports = TarefaServices;
