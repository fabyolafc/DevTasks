const Controller = require('./Controller.js');
const TarefaServices = require('../services/TarefaServices.js');

const tarefaServices = new TarefaServices();

class TarefaController extends Controller {
  constructor() {
    super(tarefaServices);
  }

  // Cada usuário só acessa as próprias tarefas
  escopo(req) {
    return { usuarioId: req.usuarioId };
  }
}

module.exports = TarefaController;
