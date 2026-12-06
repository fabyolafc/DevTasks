// Tela de login / cadastro
import { entrar, cadastrar } from './api.js?v=4';
import { salvarSessao, encerrarSessao } from './sessao.js?v=4';

const CONTA_DEMO = { email: 'demo@devtasks.com', senha: 'demo1234' };

const formEntrar = document.getElementById('formEntrar');
const formCadastro = document.getElementById('formCadastro');
const avisoServidor = document.getElementById('avisoServidor');

function trocarAba(aba) {
    document.querySelectorAll('.auth-aba').forEach(botao => {
        const ativa = botao.dataset.aba === aba;
        botao.classList.toggle('ativa', ativa);
        botao.setAttribute('aria-selected', String(ativa));
    });
    formEntrar.classList.toggle('oculto', aba !== 'entrar');
    formCadastro.classList.toggle('oculto', aba !== 'cadastro');
    limparErros();
    (aba === 'entrar' ? formEntrar : formCadastro).querySelector('input').focus();
}

function limparErros() {
    document.querySelectorAll('.auth-erro, .auth-sucesso').forEach(el => { el.textContent = ''; });
}

function mostrarErro(form, mensagem) {
    form.querySelector('.auth-erro').textContent = mensagem;
}

/** Mostra "carregando" no botão e o aviso de servidor dormindo se demorar. */
async function comCarregamento(form, textoCarregando, acao) {
    const botao = form.querySelector('button[type="submit"]');
    const conteudoOriginal = botao.innerHTML;
    const botoes = form.querySelectorAll('button');
    botoes.forEach(b => { b.disabled = true; });
    botao.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> <span>${textoCarregando}</span>`;
    const temporizador = setTimeout(() => avisoServidor.classList.remove('oculto'), 4000);
    try {
        return await acao();
    } finally {
        clearTimeout(temporizador);
        avisoServidor.classList.add('oculto');
        botoes.forEach(b => { b.disabled = false; });
        botao.innerHTML = conteudoOriginal;
    }
}

function mensagemDeErro(erro) {
    return erro instanceof TypeError
        ? 'Não foi possível conectar ao servidor. Tente novamente.'
        : erro.message;
}

const emailValido = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function iniciarAuth({ aoEntrar }) {
    document.querySelectorAll('.auth-aba').forEach(botao => {
        botao.addEventListener('click', () => trocarAba(botao.dataset.aba));
    });

    document.querySelectorAll('.mostrar-senha').forEach(botao => {
        botao.addEventListener('click', () => {
            const input = botao.parentElement.querySelector('input');
            const mostrar = input.type === 'password';
            input.type = mostrar ? 'text' : 'password';
            botao.innerHTML = `<i class="fa-regular ${mostrar ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
            botao.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
        });
    });

    async function fazerLogin(email, senha) {
        const { token, usuario } = await entrar(email, senha);
        salvarSessao(token, usuario);
        formEntrar.reset();
        aoEntrar(usuario);
    }

    formEntrar.addEventListener('submit', async (event) => {
        event.preventDefault();
        limparErros();
        const email = document.getElementById('entrarEmail').value.trim();
        const senha = document.getElementById('entrarSenha').value;
        if (!emailValido(email)) return mostrarErro(formEntrar, 'Informe um e-mail válido.');
        if (!senha) return mostrarErro(formEntrar, 'Informe sua senha.');

        try {
            await comCarregamento(formEntrar, 'Entrando…', () => fazerLogin(email, senha));
        } catch (erro) {
            mostrarErro(formEntrar, mensagemDeErro(erro));
        }
    });

    document.getElementById('botaoDemo').addEventListener('click', async () => {
        limparErros();
        try {
            await comCarregamento(formEntrar, 'Entrando…', () => fazerLogin(CONTA_DEMO.email, CONTA_DEMO.senha));
        } catch (erro) {
            mostrarErro(formEntrar, mensagemDeErro(erro));
        }
    });

    formCadastro.addEventListener('submit', async (event) => {
        event.preventDefault();
        limparErros();
        const nome = document.getElementById('cadastroNome').value.trim();
        const email = document.getElementById('cadastroEmail').value.trim();
        const senha = document.getElementById('cadastroSenha').value;
        if (nome.length < 2) return mostrarErro(formCadastro, 'Informe seu nome (mínimo de 2 letras).');
        if (!emailValido(email)) return mostrarErro(formCadastro, 'Informe um e-mail válido.');
        if (senha.length < 6) return mostrarErro(formCadastro, 'A senha deve ter pelo menos 6 caracteres.');

        try {
            await comCarregamento(formCadastro, 'Criando conta…', () => cadastrar(nome, email, senha));
            // Conta criada: não entra automaticamente, leva para o login com o e-mail preenchido
            encerrarSessao();
            formCadastro.reset();
            trocarAba('entrar');
            document.getElementById('entrarEmail').value = email;
            document.getElementById('entrarSenha').value = '';
            formEntrar.querySelector('.auth-sucesso').textContent =
                `Conta criada com sucesso, ${nome.split(/\s+/)[0]}! Agora é só entrar com sua senha.`;
            document.getElementById('entrarSenha').focus();
        } catch (erro) {
            mostrarErro(formCadastro, mensagemDeErro(erro));
        }
    });
}

export function mostrarTelaLogin() {
    trocarAba('entrar');
    window.scrollTo({ top: 0 });
}
