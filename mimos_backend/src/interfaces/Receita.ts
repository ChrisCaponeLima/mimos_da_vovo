// /mimos_backend/src/interfaces/Receita.ts - V1.0 - Interfaces para o detalhe da Receita
import { IReceitaVariacao } from './Produto';
import { IInsumo, IProcesso } from './Insumo'; // Reutilizando

// NOVO: Cadastro de Bordados (Custo fixo por execução)
export interface IBordado {
    id?: number;
    nome: string; // Ex: Nome Personalizado 10cm, Desenho Coroa
    custo_execucao: number; // Custo de linha + depreciação + tempo de máquina (R$)
}

// NOVO: Consumo de Insumo na Receita
export interface IReceitaInsumo {
    id?: number;
    id_receita_variacao: number;
    id_insumo: number;
    quantidade_consumida: number; // Ex: 0.25 (metros de tecido), 1 (unidade de botão)
}

// NOVO: Consumo de Processo (Mão de Obra) na Receita
export interface IReceitaProcesso {
    id?: number;
    id_receita_variacao: number;
    id_processo: number;
    tempo_minutos: number; // Ex: 15 (minutos para costurar)
}

// NOVO: Consumo de Bordado na Receita
export interface IReceitaBordado {
    id?: number;
    id_receita_variacao: number;
    id_bordado: number;
    quantidade: number; // Ex: 1 (vez)
}