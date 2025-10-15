// /mimos_frontend/components/base/BaseButton.vue - V1.0 - Botão base para ações
<template>
  <button :class="['base-button', variant]" :disabled="disabled">
    <slot />
  </button>
</template>

<script setup lang="ts">
// Define as propriedades do componente
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}>(), {
  variant: 'primary',
  disabled: false,
});
</script>

<style scoped>
.base-button {
    cursor: pointer;
    font-weight: bold;
    border: none;
    transition: background-color 0.3s, opacity 0.3s;
    min-width: 120px;
}
.base-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}
.primary {
    background-color: #993399; /* Cor principal */
    color: white;
}
.primary:hover:not(:disabled) {
    background-color: #660066;
}
</style>