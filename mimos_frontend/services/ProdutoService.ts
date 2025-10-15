// /mimos_frontend/services/ProdutoService.ts - V4.2 - CRUD Completo e Arquitetura Fixa com Debug de API

import type { 
    IProdutoBase, IProdutoReceita, ICustoFinalResponse, 
    IConfiguracaoFinanceira, IProdutoRelatorio, IParteGenerica, 
    IVariacaoParte, IReceitaInsumo, IReceitaProcesso, IReceitaBordado 
} from '~/src/interfaces/Produto';
import type { IReceitaVariacao, IReceitaDetalhe } from '~/src/interfaces/Receita';

export const ProdutoService = {
    /**
     * Helper para garantir que useRuntimeConfig seja chamado no contexto correto.
     */
    _getApiUrl(): string {
        const config = useRuntimeConfig();
        const apiBaseUrl = config.public.apiBaseUrl;
        
        if (!apiBaseUrl) {
             // Este log é uma segurança para garantir que a variável de ambiente está setada
             console.error('ERRO DE CONFIG: config.public.apiBaseUrl não está definida. Verifique nuxt.config.ts e .env.');
             // Retorna um fallback (embora o $fetch provavelmente falhe se a URL real não estiver correta)
             return '/api'; 
        }
        return apiBaseUrl;
    },

    // ------------------- PRODUTO BASE -------------------
    /**
     * Busca a lista de todos os Produtos Base.
     */
    async getProdutosBase(): Promise<IProdutoBase[]> {
        const API_URL = this._getApiUrl();
        try {
            const data = await $fetch<IProdutoBase[]>(`${API_URL}/produto-bases`);
            return data || [];
        } catch (error) {
            // **PONTO DE DEBUG**
            console.error('ERRO CRÍTICO NA API (getProdutosBase):', error);
            
            // Tentativa de extrair mensagem de erro mais detalhada
            const errorMessage = (error as any)?.data?.message 
                               || (error as any)?.message 
                               || 'Erro de rede desconhecido ou API offline.';
                               
            // Lança uma exceção detalhada que será capturada no componente /cadastros.vue
            throw new Error('Falha ao buscar Produtos Base: ' + errorMessage);
        }
    },

    /**
     * Cria um novo Produto Base.
     */
    async createProdutoBase(produto: IProdutoBase): Promise<IProdutoBase> {
        const API_URL = this._getApiUrl();
        try {
            const data = await $fetch<IProdutoBase>(`${API_URL}/produto-bases`, { method: 'POST', body: produto });
            return data;
        } catch (error) {
            const errorMessage = (error as any)?.data?.message || (error as any)?.message || 'Erro de rede desconhecido.';
            throw new Error('Erro ao criar produto base: ' + errorMessage);
        }
    },
    
    /**
     * Atualiza um Produto Base existente.
     */
    async updateProdutoBase(id: number, produto: IProdutoBase): Promise<void> {
        const API_URL = this._getApiUrl();
        try {
            await $fetch(`${API_URL}/produto-bases/${id}`, { method: 'PUT', body: produto });
        } catch (error) {
            const errorMessage = (error as any)?.data?.message || (error as any)?.message || 'Erro de rede desconhecido.';
            throw new Error('Erro ao atualizar produto base: ' + errorMessage);
        }
    },
    
    /**
     * Exclui um Produto Base.
     */
    async deleteProdutoBase(id: number): Promise<void> {
        const API_URL = this._getApiUrl();
        try {
            await $fetch(`${API_URL}/produto-bases/${id}`, { method: 'DELETE' });
        } catch (error) {
            const errorMessage = (error as any)?.data?.message || (error as any)?.message || 'Erro de rede desconhecido.';
            throw new Error('Erro ao excluir produto base: ' + errorMessage);
        }
    },
    
    // ------------------- OUTROS MÉTODOS -------------------

    /**
     * Busca a lista de Partes Genéricas.
     */
    async getPartesGenericas(): Promise<IParteGenerica[]> {
        const API_URL = this._getApiUrl();
        try {
            const data = await $fetch<IParteGenerica[]>(`${API_URL}/parte-genericas`);
            return data || [];
        } catch (error) {
            const errorMessage = (error as any)?.data?.message || (error as any)?.message || 'Erro de rede desconhecido.';
            throw new Error('Erro ao buscar partes genéricas: ' + errorMessage);
        }
    },

    /**
     * Busca as receitas associadas a um produto.
     */
    async getProdutoReceitas(idProduto: number): Promise<IProdutoReceita[]> {
        const API_URL = this._getApiUrl();
        try {
            const data = await $fetch<IProdutoReceita[]>(`${API_URL}/produto-receita/${idProduto}`);
            return data || [];
        } catch (error) {
            const errorMessage = (error as any)?.data?.message || (error as any)?.message || 'Erro de rede desconhecido.';
            throw new Error('Erro ao buscar receitas do produto: ' + errorMessage);
        }
    },

    /**
     * Busca o relatório consolidado de preços e custos.
     */
    async getRelatorioProdutosPrecos(): Promise<IProdutoRelatorio[]> {
        const API_URL = this._getApiUrl();
        try {
            const data = await $fetch<IProdutoRelatorio[]>(`${API_URL}/relatorio/produtos-precos`);
            return data || [];
        } catch (error) {
            const errorMessage = (error as any)?.data?.message || (error as any)?.message || 'Erro de rede desconhecido.';
            throw new Error('Erro ao buscar o relatório de preços: ' + errorMessage);
        }
    },
};