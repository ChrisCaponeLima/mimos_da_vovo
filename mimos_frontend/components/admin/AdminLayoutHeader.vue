// /mimos_frontend/components/admin/AdminLayoutHeader.vue - V1.2 - Adição do botão de menu responsivo
<template>
  <header class="admin-header">
    <!-- ✅ Botão de Menu (só aparece em mobile) -->
    <button class="menu-toggle" @click="$emit('toggle-menu')">
        &#x2630;
    </button>

    <div class="logo-container">
      <img src="/logo_mdv_redondo.png" alt="Logo Mimos da Vovó" class="logo-img">
      <span class="logo-text">Mimos da Vovó</span>
    </div>
    <div class="user-info">Admin | Sair</div>
  </header>
</template>

<script setup lang="ts">
// Define o evento que será emitido para o Layout
defineEmits(['toggle-menu']);
</script>

<style scoped>
.admin-header {
  background-color: #660066;
  color: white;
  padding: 10px 30px; 
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.logo-container {
  display: flex;
  align-items: center; 
  font-size: 1.5em;
  font-weight: 700;
  /* Garante que o texto do logo não seja cortado pelo botão em mobile */
  margin-left: 10px; 
}

.logo-img {
  height: 40px; 
  width: 40px; 
  margin-right: 10px;
  border-radius: 50%;
  background-color: white; 
  padding: 3px;
}

.user-info {
  font-size: 0.9em;
  cursor: pointer;
}

/* ----------------------------------------------------------------- */
/* Estilo do Botão de Menu (Hambúrguer)                              */
/* ----------------------------------------------------------------- */
.menu-toggle {
    background: none;
    border: none;
    color: white;
    font-size: 1.8em;
    cursor: pointer;
    /* Por padrão, esconde o botão no desktop */
    display: none; 
}

@media (max-width: 991px) {
    .menu-toggle {
        /* Mostra o botão no mobile */
        display: block;
        margin-right: -10px; /* Para empurrar para a borda */
    }
    
    /* Altera o alinhamento no mobile para colocar o botão na esquerda */
    .admin-header {
        justify-content: flex-start;
        gap: 15px;
    }
    
    /* Move o user info para a direita para balancear */
    .user-info {
        margin-left: auto;
    }
}
</style>
