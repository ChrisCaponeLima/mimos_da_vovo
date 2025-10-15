// /mimos_frontend/src/interfaces/Produto.ts - V3.0 - Adição de interfaces Produto-Receita e Custo Final
import type { IReceitaVariacao } from './Receita'; // Reutilizando IReceitaVariacao (com join de nome)

// ----------------------------------------------------
// Interfaces de Cadastro (Mantidas)
// ... (IProdutoBase, IParteGenerica, IVariacaoParte, IReceitaVariacao OMITIDOS) ...
// ----------------------------------------------------

// NOVO: Associação de Receita ao Produto (Produto_Receita)
export interface IProdutoReceita {
    id?: number;
    id_produto_base: number;
    id_receita_variacao: number;
    quantidade: number;
    // Campos de JOIN para exibição
    nome_receita?: string; // Ex: Perna - Tamanho P
    parte_generica_nome?: string;
    nome_variacao?: string;
    tamanho?: string;
}

// NOVO: Interface de Detalhes do Custo Final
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

// NOVO: Interface da Resposta da Rota de Cálculo
export interface ICustoFinalResponse {
    custo_total: number;
    detalhes_receitas: ICustoFinalDetalhe[];
    mensagem?: string;
}