/* =========================================================
   
   1) Menu hambúrguer        2) Slideshow do banner
   3) Configurador Sealion 7 (modal)
   4) Formulário: Estado > Cidade > Concessionária, máscaras e validação
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
    iniciarMenu();
    iniciarBanner();
    iniciarConfigurador();
    iniciarFormulario();
});

/* ---------------------------------------------------------
   1) MENU HAMBÚRGUER (celular e tablet)
   Clica no botão -> alterna a classe "aberto" no #menu
   (o CSS mostra/esconde a lista) e atualiza o aria-expanded.
   --------------------------------------------------------- */
function iniciarMenu() {
    const menu = document.getElementById('menu');
    const botao = document.getElementById('menu-toggle');
    const lista = document.getElementById('lista-menu');
    if (!menu || !botao || !lista) return;

    function definir(aberto) {
        menu.classList.toggle('aberto', aberto);
        botao.setAttribute('aria-expanded', String(aberto));
        botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    }

    botao.addEventListener('click', () => {
        definir(botao.getAttribute('aria-expanded') !== 'true');
    });

    // Fecha ao clicar em um link
    lista.addEventListener('click', (e) => {
        if (e.target.closest('a')) definir(false);
    });

    // Fecha ao clicar fora
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target)) definir(false);
    });

    // Fecha com ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') definir(false);
    });
}

/* ---------------------------------------------------------
   2) SLIDESHOW DO BANNER
   3 slides: a morena (banner_img.png, que já está no HTML)
   + banner1.jpeg + banner2.jpeg.
   Setas, bolinhas, troca automática a cada 6s e arrastar o dedo.
   --------------------------------------------------------- */
function iniciarBanner() {
    const imagem = document.getElementById('banner-imagem');
    const anterior = document.getElementById('seta-esquerda');
    const proximo = document.getElementById('seta-direita');
    const banner = document.getElementById('banner');
    if (!imagem || !anterior || !proximo || !banner) return;

    const slides = [
        { src: imagem.getAttribute('src'), alt: imagem.alt },            // morena
        { src: 'Imagens/banner1.jpeg', alt: 'BYD - banner 1' },
        { src: 'Imagens/banner2.jpeg', alt: 'BYD - banner 2' }
    ];

    let atual = 0;
    let timer = null;
    const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Bolinhas indicadoras (criadas aqui, o HTML não precisa mudar)
    const pontos = document.createElement('div');
    pontos.className = 'banner-pontos';
    const botoesPonto = slides.map((s, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', `Ir para o banner ${i + 1}`);
        b.addEventListener('click', () => { mostrar(i); iniciarAuto(); });
        pontos.appendChild(b);
        return b;
    });
    banner.appendChild(pontos);

    function mostrar(indice) {
        atual = (indice + slides.length) % slides.length;
        imagem.src = slides[atual].src;
        imagem.alt = slides[atual].alt;
        botoesPonto.forEach((b, i) => b.setAttribute('aria-current', String(i === atual)));
    }

    function iniciarAuto() {
        if (reduzirMovimento) return;
        pararAuto();
        timer = setInterval(() => mostrar(atual + 1), 6000);
    }

    function pararAuto() {
        clearInterval(timer);
    }

    anterior.addEventListener('click', () => { mostrar(atual - 1); iniciarAuto(); });
    proximo.addEventListener('click', () => { mostrar(atual + 1); iniciarAuto(); });

    // Pausa o automático enquanto o mouse está no banner
    banner.addEventListener('mouseenter', pararAuto);
    banner.addEventListener('mouseleave', iniciarAuto);

    // Arrastar o dedo para o lado (celular)
    let inicioX = 0;
    banner.addEventListener('touchstart', (e) => { inicioX = e.changedTouches[0].clientX; }, { passive: true });
    banner.addEventListener('touchend', (e) => {
        const diferenca = e.changedTouches[0].clientX - inicioX;
        if (Math.abs(diferenca) > 50) {
            mostrar(atual + (diferenca < 0 ? 1 : -1));
            iniciarAuto();
        }
    }, { passive: true });

    mostrar(0);
    iniciarAuto();
}

/* ---------------------------------------------------------
   3) CONFIGURADOR DO SEALION 7 (MODAL)
   Três abas: Cor, Visão Interna (cor do interior) e Rodas.
   >>> TROQUE OS CAMINHOS DAS IMAGENS pelos nomes reais dos arquivos
       (só mexer no objeto CONFIG_SEALION).
   --------------------------------------------------------- */
function iniciarConfigurador() {
    const abrir = document.getElementById('carro-abrir');
    const modal = document.getElementById('modal-carro');
    const fechar = document.getElementById('modal-fechar');
    const imagem = document.getElementById('modal-imagem');
    const miniatura = document.getElementById('carro-miniatura');
    const legenda = document.getElementById('modal-legenda');
    const opcoesBox = document.getElementById('modal-opcoes');
    const abas = Array.from(document.querySelectorAll('#modal-abas .aba'));
    const anterior = document.getElementById('modal-anterior');
    const proximo = document.getElementById('modal-proximo');
    if (!abrir || !modal || !fechar || !imagem || !legenda || !opcoesBox) return;

    const CONFIG_SEALION = {
        cores: {
            titulo: 'Cor',
            tipo: 'cor',                       // bolinhas coloridas
            itens: [
                { nome: 'Preto Cosmos',    hex: '#111111', img: 'Imagens/sealion7-cosmos-black-pc.jpeg' },
                { nome: 'Branco Ártico',   hex: '#F2F2F2', img: 'Imagens/sealion7-bright-white-mob.jpeg' },
                { nome: 'Cinza Atlântico', hex: '#7A8088', img: 'Imagens/sealion7-rosemary-grey-mob.jpeg' },
               
            ]
        },
        interior: {
            titulo: 'Visão Interna',
            tipo: 'cor',                       // bolinhas com a cor do interior
            itens: [
                { nome: 'Interior Preto',  hex: '#1a1a1a', img: 'Imagens/sealion7-int-black-mob.jpeg' },
                
            ]
        },
        rodas: {
            titulo: 'Rodas',
            tipo: 'miniatura',
            itens: [
                
                { nome: 'Aro 20"', img: 'Imagens/sealion7-wheel.jpeg' }
            ]
        }
    };

    let abaAtual = 'cores';
    const escolhido = { cores: 0, interior: 0, rodas: 0 };   // lembra a opção de cada aba
    let ultimoFoco = null;

    // Se a imagem não existir na pasta, mostra o texto alternativo
    imagem.addEventListener('error', () => imagem.classList.add('sem-imagem'));
    if (miniatura) miniatura.addEventListener('error', () => miniatura.classList.add('sem-imagem'));

    function atualizarVisual() {
        const aba = CONFIG_SEALION[abaAtual];
        const item = aba.itens[escolhido[abaAtual]];

        imagem.classList.remove('sem-imagem');
        imagem.src = item.img;
        imagem.alt = `BYD Sealion 7 - ${aba.titulo}: ${item.nome}`;
        legenda.textContent = item.nome;

        Array.from(opcoesBox.children).forEach((b, i) => {
            b.setAttribute('aria-pressed', String(i === escolhido[abaAtual]));
        });

        // A miniatura da página acompanha a cor escolhida
        if (miniatura) {
            miniatura.classList.remove('sem-imagem');
            miniatura.src = CONFIG_SEALION.cores.itens[escolhido.cores].img;
        }
    }

    function escolher(indice) {
        const total = CONFIG_SEALION[abaAtual].itens.length;
        escolhido[abaAtual] = (indice + total) % total;
        atualizarVisual();
    }

    function montarOpcoes() {
        const aba = CONFIG_SEALION[abaAtual];
        opcoesBox.innerHTML = '';

        aba.itens.forEach((item, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', item.nome);
            b.title = item.nome;

            if (aba.tipo === 'cor') {
                b.className = 'opcao-cor';
                b.style.backgroundColor = item.hex;
            } else {
                b.className = 'opcao-miniatura';
                b.innerHTML = `<img src="${item.img}" alt=""><span>${item.nome}</span>`;
            }

            b.addEventListener('click', () => escolher(i));
            opcoesBox.appendChild(b);
        });
    }

    function trocarAba(nome) {
        abaAtual = nome;
        abas.forEach((a) => a.setAttribute('aria-selected', String(a.dataset.aba === nome)));
        montarOpcoes();
        atualizarVisual();
    }

    function abrirModal() {
        ultimoFoco = document.activeElement;
        modal.hidden = false;
        document.body.classList.add('modal-aberto');
        trocarAba(abaAtual);
        fechar.focus();
    }

    function fecharModal() {
        modal.hidden = true;
        document.body.classList.remove('modal-aberto');
        if (ultimoFoco) ultimoFoco.focus();
    }

    abrir.addEventListener('click', abrirModal);
    fechar.addEventListener('click', fecharModal);

    // Clicar no fundo escuro (fora da caixa branca) fecha
    modal.addEventListener('click', (e) => {
        if (e.target === modal) fecharModal();
    });

    abas.forEach((a) => a.addEventListener('click', () => trocarAba(a.dataset.aba)));
    anterior.addEventListener('click', () => escolher(escolhido[abaAtual] - 1));
    proximo.addEventListener('click', () => escolher(escolhido[abaAtual] + 1));

    // Teclado: ESC fecha, setas trocam a opção, Tab fica preso dentro do modal
    document.addEventListener('keydown', (e) => {
        if (modal.hidden) return;

        if (e.key === 'Escape') fecharModal();
        if (e.key === 'ArrowLeft') escolher(escolhido[abaAtual] - 1);
        if (e.key === 'ArrowRight') escolher(escolhido[abaAtual] + 1);

        if (e.key === 'Tab') {
            const focaveis = modal.querySelectorAll('button:not([disabled])');
            const primeiro = focaveis[0];
            const ultimo = focaveis[focaveis.length - 1];
            if (e.shiftKey && document.activeElement === primeiro) {
                e.preventDefault();
                ultimo.focus();
            } else if (!e.shiftKey && document.activeElement === ultimo) {
                e.preventDefault();
                primeiro.focus();
            }
        }
    });
}

/* ---------------------------------------------------------
   4) FORMULÁRIO
   4a) Listas em cascata Estado > Cidade > Concessionária
   4b) Máscaras + validação
   --------------------------------------------------------- */

/* Dados de exemplo (inventados para a atividade): Estado > Cidade > [Concessionárias] */
const DADOS_CONCESSIONARIAS = {
    'São Paulo': {
        'São Paulo':  ['BYD São Paulo - Pinheiros', 'BYD São Paulo - Morumbi', 'BYD São Paulo - Tatuapé'],
        'Campinas':   ['BYD Campinas - Centro', 'BYD Campinas - Taquaral'],
        'Santos':     ['BYD Santos - Gonzaga']
    },
    'Rio de Janeiro': {
        'Rio de Janeiro': ['BYD Rio - Barra da Tijuca', 'BYD Rio - Botafogo'],
        'Niterói':        ['BYD Niterói - Icaraí'],
        'Petrópolis':     ['BYD Petrópolis - Centro']
    },
    'Minas Gerais': {
        'Belo Horizonte': ['BYD BH - Savassi', 'BYD BH - Pampulha'],
        'Uberlândia':     ['BYD Uberlândia - Centro'],
        'Juiz de Fora':   ['BYD Juiz de Fora - Alto dos Passos']
    },
    'Bahia': {
        'Salvador':             ['BYD Salvador - Pituba', 'BYD Salvador - Iguatemi'],
        'Feira de Santana':     ['BYD Feira de Santana - Centro'],
        'Vitória da Conquista': ['BYD Conquista - Candeias']
    },
    'Paraná': {
        'Curitiba':  ['BYD Curitiba - Batel', 'BYD Curitiba - Água Verde'],
        'Londrina':  ['BYD Londrina - Gleba Palhano'],
        'Maringá':   ['BYD Maringá - Zona 7']
    }
};

function iniciarListasEmCascata(form) {
    const selEstado = form.elements.estado;
    const selCidade = form.elements.cidade;
    const selConc = form.elements.concessionaria;
    if (!selEstado || !selCidade || !selConc) return;

    // Preenche um <select> com uma lista (o primeiro <option> é o texto padrão)
    function preencher(select, lista, textoPadrao) {
        select.innerHTML = '';
        select.add(new Option(textoPadrao, ''));
        lista.forEach((item) => select.add(new Option(item, item)));
        select.disabled = lista.length === 0;
    }

    function listasIniciais() {
        preencher(selEstado, Object.keys(DADOS_CONCESSIONARIAS).sort((a, b) => a.localeCompare(b, 'pt-BR')), 'Selecione o Estado');
        preencher(selCidade, [], 'Selecione a Cidade');
        preencher(selConc, [], 'Selecione a Concessionária');
    }

    listasIniciais();

    selEstado.addEventListener('change', () => {
        preencher(selCidade, Object.keys(DADOS_CONCESSIONARIAS[selEstado.value] || {}), 'Selecione a Cidade');
        preencher(selConc, [], 'Selecione a Concessionária');
    });

    selCidade.addEventListener('change', () => {
        const lojas = (DADOS_CONCESSIONARIAS[selEstado.value] || {})[selCidade.value] || [];
        preencher(selConc, lojas, 'Selecione a Concessionária');
    });

    // form.reset() devolve os valores, mas as listas filhas precisam esvaziar
    form.addEventListener('reset', () => setTimeout(listasIniciais, 0));
}

function iniciarFormulario() {
    const form = document.getElementById('form-testdrive');
    if (!form) return;

    iniciarListasEmCascata(form);

    const status = document.getElementById('form-status');
    const soDigitos = (v) => v.replace(/\D/g, '');

    /* ----- Máscaras ----- */
    const mascaras = {
        cpf(valor) {
            return soDigitos(valor).slice(0, 11)
                .replace(/(\d{3})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        },
        telefone(valor) {
            const d = soDigitos(valor).slice(0, 11);
            if (d.length === 0) return '';
            if (d.length <= 2) return `(${d}`;
            if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
            if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
            return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
        },
        cep(valor) {
            const d = soDigitos(valor).slice(0, 8);
            return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
        }
    };

    /* ----- Validação do CPF (dígitos verificadores) ----- */
    function cpfValido(valor) {
        const cpf = soDigitos(valor);
        if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

        let soma = 0;
        for (let i = 0; i < 9; i++) soma += Number(cpf[i]) * (10 - i);
        let d1 = (soma * 10) % 11;
        if (d1 === 10) d1 = 0;
        if (d1 !== Number(cpf[9])) return false;

        soma = 0;
        for (let i = 0; i < 10; i++) soma += Number(cpf[i]) * (11 - i);
        let d2 = (soma * 10) % 11;
        if (d2 === 10) d2 = 0;
        return d2 === Number(cpf[10]);
    }

    /* ----- Regras: cada uma devolve a mensagem de erro, ou '' se estiver ok ----- */
    const apenasLetras = /^[\p{L}][\p{L}\s'.-]*$/u;

    // Campo de seleção obrigatório
    const obrigatorio = (msg) => (v) => (v ? '' : msg);

    // Nome e sobrenome seguem a mesma regra
    const nomeValido = (rotulo) => (v) => {
        if (!v) return `Informe seu ${rotulo}.`;
        if (v.length < 2) return `O ${rotulo} deve ter pelo menos 2 letras.`;
        if (!apenasLetras.test(v)) return 'Use apenas letras.';
        return '';
    };

    const regras = {
        modelo:         obrigatorio('Selecione um modelo.'),
        estado:         obrigatorio('Selecione o estado.'),
        cidade:         obrigatorio('Selecione a cidade.'),
        concessionaria: obrigatorio('Selecione a concessionária.'),
        nome:           nomeValido('nome'),
        sobrenome:      nomeValido('sobrenome'),
        cpf(v) {
            if (!v) return 'Informe seu CPF.';
            if (!cpfValido(v)) return 'CPF inválido.';
            return '';
        },
        telefone(v) {
            const d = soDigitos(v);
            if (!d) return 'Informe seu telefone.';
            if (d.length < 10 || d.length > 11) return 'Informe DDD + número (10 ou 11 dígitos).';
            if (d[0] === '0' || d[1] === '0') return 'DDD inválido.';
            if (d.length === 11 && d[2] !== '9') return 'Celular deve começar com 9 após o DDD.';
            return '';
        },
        email(v) {
            if (!v) return 'Informe seu e-mail.';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Informe um e-mail válido (nome@dominio.com).';
            return '';
        },
        cep(v) {
            const d = soDigitos(v);
            if (!d) return 'Informe seu CEP.';
            if (d.length !== 8) return 'O CEP deve ter 8 dígitos.';
            return '';
        },
        endereco(v) {
            if (!v) return 'Informe seu endereço.';
            if (v.length < 5) return 'Endereço muito curto.';
            return '';
        }
    };

    function validarCampo(campo) {
        const regra = regras[campo.name];
        if (!regra) return true;

        const mensagem = regra(campo.value.trim());
        const erro = document.getElementById('erro-' + campo.id);

        if (erro) erro.textContent = mensagem;
        campo.classList.toggle('invalido', mensagem !== '');
        campo.setAttribute('aria-invalid', String(mensagem !== ''));
        return mensagem === '';
    }

    const campos = Array.from(form.querySelectorAll('input, select'));

    campos.forEach((campo) => {
        const mascara = mascaras[campo.name];

        campo.addEventListener('input', () => {
            if (mascara) campo.value = mascara(campo.value);
            if (campo.classList.contains('invalido')) validarCampo(campo);
            status.textContent = '';
            status.classList.remove('sucesso');
        });

        // Valida ao sair do campo
        campo.addEventListener('blur', () => validarCampo(campo));
    });

    /* ----- Envio ----- */
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Valida todos os campos, sem parar no primeiro erro
        const resultados = campos.map(validarCampo);
        const primeiroInvalido = campos[resultados.indexOf(false)];

        if (primeiroInvalido) {
            primeiroInvalido.focus();
            status.textContent = '';
            status.classList.remove('sucesso');
            return;
        }

  
        const nome = form.elements.nome.value.trim();
        const modelo = form.elements.modelo.value;
        const loja = form.elements.concessionaria.value;
        const cidade = form.elements.cidade.value;

        form.reset();
        campos.forEach((c) => {
            c.classList.remove('invalido');
            c.removeAttribute('aria-invalid');
        });

        status.textContent = `Obrigado, ${nome}! Recebemos seu pedido de test drive do ${modelo} na ${loja} (${cidade}). Em breve entraremos em contato.`;
        status.classList.add('sucesso');
    });
}