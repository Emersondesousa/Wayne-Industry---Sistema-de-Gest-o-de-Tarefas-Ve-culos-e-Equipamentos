const pagina = document.querySelector('.login-container');
const botao_cadastrar = document.getElementById('btn-cadastrar');
const botao_entrar = document.getElementById('btn-entrar');

// const API_URL = "http://127.0.0.1:8000";

botao_entrar.addEventListener("click", async () => {
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;

    try {
        const resposta = await fetch("http://127.0.0.1:8000/login/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, senha })
        });

        if (resposta.ok) {
            const usuario = await resposta.json();
            alert("Login realizado com sucesso!");
            localStorage.setItem("usuario", JSON.stringify(usuario));
            window.location.href = "/frontend/dashboard/index.html";
        } else {
            const erro = await resposta.json();
            alert("Erro: " + erro.detail);
        }
    } catch (err) {
        console.error(err);
        alert("Não foi possível conectar ao servidor.");
    }
});

botao_cadastrar.addEventListener("click", () => {
    if (document.querySelector('.formulario')){
        return;
    }

    const form_cadastro = document.createElement('div');
    form_cadastro.classList.add('formulario');

    const nome_label = document.createElement('label');
    nome_label.textContent = "Informe o nome";

    const input_nome = document.createElement('input');
    input_nome.type = "text";

    const email_label = document.createElement('label');
    email_label.textContent = "Informe o email"

    const input_email = document.createElement('input');
    input_email.type = "email"

    const senha_label = document.createElement('label');
    senha_label.textContent = "Digite a senha"

    const input_senha = document.createElement('input');
    input_senha.type = "text"

    const funcao_label = document.createElement('label');
    funcao_label.textContent = "Escolha o cargo"
    const select_cargo = document.createElement('select');

    const opcoes = ["Administrador", "Gerente", "Funcionário"];
    opcoes.forEach(op => {
        const opcao = document.createElement('option');
        opcao.value = op
        opcao.textContent = op
        select_cargo.appendChild(opcao)
    })

    const botao_enviar = document.createElement('button')
    botao_enviar.type = "button"
    botao_enviar.textContent = "Enviar"

    const botao_voltar = document.createElement('button');
    botao_voltar.type = "button"
    botao_voltar.textContent = "Voltar"

    botao_enviar.addEventListener("click", async () => {
        const dados = {
            nome: input_nome.value,
            email: input_email.value,
            senha: input_senha.value,
            funcao: select_cargo.value
        };

        try{
            const resposta = await fetch("http://localhost:8000/usuario/",{
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dados)
            });
            
            if (resposta.ok){
                alert("Usuário cadastrado com sucesso!");
                form_cadastro.remove();
            }else{
                const erro = await resposta.json();
                alert("Erro:" + erro.detail);
            }
        } catch (err){
            console.error(err);
            alert("Não foi possível conectar no servidor.");
        }
    });


    botao_voltar.addEventListener("click", async () => {
        form_cadastro.remove();
    });


    form_cadastro.append(nome_label, input_nome, email_label, input_email, senha_label, input_senha, funcao_label ,select_cargo, botao_enviar, botao_voltar);
    pagina.append(form_cadastro)
});

    
