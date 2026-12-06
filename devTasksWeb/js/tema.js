// Tema claro/escuro (e tela inicial) — script independente, para o botão funcionar
// mesmo que outro módulo da página falhe ao carregar.
(function () {
    const CHAVE = 'devtasks:tema';
    const raiz = document.documentElement;

    function aplicar(tema) {
        raiz.dataset.tema = tema;
        const botao = document.getElementById('botaoTema');
        if (botao) {
            const escuro = tema === 'escuro';
            botao.setAttribute('aria-pressed', String(escuro));
            botao.title = escuro ? 'Mudar para o tema claro' : 'Mudar para o tema escuro';
        }
    }

    let salvo = null;
    try { salvo = localStorage.getItem(CHAVE); } catch { /* navegação privada */ }
    const prefereEscuro = window.matchMedia('(prefers-color-scheme: dark)').matches;
    aplicar(salvo === 'claro' || salvo === 'escuro' ? salvo : (prefereEscuro ? 'escuro' : 'claro'));

    // Mostra a tela certa (login ou app) antes de pintar a página, sem "piscar"
    let temSessao = false;
    try { temSessao = !!localStorage.getItem('devtasks:token'); } catch { /* ignora */ }
    raiz.dataset.sessao = temSessao ? 'ativa' : 'nenhuma';

    document.addEventListener('DOMContentLoaded', function () {
        aplicar(raiz.dataset.tema);
        document.getElementById('botaoTema').addEventListener('click', function () {
            const novo = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
            aplicar(novo);
            try { localStorage.setItem(CHAVE, novo); } catch { /* ignora */ }
        });
    });
})();
