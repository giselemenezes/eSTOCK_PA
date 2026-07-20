
const API_URL = "http://localhost:8000/api";

const state = {
    produtos: [],
    fornecedores: [],
    pedidos: [],
    alertas: [],
    editingProdutoId: null,
    editingFornecedorId: null
};

/* ==========================================================
    UTILIDADES
========================================================== */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

function moeda(valor){
    return Number(valor || 0).toLocaleString("pt-BR",{
        style:"currency",
        currency:"BRL"
    });
}

function dataBR(data){
    if(!data) return "-";
    return new Date(data).toLocaleDateString("pt-BR");
}

function emptyState(icone, texto){
    return `
        <div class="panel" style="text-align:center;color:var(--text-light)">
            <i class="fa-solid ${icone}" style="font-size:32px;margin-bottom:12px;display:block;color:#cbd5e1"></i>
            ${texto}
        </div>
    `;
}

/* ==========================================================
    TOAST
========================================================== */

function toast(msg, tipo="success"){
    const div = document.createElement("div");
    div.className = `toast ${tipo}`;
    div.textContent = msg;
    document.body.appendChild(div);
    setTimeout(() => {
        div.style.animation = "toastOut .3s forwards";
        setTimeout(() => div.remove(), 300);
    }, 3000);
}

/* ==========================================================
    FETCH (com token de autenticação)
========================================================== */

function getSession(){
    const raw =
        window.localStorage.getItem("estock_session") ||
        window.sessionStorage.getItem("estock_session");
    if(!raw) return null;
    try { return JSON.parse(raw); } catch(e) { return null; }
}

async function api(url, options={}){
    const session = getSession();

    const headers = {
        "Content-Type":"application/json",
        ...(session?.token ? { "Authorization": `Bearer ${session.token}` } : {}),
        ...(options.headers || {})
    };

    const response = await fetch(API_URL + url, { ...options, headers });

    if(response.status === 401){
        if(window.estockLogout){
            window.estockLogout();
        } else {
            window.location.href = "login.html";
        }
        throw new Error("Sessão expirada. Faça login novamente.");
    }

    if(!response.ok){
        const texto = await response.text().catch(() => "");
        throw new Error(texto || `Erro ${response.status}`);
    }

    if(response.status === 204) return null;
    return response.json();
}

/* ==========================================================
    NAVEGAÇÃO
========================================================== */

const SECTION_LOADERS = {
    dashboard: carregarDashboard,
    produtos: carregarProdutos,
    fornecedores: carregarFornecedores,
    pedidos: carregarPedidos,
    alertas: carregarAlertas,
    ia: () => {}
};

function showSection(id, el){
    $$(".section").forEach(sec => sec.classList.remove("active"));
    $("#" + id).classList.add("active");

    $$(".menu li").forEach(li => li.classList.remove("active"));
    if(el){
        el.classList.add("active");
    }

    const loader = SECTION_LOADERS[id];
    if(loader) loader();
}

window.showSection = showSection;

/* ==========================================================
    DASHBOARD
========================================================== */

async function carregarDashboard(){
    try{
        const [produtos, fornecedores, pedidos, alertas] = await Promise.all([
            api("/produtos/"),
            api("/fornecedores/"),
            api("/pedidos/"),
            api("/alertas/ativos")
        ]);

        state.produtos = produtos;
        state.fornecedores = fornecedores;
        state.pedidos = pedidos;
        state.alertas = alertas;

        $("#cardProdutos").textContent = produtos.length;
        $("#cardFornecedores").textContent = fornecedores.length;
        $("#cardPedidos").textContent = pedidos.length;
        $("#cardAlertas").textContent = alertas.length;
    }
    catch(e){
        console.error(e);
    }
}

/* ==========================================================
    PRODUTOS
========================================================== */

function pesquisarProdutos(texto){
    texto = texto.toLowerCase();
    const lista = state.produtos.filter(produto =>
        produto.nome.toLowerCase().includes(texto) ||
        produto.categoria.toLowerCase().includes(texto) ||
        produto.codigo_barras.toLowerCase().includes(texto)
    );
    renderProdutos(lista);
}

const searchInput = document.querySelector(".search-box input");
if(searchInput){
    searchInput.addEventListener("input", (e) => pesquisarProdutos(e.target.value));
}

function renderProdutos(produtos){
    const div = $("#produtosList");

    if(!produtos.length){
        div.innerHTML = emptyState("fa-box-open", "Nenhum produto cadastrado ainda. Use o formulário acima para adicionar o primeiro.");
        return;
    }

    div.innerHTML = produtos.map(produto => `
        <div class="item-card fade">
            <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div>
                    <h4>${produto.nome}</h4>
                    <p>${produto.categoria} · Cód. ${produto.codigo_barras}</p>
                    <p>${moeda(produto.preco)} · Qtd: ${produto.quantidade_atual}</p>
                    <p>Validade: ${dataBR(produto.validade)}</p>
                </div>
                <div style="display:flex;flex-direction:column;align-items:flex-end;gap:10px">
                    ${
                        produto.quantidade_atual <= produto.quantidade_minima
                        ? `<span class="badge badge-perigo">Estoque Baixo</span>`
                        : `<span class="badge badge-ativo">Disponível</span>`
                    }
                    <div>
                        <button class="btn-edit" title="Editar" onclick="editarProduto(${produto.id})">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="btn-delete" title="Excluir" onclick="excluirProduto(${produto.id})">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join("");
}

async function carregarProdutos(){
    try{
        const produtos = await api("/produtos/");
        state.produtos = produtos;
        renderProdutos(produtos);
    }
    catch(e){
        toast("Erro ao carregar produtos", "error");
    }
}

function limparFormProduto(){
    const form = $("#produtoForm");
    form.reset();
    state.editingProdutoId = null;
    const btn = form.querySelector("button[type=submit]");
    btn.textContent = "Salvar Produto";
}

window.editarProduto = function(id){
    const produto = state.produtos.find(p => p.id === id);
    if(!produto) return;

    $("#produtoNome").value = produto.nome;
    $("#produtoCategoria").value = produto.categoria;
    $("#produtoCodigo").value = produto.codigo_barras;
    $("#produtoValidade").value = produto.validade ? produto.validade.slice(0,16) : "";
    $("#produtoQuantidade").value = produto.quantidade_atual;
    $("#produtoMinimo").value = produto.quantidade_minima;
    $("#produtoPreco").value = produto.preco;

    state.editingProdutoId = id;

    const form = $("#produtoForm");
    form.querySelector("button[type=submit]").textContent = "Atualizar Produto";
    form.scrollIntoView({ behavior:"smooth" });
};

window.excluirProduto = async function(id){
    if(!confirm("Excluir este produto?")) return;

    try{
        await api(`/produtos/${id}`, { method:"DELETE" });
        toast("Produto excluído");
        carregarProdutos();
    }
    catch(e){
        toast("Erro ao excluir produto", "error");
    }
};

const produtoForm = $("#produtoForm");
if(produtoForm){
    produtoForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const payload = {
            nome: $("#produtoNome").value,
            categoria: $("#produtoCategoria").value,
            codigo_barras: $("#produtoCodigo").value,
            validade: $("#produtoValidade").value || null,
            quantidade_atual: Number($("#produtoQuantidade").value || 0),
            quantidade_minima: Number($("#produtoMinimo").value || 0),
            preco: Number($("#produtoPreco").value || 0)
        };

        try{
            if(state.editingProdutoId){
                await api(`/produtos/${state.editingProdutoId}`, {
                    method:"PUT",
                    body: JSON.stringify(payload)
                });
                toast("Produto atualizado");
            } else {
                await api("/produtos/", {
                    method:"POST",
                    body: JSON.stringify(payload)
                });
                toast("Produto salvo");
            }

            limparFormProduto();
            carregarProdutos();
        }
        catch(e){
            toast("Erro ao salvar produto — confira os campos", "error");
        }
    });
}

/* ==========================================================
    FORNECEDORES
========================================================== */

function renderFornecedores(fornecedores){
    const div = $("#fornecedoresList");

    if(!fornecedores.length){
        div.innerHTML = emptyState("fa-truck-fast", "Nenhum fornecedor cadastrado ainda.");
        return;
    }

    div.innerHTML = fornecedores.map(f => `
        <div class="item-card fade">
            <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div>
                    <h4>${f.nome}</h4>
                    <p>${f.contato || "Sem contato informado"}</p>
                    <p>${f.condicoes_pagamento || "Sem condições informadas"}</p>
                </div>
                <div>
                    <button class="btn-edit" title="Editar" onclick="editarFornecedor(${f.id})">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join("");
}

async function carregarFornecedores(){
    try{
        const fornecedores = await api("/fornecedores/");
        state.fornecedores = fornecedores;
        renderFornecedores(fornecedores);
    }
    catch(e){
        toast("Erro ao carregar fornecedores", "error");
    }
}

function limparFormFornecedor(){
    const form = $("#fornecedorForm");
    form.reset();
    state.editingFornecedorId = null;
    form.querySelector("button[type=submit]").textContent = "Salvar Fornecedor";
}

window.editarFornecedor = function(id){
    const f = state.fornecedores.find(x => x.id === id);
    if(!f) return;

    $("#fornecedorNome").value = f.nome;
    $("#fornecedorContato").value = f.contato || "";
    $("#fornecedorCondicoes").value = f.condicoes_pagamento || "";

    state.editingFornecedorId = id;

    const form = $("#fornecedorForm");
    form.querySelector("button[type=submit]").textContent = "Atualizar Fornecedor";
    form.scrollIntoView({ behavior:"smooth" });
};

// Não há rota DELETE /api/fornecedores/{id} no backend ainda —
// avise se quiser que eu escreva essa rota (crud.py + routes/fornecedores.py).

const fornecedorForm = $("#fornecedorForm");
if(fornecedorForm){
    fornecedorForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const payload = {
            nome: $("#fornecedorNome").value,
            contato: $("#fornecedorContato").value,
            condicoes_pagamento: $("#fornecedorCondicoes").value
        };

        try{
            if(state.editingFornecedorId){
                await api(`/fornecedores/${state.editingFornecedorId}`, {
                    method:"PUT",
                    body: JSON.stringify(payload)
                });
                toast("Fornecedor atualizado");
            } else {
                await api("/fornecedores/", {
                    method:"POST",
                    body: JSON.stringify(payload)
                });
                toast("Fornecedor salvo");
            }

            limparFormFornecedor();
            carregarFornecedores();
        }
        catch(e){
            toast("Erro ao salvar fornecedor", "error");
        }
    });
}

/* ==========================================================
    PEDIDOS
========================================================== */

const STATUS_LABEL = {
    sugerido: { texto:"Sugerido", classe:"badge-alerta" },
    confirmado: { texto:"Confirmado", classe:"badge-ativo" },
    rejeitado: { texto:"Rejeitado", classe:"badge-perigo" },
    recebido: { texto:"Recebido", classe:"badge-ativo" }
};

function nomeFornecedor(id){
    const f = state.fornecedores.find(x => x.id === id);
    return f ? f.nome : `Fornecedor #${id}`;
}

function renderPedidos(pedidos){
    const div = $("#pedidosList");

    if(!pedidos.length){
        div.innerHTML = emptyState("fa-file-invoice", "Nenhum pedido registrado ainda.");
        return;
    }

    div.innerHTML = pedidos.map(p => {
        const status = STATUS_LABEL[p.status] || { texto:p.status, classe:"badge-alerta" };
        const totalItens = (p.itens || []).reduce((soma, i) => soma + i.quantidade, 0);

        return `
        <div class="item-card fade">
            <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div>
                    <h4>${nomeFornecedor(p.fornecedor_id)}</h4>
                    <p>Criado em ${dataBR(p.data_criacao)} · ${totalItens} ite${totalItens===1?"m":"ns"}</p>
                </div>
                <div style="display:flex;flex-direction:column;align-items:flex-end;gap:10px">
                    <span class="badge ${status.classe}">${status.texto}</span>
                    ${p.status === "sugerido" ? `
                        <div>
                            <button class="btn-success" title="Confirmar" onclick="atualizarStatusPedido(${p.id},'confirmado')">
                                <i class="fa-solid fa-check"></i>
                            </button>
                            <button class="btn-danger" title="Rejeitar" onclick="atualizarStatusPedido(${p.id},'rejeitado')">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                    ` : ""}
                    ${p.status === "confirmado" ? `
                        <button class="btn-info" title="Marcar como recebido" onclick="atualizarStatusPedido(${p.id},'recebido')">
                            <i class="fa-solid fa-box-open"></i>
                        </button>
                    ` : ""}
                </div>
            </div>
        </div>
        `;
    }).join("");
}

async function carregarPedidos(){
    try{
        const [pedidos, fornecedores, produtos] = await Promise.all([
            api("/pedidos/"),
            state.fornecedores.length ? Promise.resolve(state.fornecedores) : api("/fornecedores/"),
            state.produtos.length ? Promise.resolve(state.produtos) : api("/produtos/")
        ]);
        state.pedidos = pedidos;
        state.fornecedores = fornecedores;
        state.produtos = produtos;
        renderPedidos(pedidos);
        popularSelectFornecedor();
        renderItensPedidoForm();
    }
    catch(e){
        toast("Erro ao carregar pedidos", "error");
    }
}

window.atualizarStatusPedido = async function(id, status){
    try{
        await api(`/pedidos/${id}/status`, {
            method:"PUT",
            body: JSON.stringify({ status })
        });
        toast("Pedido atualizado");
        carregarPedidos();
    }
    catch(e){
        toast("Erro ao atualizar pedido", "error");
    }
};

/* ---------- CRIAR NOVO PEDIDO ---------- */

state.novoPedidoItens = [];

function popularSelectFornecedor(){
    const select = $("#pedidoFornecedor");
    if(!select) return;
    const atual = select.value;
    select.innerHTML = '<option value="">Selecione o fornecedor</option>' +
        state.fornecedores.map(f => `<option value="${f.id}">${escapeHtml(f.nome)}</option>`).join("");
    if(atual) select.value = atual;
}

function renderItensPedidoForm(){
    const div = $("#pedidoItensList");
    if(!div) return;

    if(!state.novoPedidoItens.length){
        div.innerHTML = `<p style="color:var(--text-light);font-size:14px">Nenhum item adicionado. Clique em "Adicionar item".</p>`;
        return;
    }

    div.innerHTML = state.novoPedidoItens.map((item, i) => `
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
            <select style="flex:2;min-width:180px" onchange="atualizarItemPedido(${i},'produto_id',this.value)">
                <option value="">Produto</option>
                ${state.produtos.map(p => `<option value="${p.id}" ${Number(item.produto_id)===p.id?"selected":""}>${escapeHtml(p.nome)}</option>`).join("")}
            </select>
            <input type="number" min="1" placeholder="Qtd" style="flex:1;min-width:90px" value="${item.quantidade || ""}" onchange="atualizarItemPedido(${i},'quantidade',this.value)">
            <input type="number" min="0" step="0.01" placeholder="Preço unit." style="flex:1;min-width:110px" value="${item.preco_unitario || ""}" onchange="atualizarItemPedido(${i},'preco_unitario',this.value)">
            <button type="button" class="btn-delete" title="Remover item" onclick="removerItemPedido(${i})">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `).join("");
}

window.atualizarItemPedido = function(index, campo, valor){
    if(!state.novoPedidoItens[index]) return;

    state.novoPedidoItens[index][campo] = campo === "produto_id" ? Number(valor) : valor;

    if(campo === "produto_id"){
        const produto = state.produtos.find(p => p.id === Number(valor));
        if(produto && !state.novoPedidoItens[index].preco_unitario){
            state.novoPedidoItens[index].preco_unitario = produto.preco;
            renderItensPedidoForm();
        }
    }
};

window.removerItemPedido = function(index){
    state.novoPedidoItens.splice(index, 1);
    renderItensPedidoForm();
};

function abrirFormPedido(){
    $("#pedidoFormPanel").style.display = "block";
    $("#pedidoFormPanel").scrollIntoView({ behavior:"smooth" });
}

function fecharFormPedido(){
    $("#pedidoFormPanel").style.display = "none";
}

const btnNovoPedido = $("#btnNovoPedido");
if(btnNovoPedido){
    btnNovoPedido.addEventListener("click", () => {
        const painel = $("#pedidoFormPanel");
        const abrindo = painel.style.display === "none";
        painel.style.display = abrindo ? "block" : "none";
        if(abrindo) painel.scrollIntoView({ behavior:"smooth" });
    });
}

const addItemBtn = $("#addItemPedido");
if(addItemBtn){
    addItemBtn.addEventListener("click", () => {
        state.novoPedidoItens.push({ produto_id:"", quantidade:1, preco_unitario:"" });
        renderItensPedidoForm();
    });
}

const pedidoForm = $("#pedidoForm");
if(pedidoForm){
    pedidoForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const fornecedorId = Number($("#pedidoFornecedor").value);
        const itensValidos = state.novoPedidoItens.filter(i => i.produto_id && Number(i.quantidade) > 0);

        if(!fornecedorId){
            toast("Selecione um fornecedor", "error");
            return;
        }
        if(!itensValidos.length){
            toast("Adicione ao menos um item válido", "error");
            return;
        }

        const session = getSession();

        const payload = {
            fornecedor_id: fornecedorId,
            usuario_id: session?.usuario?.id,
            itens: itensValidos.map(i => ({
                produto_id: Number(i.produto_id),
                quantidade: Number(i.quantidade),
                preco_unitario: Number(i.preco_unitario || 0)
            }))
        };

        try{
            await api("/pedidos/", {
                method:"POST",
                body: JSON.stringify(payload)
            });
            toast("Pedido criado");
            state.novoPedidoItens = [];
            pedidoForm.reset();
            fecharFormPedido();
            carregarPedidos();
        }
        catch(e){
            toast("Erro ao criar pedido — confira se todos os campos estão preenchidos", "error");
        }
    });
}

async function buscarMelhorFornecedor(produtoId){
    if(!state.fornecedores.length){
        try { state.fornecedores = await api("/fornecedores/"); }
        catch(e){ return null; }
    }

    const buscas = state.fornecedores.map(f =>
        api(`/fornecedores/${f.id}/precos?produto_id=${produtoId}`)
            .then(precos => (precos || []).map(p => ({ ...p, fornecedor_id: f.id })))
            .catch(() => [])
    );

    const resultados = (await Promise.all(buscas)).flat();

    if(!resultados.length) return null;

    return resultados.reduce((menor, atual) => atual.preco < menor.preco ? atual : menor);
}

window.criarPedidoDoAlerta = async function(produtoId){
    const produto = state.produtos.find(p => p.id === produtoId);
    if(!produto) return;

    showSection("pedidos", document.querySelector('.menu li[onclick*="\'pedidos\'"]'));

    const sugestao = Math.max(produto.quantidade_minima * 2 - produto.quantidade_atual, produto.quantidade_minima);

    state.novoPedidoItens = [{
        produto_id: produto.id,
        quantidade: sugestao,
        preco_unitario: produto.preco
    }];

    popularSelectFornecedor();
    renderItensPedidoForm();
    abrirFormPedido();

    const melhor = await buscarMelhorFornecedor(produtoId);

    if(melhor){
        $("#pedidoFornecedor").value = melhor.fornecedor_id;
        state.novoPedidoItens[0].preco_unitario = melhor.preco;
        renderItensPedidoForm();
        toast(`Fornecedor sugerido: ${nomeFornecedor(melhor.fornecedor_id)} (${moeda(melhor.preco)})`);
    } else {
        toast("Nenhum fornecedor com preço cadastrado para este produto ainda — escolha manualmente", "warning");
    }
};

/* ==========================================================
    ALERTAS
========================================================== */

const ALERTA_ICONE = {
    estoque_baixo: "fa-box",
    vencimento: "fa-calendar-xmark",
    alta_demanda: "fa-fire"
};

const ALERTA_TEXTO = {
    estoque_baixo: "Estoque baixo",
    vencimento: "Produto próximo do vencimento",
    alta_demanda: "Alta demanda"
};

function nomeProduto(id){
    const p = state.produtos.find(x => x.id === id);
    return p ? p.nome : `Produto #${id}`;
}

function renderAlertas(alertas){
    const div = $("#alertasList");

    if(!alertas.length){
        div.innerHTML = emptyState("fa-circle-check", "Nenhum alerta ativo no momento. Tudo sob controle!");
        return;
    }

    div.innerHTML = alertas.map(a => `
        <div class="item-card fade">
            <div style="display:flex;justify-content:space-between;align-items:center">
                <div style="display:flex;align-items:center;gap:14px">
                    <i class="fa-solid ${ALERTA_ICONE[a.tipo] || "fa-triangle-exclamation"}" style="color:var(--warning);font-size:20px"></i>
                    <div>
                        <h4 style="font-size:16px">${ALERTA_TEXTO[a.tipo] || a.tipo}</h4>
                        <p>${nomeProduto(a.produto_id)} · ${dataBR(a.data_criacao)}</p>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:10px">
                    ${a.tipo === "estoque_baixo" ? `
                        <button class="btn-info" title="Criar pedido para este produto" onclick="criarPedidoDoAlerta(${a.produto_id})">
                            <i class="fa-solid fa-cart-plus"></i>
                        </button>
                    ` : ""}
                    <button class="btn-success" title="Marcar como resolvido" onclick="resolverAlerta(${a.id})">
                        <i class="fa-solid fa-check"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join("");
}

async function carregarAlertas(){
    try{
        const [alertas, produtos] = await Promise.all([
            api("/alertas/ativos"),
            state.produtos.length ? Promise.resolve(state.produtos) : api("/produtos/")
        ]);
        state.alertas = alertas;
        state.produtos = produtos;
        renderAlertas(alertas);
    }
    catch(e){
        toast("Erro ao carregar alertas", "error");
    }
}

window.resolverAlerta = async function(id){
    try{
        await api(`/alertas/${id}/resolver`, { method:"PUT" });
        toast("Alerta resolvido");
        carregarAlertas();
    }
    catch(e){
        toast("Erro ao resolver alerta", "error");
    }
};

window.verificarAlertas = async function(){
    try{
        const resultado = await api("/alertas/verificar", { method:"POST" });
        const total = (resultado.alertas_estoque_baixo || 0) + (resultado.alertas_vencimento || 0);
        toast(total ? `${total} novo(s) alerta(s) encontrado(s)` : "Nenhum novo alerta encontrado");
        carregarAlertas();
    }
    catch(e){
        toast("Erro ao verificar alertas", "error");
    }
};

/* ==========================================================
    IA ASSISTANT
========================================================== */

const iaForm = $("#iaForm");
const iaResposta = $("#iaResposta");

if(iaResposta){
    iaResposta.classList.add("chat-history");
}

function escapeHtml(valor){
    return String(valor)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
}

function renderResultadosIA(data){
    const linhas = data.resultados || [];

    if(!linhas.length){
        return `<div class="chat-bot">Não encontrei nenhum resultado para essa pergunta.</div>`;
    }

    const colunas = Object.keys(linhas[0]);

    const tabela = `
        <div class="resultados">
            <table>
                <thead>
                    <tr>${colunas.map(c => `<th>${escapeHtml(c)}</th>`).join("")}</tr>
                </thead>
                <tbody>
                    ${linhas.map(linha => `
                        <tr>${colunas.map(c => `<td>${escapeHtml(linha[c] ?? "-")}</td>`).join("")}</tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;

    return `
        <div class="chat-bot">
            Encontrei ${linhas.length} resultado${linhas.length === 1 ? "" : "s"}:
            ${tabela}
            <details>
                <summary>Ver consulta SQL gerada</summary>
                <div class="sql">${escapeHtml(data.sql_gerado || "")}</div>
            </details>
        </div>
    `;
}

if(iaForm){
    iaForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const input = $("#iaPergunta");
        const pergunta = input.value.trim();
        if(!pergunta) return;

        iaResposta.innerHTML += `
            <div class="chat-message">
                <div class="chat-user">${escapeHtml(pergunta)}</div>
            </div>
        `;
        input.value = "";
        iaResposta.scrollTop = iaResposta.scrollHeight;

        const loadingId = "loading-" + Date.now();
        iaResposta.innerHTML += `
            <div class="chat-message" id="${loadingId}">
                <div class="chat-bot"><i class="fa-solid fa-ellipsis"></i> Consultando o estoque...</div>
            </div>
        `;
        iaResposta.scrollTop = iaResposta.scrollHeight;

        try{
            const data = await api("/ia/perguntar", {
                method:"POST",
                body: JSON.stringify({ pergunta })
            });

            $("#" + loadingId).innerHTML = renderResultadosIA(data);
        }
        catch(e){
            $("#" + loadingId).innerHTML = `<div class="chat-bot">Não consegui responder agora. Tente novamente.</div>`;
        }
        finally{
            iaResposta.scrollTop = iaResposta.scrollHeight;
        }
    });
}

/* ==========================================================
    BOOTSTRAP
========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    carregarDashboard();
    carregarProdutos();
});