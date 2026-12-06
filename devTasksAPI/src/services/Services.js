const dataSource = require('../models');

/**
 * Service genérico de CRUD.
 * Todos os métodos aceitam um "escopo" (filtro extra do WHERE), usado para
 * garantir que cada usuário só enxergue e altere os próprios registros.
 */
class Services {
  constructor(nomeDoModel, camposEditaveis = null) {
    this.model = nomeDoModel;
    this.camposEditaveis = camposEditaveis; // lista branca de campos aceitos do cliente
  }

  get entidade() {
    return dataSource[this.model];
  }

  filtrarCampos(dados = {}) {
    if (!this.camposEditaveis) return { ...dados };
    return Object.fromEntries(
      Object.entries(dados).filter(([campo]) => this.camposEditaveis.includes(campo))
    );
  }

  async pegaTodosOsRegistros(escopo = {}) {
    return this.entidade.findAll({ where: { ...escopo }, order: [['createdAt', 'DESC']] });
  }

  async pegaUmRegistroPorId(id, escopo = {}) {
    return this.entidade.findOne({ where: { ...escopo, id } });
  }

  async criaRegistro(dadosDoRegistro, escopo = {}) {
    // o escopo vem por último para o cliente não conseguir sobrescrevê-lo
    return this.entidade.create({ ...this.filtrarCampos(dadosDoRegistro), ...escopo });
  }

  async atualizaCampos(dadosAtualizados, id, escopo = {}) {
    const registro = await this.pegaUmRegistroPorId(id, escopo);
    if (!registro) return null;
    registro.set(this.filtrarCampos(dadosAtualizados));
    await registro.save();
    return registro;
  }

  async atualizaStatus(status, id, escopo = {}) {
    return this.atualizaCampos({ status }, id, escopo);
  }

  async excluiRegistro(id, escopo = {}) {
    return this.entidade.destroy({ where: { ...escopo, id } });
  }
}

module.exports = Services;
