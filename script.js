// Setas dos carrosséis da home

const vitrines = document.querySelectorAll(".vitrine");

vitrines.forEach(vitrine => {
    const lista = vitrine.querySelector(".lista-produtos");
    const botaoDireita = vitrine.querySelector(".proximo");
    const botaoEsquerda = vitrine.querySelector(".anterior");

    botaoDireita.addEventListener("click", () => {
        lista.scrollBy({ left: 320, behavior: "smooth" });
    });

    botaoEsquerda.addEventListener("click", () => {
        lista.scrollBy({ left: -320, behavior: "smooth" });
    });
});

function criarCard(produto){
    return `
    <div class="produto">
        ${htmlFotos(produto)}
        <h4>${produto.nome}</h4>
        ${
            produto.precoOriginal
            ? `<div class="preco-wrapper">
                <span class="selo-desconto">-${porcentagemDesconto(produto)}% OFF</span>
                <span class="preco-original">R$ ${produto.precoOriginal.toFixed(2).replace(".",",")}</span>
                <span class="preco-desconto">R$ ${produto.preco.toFixed(2).replace(".",",")}</span>
               </div>`
            : `<p>R$ ${produto.preco.toFixed(2).replace(".",",")}</p>`
        }
        ${htmlCompra(produto)}
    </div>
    `;
}

// comprar() vem de dados.js, carregado antes deste arquivo

const listaLancamentos = document.getElementById("lancamentos");
const listaMaisVendidos = document.getElementById("maisVendidos");

if(listaLancamentos && listaMaisVendidos){
    fetch(PRODUTOS_URL, { cache: "no-cache" })
        .then(res => res.json())
        .then(produtos => {
            registrarProdutos(produtos);
            // Lançamentos: camisas marcadas com "lancamento": 1, 2, 3... (nessa ordem)
            let lancamentos = produtos
                .filter(p => p.lancamento)
                .sort((a, b) => a.lancamento - b.lancamento);
            if (!lancamentos.length) lancamentos = produtos.slice(0,6);

            disponiveisPrimeiro(lancamentos).forEach(produto => {
                listaLancamentos.innerHTML += criarCard(produto);
            });
            // Mais Vendidos: camisas marcadas com "maisVendido": 1, 2, 3... (nessa ordem)
            let maisVendidos = produtos
                .filter(p => p.maisVendido)
                .sort((a, b) => a.maisVendido - b.maisVendido);
            if (!maisVendidos.length) maisVendidos = produtos.slice(6,12);

            disponiveisPrimeiro(maisVendidos).forEach(produto => {
                listaMaisVendidos.innerHTML += criarCard(produto);
            });
        });
}
