let modo = "pvp";
let pecaSelecionada = null;
let turno = "preta";
const jogoElemento = document.querySelector('.jogo');

function iniciar() {
    jogoElemento.innerHTML = "";
    turno = "preta";
    pecaSelecionada = null;

    for (let i = 0; i < 8; i++) {
        const linha = document.createElement('div');
        linha.classList.add('linha');

        for (let j = 0; j < 8; j++) {
            const casa = document.createElement('div');
            casa.classList.add('casa');
            casa.dataset.linha = i;
            casa.dataset.coluna = j;

            if ((i + j) % 2 === 0) {
                casa.classList.add('clara');
            } else {
                casa.classList.add('escura');
                if (i < 3) criarPeca(casa, 'preta');
                if (i > 4) criarPeca(casa, 'vermelha');
            }
            linha.appendChild(casa);
        }
        jogoElemento.appendChild(linha);
    }
}

function criarPeca(casa, cor) {
    const peca = document.createElement('div');
    peca.classList.add('peca', cor);
    casa.appendChild(peca);
}


jogoElemento.addEventListener('click', (event) => {
    const alvo = event.target;


    if (alvo.classList.contains('peca')) {
        if (!alvo.classList.contains(turno)) return;

        if (pecaSelecionada) pecaSelecionada.classList.remove('selecionada');
        pecaSelecionada = alvo;
        pecaSelecionada.classList.add('selecionada');
        return;
    }


    if (alvo.classList.contains('casa') && pecaSelecionada) {
        const casaAtual = pecaSelecionada.parentElement;
        const l1 = Number(casaAtual.dataset.linha);
        const c1 = Number(casaAtual.dataset.coluna);
        const l2 = Number(alvo.dataset.linha);
        const c2 = Number(alvo.dataset.coluna);

        const difL = l2 - l1;
        const difC = c2 - c1;
        const ehDama = pecaSelecionada.classList.contains('dama');
        const ehVazio = alvo.children.length === 0;


        const movSimples = Math.abs(difL) === 1 && Math.abs(difC) === 1 && ehVazio &&
            (ehDama || (turno === "preta" ? difL === 1 : difL === -1));


        const movCaptura = Math.abs(difL) === 2 && Math.abs(difC) === 2 && ehVazio;

        if (movSimples) {
            alvo.appendChild(pecaSelecionada);
            finalizarJogada(alvo);
        } else if (movCaptura) {
            const lMeio = l1 + difL / 2;
            const cMeio = c1 + difC / 2;
            const casaMeio = document.querySelector(`[data-linha='${lMeio}'][data-coluna='${cMeio}']`);
            const pecaInimiga = (casaMeio) ? casaMeio.firstChild : null;

            if (pecaInimiga && !pecaInimiga.classList.contains(turno)) {
                casaMeio.removeChild(pecaInimiga);
                alvo.appendChild(pecaSelecionada);

                if (temCapturaDisponivel(pecaSelecionada)) {

                    return;
                }
                finalizarJogada(alvo);
            }
        }
    }
});

function finalizarJogada(casaDestino) {
    const linha = Number(casaDestino.dataset.linha);

    // Promover a Dama
    if ((turno === "preta" && linha === 7) || (turno === "vermelha" && linha === 0)) {
        pecaSelecionada.classList.add('dama');
    }

    pecaSelecionada.classList.remove('selecionada');
    pecaSelecionada = null;
    turno = (turno === "preta") ? "vermelha" : "preta";

    verificarVitoria();

    if (modo === "pvc" && turno === "vermelha") {
        setTimeout(jogadaDoPc, 600);
    }
}

function temCapturaDisponivel(peca) {
    const casa = peca.parentElement;
    const l = Number(casa.dataset.linha);
    const c = Number(casa.dataset.coluna);
    const cor = peca.classList.contains('preta') ? 'preta' : 'vermelha';
    const ehDama = peca.classList.contains('dama');

    const direcoes = [
        [2, 2],
        [2, -2],
        [-2, 2],
        [-2, -2]
    ];

    for (let [dl, dc] of direcoes) {
        if (!ehDama) {
            if (cor === "preta" && dl < 0) continue;
            if (cor === "vermelha" && dl > 0) continue;
        }

        const casaDest = document.querySelector(`[data-linha='${l + dl}'][data-coluna='${c + dc}']`);
        const casaMeio = document.querySelector(`[data-linha='${l + dl/2}'][data-coluna='${c + dc/2}']`);

        if (casaDest && casaDest.children.length === 0 && casaMeio && casaMeio.firstChild) {

            if (!casaMeio.firstChild.classList.contains(cor)) return true;
        }
    }
    return false;
}

function jogadaDoPc() {
    const pecasPc = document.querySelectorAll(".peca.vermelha");

    for (let p of pecasPc) {
        const casa = p.parentElement;
        const l = Number(casa.dataset.linha);
        const c = Number(casa.dataset.coluna);


        const movimentos = [
            [-1, -1],
            [-1, 1]
        ];
        for (let [dl, dc] of movimentos) {
            const dest = document.querySelector(`[data-linha='${l + dl}'][data-coluna='${c + dc}']`);
            if (dest && dest.children.length === 0) {
                pecaSelecionada = p;
                dest.appendChild(p);
                finalizarJogada(dest);
                return;
            }
        }
    }
}

function verificarVitoria() {
    const p = document.querySelectorAll('.peca.preta').length;
    const v = document.querySelectorAll('.peca.vermelha').length;
    if (p === 0) {
        alert("VERMELHO VENCEU!");
        iniciar();
    }
    if (v === 0) {
        alert("PRETO VENCEU!");
        iniciar();
    }
}


document.getElementById("vsPlayer").onclick = () => {
    modo = "pvp";
    iniciar();
};
document.getElementById("vsPc").onclick = () => {
    modo = "pvc";
    iniciar();
};

iniciar();