// Guarda o token JWT e os dados básicos do usuário logado
const CHAVE_TOKEN = 'devtasks:token';
const CHAVE_USUARIO = 'devtasks:usuario';

export function obterToken() {
    return localStorage.getItem(CHAVE_TOKEN);
}

export function obterUsuario() {
    try { return JSON.parse(localStorage.getItem(CHAVE_USUARIO)); } catch { return null; }
}

export function salvarSessao(token, usuario) {
    localStorage.setItem(CHAVE_TOKEN, token);
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
    document.documentElement.dataset.sessao = 'ativa';
}

export function atualizarUsuario(usuario) {
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
}

export function encerrarSessao() {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_USUARIO);
    document.documentElement.dataset.sessao = 'nenhuma';
}
