// /mimos_frontend/components/base/BaseError.vue - V1.0 - Exibição de Erros Fatais

<template>
    <div class="base-error-container">
        <BaseCard>
            <h3 class="error-title">⚠️ Erro Inesperado</h3>
            <p class="error-message">
                Não foi possível carregar o conteúdo solicitado.
            </p>
            <div v-if="message" class="error-detail">
                Detalhe: {{ message }}
            </div>
            <BaseButton @click="handleReload" danger>
                Recarregar Página
            </BaseButton>
        </BaseCard>
    </div>
</template>

<script setup lang="ts">
// Propriedades simples e seguras
defineProps<{
    message?: string;
}>();

/**
 * Força o recarregamento da página, limpando qualquer estado de erro temporário.
 */
function handleReload() {
    window.location.reload(); 
}
</script>

<style scoped>
.base-error-container {
    padding: 40px;
    text-align: center;
}
/* Estilo BaseCard customizado para erro */
.base-card {
    max-width: 500px;
    margin: 0 auto;
    border: 2px solid #ff0000; /* Borda vermelha para destaque de erro */
}
.error-title {
    color: #cc0000;
    font-size: 1.5em;
    margin-top: 0;
}
.error-message {
    color: #333;
    font-size: 1.1em;
    margin-bottom: 20px;
}
.error-detail {
    background-color: #ffeaea;
    border-left: 5px solid #ff0000;
    padding: 10px;
    margin-bottom: 20px;
    text-align: left;
    white-space: pre-wrap;
    font-size: 0.9em;
}
</style>