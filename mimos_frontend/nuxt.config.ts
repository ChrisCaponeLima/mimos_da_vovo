// /mimos_frontend/nuxt.config.ts - V3.2 - Correção da Regressão SSR (Uso de URL Absoluta no runtimeConfig)
import { defineNuxtConfig } from 'nuxt/config';

// 🛑 URL ABSOLUTA: Necessária para o fetch() do Nuxt funcionar corretamente no SSR.
// Como o backend está em localhost:3000, esta é a URL completa.
const API_URL_ABSOLUTA = 'http://localhost:3000/api';

export default defineNuxtConfig({
    devtools: { enabled: true },
    modules: [],
    css: ['~~/assets/css/main.css'],
    
    // Configuração do DevServer (mantida para acesso externo/celular)
    devServer: {
      port: 3001, 
      host: '0.0.0.0', // Permite acesso por IP (para o celular)
    },

    runtimeConfig: {
      // Definimos a variável public.apiBaseUrl para a URL ABSOLUTA
      public: {
        apiBaseUrl: API_URL_ABSOLUTA, 
      }
    },
    
    // Mantemos a configuração de Proxy do Vite (embora a URL absoluta reduza sua importância)
    // Isso garante que se o cliente fizer a requisição por localhost, ela ainda seja interceptada.
    vite: {
        server: {
            proxy: {
                // Roteia chamadas /api para o backend (se o Nuxt estiver sendo acessado via localhost:3001)
                '/api': { 
                    target: 'http://localhost:3000',
                    changeOrigin: true,
                }
            }
        }
    },
    // ... (restante da sua configuração)
});