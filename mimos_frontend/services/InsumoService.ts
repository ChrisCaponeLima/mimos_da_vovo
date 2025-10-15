// /mimos_frontend/services/InsumoService.ts - V1.7 - Versão limpa: Tratamento de erro robusto e funções CRUD completas.
import type { IInsumo } from '~/src/interfaces/Insumo';

export const InsumoService = {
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
  // Usa o console nativo para logs detalhados, mas lança um erro formatado.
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

 // ------------------- CRUD INSUMO -------------------
 
 /**
 * Busca a lista completa de insumos do backend.
 */
 async getInsumos(): Promise<IInsumo[]> {
  const API_URL = this._getApiUrl();
  try {
   const data = await $fetch<IInsumo[]>(`${API_URL}/insumos`);
   return data || [];
  } catch (error) {
   throw this._formatError(error, 'Falha ao carregar lista de insumos');
  }
 },

 /**
 * Cria um novo insumo no backend.
 */
 async createInsumo(insumoData: Partial<IInsumo>): Promise<IInsumo> {
  const API_URL = this._getApiUrl();
  try {
   const createdInsumo = await $fetch<IInsumo>(`${API_URL}/insumos`, {
    method: 'POST',
    body: insumoData,
   });
   return createdInsumo;
  } catch (error) {
   throw this._formatError(error, 'Falha ao criar o insumo');
  }
 },

 /**
 * Atualiza um insumo existente. (Front-end: PUT /insumos/:id)
 */
 async updateInsumo(id: string, insumoData: Partial<IInsumo>): Promise<IInsumo> {
  const API_URL = this._getApiUrl();
  try {
   const updatedInsumo = await $fetch<IInsumo>(`${API_URL}/insumos/${id}`, {
    method: 'PUT', // Requisição correta para o Front-end
    body: insumoData,
   });
   return updatedInsumo;
  } catch (error) {
   throw this._formatError(error, 'Falha ao atualizar o insumo');
  }
 },

 /**
 * Deleta um insumo.
 */
 async deleteInsumo(id: string): Promise<void> {
  const API_URL = this._getApiUrl();
  try {
   await $fetch(`${API_URL}/insumos/${id}`, {
    method: 'DELETE',
   });
  } catch (error) {
   throw this._formatError(error, 'Falha ao deletar o insumo');
  }
 },

 // ------------------- CRUD PROCESSO (Exemplo - Não alterar) -------------------
};
