// /mimos_frontend/src/interfaces/Insumo.ts - V1.1 - Interfaces Unificadas e Corrigidas
export interface IInsumo {
    id?: string; // Padronizado para 'string'
    nome: string;
    unidade_compra: 'unidade' | 'm' | 'kg' | string; // Adicionado as opções explícitas
    custo_unitario: number; 
    metragem_total: number | null; 
    custo_por_metro: number | null; 
    estoque_atual?: number;
}

export interface IProcesso {
    id?: string; // Padronizado para 'string'
    nome: string;     
    tempo_medio_minutos: number; // Tempo médio gasto na execução (Input do usuário)
    custo_hora_mo: number; // Custo da Mão de Obra por hora (Input do usuário)
    custo_processo: number; // Calculado no frontend (Resultado)
}
