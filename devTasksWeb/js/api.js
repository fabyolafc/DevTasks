// Comunicação com a API REST (sem manipulação de DOM)
import { obterToken } from './sessao.js?v=4';

// Rodando localmente (localhost/127.0.0.1) usa a API local; publicado usa o Render.
// Para testar o front local contra a API de produção, abra com ?api=producao
const ehLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
const forcarProducao = new URLSearchParams(location.search).get('api') === 'producao';

const BASE_URL = ehLocal && !forcarProducao
    ? 'http://localhost:3000'
    : 'https://api-taskss.onrender.com';
const API_URL = `${BASE_URL}/tarefas`;

/** Disparado quando a API responde 401 numa rota protegida (token ausente/expirado). */
export const EVENTO_SESSAO_EXPIRADA = 'devtasks:sessao-expirada';

async function requisicao(url, opcoes = {}) {
    const token = obterToken();
    const resposta = await fetch(url, {
        ...opcoes,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(opcoes.headers || {})
        }
    });

    let corpo = null;
    try { corpo = await resposta.json(); } catch { /* resposta sem JSON */ }

    if (!resposta.ok) {
        const erros = corpo?.erros;
        const mensagem = Array.isArray(erros)
            ? erros.join(' ')
            : erros && typeof erros === 'object'
                ? Object.values(erros).flat().join(' ')
                : corpo?.mensagem || `Erro ${resposta.status}`;

        if (resposta.status === 401 && !opcoes.rotaPublica) {
            window.dispatchEvent(new CustomEvent(EVENTO_SESSAO_EXPIRADA, { detail: mensagem }));
        }
        const erro = new Error(mensagem);
        erro.status = resposta.status;
        throw erro;
    }
    return corpo;
}

// ---------- Autenticação ----------
export function entrar(email, senha) {
    return requisicao(`${BASE_URL}/auth/login`, {
        method: 'POST', body: JSON.stringify({ email, senha }), rotaPublica: true
    });
}

export function cadastrar(nome, email, senha) {
    return requisicao(`${BASE_URL}/auth/cadastro`, {
        method: 'POST', body: JSON.stringify({ nome, email, senha }), rotaPublica: true
    });
}

export function buscarUsuarioLogado() {
    return requisicao(`${BASE_URL}/auth/eu`);
}

// ---------- Tarefas ----------
export function listarTarefas() {
    return requisicao(API_URL);
}

export function criarTarefa(dados) {
    return requisicao(API_URL, { method: 'POST', body: JSON.stringify(dados) });
}

export function atualizarTarefa(id, dados) {
    return requisicao(`${API_URL}/${id}`, { method: 'PUT', body: JSON.stringify(dados) });
}

export function atualizarStatus(id, status) {
    return requisicao(`${API_URL}/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
}

export function excluirTarefa(id) {
    return requisicao(`${API_URL}/${id}`, { method: 'DELETE' });
}
