// server.ts

import express, { Request, Response } from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';

// Interfaces de Dados (Melhor Prática com TypeScript!)
interface InsumoData {
    nome: string;
    unidade_compra: string;
    custo_unitario: number;
    metragem_total?: number | null;
}

interface ProcessoData {
    nome: string;
    custo_tempo_minuto: number;
}

const app = express();
const port = 3000;
const DB_PATH = './mimos_da_vovo.db';

// ------------------------------------------
// Configuração do Banco de Dados
// ------------------------------------------
const db = new sqlite3.Database(DB_PATH, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
    if (err) {
        // console.error(err.message);
    } else {
        console.log('Conectado ao banco de dados SQLite.');
        createInitialTables(db);
    }
});

// ... [O restante do código da função createInitialTables e funções utilitárias seria similar, mas com as tipagens] ...

// ------------------------------------------
// Rotas de API (Exemplo com tipagem para Insumos)
// ------------------------------------------

// Rota: POST /api/insumos
app.post('/api/insumos', (req: Request<{}, {}, InsumoData>, res: Response) => {
    // req.body agora tem os tipos definidos pela interface InsumoData
    const { nome, unidade_compra, custo_unitario, metragem_total } = req.body;

    // ... [Lógica de cálculo omitida por brevidade] ...

    const sql = `INSERT INTO Insumo (...) VALUES (?, ?, ?, ?, ?)`;

    // ... [db.run e resposta] ...
});

// ... [Outras Rotas] ...

app.listen(port, () => {
    console.log(`Servidor TS rodando em http://localhost:${port}`);
});