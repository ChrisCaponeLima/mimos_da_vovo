// /mimos_backend/src/interfaces/Insumo.ts - V1.0 - Interface de dados para Insumos
export interface IInsumo {
    id?: number; // Opcional no POST
    nome: string;
    unidade_compra: 'm' | 'unidade' | 'kg' | string; // Permitindo tipos de unidade mais específicos
    custo_unitario: number;
    metragem_total: number | null; // Null para itens que não são linhas
    custo_por_metro: number | null; // Calculado pelo backend
    estoque_atual?: number; // Sugestão para Gestão de Estoque
}

export interface IProcesso {
    id?: number;
    nome: string;
    custo_tempo_minuto: number;
}