// /mimos_frontend/pages/catalogo/index.vue - V1.0 - Catálogo de Arquivos de Bordado (POC Usuário/E-commerce)
<template>
    <div>
        <h1>Encontre o Bordado Perfeito</h1>

        <div class="bordados-container">
            <div class="sidebar">
                <BaseCard title="Busca e Filtros">
                    <div class="search-box">
                        <input type="text" placeholder="Buscar por nome..." class="search-input">
                        <BaseButton class="btn-search" small>Buscar</BaseButton>
                    </div>

                    <div class="filters-group">
                        <h4 class="mt-4">Filtros Avançados</h4>
                        <div class="checkbox-group">
                            <input type="checkbox" id="tipo1"> <label for="tipo1">Animais</label>
                        </div>
                        <div class="checkbox-group">
                            <input type="checkbox" id="tipo2"> <label for="tipo2">Flores</label>
                        </div>
                    </div>
                    
                    <p class="mt-4">Total de Arquivos: {{ bordados?.length || 0 }}</p>
                </BaseCard>
            </div>

            <div class="results-area">
                
                <p v-if="pending" class="loading-message">Carregando catálogo de bordados...</p>
                <p v-else-if="error" class="error-message">
                    Não foi possível acessar o catálogo. Tente novamente mais tarde.
                </p>
                <p v-else-if="!bordados || bordados.length === 0">
                    Nenhum bordado encontrado que corresponda aos filtros.
                </p>
                
                <div v-else class="bordados-grid-catalogo">
                    <div v-for="bordado in bordados" :key="bordado.nome" class="bordado-card">
                        <BaseCard class="p-0">
                            
                            <div class="bordado-preview-placeholder">
                                <button class="btn-favorite">
                                    &#x2665; </button>
                                <span>{{ bordado.extensao.toUpperCase() }}</span>
                            </div>
                            
                            <div class="bordado-info">
                                <h3>{{ bordado.nome }}</h3>
                                
                                <div class="bordado-meta">
                                    <span>Tamanho: {{ formatBytes(bordado.tamanho_bytes) }}</span>
                                </div>
                                
                                <p class="bordado-price">R$ 49,90</p> 
                                
                                <BaseButton class="btn-action view" primary small>
                                    Ver Detalhes
                                </BaseButton>
                                <BaseButton class="btn-action cart" secondary small>
                                    Adicionar ao Carrinho
                                </BaseButton>
                            </div>
                        </BaseCard>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { BordadoService } from '~/services/BordadoService';
import type { IBordadoFile } from '~/src/interfaces/BordadoFile'; 
// Não é necessário 'definePageMeta' se o objetivo é usar o layout padrão ('default')

// Composable simples para formatação de tamanho de arquivo (Bytes)
const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

// ----------------------------------------------------
// Carregamento de Dados (useAsyncData)
// ----------------------------------------------------
const { data: bordados, pending, error } = await useAsyncData<IBordadoFile[]>(
    'bordados-catalogo-file-list', 
    async () => {
        // Chamada do método para leitura de arquivos do sistema
        return BordadoService.getBordadoFiles();
    },
    {
        default: () => [], 
        immediate: true,
    }
);
</script>

<style scoped>
/* Estilos adaptados para a experiência do usuário (E-commerce) */

/* Layout Principal */
.bordados-container {
    display: flex;
    flex-direction: column;
    gap: 30px;
    margin-top: 25px;
}

/* Sidebar (Filtros) */
.sidebar {
    width: 100%;
}

.search-box {
    display: flex;
    gap: 10px;
    margin-top: 15px;
    margin-bottom: 20px;
}

.search-input {
    flex-grow: 1;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 6px;
}

.filters-group h4 {
    font-size: 1rem;
    color: #333;
    margin-bottom: 10px;
}

.checkbox-group {
    margin-bottom: 5px;
    font-size: 0.95rem;
}

/* Área de Resultados */
.results-area {
    width: 100%;
}

/* Grid de Bordados */
.bordados-grid-catalogo {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); /* Reduzido levemente para encaixar mais em telas pequenas */
    gap: 20px;
    margin-top: 10px;
}

.bordado-card {
    border-radius: 8px;
    overflow: hidden;
    transition: transform 0.2s, box-shadow 0.2s;
}

.bordado-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.bordado-preview-placeholder {
    position: relative;
    height: 180px; /* Maior destaque visual */
    background-color: #f5f5f5;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.8rem;
    color: var(--color-primary-light, #996699);
    border-bottom: 1px solid #eee;
}

.btn-favorite {
    position: absolute;
    top: 10px;
    right: 10px;
    background: none;
    border: none;
    font-size: 1.5rem;
    color: #ccc;
    cursor: pointer;
    transition: color 0.2s;
}

.btn-favorite:hover {
    color: #ff0000;
}

.bordado-info {
    padding: 15px;
    display: flex;
    flex-direction: column;
}

.bordado-info h3 {
    font-size: 1.2rem;
    margin-bottom: 8px;
    color: #333;
}

.bordado-meta {
    font-size: 0.85rem;
    color: #777;
    margin-bottom: 10px;
}

.bordado-price {
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--color-secondary, #007bff);
    margin: 5px 0 15px 0;
}

.btn-action {
    width: 100%;
    margin-top: 5px;
}

/* Responsividade para Desktop */
@media (min-width: 900px) {
    .bordados-container {
        flex-direction: row; 
    }
    .sidebar {
        width: 280px; 
        flex-shrink: 0;
    }
}
</style>