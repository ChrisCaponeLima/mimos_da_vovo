// /mimos_frontend/components/base/BaseLoading.vue - V1.0 - Indicador de Carregamento Global

<template>
    <div class="base-loading-overlay">
        <div class="base-loading-content">
            <div class="spinner"></div> 
            <p class="loading-text">{{ text }}</p>
        </div>
    </div>
</template>

<script setup lang="ts">
// Não há necessidade de imports de vue, apenas de props.
defineProps<{
    // Texto a ser exibido junto ao spinner
    text?: string;
}>();
</script>

<style scoped>
.base-loading-overlay {
    /* Centraliza na tela */
    position: fixed; 
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(255, 255, 255, 0.9);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000; /* Garante que fique acima de outros elementos */
}

.base-loading-content {
    text-align: center;
    padding: 30px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.loading-text {
    margin-top: 15px;
    font-size: 1.1em;
    color: #993399; /* Cor principal da aplicação */
    font-weight: 600;
}

/* Spinner CSS puro */
.spinner {
    border: 4px solid #f3f3f3; /* Light grey */
    border-top: 4px solid #993399; /* Roxo principal */
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
    margin: 0 auto;
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}
</style>