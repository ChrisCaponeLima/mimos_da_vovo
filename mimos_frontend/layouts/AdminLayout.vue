// /mimos_frontend/layouts/AdminLayout.vue - V1.1 - Implementação do toggle de menu para responsividade
<template>
    <div>
        <!-- Passa o estado de abertura do menu e o método para alternar -->
        <AdminLayoutHeader @toggle-menu="isSidebarOpen = !isSidebarOpen" />
        
        <div class="content-wrapper">
            <!-- Sidebar: Renderizada condicionalmente ou com transição (aqui, usaremos classe) -->
            <AdminSidebar :class="{ 'menu-closed': !isSidebarOpen }" />
            
            <main class="main-content">
                <slot />
            </main>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

// Estado reativo para controlar a abertura/fechamento do menu
const isSidebarOpen = ref(true); // Começa aberto no desktop

// Usamos uma media query no CSS para controlar o comportamento (aberto/fechado)
// com base no tamanho da tela, garantindo que em telas grandes ele fique sempre aberto.

</script>

<style scoped>
.content-wrapper {
    display: flex;
    /* Evita que o Side Menu empurre o layout para o lado, mantendo a rolagem apenas vertical */
    overflow-x: hidden; 
}
.main-content {
    flex-grow: 1;
    padding: 20px 30px;
    background-color: #f7f7f7;
    /* Garante que o conteúdo principal ocupe 100% da largura restante, sem overflow */
    min-width: 0; 
}

/* ----------------------------------------------------------------- */
/* COMPORTAMENTO RESPONSIVO DO MENU (Sidebar)                        */
/* ----------------------------------------------------------------- */

/* Padrão Mobile (menos de 992px) */
@media (max-width: 991px) {
    /* 1. Quando FECHADO (padrão no mobile), o menu é movido para fora da tela */
    .content-wrapper > :deep(.sidebar) {
        /* Posição absoluta para tirar do fluxo e evitar que empurre o content-wrapper */
        position: absolute; 
        left: 0;
        top: 60px; /* Ajuste se o Header for fixo/alto */
        z-index: 1000;
        transform: translateX(-100%); /* Move 100% para fora da tela */
        transition: transform 0.3s ease-out;
        box-shadow: 5px 0 10px rgba(0, 0, 0, 0.2);
    }
    
    /* 2. Quando ABERTO, ele volta para a posição 0 */
    .content-wrapper > :deep(.sidebar):not(.menu-closed) {
        transform: translateX(0);
    }

    /* 3. A barra de conteúdo principal ocupa 100% da largura em telas pequenas */
    .main-content {
        width: 100%;
        margin-left: 0;
    }
}

/* Padrão Desktop (acima de 992px) */
@media (min-width: 992px) {
    /* Garante que o menu esteja sempre visível no desktop */
    .content-wrapper > :deep(.sidebar) {
        position: static; /* De volta ao fluxo normal */
        transform: none; /* Sem transformação */
    }
}

</style>
