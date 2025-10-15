import { useRuntimeConfig } from '#app'; // Necessário para acessar as variáveis de ambiente

// Tipo genérico para o corpo da requisição (payload)
type Payload = Record<string, any>;

/**
 * Função utilitária para obter a URL base correta no ambiente atual (SSR ou CSR).
 * Usa o IP completo no servidor (SSR) e o proxy/caminho relativo no cliente (CSR).
 */
const getBaseUrl = (): string => {
    // É seguro chamar useRuntimeConfig aqui.
    const config = useRuntimeConfig();

    // Se estiver no Servidor (SSR - Server-Side Rendering)
    if (process.server) {
        // Usa a variável SENSÍVEL (apiBaseUrlServer) com o IP completo.
        // Isso evita que o fetch falhe tentando usar 'localhost' no SSR.
        return config.apiBaseUrlServer as string;
    }
    
    // Se estiver no Cliente (CSR - Client-Side Rendering/Browser/Celular)
    // Usa a variável PÚBLICA (public.apiBaseUrl), que pode ser o IP completo ou '/api'
    // dependendo de como você configurou o Nuxt para lidar com o celular.
    return config.public.apiBaseUrl as string;
};


/**
 * Classe base para encapsular as requisições HTTP usando o $fetch do Nuxt.
 * Centraliza a URL base e o tratamento de erros.
 */
class ApiService { // REMOVIDA A PALAVRA-CHAVE 'EXPORT' DAQUI
    
    /**
     * Função utilitária para tratamento de erros
     */
    private static handleError(error: any): never {
        let message = 'Erro desconhecido na comunicação com a API.';
        
        // 1. Tenta pegar a mensagem de erro do backend (formato $fetch)
        if (error.response?._data?.error) {
            message = error.response._data.error; 
        } 
        // 2. Tenta pegar a mensagem de erro de status (ex: 404 Not Found)
        else if (error.response?.status) {
            message = `[${error.response.status}] ${error.response.statusText || 'Erro de API'}`;
        }
        // 3. Tenta pegar a mensagem de erro de rede (Timeout, DNS, etc.)
        else if (error.message) {
            message = `Erro de rede: ${error.message}`; 
        }

        console.error('API Error:', message, error);
        // Lança um erro que pode ser capturado pelo componente que chamou o Service
        throw new Error(message); 
    }

    /**
     * Método genérico para fazer requisições à API.
     */
    private static async request<T>(
        method: 'GET' | 'POST' | 'PUT' | 'DELETE',
        endpoint: string, // Ex: 'processos'
        payload?: Payload
    ): Promise<T> {
        try {
            // 🛑 MUDANÇA: A URL base é obtida dinamicamente
            const baseUrl = getBaseUrl();
            // Concatenação: 'http://ip:3000/api' + '/' + 'processos'
            const url = `${baseUrl}/${endpoint}`; 

            const options: any = {
                method,
                // O $fetch geralmente lida com headers automaticamente, mas pode ser adicionado aqui:
                // headers: { 'Content-Type': 'application/json' },
            };

            if (payload && method !== 'GET') {
                options.body = payload;
            }

            // Usa o $fetch global do Nuxt
            const data = await $fetch<T>(url, options);

            // Adiciona uma verificação simples para garantir que a resposta não é vazia (se aplicável a GET by ID)
            if (method === 'GET' && !data && data !== 0 && data !== false && endpoint.includes('/')) { 
                 throw { response: { status: 404, statusText: `${endpoint.split('/')[0]} não encontrado.` } };
            }
            
            return data;
        } catch (error) {
            // Chama o tratador de erro centralizado
            return ApiService.handleError(error);
        }
    }

    // Métodos de atalho CRUD
    public static get<T>(endpoint: string): Promise<T> {
        return ApiService.request<T>('GET', endpoint);
    }

    public static post<T, P extends Payload = Payload>(endpoint: string, data: P): Promise<T> {
        return ApiService.request<T>('POST', endpoint, data);
    }

    public static put<T, P extends Payload = Payload>(endpoint: string, data: P): Promise<T> {
        return ApiService.request<T>('PUT', endpoint, data);
    }

    public static delete(endpoint: string): Promise<void> {
        return ApiService.request<void>('DELETE', endpoint);
    }
}

// 🛑 EXPORTAÇÃO CORRIGIDA: Usa o 'default export' para compatibilidade máxima com o Vite/SSR 🛑
export default ApiService;

// OBS: Se você tiver outras funções/tipos para exportar, use 'export { ApiService, Tipo, Funcao }'
// mas 'export default ApiService' é a forma mais comum de resolver o erro 500.