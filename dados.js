
function criarModalCheckout(){

    if (document.getElementById("modal-checkout")) return;

    const estilo = document.createElement("style");
    estilo.textContent = `
        #modal-checkout {
            position: fixed; inset: 0; background: rgba(0,0,0,0.75);
            display: flex; align-items: center; justify-content: center;
            z-index: 9999; font-family: "Figtree", sans-serif;
        }
        #modal-checkout .caixa {
            background: #111; color: white; border: 1px solid #d4af37;
            border-radius: 10px; padding: 24px; width: 90%; max-width: 380px;
            text-align: center;
        }
        #modal-checkout h3 { color: #f7d046; margin: 0 0 14px; }
        #modal-checkout input {
            width: 100%; padding: 10px; border-radius: 6px; border: none;
            margin-bottom: 12px; box-sizing: border-box; font-size: 15px;
        }
        #modal-checkout button {
            width: 100%; padding: 10px; border-radius: 6px; border: none;
            background: #d4af37; color: black; font-weight: bold;
            cursor: pointer; margin-top: 6px;
        }
        #modal-checkout .cancelar {
            background: transparent; color: #aaa; margin-top: 10px;
        }
        #modal-checkout .resumo { text-align: left; font-size: 14px; margin: 10px 0; }
        #modal-checkout .erro { color: #ff6b6b; font-size: 13px; margin-top: 6px; }
        #modal-checkout .caixa { max-height: 92vh; overflow-y: auto; }
        #modal-checkout .check-personalizar {
            display: flex; align-items: center; gap: 8px; text-align: left;
            background: #1c1c1c; border: 1px dashed #d4af37; border-radius: 6px;
            padding: 10px; margin-bottom: 12px; cursor: pointer; font-size: 14px;
        }
        #modal-checkout .check-personalizar input { width: auto; margin: 0; accent-color: #d4af37; }
        #modal-checkout #campos-personalizar { display: none; text-align: left; }
        #modal-checkout #campos-personalizar.aberto { display: block; }
        #modal-checkout .linha-personalizar { display: flex; gap: 8px; }
        #modal-checkout .linha-personalizar #input-nome-camisa { flex: 3; }
        #modal-checkout .linha-personalizar #input-numero-camisa { flex: 1; min-width: 70px; }
        #modal-checkout .nota-personalizar { display: block; color: #bbb; font-size: 12px; margin: -6px 0 12px; }
    `;
    document.head.appendChild(estilo);

    const modal = document.createElement("div");
    modal.id = "modal-checkout";
    modal.innerHTML = `
        <div class="caixa">
            <h3>Finalizar compra</h3>
            <div class="resumo" id="texto-resumo"></div>
            <input type="text" id="input-nome" placeholder="Seu nome completo">
            <input type="text" id="input-cep" placeholder="CEP">
            <input type="text" id="input-rua" placeholder="Rua/Avenida e número">
            <input type="text" id="input-complemento" placeholder="Complemento (opcional)">
            <input type="text" id="input-bairro" placeholder="Bairro">
            <input type="text" id="input-cidade" placeholder="Cidade/UF">
            <div id="bloco-personalizar">
                <label class="check-personalizar">
                    <input type="checkbox" id="input-personalizar">
                    <span>Quero personalizar com <strong>nome e número</strong></span>
                </label>
                <div id="campos-personalizar">
                    <div class="linha-personalizar">
                        <input type="text" id="input-nome-camisa" maxlength="14" placeholder="Nome na camisa">
                        <input type="text" id="input-numero-camisa" maxlength="2" inputmode="numeric" placeholder="Nº">
                    </div>
                    <small class="nota-personalizar" id="nota-personalizar"></small>
                </div>
            </div>
            <button id="btn-pagar">Finalizar no WhatsApp</button>
            <div class="erro" id="texto-erro"></div>
            <button class="cancelar" id="btn-cancelar">Cancelar</button>
        </div>
    `;
    document.body.appendChild(modal);
}

function fecharModalCheckout(){
    const modal = document.getElementById("modal-checkout");
    if (modal) modal.remove();
}

const NUMERO_WHATSAPP = "557398625840";

// Valor cobrado pela personalização (nome + número).
// Deixe null para aparecer "valor a combinar no WhatsApp".
const PRECO_PERSONALIZACAO = null;

function comprar(nomeCamisa, preco, tamanho, opcoes = {}){

    criarModalCheckout();

    const btnPagar = document.getElementById("btn-pagar");
    const btnCancelar = document.getElementById("btn-cancelar");
    const textoResumo = document.getElementById("texto-resumo");
    const textoErro = document.getElementById("texto-erro");
    const inputNome = document.getElementById("input-nome");
    const inputCep = document.getElementById("input-cep");
    const inputRua = document.getElementById("input-rua");
    const inputComplemento = document.getElementById("input-complemento");
    const inputBairro = document.getElementById("input-bairro");
    const inputCidade = document.getElementById("input-cidade");

    const checkPersonalizar = document.getElementById("input-personalizar");
    const camposPersonalizar = document.getElementById("campos-personalizar");
    const inputNomeCamisa = document.getElementById("input-nome-camisa");
    const inputNumeroCamisa = document.getElementById("input-numero-camisa");
    const notaPersonalizar = document.getElementById("nota-personalizar");

    // Camisa que já vem personalizada (ex.: Messi 10) não mostra a opção
    document.getElementById("bloco-personalizar").style.display =
        opcoes.personalizavel === false ? "none" : "";

    notaPersonalizar.textContent = PRECO_PERSONALIZACAO
        ? `+ R$ ${PRECO_PERSONALIZACAO.toFixed(2).replace(".", ",")} pela personalização`
        : "O valor da personalização é combinado no WhatsApp.";

    const querPersonalizar = () => checkPersonalizar.checked && opcoes.personalizavel !== false;
    const totalAtual = () => preco + (querPersonalizar() && PRECO_PERSONALIZACAO ? PRECO_PERSONALIZACAO : 0);
    const dinheiro = v => `R$ ${v.toFixed(2).replace(".", ",")}`;

    const atualizarResumo = () => {
        const nomeCamisa_ = inputNomeCamisa.value.trim().toUpperCase();
        const numero = inputNumeroCamisa.value.trim();
        textoResumo.innerHTML = `
            Produto: ${nomeCamisa}<br>
            ${tamanho ? `Tamanho: <strong>${tamanho}</strong><br>` : ""}
            ${querPersonalizar() ? `Personalização: <strong>${nomeCamisa_ || "—"} ${numero}</strong><br>` : ""}
            <strong>Total: ${dinheiro(totalAtual())}${querPersonalizar() && !PRECO_PERSONALIZACAO ? " + personalização" : ""}</strong>
        `;
    };

    checkPersonalizar.onchange = () => {
        camposPersonalizar.classList.toggle("aberto", checkPersonalizar.checked);
        if (checkPersonalizar.checked) inputNomeCamisa.focus();
        atualizarResumo();
    };
    inputNumeroCamisa.oninput = () => {
        inputNumeroCamisa.value = inputNumeroCamisa.value.replace(/\D/g, "");
        atualizarResumo();
    };
    inputNomeCamisa.oninput = atualizarResumo;
    atualizarResumo();

    btnCancelar.onclick = fecharModalCheckout;

    btnPagar.onclick = () => {
        textoErro.textContent = "";

        const nome = inputNome.value.trim();
        const cep = inputCep.value.trim();
        const rua = inputRua.value.trim();
        const complemento = inputComplemento.value.trim();
        const bairro = inputBairro.value.trim();
        const cidade = inputCidade.value.trim();

        if (!nome || !rua || !bairro) {
            textoErro.textContent = "Preencha nome, endereço e bairro.";
            return;
        }

        const nomeNaCamisa = inputNomeCamisa.value.trim().toUpperCase();
        const numeroNaCamisa = inputNumeroCamisa.value.trim();
        if (querPersonalizar() && !nomeNaCamisa && !numeroNaCamisa) {
            textoErro.textContent = "Escreva o nome e/ou o número da personalização.";
            return;
        }

        const mensagem =
            `Olá! Quero comprar a camisa ${nomeCamisa}.\n` +
            (tamanho ? `Tamanho: ${tamanho}\n` : "") +
            (querPersonalizar()
                ? `Personalização: ${[nomeNaCamisa, numeroNaCamisa].filter(Boolean).join(" ")}` +
                  (PRECO_PERSONALIZACAO ? "\n" : " (valor a combinar)\n")
                : "") +
            `Nome: ${nome}\n` +
            `Endereço: ${rua}${complemento ? ", " + complemento : ""} - ${bairro}${cidade ? " - " + cidade : ""}\n` +
            (cep ? `CEP: ${cep}\n` : "") +
            `Total: ${dinheiro(totalAtual())}${querPersonalizar() && !PRECO_PERSONALIZACAO ? " + personalização" : ""}`;

        const linkWhats = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
        window.open(linkWhats, "_blank");

        fecharModalCheckout();
    };
}


// ==========================================================
//  TAMANHOS, ESTOQUE E GUIA DE TAMANHOS
//  Cada produto da API pode ter: "tamanhos": {"P": 3, "M": 0, ...}
//  (quantidade em estoque de cada tamanho)
// ==========================================================

const ORDEM_TAMANHOS = ["P", "M", "G", "GG", "XGG"];

// Tabela de medidas da Futzone.
// compr = comprimento da camisa (cm) | largura = de axila a axila (cm)
// altura = altura da pessoa (cm) | peso = peso da pessoa (kg)
// "rotulo" é o nome do tamanho mostrado no guia.
const GUIA_TAMANHOS = {
    torcedor: {
        titulo: "Versão Fan (Torcedor)",
        medidas: [
            { tam: "P",   rotulo: "P (S)",     compr: "69-71", largura: "53-55", altura: "162-170", peso: "50-62" },
            { tam: "M",   rotulo: "M (M)",     compr: "71-73", largura: "55-57", altura: "170-176", peso: "62-78" },
            { tam: "G",   rotulo: "G (L)",     compr: "73-75", largura: "57-58", altura: "176-182", peso: "78-83" },
            { tam: "GG",  rotulo: "GG (XL)",   compr: "75-78", largura: "58-60", altura: "182-190", peso: "83-90" },
            { tam: "XGG", rotulo: "XGG (2XL)", compr: "78-81", largura: "60-62", altura: "190-195", peso: "90-97" },
            { tam: "3XL", rotulo: "3XL",       compr: "81-83", largura: "62-64", altura: "192-197", peso: "97-104" }
        ]
    },
    jogador: {
        titulo: "Versão Player (Jogador) – corte mais justo",
        medidas: [
            { tam: "P",   rotulo: "P (S)",     compr: "67-69", largura: "49-51", altura: "162-170", peso: "50-62" },
            { tam: "M",   rotulo: "M (M)",     compr: "69-71", largura: "51-53", altura: "170-175", peso: "62-75" },
            { tam: "G",   rotulo: "G (L)",     compr: "71-73", largura: "53-55", altura: "175-180", peso: "75-80" },
            { tam: "GG",  rotulo: "GG (XL)",   compr: "73-76", largura: "55-57", altura: "180-185", peso: "80-85" },
            { tam: "XGG", rotulo: "XGG (2XL)", compr: "76-78", largura: "57-60", altura: "185-190", peso: "85-90" },
            { tam: "3XL", rotulo: "3XL",       compr: "78-79", largura: "60-63", altura: "190-195", peso: "90-95" }
        ]
    }
};

const produtosPorId = {};
const tamanhoEscolhido = {};

function registrarProdutos(lista){
    lista.forEach(p => { produtosPorId[p.id] = p; });
}

function totalEmEstoque(produto){
    if (!produto.tamanhos) return null;
    return ORDEM_TAMANHOS.reduce((soma, t) => soma + (produto.tamanhos[t] || 0), 0);
}

function produtoEsgotado(produto){
    if (produto.estoque === false) return true;
    const total = totalEmEstoque(produto);
    return total !== null && total <= 0;
}

// O site mostra só se o tamanho está disponível (sem número de peças)
function textoEstoque(qtd){
    return qtd > 0 ? "Disponível" : "Esgotado";
}

function tamanhosDisponiveis(produto){
    return ORDEM_TAMANHOS.filter(t => (produto.tamanhos[t] || 0) > 0);
}

// HTML do seletor de tamanho + botão comprar (usado na Home e em Produtos)
function htmlCompra(produto){

    if (produtoEsgotado(produto)) {
        return `<button class="esgotado" disabled>Esgotado</button>`;
    }

    // Produto ainda sem estoque por tamanho cadastrado: compra direta
    if (!produto.tamanhos) {
        return `<button onclick="comprarProduto(${produto.id})">Comprar</button>`;
    }

    const botoes = ORDEM_TAMANHOS.map(t => {
        const qtd = produto.tamanhos[t] || 0;
        const escolhido = tamanhoEscolhido[produto.id] === t;
        return `<button type="button"
                    class="tam${escolhido ? " ativo" : ""}"
                    ${qtd <= 0 ? "disabled title=\"Esgotado\"" : `title="${textoEstoque(qtd)}"`}
                    onclick="escolherTamanho(${produto.id}, '${t}', this)">${t}</button>`;
    }).join("");

    const escolhido = tamanhoEscolhido[produto.id];
    const disponiveis = tamanhosDisponiveis(produto);

    return `
        <div class="tamanhos">
            <div class="tamanhos-topo">
                <span>Tamanho</span>
                <a href="#" onclick="abrirGuiaTamanhos(${produto.id}); return false;">Guia de tamanhos</a>
            </div>
            <div class="tamanhos-opcoes">${botoes}</div>
            <small class="aviso-estoque" id="aviso-${produto.id}">
                ${escolhido
                    ? `Tamanho ${escolhido} selecionado`
                    : disponiveis.length === 1 ? `Só ${disponiveis[0]} disponível` : `Disponível: ${disponiveis.join(", ")}`}
            </small>
        </div>
        <button onclick="comprarProduto(${produto.id})">Comprar</button>
    `;
}

function escolherTamanho(id, tamanho, botao){
    const produto = produtosPorId[id];
    tamanhoEscolhido[id] = tamanho;

    const cartao = botao.closest(".tamanhos");
    cartao.querySelectorAll(".tam").forEach(b => b.classList.toggle("ativo", b === botao));

    const aviso = cartao.querySelector(".aviso-estoque");
    aviso.textContent = `Tamanho ${tamanho} selecionado`;
    aviso.classList.remove("erro");
}

function comprarProduto(id){
    const produto = produtosPorId[id];
    if (!produto) return;

    if (produto.tamanhos) {
        const tamanho = tamanhoEscolhido[id];
        if (!tamanho) {
            document.querySelectorAll(`#aviso-${id}`).forEach(aviso => {
                aviso.textContent = "Escolha um tamanho";
                aviso.classList.add("erro");
            });
            return;
        }
        comprar(produto.nome, produto.preco, tamanho, { personalizavel: !produto.personalizada });
    } else {
        comprar(produto.nome, produto.preco, undefined, { personalizavel: !produto.personalizada });
    }
}

function abrirGuiaTamanhos(id){
    const produto = produtosPorId[id] || {};
    const tipo = /jogador/i.test(produto.nome || "") ? "jogador" : "torcedor";
    const guia = GUIA_TAMANHOS[tipo];

    fecharGuiaTamanhos();

    const linhas = guia.medidas.map(m => {
        // tamanhos fora do estoque do site (ex.: 3XL) aparecem como "Sob consulta"
        const temNoSite = ORDEM_TAMANHOS.includes(m.tam);
        const qtd = produto.tamanhos && temNoSite ? (produto.tamanhos[m.tam] || 0) : null;
        const naLoja = !produto.tamanhos ? ""
            : qtd === null ? `<td class="consulta">Sob consulta</td>`
            : `<td class="${qtd > 0 ? "disp" : ""}">${textoEstoque(qtd)}</td>`;
        return `
            <tr class="${qtd === 0 ? "sem-estoque" : ""}">
                <td><strong>${m.rotulo}</strong></td>
                <td>${m.compr}</td>
                <td>${m.largura}</td>
                <td>${m.altura}</td>
                <td>${m.peso}</td>
                ${naLoja}
            </tr>`;
    }).join("");

    const modal = document.createElement("div");
    modal.id = "modal-guia";
    modal.innerHTML = `
        <div class="caixa-guia">
            <button class="fechar-guia" onclick="fecharGuiaTamanhos()" aria-label="Fechar">&times;</button>
            <h3>Guia de tamanhos</h3>
            ${produto.nome ? `<p class="guia-produto">${produto.nome}</p>` : ""}
            <p class="guia-tipo">${guia.titulo}</p>
            <div class="tabela-guia">
                <table>
                    <thead>
                        <tr>
                            <th>Tam.</th>
                            <th>Compr.<small>cm</small></th>
                            <th>Largura<small>cm</small></th>
                            <th>Altura<small>cm</small></th>
                            <th>Peso<small>kg</small></th>
                            ${produto.tamanhos ? "<th>Na loja</th>" : ""}
                        </tr>
                    </thead>
                    <tbody>${linhas}</tbody>
                </table>
            </div>
            <p class="guia-dica">
                <strong>Como escolher:</strong> use a sua <em>altura</em> e o seu <em>peso</em>,
                ou estique uma camisa sua numa mesa e compare o <em>comprimento</em>
                (do ombro até a barra) e a <em>largura</em> (de uma axila à outra).
                Ficou em dúvida entre dois tamanhos? Escolha o maior.
            </p>
            <a class="guia-wpp" target="_blank" rel="noopener"
               href="https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(`Olá! Queria saber se vocês têm a ${produto.nome || "camisa"} em outro tamanho.`)}">
                Não tem o seu tamanho? Chama no WhatsApp
            </a>
        </div>
    `;
    modal.addEventListener("click", e => { if (e.target === modal) fecharGuiaTamanhos(); });
    document.body.appendChild(modal);
}

function fecharGuiaTamanhos(){
    const modal = document.getElementById("modal-guia");
    if (modal) modal.remove();
}

document.addEventListener("keydown", e => { if (e.key === "Escape") fecharGuiaTamanhos(); });


// ==========================================================
//  VÁRIAS FOTOS POR CAMISA
//  No produto: "imagens": ["imagens/foto1.jpg", "imagens/foto2.jpg"]
//  (se não tiver "imagens", usa a "imagem" de sempre)
// ==========================================================

function fotosDoProduto(produto){
    if (Array.isArray(produto.imagens) && produto.imagens.length) return produto.imagens;
    return [produto.imagem];
}

function htmlFotos(produto){
    const fotos = fotosDoProduto(produto);
    const primeira = `<img src="${fotos[0]}" alt="${produto.nome}">`;
    if (fotos.length < 2) return primeira;

    const pontos = fotos.map((_, i) =>
        `<span class="${i === 0 ? "ativo" : ""}" onclick="mostrarFoto(this, ${i})"></span>`
    ).join("");

    return `
        <div class="galeria" data-fotos='${JSON.stringify(fotos)}' data-atual="0">
            ${primeira}
            <button type="button" class="gal-seta gal-ant" onclick="passarFoto(this, -1)" aria-label="Foto anterior">&#10094;</button>
            <button type="button" class="gal-seta gal-prox" onclick="passarFoto(this, 1)" aria-label="Próxima foto">&#10095;</button>
            <div class="gal-pontos">${pontos}</div>
        </div>
    `;
}

function mostrarFoto(elemento, indice){
    const galeria = elemento.closest(".galeria");
    const fotos = JSON.parse(galeria.dataset.fotos);
    const i = (indice + fotos.length) % fotos.length;
    galeria.dataset.atual = i;
    galeria.querySelector("img").src = fotos[i];
    galeria.querySelectorAll(".gal-pontos span").forEach((p, k) => p.classList.toggle("ativo", k === i));
}

function passarFoto(botao, direcao){
    const galeria = botao.closest(".galeria");
    mostrarFoto(galeria, Number(galeria.dataset.atual) + direcao);
}

// Arrastar com o dedo no celular
let toqueInicioX = null;
document.addEventListener("touchstart", e => {
    if (e.target.closest(".galeria")) toqueInicioX = e.touches[0].clientX;
}, { passive: true });
document.addEventListener("touchend", e => {
    const galeria = e.target.closest(".galeria");
    if (!galeria || toqueInicioX === null) return;
    const distancia = e.changedTouches[0].clientX - toqueInicioX;
    toqueInicioX = null;
    if (Math.abs(distancia) > 40) passarFoto(galeria, distancia < 0 ? 1 : -1);
});


// ==========================================================
//  DESCONTO (%) E ORDEM: DISPONÍVEIS PRIMEIRO
// ==========================================================

function porcentagemDesconto(produto){
    if (!produto.precoOriginal || produto.precoOriginal <= produto.preco) return 0;
    return Math.round((1 - produto.preco / produto.precoOriginal) * 100);
}

function disponiveisPrimeiro(lista){
    return [...lista].sort((a, b) => produtoEsgotado(a) - produtoEsgotado(b));
}
