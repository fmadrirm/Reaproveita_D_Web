// Favoritos com localStorage: não precisa de banco nem servidor.
const CHAVE_FAVORITOS = 'reaproveita_favoritos';

function lerFavoritos() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_FAVORITOS)) || [];
    } catch (e) {
        return [];
    }
}

function salvarFavoritos(lista) {
    try {
        localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(lista));
    } catch (e) {
        console.error('Não foi possível salvar os favoritos:', e);
    }
}

// O "id" da receita é o título dela dentro do modal (ex.: "luminaria").
// Assim a mesma receita vale como uma só em qualquer página.
function idDoCard(card) {
    const titulo = card.querySelector('.conteudo-receita h2');
    return titulo.textContent.trim().toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function pintarCoracao(botao, ativo) {
    botao.style.color = ativo ? '#dc2626' : '#9ca3af';
    botao.setAttribute('aria-pressed', ativo);
    botao.setAttribute('aria-label', ativo ? 'Remover dos favoritos' : 'Adicionar aos favoritos');
}

function atualizarMensagemVazia() {
    const aviso = document.getElementById('sem-favoritos');
    const lista = document.getElementById('lista-favoritos');
    if (aviso && lista) {
        aviso.style.display = lista.querySelector('.card') ? 'none' : 'block';
    }
}

function alternarFavorito(card, botao) {
    const id = idDoCard(card);
    let lista = lerFavoritos();
    const jaEhFavorito = lista.some((f) => f.id === id);

    if (jaEhFavorito) {
        lista = lista.filter((f) => f.id !== id);
        salvarFavoritos(lista);

        if (document.getElementById('lista-favoritos')) {
            // na página Favoritos, desfavoritar tira o card da tela
            card.remove();
            atualizarMensagemVazia();
        } else {
            pintarCoracao(botao, false);
        }
    } else {
        // guarda uma cópia do card inteiro, sem o botão de coração
        const copia = card.cloneNode(true);
        const coracao = copia.querySelector('.btn-favorito');
        if (coracao) coracao.remove();
        copia.style.display = 'flex';

        lista.push({ id: id, html: copia.outerHTML });
        salvarFavoritos(lista);
        pintarCoracao(botao, true);
    }
}

function adicionarCoracao(card) {
    if (card.querySelector('.btn-favorito')) return;

    card.style.position = 'relative';

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'btn-favorito';
    botao.textContent = '♥';
    botao.style.cssText =
        'position:absolute; top:2rem; right:2.5rem; width:2.5rem; height:2.5rem;' +
        'border-radius:9999px; background:white; border:none; font-size:1.4rem;' +
        'line-height:1; cursor:pointer; box-shadow:0 1px 4px rgba(0,0,0,0.3);';

    pintarCoracao(botao, lerFavoritos().some((f) => f.id === idDoCard(card)));
    botao.addEventListener('click', () => alternarFavorito(card, botao));

    card.appendChild(botao);
}

function iniciarFavoritos() {
    const lista = document.getElementById('lista-favoritos');

    // só existe na página Favoritos: desenha os cards salvos
    if (lista) {
        lista.innerHTML = lerFavoritos().map((f) => f.html).join('');
        atualizarMensagemVazia();
    }

    document.querySelectorAll('.card').forEach(adicionarCoracao);
}

iniciarFavoritos();