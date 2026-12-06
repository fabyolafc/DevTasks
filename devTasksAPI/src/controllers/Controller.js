/**
 * Controller genérico de CRUD.
 * O método escopo(req) define o filtro aplicado a todas as operações; as
 * subclasses o sobrescrevem para restringir os registros ao usuário logado.
 */
class Controller {
  constructor(entidadeService) {
    this.entidadeService = entidadeService;
  }

  escopo(req) {
    return {};
  }

  static idValido(id) {
    const numero = Number(id);
    return Number.isInteger(numero) && numero > 0 ? numero : null;
  }

  static respostaErroValidacao(res, erro) {
    if (erro && (erro.name === 'SequelizeValidationError' || erro.name === 'SequelizeUniqueConstraintError')) {
      const mensagens = erro.errors ? erro.errors.map(e => e.message) : [erro.message];
      return res.status(400).json({ erros: mensagens });
    }
    return null;
  }

  async pegaTodos(req, res) {
    try {
      const registros = await this.entidadeService.pegaTodosOsRegistros(this.escopo(req));
      return res.status(200).json(registros);
    } catch (erro) {
      return res.status(500).json({ mensagem: 'Erro ao buscar registros' });
    }
  }

  async pegaUmPorId(req, res) {
    const id = Controller.idValido(req.params.id);
    if (!id) return res.status(400).json({ mensagem: 'ID inválido' });
    try {
      const registro = await this.entidadeService.pegaUmRegistroPorId(id, this.escopo(req));
      if (!registro) return res.status(404).json({ mensagem: 'Registro não encontrado' });
      return res.status(200).json(registro);
    } catch (erro) {
      return res.status(500).json({ mensagem: 'Erro ao buscar o registro' });
    }
  }

  async criaNovo(req, res) {
    try {
      const novo = await this.entidadeService.criaRegistro(req.body, this.escopo(req));
      return res.status(201).json(novo);
    } catch (erro) {
      return Controller.respostaErroValidacao(res, erro)
        || res.status(500).json({ mensagem: 'Erro ao criar o registro' });
    }
  }

  async atualiza(req, res) {
    const id = Controller.idValido(req.params.id);
    if (!id) return res.status(400).json({ mensagem: 'ID inválido' });
    try {
      const atualizado = await this.entidadeService.atualizaCampos(req.body, id, this.escopo(req));
      if (!atualizado) return res.status(404).json({ mensagem: 'Registro não encontrado' });
      return res.status(200).json(atualizado);
    } catch (erro) {
      return Controller.respostaErroValidacao(res, erro)
        || res.status(500).json({ mensagem: 'Erro ao atualizar o registro' });
    }
  }

  async atualizaStatus(req, res) {
    const id = Controller.idValido(req.params.id);
    if (!id) return res.status(400).json({ mensagem: 'ID inválido' });
    const { status } = req.body || {};
    if (!status) return res.status(400).json({ mensagem: 'Status é obrigatório' });
    try {
      const atualizado = await this.entidadeService.atualizaStatus(status, id, this.escopo(req));
      if (!atualizado) return res.status(404).json({ mensagem: 'Registro não encontrado' });
      return res.status(200).json(atualizado);
    } catch (erro) {
      return Controller.respostaErroValidacao(res, erro)
        || res.status(500).json({ mensagem: 'Erro ao atualizar o status' });
    }
  }

  async exclui(req, res) {
    const id = Controller.idValido(req.params.id);
    if (!id) return res.status(400).json({ mensagem: 'ID inválido' });
    try {
      const removidos = await this.entidadeService.excluiRegistro(id, this.escopo(req));
      if (!removidos) return res.status(404).json({ mensagem: 'Registro não encontrado' });
      return res.status(200).json({ mensagem: `id ${id} deletado` });
    } catch (erro) {
      return res.status(500).json({ mensagem: 'Erro ao excluir o registro' });
    }
  }
}

module.exports = Controller;
