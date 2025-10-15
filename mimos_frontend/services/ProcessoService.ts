// /mimos_frontend/services/ProcessoService.ts - V3.0 - Padronização: Implementação direta do $fetch (Modelo InsumoService)
import type { IProcesso } from '~/src/interfaces/Processo'; // Utilizando sua interface correta

export const ProcessoService = {
    /**
     * Helper para obter a URL base da API a partir da configuração de runtime pública.
     * @returns {string} A URL base da API.
     */
    _getApiUrl(): string {
        const config = useRuntimeConfig();
        return config.public.apiBaseUrl;
    },

    /**
     * Helper para formatar o erro de $fetch ou rede para um diagnóstico claro.
     */
    _formatError(error: unknown, defaultMessage: string): Error {
        const fetchError = error as any;
        let errorMessage = 'Falha desconhecida de conexão.';

        if (fetchError.response?.status) {
            // Erro com status HTTP (e.g., 404, 500)
            errorMessage = `[${fetchError.response.status}] ${fetchError.response.statusText || 'Erro de API'}`;
        } else if (fetchError.message) {
            // Erro de rede sem status HTTP (e.g., DNS, Timeout)
            errorMessage = `Erro de rede: ${fetchError.message}`;
        }

        // Lança a mensagem detalhada para o componente
        return new Error(`${defaultMessage}. Detalhe: ${errorMessage}`);
    },

    // ------------------- CRUD PROCESSO -------------------
    
    /**
     * Busca a lista completa de processos do backend.
     */
    async getProcessos(): Promise<IProcesso[]> {
        const API_URL = this._getApiUrl();
        try {
            // Chamada direta para o endpoint /processos
            const data = await $fetch<IProcesso[]>(`${API_URL}/processos`);
            return data || [];
        } catch (error) {
            throw ProcessoService._formatError(error, 'Falha ao carregar lista de processos');
        }
    },

    /**
     * Cria um novo processo no backend.
     */
    async createProcesso(processoData: Partial<IProcesso>): Promise<IProcesso> {
        const API_URL = this._getApiUrl();
        try {
            const createdProcesso = await $fetch<IProcesso>(`${API_URL}/processos`, {
                method: 'POST',
                body: processoData,
            });
            return createdProcesso;
        } catch (error) {
            throw ProcessoService._formatError(error, 'Falha ao criar o processo');
        }
    },

    /**
     * Atualiza um processo existente.
     */
    async updateProcesso(id: string, processoData: Partial<IProcesso>): Promise<IProcesso> {
        const API_URL = this._getApiUrl();
        try {
            const updatedProcesso = await $fetch<IProcesso>(`${API_URL}/processos/${id}`, {
                method: 'PUT',
                body: processoData,
            });
            return updatedProcesso;
        } catch (error) {
            throw ProcessoService._formatError(error, 'Falha ao atualizar o processo');
        }
    },

    /**
     * Deleta um processo.
     */
    async deleteProcesso(id: string): Promise<void> {
        const API_URL = this._getApiUrl();
        try {
            await $fetch(`${API_URL}/processos/${id}`, {
                method: 'DELETE',
            });
        } catch (error) {
            throw ProcessoService._formatError(error, 'Falha ao deletar o processo');
        }
    },
};