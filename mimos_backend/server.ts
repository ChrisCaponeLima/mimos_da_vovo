// /mimos_backend/server.ts - V7.7 - Correção FINAL do caminho de importação (incluindo 'src/routes')

// 🛑 ALTERAÇÃO 1: Forçar o caminho 'src/'
//import processoRoutes from './src/routes/processoRoutes';
//import insumoRoutes from './src/routes/insumoRoutes'; 
import bordadoRoutes from './src/routes/bordadoRoutes'

//PROIBIDO ALTERAR A PARTIR DESSE PONTO
import express, { Request, Response } from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import path from 'path'; // V7.7

const app = express();
const port = 3000;
const DB_PATH = './mimos_da_vovo.db';

// Middlewares
app.use(cors());
app.use(express.json());

// ------------------------------------------
// 1. Configuração e Conexão do SQLite
// ------------------------------------------
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err.message);
    } else {
        console.log('Conectado ao banco de dados SQLite em', DB_PATH);
        createInitialTables(db);
    }
});

function createInitialTables(db: sqlite3.Database): void {
    const tables = [
        // Tabela 1: Insumo (Materiais)
        `CREATE TABLE IF NOT EXISTS Insumo (
            id INTEGER PRIMARY KEY AUTOINCREMENT, 
            nome TEXT NOT NULL UNIQUE,
            unidade_compra TEXT NOT NULL,
            custo_unitario REAL NOT NULL,
            metragem_total REAL,
            custo_por_metro REAL
        );`,
        // Tabela 2: Processo (Mão de Obra)
        `CREATE TABLE IF NOT EXISTS Processo (
            id INTEGER PRIMARY KEY AUTOINCREMENT, 
            nome TEXT NOT NULL UNIQUE,
            custo_tempo_minuto REAL NOT NULL
        );`,
        // Tabela 3: Bordado (Terceirização/Custo Fixo)
        `CREATE TABLE IF NOT EXISTS Bordado (
            id INTEGER PRIMARY KEY AUTOINCREMENT, 
            nome TEXT NOT NULL UNIQUE,
            custo_execucao REAL NOT NULL -- Custo fixo por execução (R$)
        );`,
        // Tabela 4: Produto_Base (O Brinquedo Final)
        `CREATE TABLE IF NOT EXISTS Produto_Base (
            id INTEGER PRIMARY KEY AUTOINCREMENT, 
            nome TEXT NOT NULL UNIQUE,
            descricao TEXT
        );`,
        // Tabela 5: Parte_Generica (Perna, Braço, Corpo)
        `CREATE TABLE IF NOT EXISTS Parte_Generica (
            id INTEGER PRIMARY KEY AUTOINCREMENT, 
            nome TEXT NOT NULL UNIQUE
        );`,
        // Tabela 6: Variacao_Parte (Tipo de Braço: Curto/Longo)
        `CREATE TABLE IF NOT EXISTS Variacao_Parte (
            id INTEGER PRIMARY KEY AUTOINCREMENT, 
            id_parte_generica INTEGER NOT NULL,
            nome_variacao TEXT NOT NULL,
            FOREIGN KEY (id_parte_generica) REFERENCES Parte_Generica(id) ON DELETE CASCADE
        );`,
        // Tabela 7: Receita_Variacao (A Receita da Parte no Tamanho X)
        `CREATE TABLE IF NOT EXISTS Receita_Variacao (
            id INTEGER PRIMARY KEY AUTOINCREMENT, 
            id_variacao_parte INTEGER NOT NULL,
            tamanho TEXT NOT NULL,
            FOREIGN KEY (id_variacao_parte) REFERENCES Variacao_Parte(id) ON DELETE CASCADE
        );`,
        // Tabela 8: Receita_Insumo (Detalhe de Custo: Material)
        `CREATE TABLE IF NOT EXISTS Receita_Insumo (
            id INTEGER PRIMARY KEY AUTOINCREMENT, 
            id_receita_variacao INTEGER NOT NULL,
            id_insumo INTEGER NOT NULL,
            quantidade_consumida REAL NOT NULL,
            UNIQUE(id_receita_variacao, id_insumo),
            FOREIGN KEY (id_receita_variacao) REFERENCES Receita_Variacao(id) ON DELETE CASCADE,
            FOREIGN KEY (id_insumo) REFERENCES Insumo(id) ON DELETE RESTRICT
        );`,
        // Tabela 9: Receita_Processo (Detalhe de Custo: Mão de Obra)
        `CREATE TABLE IF NOT EXISTS Receita_Processo (
            id INTEGER PRIMARY KEY AUTOINCREMENT, 
            id_receita_variacao INTEGER NOT NULL,
            id_processo INTEGER NOT NULL,
            tempo_minutos REAL NOT NULL,
            UNIQUE(id_receita_variacao, id_processo),
            FOREIGN KEY (id_receita_variacao) REFERENCES Receita_Variacao(id) ON DELETE CASCADE,
            FOREIGN KEY (id_processo) REFERENCES Processo(id) ON DELETE RESTRICT
        );`,
        // Tabela 10: Receita_Bordado (Detalhe de Custo: Bordado/Terceirização)
        `CREATE TABLE IF NOT EXISTS Receita_Bordado (
            id INTEGER PRIMARY KEY AUTOINCREMENT, 
            id_receita_variacao INTEGER NOT NULL,
            id_bordado INTEGER NOT NULL,
            quantidade INTEGER NOT NULL DEFAULT 1,
            UNIQUE(id_receita_variacao, id_bordado),
            FOREIGN KEY (id_receita_variacao) REFERENCES Receita_Variacao(id) ON DELETE CASCADE,
            FOREIGN KEY (id_bordado) REFERENCES Bordado(id) ON DELETE RESTRICT
        );`,
        // Tabela 11: Produto_Receita (Associação Produto_Base -> Receita_Variacao)
        `CREATE TABLE IF NOT EXISTS Produto_Receita (
            id INTEGER PRIMARY KEY AUTOINCREMENT, 
            id_produto_base INTEGER NOT NULL,
            id_receita_variacao INTEGER NOT NULL,
            quantidade INTEGER NOT NULL DEFAULT 1,
            UNIQUE(id_produto_base, id_receita_variacao),
            FOREIGN KEY (id_produto_base) REFERENCES Produto_Base(id) ON DELETE CASCADE,
            FOREIGN KEY (id_receita_variacao) REFERENCES Receita_Variacao(id) ON DELETE CASCADE
        );`,
        // Tabela 12: Configuracao_Financeira (Taxas e Margem)
        `CREATE TABLE IF NOT EXISTS Configuracao_Financeira (
            id INTEGER PRIMARY KEY DEFAULT 1,
            taxa_embalagem REAL NOT NULL DEFAULT 0.0,
            taxa_impostos REAL NOT NULL DEFAULT 0.0,
            taxa_comissao REAL NOT NULL DEFAULT 0.0,
            margem_lucro_minima REAL NOT NULL DEFAULT 0.0
        );`
    ];

    db.serialize(() => {
        tables.forEach((sql, index) => {
            db.run(sql, (err) => {
                if (err) console.error(`Erro ao criar tabela ${index + 1}:`, err.message);
            });
        });
        // Garantir que haja sempre uma linha de configuração (ID=1)
        db.run(`INSERT OR IGNORE INTO Configuracao_Financeira (id, taxa_embalagem, margem_lucro_minima) VALUES (1, 0.05, 0.50)`, (err) => {
            if (err) console.error("Erro ao inserir configuração inicial:", err.message);
        });
    });
}

// ------------------------------------------
// 2. Interfaces (Para Tipagem Interna)
// ------------------------------------------
interface IInsumo { id?: number; nome: string; unidade_compra: string; custo_unitario: number; metragem_total?: number | null; }
interface IProcesso { id?: number; nome: string; custo_tempo_minuto: number; }
interface IBordado { id?: number; nome: string; custo_execucao: number; }
interface IProdutoBase { id?: number; nome: string; descricao?: string; }
interface IParteGenerica { id?: number; nome: string; }
interface IVariacaoParte { id?: number; id_parte_generica: number; nome_variacao: string; }
interface IReceitaVariacao { id?: number; id_variacao_parte: number; tamanho: string; }
interface IReceitaInsumo { id?: number; id_receita_variacao: number; id_insumo: number; quantidade_consumida: number; }
interface IReceitaProcesso { id?: number; id_receita_variacao: number; id_processo: number; tempo_minutos: number; }
interface IReceitaBordado { id?: number; id_receita_variacao: number; id_bordado: number; quantidade: number; }
interface IProdutoReceita { id?: number; id_produto_base: number; id_receita_variacao: number; quantidade: number; }
export interface IConfiguracaoFinanceira { id: number; taxa_embalagem: number; taxa_impostos: number; taxa_comissao: number; margem_lucro_minima: number; }

// Interfaces para uso interno na Rota de Cálculo
export interface IReceitaInsumoDetalhe { quantidade_consumida: number; custo_por_metro: number | null | undefined; custo_unitario: number; }
export interface IReceitaProcessoDetalhe { tempo_minutos: number; custo_tempo_minuto: number; }
export interface IReceitaBordadoDetalhe { quantidade: number; custo_execucao: number; }


// ------------------------------------------
// 3. Rotas de API (CRUDs)
// ------------------------------------------

import bordadoRoutes from './src/routes/bordadoRoutes.js'; // 7.7 ← IMPORT ABSOLUTO para Node ESModules
app.use('/api/bordados', bordadoRoutes); // V7.7 - Adiciona as rotas de bordado
//app.use('/api/processos', processoRoutes);
//app.use('/api/insumos', insumoRoutes);

// --- Rota Genérica para CRUD (Simples) ---
const setupSimpleCrud = (tableName: string, fields: string[]) => {
    // GET ALL
    app.get(`/api/${tableName.toLowerCase()}s`, (req: Request, res: Response) => {
        const sql = `SELECT * FROM ${tableName}`;
        db.all(sql, [], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    });

    // GET by ID
    app.get(`/api/${tableName.toLowerCase()}s/:id`, (req: Request, res: Response) => {
        const id = req.params.id;
        const sql = `SELECT * FROM ${tableName} WHERE id = ?`;
        db.get(sql, [id], (err, row) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!row) return res.status(404).json({ error: `${tableName} não encontrado.` });
            res.json(row);
        });
    });

    // POST (Criação)
    app.post(`/api/${tableName.toLowerCase()}s`, (req: Request, res: Response) => {
        const values = fields.map(field => req.body[field]);
        const placeholders = fields.map(() => '?').join(', ');
        const sql = `INSERT INTO ${tableName} (${fields.join(', ')}) VALUES (${placeholders})`;
        db.run(sql, values, function (err) {
            if (err) return res.status(400).json({ error: err.message });
            res.status(201).json({ id: this.lastID, ...req.body });
        });
    });

    // PUT (Edição/Atualização)
    app.put(`/api/${tableName.toLowerCase()}s/:id`, (req: Request, res: Response) => {
        const id = req.params.id;
        // Remove o campo 'id' da lista de campos para a cláusula SET
        const setClauses = fields.map(field => `${field} = ?`).join(', ');
        const values = fields.map(field => req.body[field]);
        // Adiciona o id ao final para a cláusula WHERE
        values.push(id); 

        const sql = `UPDATE ${tableName} SET ${setClauses} WHERE id = ?`;

        db.run(sql, values, function (err) {
            if (err) return res.status(400).json({ error: err.message });
            if (this.changes === 0) { return res.status(404).json({ error: `${tableName} não encontrado ou nenhum dado alterado.` }); }
            res.json({ id: parseInt(id), message: `${tableName} atualizado com sucesso.`, ...req.body });
        });
    });


    // DELETE
    app.delete(`/api/${tableName.toLowerCase()}s/:id`, (req: Request, res: Response) => {
        const id = req.params.id;
        const sql = `DELETE FROM ${tableName} WHERE id = ?`;
        db.run(sql, [id], function (err) {
            if (err) { return res.status(400).json({ error: err.message }); }
            if (this.changes === 0) { return res.status(404).json({ error: `${tableName} não encontrado.` }); }
            res.json({ message: `${tableName} excluído com sucesso.` });
        });
    });
};

setupSimpleCrud('Insumo', ['nome', 'unidade_compra', 'custo_unitario', 'metragem_total', 'custo_por_metro']);
setupSimpleCrud('Processo', ['nome', 'custo_tempo_minuto']);
setupSimpleCrud('Bordado', ['nome', 'custo_execucao']);
setupSimpleCrud('Produto_Base', ['nome', 'descricao']);
setupSimpleCrud('Parte_Generica', ['nome']);

// --- Rotas Específicas com Joins/Lógica ---

// Variacao_Parte (com JOIN Parte_Generica)
app.get('/api/variacao-partes', (req: Request, res: Response) => {
    const sql = `
        SELECT vp.*, pg.nome AS parte_generica_nome
        FROM Variacao_Parte vp
        JOIN Parte_Generica pg ON vp.id_parte_generica = pg.id
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});
app.post('/api/variacao-partes', (req: Request, res: Response) => {
    const { id_parte_generica, nome_variacao } = req.body as IVariacaoParte;
    const sql = `INSERT INTO Variacao_Parte (id_parte_generica, nome_variacao) VALUES (?, ?)`;
    db.run(sql, [id_parte_generica, nome_variacao], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.status(201).json({ id: this.lastID, ...req.body });
    });
});
app.delete('/api/variacao-partes/:id', (req: Request, res: Response) => {
    db.run('DELETE FROM Variacao_Parte WHERE id = ?', [req.params.id], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: 'Variação de Parte excluída.' });
    });
});


// Receita_Variacao (com JOIN Variacao_Parte e Parte_Generica)
app.get('/api/receitas-variacao', (req: Request, res: Response) => {
    const sql = `
        SELECT rv.*, vp.nome_variacao, pg.nome AS parte_generica_nome
        FROM Receita_Variacao rv
        JOIN Variacao_Parte vp ON rv.id_variacao_parte = vp.id
        JOIN Parte_Generica pg ON vp.id_parte_generica = pg.id
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});
app.post('/api/receitas-variacao', (req: Request, res: Response) => {
    const { id_variacao_parte, tamanho } = req.body as IReceitaVariacao;
    const sql = `INSERT INTO Receita_Variacao (id_variacao_parte, tamanho) VALUES (?, ?)`;
    db.run(sql, [id_variacao_parte, tamanho], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.status(201).json({ id: this.lastID, ...req.body });
    });
});
app.delete('/api/receitas-variacao/:id', (req: Request, res: Response) => {
    db.run('DELETE FROM Receita_Variacao WHERE id = ?', [req.params.id], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: 'Receita de Variação excluída.' });
    });
});


// Receita_Insumo (CRUD detalhado com JOIN)
app.post('/api/receita-insumo', (req: Request<{}, {}, IReceitaInsumo>, res: Response) => {
    const { id_receita_variacao, id_insumo, quantidade_consumida } = req.body;
    const sql = `INSERT INTO Receita_Insumo (id_receita_variacao, id_insumo, quantidade_consumida) VALUES (?, ?, ?)`;
    db.run(sql, [id_receita_variacao, id_insumo, quantidade_consumida], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.status(201).json({ id: this.lastID, ...req.body });
    });
});
app.get('/api/receita-insumo/:idReceita', (req: Request, res: Response) => {
    const idReceita = req.params.idReceita;
    const sql = `
        SELECT ri.*, i.nome AS insumo_nome, i.unidade_compra, i.custo_unitario, i.custo_por_metro
        FROM Receita_Insumo ri
        JOIN Insumo i ON ri.id_insumo = i.id
        WHERE ri.id_receita_variacao = ?
    `;
    db.all(sql, [idReceita], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});
app.delete('/api/receita-insumo/:id', (req: Request, res: Response) => {
    db.run('DELETE FROM Receita_Insumo WHERE id = ?', [req.params.id], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: 'Detalhe de insumo excluído.' });
    });
});


// Receita_Processo (CRUD detalhado com JOIN)
app.post('/api/receita-processo', (req: Request<{}, {}, IReceitaProcesso>, res: Response) => {
    const { id_receita_variacao, id_processo, tempo_minutos } = req.body;
    const sql = `INSERT INTO Receita_Processo (id_receita_variacao, id_processo, tempo_minutos) VALUES (?, ?, ?)`;
    db.run(sql, [id_receita_variacao, id_processo, tempo_minutos], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.status(201).json({ id: this.lastID, ...req.body });
    });
});
app.get('/api/receita-processo/:idReceita', (req: Request, res: Response) => {
    const idReceita = req.params.idReceita;
    const sql = `
        SELECT rp.*, p.nome AS processo_nome, p.custo_tempo_minuto
        FROM Receita_Processo rp
        JOIN Processo p ON rp.id_processo = p.id
        WHERE rp.id_receita_variacao = ?
    `;
    db.all(sql, [idReceita], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});
app.delete('/api/receita-processo/:id', (req: Request, res: Response) => {
    db.run('DELETE FROM Receita_Processo WHERE id = ?', [req.params.id], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: 'Detalhe de processo excluído.' });
    });
});


// Receita_Bordado (CRUD detalhado com JOIN)
app.post('/api/receita-bordado', (req: Request<{}, {}, IReceitaBordado>, res: Response) => {
    const { id_receita_variacao, id_bordado, quantidade } = req.body;
    const sql = `INSERT INTO Receita_Bordado (id_receita_variacao, id_bordado, quantidade) VALUES (?, ?, ?)`;
    db.run(sql, [id_receita_variacao, id_bordado, quantidade], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.status(201).json({ id: this.lastID, ...req.body });
    });
});
app.get('/api/receita-bordado/:idReceita', (req: Request, res: Response) => {
    const idReceita = req.params.idReceita;
    const sql = `
        SELECT rb.*, b.nome AS bordado_nome, b.custo_execucao
        FROM Receita_Bordado rb
        JOIN Bordado b ON rb.id_bordado = b.id
        WHERE rb.id_receita_variacao = ?
    `;
    db.all(sql, [idReceita], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});
app.delete('/api/receita-bordado/:id', (req: Request, res: Response) => {
    db.run('DELETE FROM Receita_Bordado WHERE id = ?', [req.params.id], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: 'Detalhe de bordado excluído.' });
    });
});


// Produto_Receita (Montagem do Produto Final)
app.post('/api/produto-receita', (req: Request<{}, {}, IProdutoReceita>, res: Response) => {
    const { id_produto_base, id_receita_variacao, quantidade = 1 } = req.body;
    const sql = `INSERT INTO Produto_Receita (id_produto_base, id_receita_variacao, quantidade) VALUES (?, ?, ?)`;
    db.run(sql, [id_produto_base, id_receita_variacao, quantidade], function (err) {
        if (err) { return res.status(400).json({ error: err.message }); }
        res.status(201).json({ id: this.lastID, ...req.body });
    });
});
app.get('/api/produto-receita/:idProduto', (req: Request, res: Response) => {
    const idProduto = req.params.idProduto;
    const sql = `
        SELECT pr.id, pr.quantidade, rv.id AS id_receita_variacao, rv.tamanho, vp.nome_variacao,
            pg.nome AS parte_generica_nome
        FROM Produto_Receita pr
        JOIN Receita_Variacao rv ON pr.id_receita_variacao = rv.id
        JOIN Variacao_Parte vp ON rv.id_variacao_parte = vp.id
        JOIN Parte_Generica pg ON vp.id_parte_generica = pg.id
        WHERE pr.id_produto_base = ?
        ORDER BY pg.nome
    `;
    db.all(sql, [idProduto], (err, rows) => {
        if (err) { return res.status(500).json({ error: err.message }); }
        res.json(rows);
    });
});
app.delete('/api/produto-receita/:id', (req: Request, res: Response) => {
    const id = req.params.id;
    const sql = `DELETE FROM Produto_Receita WHERE id = ?`;
    db.run(sql, [id], function (err) {
        if (err) { return res.status(400).json({ error: err.message }); }
        if (this.changes === 0) { return res.status(404).json({ error: 'Associação Produto-Receita não encontrada.' }); }
        res.json({ message: 'Associação excluída com sucesso.' });
    });
});


// Configuracao_Financeira (CRUD - Sempre ID 1)
app.get('/api/configuracao-financeira', (req: Request, res: Response) => {
    const sql = `SELECT * FROM Configuracao_Financeira WHERE id = 1`;
    db.get(sql, [], (err: Error | null, row: IConfiguracaoFinanceira) => {
        if (err) { return res.status(500).json({ error: err.message }); }
        if (!row) { return res.status(404).json({ error: 'Configuração financeira não encontrada.' }); }
        res.json(row);
    });
});
app.put('/api/configuracao-financeira', (req: Request<{}, {}, IConfiguracaoFinanceira>, res: Response) => {
    const { taxa_embalagem, taxa_impostos, taxa_comissao, margem_lucro_minima } = req.body;
    const sql = `
        UPDATE Configuracao_Financeira
        SET taxa_embalagem = ?, taxa_impostos = ?, taxa_comissao = ?, margem_lucro_minima = ?
        WHERE id = 1
    `;
    db.run(sql, [taxa_embalagem, taxa_impostos, taxa_comissao, margem_lucro_minima], function (err) {
        if (err) { return res.status(400).json({ error: err.message }); }
        if (this.changes === 0) { return res.status(404).json({ error: 'Configuração não encontrada (ou ID não é 1).' }); }
        res.json({ message: 'Configuração financeira atualizada com sucesso.' });
    });
});


// ------------------------------------------
// 4. Rota de CÁLCULO CRÍTICA (Custo + Preço)
// ------------------------------------------
app.get('/api/custo-total/:idProduto', async (req: Request, res: Response) => {
    const idProduto = parseInt(req.params.idProduto);

    if (isNaN(idProduto)) {
        return res.status(400).json({ error: 'ID do produto inválido.' });
    }

    try {
        const calculateCusto = (sql: string, params: any[]) => {
            return new Promise<any>((resolve, reject) => {
                db.all(sql, params, (err: Error | null, rows: any[]) => {
                    if (err) return reject(err);
                    resolve(rows);
                });
            });
        };
        
        // 1. Obter Configurações Financeiras
        const configRow: IConfiguracaoFinanceira | undefined = await new Promise((resolve, reject) => {
            db.get(`SELECT * FROM Configuracao_Financeira WHERE id = 1`, [], (err: Error | null, row: IConfiguracaoFinanceira) => {
                if (err) return reject(err);
                resolve(row as IConfiguracaoFinanceira | undefined);
            });
        });

        if (!configRow) {
            return res.status(500).json({ error: 'Configuração financeira não encontrada no banco de dados.' });
        }
        const config = configRow;


        // 2. Cálculo do Custo Hierárquico
        let custoTotalGeral = 0;
        const detalhesDoCusto: any[] = [];
        const receitasDoProduto: any[] = await calculateCusto(
            `SELECT id_receita_variacao, quantidade FROM Produto_Receita WHERE id_produto_base = ?`,
            [idProduto]
        );

        if (receitasDoProduto.length === 0) {
            // Retorno preco e custo zerado se não houver receitas
            return res.json({
                custo_total: 0, taxa_embalagem: 0, taxa_impostos: 0, taxa_comissao: 0,
                custo_com_taxas: 0, lucro_desejado: 0, preco_venda_sugerido: 0,
                detalhes_financeiros: config,
                detalhes_receitas: [],
                mensagem: "Produto não possui receitas associadas."
            });
        }
        
        for (const receita of receitasDoProduto) {
            const idReceita = receita.id_receita_variacao;
            const quantidadeReceita = receita.quantidade;

            let custoReceita = 0;
            const detalhesReceita: any = {};
            
            // a) Custo dos Insumos (Materiais)
            const insumos: IReceitaInsumoDetalhe[] = await calculateCusto(
                `SELECT ri.quantidade_consumida, i.custo_por_metro, i.custo_unitario
                FROM Receita_Insumo ri JOIN Insumo i ON ri.id_insumo = i.id
                WHERE ri.id_receita_variacao = ?`,
                [idReceita]
            );
            
            let custoInsumos = insumos.reduce((sum, item) => {
                // Usa custo_por_metro se existir, senão usa custo_unitario
                const custoUnidade = item.custo_por_metro !== null && item.custo_por_metro !== undefined ? item.custo_por_metro : item.custo_unitario;
                return sum + (item.quantidade_consumida * custoUnidade);
            }, 0);
            detalhesReceita.custo_insumos = custoInsumos;
            custoReceita += custoInsumos;

            // b) Custo dos Processos (Mão de Obra)
            const processos: IReceitaProcessoDetalhe[] = await calculateCusto(
                `SELECT rp.tempo_minutos, p.custo_tempo_minuto
                FROM Receita_Processo rp JOIN Processo p ON rp.id_processo = p.id
                WHERE rp.id_receita_variacao = ?`,
                [idReceita]
            );

            let custoProcessos = processos.reduce((sum, item) => {
                return sum + (item.tempo_minutos * item.custo_tempo_minuto);
            }, 0);
            detalhesReceita.custo_processos = custoProcessos;
            custoReceita += custoProcessos;

            // c) Custo dos Bordados
            const bordados: IReceitaBordadoDetalhe[] = await calculateCusto(
                `SELECT rb.quantidade, b.custo_execucao
                FROM Receita_Bordado rb JOIN Bordado b ON rb.id_bordado = b.id
                WHERE rb.id_receita_variacao = ?`,
                [idReceita]
            );
            
            let custoBordados = bordados.reduce((sum, item) => {
                return sum + (item.quantidade * item.custo_execucao);
            }, 0);
            detalhesReceita.custo_bordados = custoBordados;
            custoReceita += custoBordados;

            // Agregação ao Custo Total Geral do Produto
            const custoTotalDaParte = custoReceita * quantidadeReceita;
            custoTotalGeral += custoTotalDaParte;
            
            // Detalhes para o Frontend
            const receitaBase: any = await calculateCusto(
                `SELECT rv.tamanho, vp.nome_variacao, pg.nome AS parte_generica_nome
                FROM Receita_Variacao rv
                JOIN Variacao_Parte vp ON rv.id_variacao_parte = vp.id
                JOIN Parte_Generica pg ON vp.id_parte_generica = pg.id
                WHERE rv.id = ?`,
                [idReceita]
            );

            detalhesDoCusto.push({
                id_receita: idReceita,
                nome_receita: `${receitaBase[0].parte_generica_nome} - ${receitaBase[0].nome_variacao} (Tam: ${receitaBase[0].tamanho})`,
                quantidade_usada: quantidadeReceita,
                custo_unitario_receita: custoReceita,
                custo_agregado: custoTotalDaParte,
                detalhes: detalhesReceita
            });
        }

        // 3. Cálculo do Preço de Venda
        const custoBase = custoTotalGeral;
        
        const taxa_embalagem = custoBase * config.taxa_embalagem;
        const taxa_impostos = custoBase * config.taxa_impostos;
        const taxa_comissao = custoBase * config.taxa_comissao;

        const custoComTaxas = custoBase + taxa_embalagem + taxa_impostos + taxa_comissao;
        
        const lucro_desejado = custoComTaxas * config.margem_lucro_minima;
        const preco_venda_sugerido = custoComTaxas + lucro_desejado;
        
        res.json({
            custo_total: custoBase,
            taxa_embalagem,
            taxa_impostos,
            taxa_comissao,
            custo_com_taxas: custoComTaxas,
            lucro_desejado,
            preco_venda_sugerido,
            detalhes_financeiros: config,
            detalhes_receitas: detalhesDoCusto,
        });

    } catch (err) {
        console.error('Erro no cálculo do custo total e preço de venda:', (err as Error).message);
        res.status(500).json({ error: 'Erro interno ao calcular o custo.' });
    }
});

// ------------------------------------------
// 5. Rota de RELATÓRIO GLOBAL
// ------------------------------------------

/**
 * Função utilitária para calcular o Custo Total e Preço Sugerido de um único produto.
 * Reutiliza a lógica de cálculo do item 4.
 */
async function calcularCustoEPreco(db: sqlite3.Database, idProduto: number): Promise<any> {
    const calculateCusto = (sql: string, params: any[]) => {
        return new Promise<any>((resolve, reject) => {
            db.all(sql, params, (err: Error | null, rows: any[]) => { 
                if (err) return reject(err);
                resolve(rows);
            });
        });
    };

    const configRow: IConfiguracaoFinanceira | undefined = await new Promise((resolve, reject) => {
        db.get(`SELECT * FROM Configuracao_Financeira WHERE id = 1`, [], (err: Error | null, row: IConfiguracaoFinanceira) => {
            if (err) return reject(err);
            resolve(row as IConfiguracaoFinanceira | undefined);
        });
    });

    if (!configRow) {
        throw new Error('Configuração financeira não encontrada.');
    }
    const config = configRow;

    let custoTotalGeral = 0;
    const receitasDoProduto: any[] = await calculateCusto(
        `SELECT id_receita_variacao, quantidade FROM Produto_Receita WHERE id_produto_base = ?`,
        [idProduto]
    );

    for (const receita of receitasDoProduto) {
        const idReceita = receita.id_receita_variacao;
        const quantidadeReceita = receita.quantidade;
        let custoReceita = 0;

        // Custo dos Insumos
        const insumos: IReceitaInsumoDetalhe[] = await calculateCusto(
            `SELECT ri.quantidade_consumida, i.custo_por_metro, i.custo_unitario
             FROM Receita_Insumo ri JOIN Insumo i ON ri.id_insumo = i.id
             WHERE ri.id_receita_variacao = ?`,
            [idReceita]
        );
        custoReceita += insumos.reduce((sum, item) => {
            const custoUnidade = item.custo_por_metro !== null && item.custo_por_metro !== undefined ? item.custo_por_metro : item.custo_unitario;
            return sum + (item.quantidade_consumida * custoUnidade);
        }, 0);


        // Custo dos Processos
        const processos: IReceitaProcessoDetalhe[] = await calculateCusto(
            `SELECT rp.tempo_minutos, p.custo_tempo_minuto
             FROM Receita_Processo rp JOIN Processo p ON rp.id_processo = p.id
             WHERE rp.id_receita_variacao = ?`,
            [idReceita]
        );
        custoReceita += processos.reduce((sum, item) => sum + (item.tempo_minutos * item.custo_tempo_minuto), 0);

        // Custo dos Bordados
        const bordados: IReceitaBordadoDetalhe[] = await calculateCusto(
            `SELECT rb.quantidade, b.custo_execucao
             FROM Receita_Bordado rb JOIN Bordado b ON rb.id_bordado = b.id
             WHERE rb.id_receita_variacao = ?`,
            [idReceita]
        );
        custoReceita += bordados.reduce((sum, item) => sum + (item.quantidade * item.custo_execucao), 0);

        // Agregação
        custoTotalGeral += custoReceita * quantidadeReceita;
    }

    const custoBase = custoTotalGeral;
    
    // Cálculo de Preço baseado em porcentagem sobre o Custo Base
    const taxaTotal = (config.taxa_embalagem + config.taxa_impostos + config.taxa_comissao);
    const custoComTaxas = custoBase * (1 + taxaTotal);
    
    const precoVendaSugerido = custoComTaxas * (1 + config.margem_lucro_minima);

    return {
        id_produto_base: idProduto,
        custo_total: custoBase,
        preco_venda_sugerido: precoVendaSugerido,
        lucro_previsto: precoVendaSugerido - custoComTaxas, 
        tem_receita: receitasDoProduto.length > 0,
    };
}


app.get('/api/relatorio/produtos-precos', async (req: Request, res: Response) => {
    try {
        // Obter todos os Produtos Base
        const produtosBase: IProdutoBase[] = await new Promise((resolve, reject) => {
            db.all(`SELECT id, nome FROM Produto_Base ORDER BY nome`, [], (err, rows) => {
                if (err) return reject(err);
                resolve(rows as IProdutoBase[]);
            });
        });

        // Calcular custo e preço para cada produto
        const resultados = await Promise.all(produtosBase.map(p => calcularCustoEPreco(db, p.id!)));

        const relatorio = produtosBase.map(p => {
            const resultadoCusto = resultados.find(r => r.id_produto_base === p.id);
            return {
                id: p.id,
                nome: p.nome,
                custo_total: resultadoCusto?.custo_total || 0,
                preco_venda_sugerido: resultadoCusto?.preco_venda_sugerido || 0,
                lucro_previsto: resultadoCusto?.lucro_previsto || 0,
                tem_receita: resultadoCusto?.tem_receita || false,
            };
        });

        res.json(relatorio);

    } catch (err) {
        console.error('Erro no relatório de produtos e preços:', (err as Error).message);
        res.status(500).json({ error: 'Erro interno ao gerar o relatório.' });
    }
});


// ------------------------------------------
// 6. Inicialização do Servidor
// ------------------------------------------
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});