// ===== Dashboard JS =====
const form_dashboard = document.querySelector('.container');

// ===== Containers fixos =====
const listaTarefas = document.createElement('div');
listaTarefas.id = "lista-tarefas";
form_dashboard.appendChild(listaTarefas);

const listaEquipamentos = document.createElement('div');
listaEquipamentos.id = "lista-equipamentos";
form_dashboard.appendChild(listaEquipamentos);

const listaVeiculos = document.createElement('div');
listaVeiculos.id = "lista-veiculos";
form_dashboard.appendChild(listaVeiculos);

// ===== Botões de menu =====
const btn_tarefas = document.getElementById('btn-tarefas');
const btn_equipamentos = document.getElementById('btn-equipamentos');
const btn_veiculos = document.getElementById('btn-veiculos');

// ===== Tipo de usuário =====
const usuarioLogado = JSON.parse(localStorage.getItem("usuario")) || {};
const nivel = usuarioLogado.funcao; // "Administrador", "Gerente", "Funcionário"

// ===== Funções auxiliares =====
function criarBotaoAcao(texto, classe, onClick) {
    const btn = document.createElement("button");
    btn.textContent = texto;
    btn.classList.add("btn", classe);
    btn.onclick = onClick;
    return btn;
}

function criarUL(container) {
    let ul = container.querySelector('ul');
    if (!ul) {
        ul = document.createElement('ul');
        container.appendChild(ul);
    }
    return ul;
}

function mostrarSecao(secao) {
    listaTarefas.style.display = "none";
    listaEquipamentos.style.display = "none";
    listaVeiculos.style.display = "none";
    secao.style.display = "block";
}

// ===== TAREFAS =====
btn_tarefas.addEventListener('click', () => {
    mostrarSecao(listaTarefas);

    if (nivel !== "Funcionário" && !document.getElementById("btn-add-tarefa")) {
        const btnAdd = criarBotaoAcao("Nova Tarefa", "btn-add", abrirFormTarefa);
        btnAdd.id = "btn-add-tarefa";
        listaTarefas.insertBefore(btnAdd, criarUL(listaTarefas));
    }

    exibirTarefas();
});

function abrirFormTarefa() {
    if (document.getElementById("div-form-tar")) return;

    const div_form = document.createElement("div");
    div_form.id = "div-form-tar";
    div_form.classList.add("form-tarefa");

    const input_titulo = document.createElement("input"); input_titulo.placeholder = "Título";
    const input_desc = document.createElement("input"); input_desc.placeholder = "Descrição";
    const input_resp = document.createElement("input"); input_resp.placeholder = "Responsável";
    const input_data = document.createElement("input"); input_data.type = "date";

    const btn_cad = criarBotaoAcao("Cadastrar", "btn-cad", async () => {
        const tarefa = {
            titulo: input_titulo.value,
            descricao: input_desc.value,
            responsavel_id: input_resp.value,
            data_criacao: input_data.value
        };
        try {
            const res = await fetch("http://127.0.0.1:8000/tarefa/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(tarefa)
            });
            if (res.ok) {
                div_form.remove();
                exibirTarefas();
            } else {
                const erro = await res.json();
                alert("Erro: " + erro.detail);
            }
        } catch (e) { console.error(e); }
    });

    const btn_volt = criarBotaoAcao("Voltar", "btn-volt", () => div_form.remove());
    div_form.append(input_titulo, input_desc, input_resp, input_data, btn_cad, btn_volt);
    listaTarefas.insertBefore(div_form, criarUL(listaTarefas));
}

async function exibirTarefas() {
    try {
        const res = await fetch("http://127.0.0.1:8000/tarefa/");
        if (!res.ok) throw new Error("Erro ao buscar tarefas");
        const dados = await res.json();
        const tarefas = Array.isArray(dados) ? dados : dados.tarefas || [];
        const ul = criarUL(listaTarefas);
        ul.innerHTML = '';

        if (tarefas.length === 0) {
            const li = document.createElement('li');
            li.textContent = "Nenhuma tarefa.";
            ul.appendChild(li);
            return;
        }

        tarefas.forEach(t => {
            const li = document.createElement('li');
            li.textContent = `Titulo: ${t.titulo} - Descrição: ${t.descricao} - Responsável: ${t.responsavel_id} - Data: ${t.data_criacao}`;

            if (nivel === "Gerente" || nivel === "Administrador") {
                const btn_edit = criarBotaoAcao("Editar", "editar", (e) => {
                    e.preventDefault();
                    editarTarefa(t);
                });
                li.appendChild(btn_edit);
            }
            if (nivel === "Administrador") {
                const btn_del = criarBotaoAcao("Excluir", "excluir", async (e) => {
                    e.preventDefault();
                    try {
                        const res = await fetch(`http://127.0.0.1:8000/tarefa/${t.orcamento_id}`, { method: "DELETE" });
                        if (res.ok) exibirTarefas();
                        else alert("Erro ao excluir");
                    } catch (e) { console.error(e); }
                });
                li.appendChild(btn_del);
            }
            ul.appendChild(li);
        });

    } catch (e) { console.error(e); }
}

function editarTarefa(tarefa) {
    if (document.getElementById("div-form-tar")) return;

    const div_form = document.createElement("div");
    div_form.id = "div-form-tar";
    div_form.classList.add("form-tarefa");

    const input_titulo = document.createElement("input"); input_titulo.value = tarefa.titulo; input_titulo.placeholder = "Título";
    const input_desc = document.createElement("input"); input_desc.value = tarefa.descricao; input_desc.placeholder = "Descrição";
    const input_resp = document.createElement("input"); input_resp.value = tarefa.responsavel_id; input_resp.placeholder = "Responsável";
    const input_data = document.createElement("input"); input_data.type = "date"; input_data.value = tarefa.data_criacao;

    const btn_salvar = criarBotaoAcao("Salvar", "btn-salvar", async () => {
        const dadosAtualizados = {
            titulo: input_titulo.value,
            descricao: input_desc.value,
            responsavel_id: input_resp.value,
            data_criacao: input_data.value
        };
        try {
            const res = await fetch(`http://127.0.0.1:8000/tarefa/${tarefa.orcamento_id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dadosAtualizados)
            });
            if (res.ok) {
                div_form.remove();
                exibirTarefas();
            } else {
                const erro = await res.json();
                alert("Erro: " + erro.detail);
            }
        } catch (e) { console.error(e); }
    });

    const btn_cancel = criarBotaoAcao("Cancelar", "btn-cancel", () => div_form.remove());
    div_form.append(input_titulo, input_desc, input_resp, input_data, btn_salvar, btn_cancel);
    listaTarefas.insertBefore(div_form, criarUL(listaTarefas));
}

// ===== EQUIPAMENTOS =====
btn_equipamentos.addEventListener('click', () => {
    mostrarSecao(listaEquipamentos);
    if (nivel !== "Funcionário" && !document.getElementById("btn-add-equip")) {
        const btnAdd = criarBotaoAcao("Novo Equipamento", "btn-add", abrirFormEquip);
        btnAdd.id = "btn-add-equip";
        listaEquipamentos.insertBefore(btnAdd, criarUL(listaEquipamentos));
    }
    exibirEquipamentos();
});

function abrirFormEquip() {
    if (document.getElementById("div-form-equip")) return;

    const div_form = document.createElement("div");
    div_form.id = "div-form-equip";
    div_form.classList.add("form-equipamento");

    const input_nome = document.createElement("input"); input_nome.placeholder = "Equipamento";
    const input_qtd = document.createElement("input"); input_qtd.placeholder = "Quantidade";
    const input_status = document.createElement("input"); input_status.placeholder = "Status";

    const btn_cad = criarBotaoAcao("Cadastrar", "btn-cad", async () => {
        const equip = { nome: input_nome.value, quantidade: input_qtd.value, status: input_status.value };
        try {
            const res = await fetch("http://127.0.0.1:8000/equipamento/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(equip)
            });
            if (res.ok) {
                div_form.remove();
                exibirEquipamentos();
            } else {
                const erro = await res.json();
                alert("Erro: " + erro.detail);
            }
        } catch (e) { console.error(e); }
    });

    const btn_volt = criarBotaoAcao("Voltar", "btn-volt", () => div_form.remove());
    div_form.append(input_nome, input_qtd, input_status, btn_cad, btn_volt);
    listaEquipamentos.insertBefore(div_form, criarUL(listaEquipamentos));
}

async function exibirEquipamentos() {
    try {
        const res = await fetch("http://127.0.0.1:8000/equipamento/");
        if (!res.ok) throw new Error("Erro ao buscar equipamentos");
        const dados = await res.json();
        const equipamentos = Array.isArray(dados) ? dados : dados.equipamentos || [];
        const ul = criarUL(listaEquipamentos);
        ul.innerHTML = '';

        if (equipamentos.length === 0) {
            const li = document.createElement('li');
            li.textContent = "Nenhum equipamento.";
            ul.appendChild(li);
            return;
        }

        equipamentos.forEach(e => {
            const li = document.createElement('li');
            li.textContent = `Nome: ${e.nome} - Quantidade: ${e.quantidade} - Status: ${e.status}`;

            if (nivel !== "Funcionário") {
                const btn_edit = criarBotaoAcao("Editar", "editar", () => editarEquip(e));
                li.appendChild(btn_edit);
            }
            if (nivel === "Administrador") {
                const btn_del = criarBotaoAcao("Excluir", "excluir", async () => {
                    try {
                        const res = await fetch(`http://127.0.0.1:8000/equipamento/${e.equipamentos_id}`, { method: "DELETE" });
                        if (res.ok) exibirEquipamentos();
                        else alert("Erro ao excluir");
                    } catch (err) { console.error(err); }
                });
                li.appendChild(btn_del);
            }

            ul.appendChild(li);
        });
    } catch (e) { console.error(e); }
}

function editarEquip(equip) {
    if (document.getElementById("div-form-equip")) return;

    const div_form = document.createElement("div");
    div_form.id = "div-form-equip";
    div_form.classList.add("form-equipamento");

    const input_nome = document.createElement("input"); input_nome.value = equip.nome;
    const input_qtd = document.createElement("input"); input_qtd.value = equip.quantidade;
    const input_status = document.createElement("input"); input_status.value = equip.status;

    const btn_salvar = criarBotaoAcao("Salvar", "btn-salvar", async () => {
        const dadosAtualizados = { nome: input_nome.value, quantidade: input_qtd.value, status: input_status.value };
        try {
            const res = await fetch(`http://127.0.0.1:8000/equipamento/${equip.equipamentos_id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dadosAtualizados)
            });
            if (res.ok) {
                div_form.remove();
                exibirEquipamentos();
            } else {
                const erro = await res.json();
                alert("Erro: " + erro.detail);
            }
        } catch (e) { console.error(e); }
    });

    const btn_cancel = criarBotaoAcao("Cancelar", "btn-cancel", () => div_form.remove());
    div_form.append(input_nome, input_qtd, input_status, btn_salvar, btn_cancel);
    listaEquipamentos.insertBefore(div_form, criarUL(listaEquipamentos));
}

// ===== VEÍCULOS =====
btn_veiculos.addEventListener('click', () => {
    mostrarSecao(listaVeiculos);
    if (nivel !== "Funcionário" && !document.getElementById("btn-add-veic")) {
        const btnAdd = criarBotaoAcao("Novo Veículo", "btn-add", abrirFormVeic);
        btnAdd.id = "btn-add-veic";
        listaVeiculos.insertBefore(btnAdd, criarUL(listaVeiculos));
    }
    exibirVeiculos();
});

function abrirFormVeic() {
    if (document.getElementById("div-form-veic")) return;

    const div_form = document.createElement("div");
    div_form.id = "div-form-veic";
    div_form.classList.add("form-veiculo");

    const input_modelo = document.createElement("input"); input_modelo.placeholder = "Modelo";
    const input_placa = document.createElement("input"); input_placa.placeholder = "Placa";
    const input_status = document.createElement("input"); input_status.placeholder = "Status";

    const btn_cad = criarBotaoAcao("Cadastrar", "btn-cad", async () => {
        const veic = { modelo: input_modelo.value, placa: input_placa.value, status: input_status.value };
        try {
            const res = await fetch("http://127.0.0.1:8000/veiculo/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(veic)
            });
            if (res.ok) {
                div_form.remove();
                exibirVeiculos();
            } else {
                const erro = await res.json();
                alert("Erro: " + erro.detail);
            }
        } catch (e) { console.error(e); }
    });

    const btn_volt = criarBotaoAcao("Voltar", "btn-volt", () => div_form.remove());
    div_form.append(input_modelo, input_placa, input_status, btn_cad, btn_volt);
    listaVeiculos.insertBefore(div_form, criarUL(listaVeiculos));
}

async function exibirVeiculos() {
    try {
        const res = await fetch("http://127.0.0.1:8000/veiculo/");
        if (!res.ok) throw new Error("Erro ao buscar veículos");
        const dados = await res.json();
        const veiculos = Array.isArray(dados) ? dados : dados.veiculos || [];
        const ul = criarUL(listaVeiculos);
        ul.innerHTML = '';

        if (veiculos.length === 0) {
            const li = document.createElement('li');
            li.textContent = "Nenhum veículo.";
            ul.appendChild(li);
            return;
        }

        veiculos.forEach(v => {
            const li = document.createElement('li');
            li.textContent = `Modelo: ${v.modelo} - Placa: ${v.placa} - Status: ${v.status}`;

            if (nivel !== "Funcionário") {
                const btn_edit = criarBotaoAcao("Editar", "editar", () => editarVeic(v));
                li.appendChild(btn_edit);
            }
            if (nivel === "Administrador") {
                const btn_del = criarBotaoAcao("Excluir", "excluir", async () => {
                    try {
                        const res = await fetch(`http://127.0.0.1:8000/veiculo/${v.veiculo_id}`, { method: "DELETE" });
                        if (res.ok) exibirVeiculos();
                        else alert("Erro ao excluir");
                    } catch (err) { console.error(err); }
                });
                li.appendChild(btn_del);
            }

            ul.appendChild(li);
        });
    } catch (e) { console.error(e); }
}

function editarVeic(v) {
    if (document.getElementById("div-form-veic")) return;

    const div_form = document.createElement("div");
    div_form.id = "div-form-veic";
    div_form.classList.add("form-veiculo");

    const input_modelo = document.createElement("input"); input_modelo.value = v.modelo; input_modelo.placeholder = "Modelo";
    const input_placa = document.createElement("input"); input_placa.value = v.placa; input_placa.placeholder = "Placa";
    const input_status = document.createElement("input"); input_status.value = v.status; input_status.placeholder = "Status";


    const btn_salvar = criarBotaoAcao("Salvar", "btn-salvar", async () => {
        const dadosAtualizados = { modelo: input_modelo.value, placa: input_placa.value, status: input_status.value };
        try {
            const res = await fetch(`http://127.0.0.1:8000/veiculo/${v.veiculo_id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dadosAtualizados)
            });
            if (res.ok) {
                div_form.remove();
                exibirVeiculos(); 
            } else {
                const erro = await res.json();
                alert("Erro: " + erro.detail);
            }
        } catch (e) { console.error(e); }
    });

    const btn_cancel = criarBotaoAcao("Cancelar", "btn-cancel", () => div_form.remove());
    div_form.append(input_modelo, input_placa, input_status, btn_salvar, btn_cancel);
    listaVeiculos.insertBefore(div_form, criarUL(listaVeiculos));
}

const btn_sair = document.getElementById('btn-sair');

btn_sair.addEventListener('click', () => {
    // Limpa os dados do usuário
    localStorage.removeItem('usuario');

    // Redireciona para a página de login
    window.location.href =  "/frontend/Login/index.html"; // coloque o caminho correto
});

let abaAtiva = listaTarefas; // inicializa com Tarefas

function mostrarSecao(secao) {
    listaTarefas.style.display = "none";
    listaEquipamentos.style.display = "none";
    listaVeiculos.style.display = "none";

    secao.style.display = "block";
    abaAtiva = secao; // atualiza a aba ativa
}


// ===== Inicializa dashboard =====
mostrarSecao(listaTarefas);
exibirTarefas();
