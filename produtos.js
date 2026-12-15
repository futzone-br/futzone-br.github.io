// Catálogo com busca, filtro e ordenação

const catalogo = document.getElementById("catalogo");
const pesquisa = document.getElementById("pesquisa");
const preco = document.getElementById("preco");
const ordenar = document.getElementById("ordenar");
const filtros = document.querySelectorAll(".filtro-categoria");
const limpar = document.getElementById("limpar");

let produtos = [];

function mostrarProdutos(lista){
    catalogo.innerHTML = "";

    // Disponíveis primeiro, esgotadas no fim (mantendo a ordem escolhida)
    lista = disponiveisPrimeiro(lista);

    lista.forEach(produto => {
        catalogo.innerHTML += `
            <div class="produto">
                <div class="imagem">
                    ${produtoEsgotado(produto) ? `<span class="selo-esgotado">ESGOTADO</span>` : ""}
                    ${htmlFotos(produto)}
                </div>
                <h4>${produto.nome}</h4>
                ${
                    produto.precoOriginal
                    ? `<div class="preco-wrapper">
                        <span class="selo-desconto">-${porcentagemDesconto(produto)}% OFF</span>
                        <span class="preco-original">R$ ${produto.precoOriginal.toFixed(2).replace(".",",")}</span>
                        <span class="preco-desconto">R$ ${produto.preco.toFixed(2).replace(".",",")}</span>
                       </div>`
                    : `<p class="preco-normal">R$ ${produto.preco.toFixed(2).replace(".",",")}</p>`
                }
                ${htmlCompra(produto)}
            </div>
        `;
    });
}

mostrarProdutos(produtos);

pesquisa.addEventListener("input", filtrarProdutos);
preco.addEventListener("change", filtrarProdutos);
ordenar.addEventListener("change", filtrarProdutos);

filtros.forEach(filtro => {
    filtro.addEventListener("change", filtrarProdutos);
});

limpar.addEventListener("click", () => {
    pesquisa.value = "";
    preco.value = "todos";
    ordenar.value = "recente";
    filtros.forEach(filtro => filtro.checked = false);
    filtrarProdutos();
});

function filtrarProdutos(){
    let resultado = [...produtos];

    const texto = pesquisa.value.toLowerCase().trim();
    if(texto != ""){
        resultado = resultado.filter(produto => produto.nome.toLowerCase().includes(texto));
    }

    let categorias = [];
    filtros.forEach(filtro => {
        if(filtro.checked) categorias.push(filtro.value);
    });

    if(categorias.length > 0){
        resultado = resultado.filter(produto => categorias.includes(produto.categoria));
    }

    if(preco.value != "todos"){
        resultado = resultado.filter(produto => produto.preco <= Number(preco.value));
    }

    if(ordenar.value == "menor"){
        resultado.sort((a,b) => a.preco - b.preco);
    } else if(ordenar.value == "maior"){
        resultado.sort((a,b) => b.preco - a.preco);
    } else if(ordenar.value == "az"){
        resultado.sort((a,b) => a.nome.localeCompare(b.nome));
    } else if(ordenar.value == "za"){
        resultado.sort((a,b) => b.nome.localeCompare(a.nome));
    }

    mostrarProdutos(resultado);
}

fetch(PRODUTOS_URL, { cache: "no-cache" })
    .then(res => res.json())
    .then(dados => {
        produtos = dados;
        registrarProdutos(produtos);
        mostrarProdutos(produtos);
    })
    .catch(erro => {
        console.error("Erro ao carregar produtos:", erro);
    });
