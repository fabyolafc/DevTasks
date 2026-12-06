// Renderização da interface
import { escaparHTML, descreverPrazo, tempoRelativo, estaAtrasada, plural } from './utils.js?v=4';

const lista = document.getElementById('listaTarefas');

const ROTULO_PRIORIDADE = { alta: 'Alta', 'média': 'Média', baixa: 'Baixa' };
const ICONE_PRIORIDADE = { alta: 'fa-angles-up', 'média': 'fa-equals', baixa: 'fa-angle-down' };

function cardTarefa(tarefa) {
    const prazo = descreverPrazo(tarefa);
    const prioridade = tarefa.prioridade || 'média';
    const concluida = tarefa.status === 'concluída';
    const titulo = escaparHTML(tarefa.titulo);

    return `
    <li class="tarefa" data-id="${tarefa.id}" data-status="${escaparHTML(tarefa.status)}">
        <button type="button" class="check" data-acao="alternar"
            aria-label="${concluida ? 'Marcar como a fazer' : 'Marcar como concluída'}: ${titulo}"
            title="${concluida ? 'Reabrir tarefa' : 'Concluir tarefa'}">
            <i class="fa-solid fa-check"></i>
        </button>

        <div class="tarefa-corpo">
            <div class="tarefa-topo">
                <h3 class="tarefa-titulo">${titulo}</h3>
                <div class="tarefa-acoes">
                    <button type="button" class="botao-icone editar" data-acao="editar" aria-label="Editar ${titulo}" title="Editar">
                        <i class="fa-regular fa-pen-to-square"></i>
                    </button>
                    <button type="button" class="botao-icone excluir" data-acao="excluir" aria-label="Excluir ${titulo}" title="Excluir">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            </div>

            ${tarefa.descricao ? `<p class="tarefa-descricao">${escaparHTML(tarefa.descricao)}</p>` : ''}

            <div class="tarefa-meta">
                <select class="status-select" data-acao="status" aria-label="Status de ${titulo}">
                    ${['a fazer', 'em andamento', 'concluída'].map(s =>
                        `<option value="${s}" ${s === tarefa.status ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`
                    ).join('')}
                </select>
                <span class="badge prioridade-${prioridade}" title="Prioridade">
                    <i class="fa-solid ${ICONE_PRIORIDADE[prioridade] || 'fa-equals'}"></i> ${ROTULO_PRIORIDADE[prioridade] || prioridade}
                </span>
                ${prazo ? `<span class="badge ${prazo.classe}" title="Prazo"><i class="fa-regular fa-calendar"></i> ${prazo.texto}</span>` : ''}
                <span class="badge" title="Criada em ${new Date(tarefa.createdAt).toLocaleString('pt-BR')}">
                    <i class="fa-regular fa-clock"></i> ${tempoRelativo(tarefa.createdAt)}
                </span>
            </div>
        </div>
    </li>`;
}

export function renderizarTarefas(tarefas, { haTarefas, filtrando }) {
    if (!tarefas.length) {
        lista.innerHTML = haTarefas || filtrando
            ? `<li class="estado">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <h3>Nenhuma tarefa encontrada</h3>
                    <p>Tente outro termo de busca ou outro filtro.</p>
               </li>`
            : `<li class="estado">
                    <i class="fa-regular fa-face-smile-beam"></i>
                    <h3>Tudo em dia!</h3>
                    <p>Você ainda não tem tarefas. Crie a primeira no formulário.</p>
               </li>`;
        return;
    }
    lista.innerHTML = tarefas.map(cardTarefa).join('');
}

export function renderizarCarregando() {
    lista.innerHTML = Array.from({ length: 4 }, () => '<li class="esqueleto" aria-hidden="true"></li>').join('');
    // A API no plano gratuito do Render pode "dormir"; avisa se demorar
    return setTimeout(() => {
        if (lista.querySelector('.esqueleto')) {
            lista.insertAdjacentHTML('afterbegin',
                '<li class="aviso-servidor"><i class="fa-solid fa-mug-hot"></i> Acordando o servidor… isso pode levar até 1 minuto.</li>');
        }
    }, 4000);
}

export function renderizarErro() {
    lista.innerHTML = `
        <li class="estado">
            <i class="fa-solid fa-plug-circle-xmark"></i>
            <h3>Não foi possível carregar as tarefas</h3>
            <p>Verifique sua conexão ou tente novamente em instantes.</p>
            <button type="button" class="botao-secundario" data-acao="recarregar">
                <i class="fa-solid fa-rotate-right"></i> Tentar novamente
            </button>
        </li>`;
}

export function atualizarResumo(tarefas) {
    const contar = status => tarefas.filter(t => t.status === status).length;
    const total = tarefas.length;
    const concluidas = contar('concluída');
    const atrasadas = tarefas.filter(estaAtrasada).length;
    const valores = {
        statTotal: total,
        statAFazer: contar('a fazer'),
        statAndamento: contar('em andamento'),
        statConcluidas: concluidas,
        statAtrasadas: atrasadas
    };
    Object.entries(valores).forEach(([id, valor]) => {
        document.getElementById(id).textContent = valor;
    });

    const porcentagem = total ? Math.round((concluidas / total) * 100) : 0;
    document.getElementById('progressoBarra').style.width = `${porcentagem}%`;
    document.getElementById('progressoTexto').textContent = `${porcentagem}%`;

    const contagens = {
        todos: total,
        'a fazer': valores.statAFazer,
        'em andamento': valores.statAndamento,
        'concluída': concluidas,
        atrasadas
    };
    document.querySelectorAll('[data-contagem]').forEach(el => {
        el.textContent = contagens[el.dataset.contagem] ?? 0;
    });
}

export function atualizarContagem(quantidade) {
    document.getElementById('contagem').textContent = plural(quantidade, 'tarefa');
}

export function preencherCabecalho(usuario) {
    const hora = new Date().getHours();
    const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
    const primeiroNome = usuario?.nome ? usuario.nome.trim().split(/\s+/)[0] : '';
    // textContent já protege contra HTML no nome
    document.getElementById('saudacao').textContent = primeiroNome
        ? `${saudacao}, ${primeiroNome}! 👋`
        : `${saudacao}! 👋`;
    document.getElementById('dataHoje').textContent = new Date().toLocaleDateString('pt-BR', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
    document.getElementById('ano').textContent = new Date().getFullYear();
}

export function preencherUsuario(usuario) {
    const nome = usuario?.nome || '';
    document.getElementById('nomeUsuario').textContent = nome;
    document.getElementById('avatarUsuario').textContent = nome.trim().charAt(0) || '?';
    document.getElementById('botaoSair').title = usuario?.email ? `Sair (${usuario.email})` : 'Sair da conta';
}
