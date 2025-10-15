// /mimos_frontend/src/interfaces/Produto.ts - V4.1 - Interfaces de Cadastro, Custo Final e Relatório (Completo)
import type { IReceitaVariacao } from './Receita'; 
// OBS: Assumindo que o arquivo IReceitaVariacao está sendo importado de './Receita', 
// mas todos os seus detalhes de Receita, Insumo, Processo, etc., que antes estavam implicitamente 
// separados, estão consolidados aqui para garantir a tipagem completa do ProdutoService.

// ----------------------------------------------------
// Interfaces de Insumos, Processos e Bordados
// ----------------------------------------------------
export interface IInsumo {
    id?: number;
    nome: string;
    unidade_compra: string; // Ex: m, kg, un
    custo_unitario: number; // Preço pago por unidade de compra (m ou kg)
    metragem_total: number | null; // Metragem do insumo (para cálculo de custo/metro)
    custo_por_metro: number | null; // Custo real por metro
}

export interface IProcesso {
    id?: number;
    nome: string;
    custo_tempo_minuto: number; // Custo da Mão de Obra por minuto (R$)
}

export interface IBordado {
    id?: number;
    nome: string;
    custo_execucao: number; // Custo fixo por bordado (R$)
}

// ----------------------------------------------------
// Interfaces de Detalhes de Receita (Associações)
// ----------------------------------------------------
export interface IReceitaInsumo {
    id?: number;
    id_receita_variacao: number;
    id_insumo: number;
    quantidade_consumida: number;
    // Campos de JOIN para exibição
    insumo_nome?: string;
    unidade_compra?: string;
    custo_unitario?: number;
    custo_por_metro?: number | null;
}

export interface IReceitaProcesso {
    id?: number;
    id_receita_variacao: number;
    id_processo: number;
    tempo_minutos: number;
    // Campos de JOIN para exibição
    processo_nome?: string;
    custo_tempo_minuto?: number;
}

export interface IReceitaBordado {
    id?: number;
    id_receita_variacao: number;
    id_bordado: number;
    quantidade: number;
    // Campos de JOIN para exibição
    bordado_nome?: string;
    custo_execucao?: number;
}


// ----------------------------------------------------
// Interfaces de Produto e Partes
// ----------------------------------------------------
export interface IProdutoBase {
    id?: number;
    nome: string;
    descricao?: string;
}

export interface IParteGenerica {
    id?: number;
    nome: string; // Ex: Perna, Braço, Corpo
}

export interface IVariacaoParte {
    id?: number;
    id_parte_generica: number;
    nome_variacao: string; // Ex: Perna Curta, Perna Longa
    // Campo de JOIN (apenas frontend)
    parte_generica_nome?: string; 
}


// ----------------------------------------------------
// Interfaces de Montagem (Produto_Receita)
// ----------------------------------------------------
export interface IProdutoReceita {
    id?: number;
    id_produto_base: number;
    id_receita_variacao: number;
    quantidade: number;
    // Campos de JOIN para exibição
    nome_receita?: string;
    parte_generica_nome?: string;
    nome_variacao?: string;
    tamanho?: string;
}

// ----------------------------------------------------
// Interfaces de Configuração Financeira
// ----------------------------------------------------
export interface IConfiguracaoFinanceira {
    id: number;
    taxa_embalagem: number;     // 0.0 a 1.0 (Ex: 0.05 para 5%)
    taxa_impostos: number;      // 0.0 a 1.0
    taxa_comissao: number;      // 0.0 a 1.0
    margem_lucro_minima: number; // 0.0 a 1.0
}


// ----------------------------------------------------
// Interfaces de Custo Final (Resultado do Cálculo)
// ----------------------------------------------------

// Detalhe do custo de UMA receita que compõe o produto
export interface ICustoFinalDetalhe {
    id_receita: number;
    nome_receita: string;
    quantidade_usada: number;
    custo_unitario_receita: number; // Custo de 1 unidade dessa receita
    custo_agregado: number;          // Custo unitário * quantidade usada no produto
    detalhes: {
        custo_insumos: number;
        custo_processos: number;
        custo_bordados: number;
    };
}

// Resposta completa da API de Custo Total
export interface ICustoFinalResponse {
    custo_total: number; // Custo Base (Material + MO + Bordado)
    
    taxa_embalagem: number; // Valor em R$
    taxa_impostos: number;  // Valor em R$
    taxa_comissao: number;  // Valor em R$

    custo_com_taxas: number;
    lucro_desejado: number;
    preco_venda_sugerido: number;
    
    detalhes_financeiros: IConfiguracaoFinanceira; // As % usadas no cálculo
    detalhes_receitas: ICustoFinalDetalhe[];
    mensagem?: string;
}

// NOVO: Interface para o Relatório Global de Produtos
export interface IProdutoRelatorio {
    id: number;
    nome: string;
    custo_total: number;
    preco_venda_sugerido: number;
    lucro_previsto: number;
    tem_receita: boolean;
}