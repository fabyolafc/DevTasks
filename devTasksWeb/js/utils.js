// Funções auxiliares

/** Escapa texto do usuário antes de inserir no HTML (evita XSS). */
export function escaparHTML(texto = '') {
    return String(texto ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/** Converte "AAAA-MM-DD" em Date no fuso local (sem deslocamento de UTC). */
export function dataLocal(iso) {
    if (!iso) return null;
    const [ano, mes, dia] = String(iso).slice(0, 10).split('-').map(Number);
    return new Date(ano, mes - 1, dia);
}

function inicioDoDia(data = new Date()) {
    return new Date(data.getFullYear(), data.getMonth(), data.getDate());
}

/** Diferença em dias entre o prazo e hoje (negativo = atrasado). */
export function diasAtePrazo(prazo) {
    const data = dataLocal(prazo);
    if (!data) return null;
    return Math.round((data - inicioDoDia()) / 86400000);
}

export function estaAtrasada(tarefa) {
    const dias = diasAtePrazo(tarefa.prazo);
    return dias !== null && dias < 0 && tarefa.status !== 'concluída';
}

/** Texto e classe do badge de prazo. */
export function descreverPrazo(tarefa) {
    const dias = diasAtePrazo(tarefa.prazo);
    if (dias === null) return null;
    const dataFormatada = dataLocal(tarefa.prazo).toLocaleDateString('pt-BR');
    if (tarefa.status === 'concluída') return { texto: dataFormatada, classe: '' };
    if (dias < 0) return { texto: `Atrasada · ${dataFormatada}`, classe: 'prazo-atrasado' };
    if (dias === 0) return { texto: 'Vence hoje', classe: 'prazo-hoje' };
    if (dias === 1) return { texto: 'Vence amanhã', classe: '' };
    return { texto: dataFormatada, classe: '' };
}

/** "há 5 min", "há 2 dias"... */
export function tempoRelativo(dataISO) {
    const segundos = Math.round((Date.now() - new Date(dataISO)) / 1000);
    const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });
    const unidades = [
        ['year', 31536000], ['month', 2592000], ['week', 604800],
        ['day', 86400], ['hour', 3600], ['minute', 60]
    ];
    for (const [unidade, valor] of unidades) {
        if (Math.abs(segundos) >= valor) return rtf.format(-Math.floor(segundos / valor), unidade);
    }
    return 'agora mesmo';
}

export function plural(n, singular, pluralForma = `${singular}s`) {
    return `${n} ${n === 1 ? singular : pluralForma}`;
}

export function notificar(texto, tipo = 'sucesso') {
    const cores = {
        sucesso: 'linear-gradient(135deg, #22c55e, #16a34a)',
        erro: 'linear-gradient(135deg, #ef4444, #b91c1c)',
        info: 'linear-gradient(135deg, #791B78, #a5409f)'
    };
    Toastify({
        text: texto,
        duration: tipo === 'erro' ? 4500 : 3000,
        gravity: 'top',
        position: 'right',
        stopOnFocus: true,
        style: { background: cores[tipo] || cores.info }
    }).showToast();
}
