// /app.vue - V1.1 - Configuração raiz do aplicativo Nuxt com Layout Padrão Forçado
<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
// Definindo metadados de nível de aplicação
useHead({
  htmlAttrs: {
    lang: 'pt-BR'
  }
})
</script>