// /layouts/default.vue - V1.0 - Criação do layout padrão
<template>
  <div id="app-layout">
    <header>
        <nav class="main-nav">
            <h1 class="logo">Ateliê Mimos da Vovó</h1>
            <ul class="nav-links">
                <li><NuxtLink to="/" class="nav-item">Início</NuxtLink></li>
                <li><NuxtLink to="/insumos" class="nav-item">Insumos</NuxtLink></li>
                <li><NuxtLink to="/produtos" class="nav-item">Produtos</NuxtLink></li>
            </ul>
        </nav>
    </header>

    <main class="app-main-content">
      <slot />
    </main>

    <footer class="app-footer">
        <p>&copy; {{ new Date().getFullYear() }} Ateliê Mimos da Vovó. Todos os direitos reservados.</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
// Nuxt 3 Best Practice: Não há lógica de servidor/API aqui.
</script>

<style scoped>
/* Estilos específicos do layout */
#app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh; 
}

/* Estilização básica do header/nav */
header {
    background-color: #f0f0f0;
    border-bottom: 2px solid #993399; /* Cor principal */
    padding: 10px 20px;
}

.main-nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    max-width: 1200px;
    margin: 0 auto;
}

.logo {
    color: #660066;
    font-size: 1.5rem;
    margin: 0;
}

.nav-links {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    gap: 20px;
}

.nav-item {
    text-decoration: none;
    color: #333;
    font-weight: 500;
    transition: color 0.2s;
}

.nav-item:hover {
    color: #993399;
}

/* Estilo do conteúdo principal */
.app-main-content {
  flex-grow: 1; 
  padding: 40px 20px; 
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

/* Estilo do rodapé */
.app-footer {
    padding: 15px 20px;
    background-color: #ddd;
    text-align: center;
    font-size: 0.9rem;
    color: #666;
    margin-top: auto; /* Garante que fique sempre no final */
}
</style>