// /mimos_frontend/services/BordadoService.ts - V2.2 - Suporte a múltiplas pastas de bordado
import type { IBordado } from '~/src/interfaces/Bordado';
import type { IBordadoFile } from '~/src/interfaces/BordadoFile'; 

const RESOURCE_NAME = 'bordados'; 

export const BordadoService = {
    _getApiUrl(): string {
        const config = useRuntimeConfig();
        return config.public.apiBaseUrl;
    },

    _formatError(error: unknown, defaultMessage: string): Error {
        const fetchError = error as any;
        let errorMessage = 'Falha desconhecida.';
        if (fetchError.response?.status)
            errorMessage = `[${fetchError.response.status}] ${fetchError.response.statusText}`;
        else if (fetchError.message)
            errorMessage = fetchError.message;
        return new Error(`${defaultMessage}. Detalhe: ${errorMessage}`);
    },

    // --- CRUD padrão ---
    async getBordados(): Promise<IBordado[]> {
        const API_URL = this._getApiUrl();
        return await $fetch(`${API_URL}/${RESOURCE_NAME}`);
    },

    async getBordadoFiles(): Promise<IBordadoFile[]> {
        const API_URL = this._getApiUrl();
        return await $fetch(`${API_URL}/${RESOURCE_NAME}/arquivos`);
    },

    // --- NOVAS FUNÇÕES ADMIN ---
    async getPastasBordado(): Promise<string[]> {
        const API_URL = this._getApiUrl();
        try {
            return await $fetch<string[]>(`${API_URL}/${RESOURCE_NAME}/pastas`);
        } catch (error) {
            throw this._formatError(error, 'Falha ao carregar pastas de bordado');
        }
    },

    async savePastasBordado(pastas: string[]): Promise<void> {
        const API_URL = this._getApiUrl();
        try {
            await $fetch(`${API_URL}/${RESOURCE_NAME}/pastas`, {
                method: 'POST',
                body: { pastas },
            });
        } catch (error) {
            throw this._formatError(error, 'Falha ao salvar pastas de bordado');
        }
    },
};
