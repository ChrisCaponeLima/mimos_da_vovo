// /mimos_frontend/src/interfaces/Receita.ts - V1.0 - Interfaces para Receita Detalhada (Frontend)
import type { IReceitaVariacao } from './Produto';
import type { IInsumo, IProcesso } from './Insumo'; // Reutilizando

// Tipos básicos (necessários para a página de edição de receita)
export interface IBordado {
    id?: number;
    nome: string; 
    custo_execucao: number;
}

// Tipos de detalhe de receita (com os campos extras do JOIN para exibição)
export interface IReceitaInsumoDetalhe {
    id?: number;
    id_receita_variacao: number;
    id_insumo: number;
    quantidade_consumida: number; 
    // Campos de exibição (vindos do JOIN no backend)
    insumo_nome?: string;
    custo_por_metro?: number | null;
    custo_unitario?: number;
    custo_total?: number; // Calculado no frontend
}

export interface IReceitaProcessoDetalhe {
    id?: number;
    id_receita_variacao: number;
    id_processo: number;
    tempo_minutos: number; 
    // Campos de exibição
    processo_nome?: string;
    custo_tempo_minuto?: number;
    custo_total?: number; // Calculado no frontend
}

export interface IReceitaBordadoDetalhe {
    id?: number;
    id_receita_variacao: number;
    id_bordado: number;
    quantidade: number; 
    // Campos de exibição
    bordado_nome?: string;
    custo_execucao?: number;
    custo_total?: number; // Calculado no frontend
}

// Interface consolidada para a tela de edição (agrupa todos os detalhes)
export interface IReceitaDetalhada {
    receita_base: IReceitaVariacao; // Dados da receita base (id, tamanho, etc.)
    insumos: IReceitaInsumoDetalhe[];
    processos: IReceitaProcessoDetalhe[];
    bordados: IReceitaBordadoDetalhe[];
    custo_total_material: number; // Calculado no frontend
    custo_total_mo: number;       // Calculado no frontend
    custo_total_bordado: number;  // Calculado no frontend
    custo_final: number;          // Calculado no frontend
}