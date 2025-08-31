import sqlite3

conexao = sqlite3.connect('banco.db')
cursor = conexao.cursor()

cursor.execute('''
    CREATE TABLE IF NOT EXISTS usuario (
    usuario_id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL,
    senha TEXT NOT NULL,
    funcao TEXT NOT NULL
)
''')

cursor.execute('''
    CREATE TABLE IF NOT EXISTS veiculos(
    veiculo_id INTEGER PRIMARY KEY AUTOINCREMENT,
    modelo TEXT NOT NULL,
    placa TEXT NOT NULL,
    status TEXT NOT NULL            
)
''')

cursor.execute('''
    CREATE TABLE IF NOT EXISTS equipamentos(
    equipamentos_id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    quantidade INTEGER NOT NULL,
    status TEXT NOT NULL    
)
''')

cursor.execute('''
    CREATE TABLE IF NOT EXISTS tarefa(
    orcamento_id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descricao TEXT NOT NULL,
    responsavel_id INTEGER,
    data_criacao TEXT NOT NULL,
    FOREIGN KEY (responsavel_id) REFERENCES usuario (usuario_id)
)
''')

conexao.commit()
conexao.close()