// /mimos_frontend/components/base/BaseCard.vue - V1.0 - Card container para módulos
<template>
    <div class="base-card">
        <slot />
    </div>
</template>

<style scoped>
.base-card {
    background-color: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    margin: 20px 0;
}
</style>