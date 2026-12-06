// Estado da aplicação e eventos
import {
    listarTarefas, criarTarefa, atualizarTarefa, atualizarStatus, excluirTarefa,
    buscarUsuarioLogado, EVENTO_SESSAO_EXPIRADA
} from './api.js?v=4';
import {
    renderizarTarefas, renderizarCarregando, renderizarErro,
    atualizarResumo, atualizarContagem, preencherCabecalho, preencherUsuario
} from './dom.js?v=4';
import { estaAtrasada, dataLocal, notificar } from './utils.js?v=4';
import { obterToken, obterUsuario, atualizarUsuario, encerrarSessao } from './sessao.js?v=4';
import { iniciarAuth, mostrarTelaLogin } from './auth.js?v=4';

const PREFS = 'devtasks:preferencias';
const prefsSalvas = JSON.parse(localStorage.getItem(PREFS) || '{}');

const estado = {
    tarefas: [],
    filtroStatus: prefsSalvas.filtroStatus || 'todos',
    busca: '',
    ordenacao: prefsSalvas.ordenacao || 'recentes',
    editandoId: null,
    excluindoId: null
};

// ---------- Elementos ----------
const form = document.getElementById('formTarefa');
const campos = {
    titulo: document.getElementById('idTitulo'),
    descricao: document.getElementById('idDescricao'),
    status: document.getElementById('idStatus'),
    prioridade: document.getElementById('idPrioridade'),
    prazo: document.getElementById('idPrazo')
};
const botaoSalvar = document.getElementById('botaoSalvar');
const botaoCancelar = document.getElementById('botaoCancelar');
const formTitulo = document.getElementById('formTitulo');
const erroTitulo = document.getElementById('erroTitulo');
const contadorDescricao = document.getElementById('contadorDescricao');
const lista = document.getElementById('listaTarefas');
const inputBusca = document.getElementById('filtroTarefas');
const selectOrdenacao = document.getElementById('ordenacao');
const modal = document.getElementById('modalExcluir');

// ---------- Filtro + ordenação ----------
const PESO_PRIORIDADE = { alta: 0, 'média': 1, baixa: 2 };

function tarefasVisiveis() {
    const termo = estado.busca.trim().toLowerCase();

    const filtradas = estado.tarefas.filter(t => {
        const passaStatus =
            estado.filtroStatus === 'todos' ||
            (estado.filtroStatus === 'atrasadas' ? estaAtrasada(t) : t.status === estado.filtroStatus);
        const passaBusca = !termo ||
            t.titulo.toLowerCase().includes(termo) ||
            (t.descricao || '').toLowerCase().includes(termo);
        return passaStatus && passaBusca;
    });

    const comparadores = {
        recentes: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        antigas: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
        titulo: (a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'),
        prioridade: (a, b) => (PESO_PRIORIDADE[a.prioridade] ?? 1) - (PESO_PRIORIDADE[b.prioridade] ?? 1),
        prazo: (a, b) => {
            if (!a.prazo) return 1;
            if (!b.prazo) return -1;
            return dataLocal(a.prazo) - dataLocal(b.prazo);
        }
    };
    return filtradas.sort(comparadores[estado.ordenacao] || comparadores.recentes);
}

function render() {
    const visiveis = tarefasVisiveis();
    renderizarTarefas(visiveis, {
        haTarefas: estado.tarefas.length > 0,
        filtrando: estado.filtroStatus !== 'todos' || estado.busca.trim() !== ''
    });
    atualizarResumo(estado.tarefas);
    atualizarContagem(visiveis.length);
}

function salvarPreferencias() {
    localStorage.setItem(PREFS, JSON.stringify({
        filtroStatus: estado.filtroStatus,
        ordenacao: estado.ordenacao
    }));
}

// ---------- Carregamento ----------
async function carregarTarefas({ silencioso = false } = {}) {
    const aviso = silencioso ? null : renderizarCarregando();
    try {
        estado.tarefas = await listarTarefas();
        render();
    } catch (erro) {
        if (erro.status === 401) return; // a sessão expirada já é tratada pelo evento
        renderizarErro();
        notificar('Não foi possível carregar as tarefas', 'erro');
    } finally {
        clearTimeout(aviso);
    }
}

// ---------- Formulário ----------
function dadosDoFormulario() {
    return {
        titulo: campos.titulo.value.trim(),
        descricao: campos.descricao.value.trim(),
        status: campos.status.value,
        prioridade: campos.prioridade.value,
        prazo: campos.prazo.value || null
    };
}

function validar(dados) {
    if (!dados.titulo) {
        erroTitulo.textContent = 'Informe um título para a tarefa.';
        campos.titulo.classList.add('invalido');
        campos.titulo.focus();
        return false;
    }
    erroTitulo.textContent = '';
    campos.titulo.classList.remove('invalido');
    return true;
}

function atualizarContadorDescricao() {
    contadorDescricao.textContent = campos.descricao.value.length;
}

function entrarModoEdicao(tarefa) {
    estado.editandoId = tarefa.id;
    campos.titulo.value = tarefa.titulo;
    campos.descricao.value = tarefa.descricao || '';
    campos.status.value = tarefa.status;
    campos.prioridade.value = tarefa.prioridade || 'média';
    campos.prazo.value = tarefa.prazo ? String(tarefa.prazo).slice(0, 10) : '';
    atualizarContadorDescricao();

    form.classList.add('editando');
    formTitulo.innerHTML = '<i class="fa-solid fa-pen"></i> Editar tarefa';
    botaoSalvar.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> <span>Salvar alterações</span>';
    botaoCancelar.classList.remove('oculto');

    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    campos.titulo.focus({ preventScroll: true });
}

function sairModoEdicao() {
    estado.editandoId = null;
    form.reset();
    campos.prioridade.value = 'média';
    atualizarContadorDescricao();
    erroTitulo.textContent = '';
    campos.titulo.classList.remove('invalido');

    form.classList.remove('editando');
    formTitulo.innerHTML = '<i class="fa-solid fa-plus"></i> Nova tarefa';
    botaoSalvar.innerHTML = '<i class="fa-solid fa-plus"></i> <span>Adicionar tarefa</span>';
    botaoCancelar.classList.add('oculto');
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const dados = dadosDoFormulario();
    if (!validar(dados)) return;

    botaoSalvar.disabled = true;
    try {
        if (estado.editandoId) {
            await atualizarTarefa(estado.editandoId, dados);
            notificar('Tarefa atualizada com sucesso!');
        } else {
            await criarTarefa(dados);
            notificar('Tarefa criada com sucesso!');
        }
        sairModoEdicao();
        await carregarTarefas({ silencioso: true });
    } catch (erro) {
        notificar(erro.message || 'Erro ao salvar a tarefa', 'erro');
    } finally {
        botaoSalvar.disabled = false;
    }
});

botaoCancelar.addEventListener('click', sairModoEdicao);
campos.descricao.addEventListener('input', atualizarContadorDescricao);
campos.titulo.addEventListener('input', () => {
    if (campos.titulo.value.trim()) {
        erroTitulo.textContent = '';
        campos.titulo.classList.remove('invalido');
    }
});

// ---------- Ações nos cards ----------
async function mudarStatus(id, novoStatus) {
    const tarefa = estado.tarefas.find(t => t.id === id);
    if (!tarefa || tarefa.status === novoStatus) return;

    const anterior = tarefa.status;
    tarefa.status = novoStatus; // atualização otimista
    render();
    try {
        await atualizarStatus(id, novoStatus);
        if (novoStatus === 'concluída') notificar('Tarefa concluída! 🎉');
    } catch (erro) {
        tarefa.status = anterior;
        render();
        notificar(erro.message || 'Erro ao atualizar o status', 'erro');
    }
}

lista.addEventListener('click', (event) => {
    const botao = event.target.closest('[data-acao]');
    if (!botao) return;
    const acao = botao.dataset.acao;

    if (acao === 'recarregar') return carregarTarefas();

    const id = Number(botao.closest('.tarefa')?.dataset.id);
    const tarefa = estado.tarefas.find(t => t.id === id);
    if (!tarefa) return;

    if (acao === 'alternar') {
        mudarStatus(id, tarefa.status === 'concluída' ? 'a fazer' : 'concluída');
    } else if (acao === 'editar') {
        entrarModoEdicao(tarefa);
    } else if (acao === 'excluir') {
        abrirModal(tarefa);
    }
});

lista.addEventListener('change', (event) => {
    if (event.target.dataset.acao !== 'status') return;
    const id = Number(event.target.closest('.tarefa').dataset.id);
    mudarStatus(id, event.target.value);
});

// ---------- Modal de exclusão ----------
let focoAnterior = null;

function abrirModal(tarefa) {
    estado.excluindoId = tarefa.id;
    document.getElementById('modalNomeTarefa').textContent = `"${tarefa.titulo}"`;
    focoAnterior = document.activeElement;
    modal.classList.remove('oculto');
    document.getElementById('modalCancelar').focus();
}

function fecharModal() {
    estado.excluindoId = null;
    modal.classList.add('oculto');
    focoAnterior?.focus?.();
}

document.getElementById('modalCancelar').addEventListener('click', fecharModal);
modal.addEventListener('click', (e) => { if (e.target === modal) fecharModal(); });

document.getElementById('modalConfirmar').addEventListener('click', async () => {
    const id = estado.excluindoId;
    fecharModal();
    const card = lista.querySelector(`.tarefa[data-id="${id}"]`);
    card?.classList.add('saindo');
    try {
        await excluirTarefa(id);
        estado.tarefas = estado.tarefas.filter(t => t.id !== id);
        if (estado.editandoId === id) sairModoEdicao();
        setTimeout(render, 200);
        notificar('Tarefa excluída com sucesso!');
    } catch (erro) {
        card?.classList.remove('saindo');
        notificar(erro.message || 'Erro ao excluir a tarefa', 'erro');
    }
});

// ---------- Busca, filtros e ordenação ----------
let temporizadorBusca;
inputBusca.addEventListener('input', () => {
    clearTimeout(temporizadorBusca);
    temporizadorBusca = setTimeout(() => {
        estado.busca = inputBusca.value;
        render();
    }, 150);
});

document.querySelectorAll('.filtros .chip').forEach(chip => {
    chip.classList.toggle('ativo', chip.dataset.status === estado.filtroStatus);
    chip.setAttribute('aria-selected', chip.dataset.status === estado.filtroStatus);
    chip.addEventListener('click', () => {
        estado.filtroStatus = chip.dataset.status;
        document.querySelectorAll('.filtros .chip').forEach(c => {
            c.classList.toggle('ativo', c === chip);
            c.setAttribute('aria-selected', c === chip);
        });
        salvarPreferencias();
        render();
    });
});

selectOrdenacao.value = estado.ordenacao;
selectOrdenacao.addEventListener('change', () => {
    estado.ordenacao = selectOrdenacao.value;
    salvarPreferencias();
    render();
});

// ---------- Atalhos de teclado ----------
document.addEventListener('keydown', (event) => {
    if (document.documentElement.dataset.sessao !== 'ativa') return;
    if (event.key === 'Escape') {
        if (!modal.classList.contains('oculto')) fecharModal();
        else if (estado.editandoId) sairModoEdicao();
    }
    // "/" foca a busca, "n" foca o formulário (quando não está digitando)
    const digitando = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
    if (!digitando && event.key === '/') { event.preventDefault(); inputBusca.focus(); }
    if (!digitando && event.key.toLowerCase() === 'n') { event.preventDefault(); campos.titulo.focus(); }
});

// ---------- Sessão ----------
function abrirAplicacao(usuario) {
    document.documentElement.dataset.sessao = 'ativa';
    preencherUsuario(usuario);
    preencherCabecalho(usuario);
    carregarTarefas();
}

function sair({ mensagem } = {}) {
    encerrarSessao();
    estado.tarefas = [];
    if (!modal.classList.contains('oculto')) fecharModal();
    sairModoEdicao();
    inputBusca.value = '';
    estado.busca = '';
    document.getElementById('listaTarefas').innerHTML = '';
    mostrarTelaLogin();
    if (mensagem) notificar(mensagem, 'info');
}

document.getElementById('botaoSair').addEventListener('click', () => sair({ mensagem: 'Você saiu da sua conta.' }));

// Token ausente/expirado em qualquer requisição -> volta para o login
window.addEventListener(EVENTO_SESSAO_EXPIRADA, (event) => {
    if (document.documentElement.dataset.sessao !== 'ativa') return;
    sair({ mensagem: 'Sua sessão expirou. Faça login novamente.' });
});

iniciarAuth({
    aoEntrar(usuario, { novaConta } = {}) {
        abrirAplicacao(usuario);
        const primeiroNome = usuario.nome.split(' ')[0];
        notificar(novaConta ? `Conta criada! Bem-vinda(o), ${primeiroNome} 🎉` : `Olá, ${primeiroNome}! 👋`);
    }
});

// ---------- Início ----------
if (obterToken()) {
    // Abre com os dados salvos e confirma o token com a API em segundo plano
    abrirAplicacao(obterUsuario() || { nome: '' });
    buscarUsuarioLogado()
        .then(usuario => { atualizarUsuario(usuario); preencherUsuario(usuario); preencherCabecalho(usuario); })
        .catch(() => { /* 401 é tratado pelo evento; erro de rede aparece na lista */ });
} else {
    preencherCabecalho();
    mostrarTelaLogin();
}
