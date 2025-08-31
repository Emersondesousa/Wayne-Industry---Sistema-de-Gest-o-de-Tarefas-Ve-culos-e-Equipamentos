import sqlite3

from pydantic import BaseModel
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

app = FastAPI(title='API Projeto Final')

app.mount("/frontend", StaticFiles(directory="../frontend", html=True), name="frontend")

app.add_middleware(
    CORSMiddleware,            # Para que o navegador consiga acessar o OPTIONS
    allow_origins=["*"],       # Permite qualquer origem (pode limitar para localhost)
    allow_methods=["*"],       # Permite GET, POST, PUT, DELETE, OPTIONS...
    allow_headers=["*"],       # Permite qualquer header
    allow_credentials=True     # Pode ser passado os domínios dentro de uma lista para acessar somente o frontend especifico,
)                              # no allow_origins passo o nome da lista que estanciei as requisições especificas.     

class Usuario(BaseModel): #Basemodel faz a validação dos dados altomaticamente.
    nome: str
    email: str
    senha: str
    funcao: str

class Login(BaseModel):
    email: str
    senha: str

class Tarefa(BaseModel):
    titulo: str
    descricao: str
    responsavel_id: str
    data_criacao: str

class Equipamento(BaseModel):
    nome: str
    quantidade: int
    status: str

class Veiculo(BaseModel):
    modelo: str
    placa: str
    status: str

def get_db_connect():
    conexao = sqlite3.connect('banco.db')
    conexao.row_factory = sqlite3.Row
    return conexao

@app.post("/login/")
def login(login: Login):
    conn = get_db_connect()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM usuario WHERE email = ? AND senha = ?",
        (login.email, login.senha))
    usuario = cursor.fetchone()
    conn.close()
    if not usuario:
        raise HTTPException(status_code=401, detail="Email ou senha inválidos")
    return dict(usuario)
    
@app.post("/usuario/")
def cadastrar_usuario(usuario: Usuario):
    try:
        conn = get_db_connect()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM usuario WHERE email = ?", (usuario.email,))
        if cursor.fetchone():
            raise HTTPException(status_code=400, detail="Email já cadastrado")

        cursor.execute(
            "INSERT INTO usuario (nome, email, senha, funcao) VALUES (?,?,?,?)",
            (usuario.nome, usuario.email, usuario.senha, usuario.funcao)
        )
        conn.commit()
        return{"messagem": "Usuário cadastrado com sucesso"}
    except sqlite3.Error as e:
        raise HTTPException(status_code=500, detail=f"Erro no banco: {e}")
    finally:
        conn.close()


@app.get("/usuario/")
def listar_usuario():
    try:
        conn = get_db_connect()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM usuario")
        usuarios = cursor.fetchall()
        if not usuarios:
            raise HTTPException(status_code=400, detail="Não há cadastros disponiveis")
        return {"usuarios": [dict(u) for u in usuarios]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

@app.delete("/usuario/{id}")
def excluir_usuario(id):
    try:
        conn = get_db_connect()
        cursor = conn.cursor()
        cursor.execute("SELECT usuario_id FROM usuario WHERE usuario_id = ?", (id,))
        usuario_delete = cursor.fetchone()
        if not usuario_delete:
            raise HTTPException(status_code=400, detail="Não encontramos este cadastro")

        cursor.execute("DELETE FROM usuario WHERE usuario_id = ?", (id,))
        conn.commit()
        conn.close()
        return {"message": f"Usuário com id {id} foi excluido com sucesso"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}") #raise sinaliza o erro, interrompe e informa ao fastApi que houve um erro.

@app.post("/tarefa/")
def cadastrar_tarefa(tarefa: Tarefa):
    try:
        conn = get_db_connect()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO tarefa (titulo, descricao, responsavel_id, data_criacao) VALUES (?,?,?,?)",
            (tarefa.titulo, tarefa.descricao, tarefa.responsavel_id, tarefa.data_criacao)
        )
        conn.commit()
        return{"message": "Tarefa adicionada com sucesso"}
    except sqlite3.Error as e:
        raise HTTPException(status_code=500, detail=f"Erro no banco: {e}")
    finally:
        conn.close()

@app.get("/tarefa/")
def listar_tarefa():
    try:
        conn = get_db_connect()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM tarefa")
        tarefas = cursor.fetchall()
        if not tarefas:
            raise HTTPException(status_code=400, detail="Não há tarefas disponiveis")
        return {"tarefas": [dict(u) for u in tarefas]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

@app.delete("/tarefa/{id}")
def excluir_tarefa(id: int):
    try:
        conn = get_db_connect()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT orcamento_id FROM tarefa WHERE orcamento_id = ?", (id,))
        tarefa_delete = cursor.fetchone()
        if not tarefa_delete:
            raise HTTPException(status_code=400, detail="Não encontramos este orçamento")
        cursor.execute("DELETE FROM tarefa WHERE orcamento_id = ?", (id,))
        conn.commit()
        conn.close()
        return {"message": f"Orçamento com id {id} foi excluido com sucesso"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}") #raise sinaliza o erro, interrompe e informa ao fastApi que houve um erro.
    finally:
        conn.close()


@app.put("/tarefa/{tarefa_id}")
def atualizar_tarefa(tarefa_id: int, dados: dict):
    try:
        conn = get_db_connect()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM tarefa WHERE orcamento_id = ?", (tarefa_id,))
        tarefa = cursor.fetchone()
        if not tarefa:
            raise HTTPException(status_code=404, detail="Tarefa não encontrada")

        cursor.execute("""
            UPDATE tarefa
            SET titulo = ?, descricao = ?, responsavel_id = ?, data_criacao = ?
            WHERE orcamento_id = ?
        """, (dados["titulo"], dados["descricao"], dados["responsavel_id"], dados["data_criacao"], tarefa_id))

        conn.commit()
        return {"msg": "Tarefa atualizada com sucesso"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {e}")
    finally:
        conn.close()

@app.post("/equipamento/")
def cadastrar_equipamento(equipamento: Equipamento):
    try:
        conn = get_db_connect()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("INSERT INTO equipamentos (nome, quantidade, status) VALUES (?,?,?)",
                (equipamento.nome, equipamento.quantidade, equipamento.status)
                )
        conn.commit()
        return {"message": "Equipamento cadastrado com sucesso"}
    except sqlite3.Error as e:
        raise HTTPException(status_code=500, detail=f"Erro no banco: {e}")
    finally:
        conn.close()

@app.get("/equipamento/")
def listar_equipamento():
    try:
        conn = get_db_connect()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM equipamentos")
        equipamentos = cursor.fetchall()
        if not equipamentos:
            raise HTTPException(status_code=400, detail="Não há equipamentos disponiveis")
        return {"equipamentos": [dict(u) for u in equipamentos]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

@app.delete("/equipamento/{equipamentos_id}")
def excluir_equipamento(equipamentos_id):
    try:
        conn = get_db_connect()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT equipamentos_id FROM equipamentos WHERE equipamentos_id = ?", (equipamentos_id,))
        equipamento_deletar = cursor.fetchone()
        if not equipamento_deletar:
            raise HTTPException(status_code=400, detail="Não encontramos este equipamento")
        cursor.execute("DELETE FROM equipamentos WHERE equipamentos_id = ?", (equipamentos_id,))
        conn.commit()
        conn.close()
        return {"message": f"Equipamento com id {equipamentos_id} excluido com sucesso"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")

@app.put("/equipamento/{equipamento_id}")
def atualizar_equipamento(equipamento_id: str, dados: dict):
    conn = sqlite3.connect("banco.db")
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM equipamentos WHERE equipamentos_id = ?", (equipamento_id,))
    equipamento = cursor.fetchone()
    if not equipamento:
        conn.close()
        raise HTTPException(status_code=404, detail="Equipamento não encontrado")

    cursor.execute("""
        UPDATE equipamentos
        SET nome = ?, quantidade = ?, status = ?
        WHERE equipamentos_id = ?
    """, (dados["nome"], dados["quantidade"], dados["status"], equipamento_id))

    conn.commit()
    conn.close()

    return {"msg": "Equipamento atualizado com sucesso"}

@app.post("/veiculo/")
def cadastrar_veiculo(veiculo: Veiculo):
    try:
        conn = get_db_connect()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO veiculos (modelo, placa, status) VALUES (?,?,?)",
            (veiculo.modelo, veiculo.placa, veiculo.status)
            )
        conn.commit()
        return {"message": "Veiculo cadastrado com sucesso"}
    except sqlite3.Error as e:
        raise HTTPException(status_code=500, detail=f"Erro no banco: {e}")
    finally:
        conn.close()

@app.get("/veiculo/")
def listar_veiculo():
    try:
        conn = get_db_connect()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM veiculos")
        veiculos = cursor.fetchall()
        if not veiculos:
            raise HTTPException(status_code=400, detail="Não há veiculos disponiveis")
        return {"veiculos": [dict(u) for u in veiculos]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

@app.delete("/veiculo/{veiculo_id}")
def excluir_veiculo(veiculo_id):
    try:
        conn = get_db_connect()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT veiculo_id FROM veiculos WHERE veiculo_id = ?", (veiculo_id,))
        veiculo_deletar = cursor.fetchone()
        if not veiculo_deletar:
            raise HTTPException(status_code=400, detail="Não encontramos este veiculo")
        cursor.execute("DELETE FROM veiculos WHERE veiculo_id = ?", (veiculo_id,))
        conn.commit()
        conn.close()
        return {"message": f"Veiculo com id {id} excluido com sucesso"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")
    finally:
        conn.close()

@app.put("/veiculo/{veiculo_id}")
def atualizar_veiculo(veiculo_id: str, dados: dict):
    conn = sqlite3.connect("banco.db")
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM veiculos WHERE veiculo_id = ?", (veiculo_id,))
    veiculo = cursor.fetchone()
    if not veiculo:
        conn.close()
        raise HTTPException(status_code=404, detail="Veiculo não encontrado")

    cursor.execute("""
        UPDATE veiculos
        SET modelo = ?, placa = ?, status = ?
        WHERE veiculo_id = ?
    """, (dados["modelo"], dados["placa"], dados["status"], veiculo_id))

    conn.commit()
    conn.close()

    return {"msg": "Veiculo atualizado com sucesso"}