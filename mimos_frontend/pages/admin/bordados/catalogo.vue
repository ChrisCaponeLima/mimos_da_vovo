// /mimos_frontend/pages/admin/bordados/catalogo.vue - V1.0 - Catálogo de Arquivos de Bordado (Estilo E-commerce)
<template>
    <NuxtLayout name="admin-layout">
        <h1>Catálogo de Arquivos de Bordado (Sistema de Arquivos)</h1>

        <div class="bordados-container">
            <div class="sidebar">
                <BaseCard title="Classificação e Filtros">
                    <p>Aqui entrarão os filtros e a classificação.</p>
                    <p>Total de Arquivos: {{ bordados?.length || 0 }}</p>
                    
                    <div class="search-box">
                        <input type="text" placeholder="Buscar por nome..." class="search-input">
                        <BaseButton class="btn-search" small>Buscar</BaseButton>
                    </div>
                </BaseCard>
            </div>

            <div class="results-area">
                
                <p v-if="pending" class="loading-message">Carregando arquivos de bordado...</p>
                <p v-else-if="error" class="error-message">
                    Erro ao carregar lista: {{ (error as Error).message }}
                </p>
                <p v-else-if="!bordados || bordados.length === 0">Nenhum arquivo de bordado encontrado na pasta configurada.</p>
                
                <div v-else class="bordados-grid-catalogo">
                    <div v-for="bordado in bordados" :key="bordado.nome" class="bordado-card">
                        <BaseCard class="p-0">
                            
                            <div class="bordado-preview-placeholder">
                                <span>{{ bordado.extensao.toUpperCase() }}</span>
                            </div>
                            
                            <div class="bordado-info">
                                <h3>{{ bordado.nome }}</h3>
                                <p class="bordado-path">Caminho: {{ bordado.caminho_relativo }}</p>
                                
                                <div class="bordado-meta">
                                    <span>Tamanho: {{ formatBytes(bordado.tamanho_bytes) }}</span>
                                </div>

                                <BaseButton class="btn-action view" small>Visualizar Detalhes</BaseButton>
                            </div>
                        </BaseCard>
                    </div>
                </div>
            </div>
        </div>
    </NuxtLayout>
</template>

<script setup lang="ts">
import { BordadoService } from '~/services/BordadoService';
import type { IBordadoFile } from '~/src/interfaces/BordadoFile'; 

definePageMeta({
    layout: false 
});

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
    'bordados-catalogo-file-list', // Chave única para o catálogo de arquivos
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
/* Layout Principal (Mobile: Colunas Empilhadas) */
.bordados-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-top: 20px;
}

/* Sidebar (Filtros) */
.sidebar {
    width: 100%;
}

/* Area de Resultados */
.results-area {
    width: 100%;
}

/* Grid de Bordados (Estilo E-commerce) */
.bordados-grid-catalogo {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); /* 280px de largura mínima */
    gap: 20px;
    margin-top: 20px;
}

.bordado-card {
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.bordado-preview-placeholder {
    height: 150px;
    background-color: #f0f0f0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    color: #888;
}

.bordado-info {
    padding: 15px;
}

.bordado-info h3 {
    font-size: 1.1rem;
    margin-bottom: 5px;
    color: var(--color-primary, #660066);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.bordado-path {
    font-size: 0.8rem;
    color: #999;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.bordado-meta {
    margin-top: 10px;
    font-size: 0.9rem;
    color: #555;
}

.btn-action.view {
    width: 100%;
    margin-top: 15px;
    /* Usando a cor primária padrão */
    background-color: var(--color-primary, #660066); 
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 0.2s;
}

.btn-action.view:hover {
    background-color: #4c004c;
}

.error-message { color: #cc0000; font-weight: bold; }
.loading-message { color: #007bff; }

.search-box {
    display: flex;
    gap: 10px;
    margin-top: 15px;
}

.search-input {
    flex-grow: 1;
    padding: 8px;
    border: 1px solid #ccc;
    border-radius: 4px;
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