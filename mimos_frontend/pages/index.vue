// /pages/index.vue - V1.5 - Implementação de responsividade (Mobile First)
<template>
<div class="welcome-container">
 <h1 class="main-title">Seja Bem-vindo(a) ao Ateliê!</h1>
 <p class="subtitle">Gerenciamento eficiente de estoque e finanças para o Ateliê Mimos da Vovó.</p>
 
 <section class="quick-links">
  <h2>Acesso Rápido</h2>
  <div class="links-grid">
   <NuxtLink to="/admin/insumos" class="link-card">
    <div class="icon-placeholder">📦</div>
    <h3>Gerenciar Insumos</h3>
    <p>Estoque de materiais, cadastro e custos unitários.</p>
   </NuxtLink>
   
   <NuxtLink to="/admin/produtos" class="link-card">
    <div class="icon-placeholder">🧵</div>
    <h3>Gerenciar Produtos</h3>
    <p>Receitas, precificação, cálculo de lucros e vendas.</p>
   </NuxtLink>
   
   <NuxtLink to="/admin/financeiro" class="link-card coming-soon">
    <div class="icon-placeholder">💰</div>
    <h3>Controle Financeiro</h3>
    <p>Fluxo de caixa, despesas e relatórios.</p>
   </NuxtLink>
  </div>
 </section>

  <div class="footer-logo-container">
  <img src="/logo_mdv_oval.png" alt="Mimos da Vovó Logo" class="footer-logo">
 </div>
</div>
</template>

<script setup lang="ts">
// Nuxt 3 Best Practice: Definindo metadados da página usando o composable nativo useHead
useHead({
title: 'Início - Mimos da Vovó',
meta: [
 { name: 'description', content: 'Página inicial do sistema de gerenciamento do Ateliê.' }
]
})
</script>

<style scoped>
/* Estilos específicos para a página inicial */
.welcome-container {
 text-align: center;
  /* Adiciona padding horizontal para evitar que o conteúdo toque as bordas em telas pequenas */
  padding: 0 15px; 
}

.main-title {
 font-size: 2.5rem;
 margin-bottom: 10px;
 color: var(--color-primary, #660066);
}

.subtitle {
 font-size: 1.2rem;
 color: #555;
 margin-bottom: 50px;
}

.quick-links {
 margin-top: 40px;
}

/* 🔄 AJUSTE DE RESPONSIVIDADE (Mobile First) */
.links-grid {
 display: flex;
 flex-wrap: wrap; /* Permite que os cartões se empilhem */
 justify-content: center;
 gap: 20px; /* Ajuste o gap para mobile */
 margin-top: 20px;
 margin-bottom: 60px; /* Adiciona espaço antes do logo do rodapé */
}

.link-card {
 display: block;
 padding: 30px;
 border: 1px solid #ddd;
 border-radius: 12px;
 text-decoration: none;
 color: inherit;
 transition: transform 0.3s, box-shadow 0.3s;
  
  /* MOBILE: Ocupa a largura total para melhor toque */
  width: 100%;
  max-width: 400px; 
  
 text-align: left;
 background-color: white;
}

.link-card:hover {
 transform: translateY(-8px);
 box-shadow: 0 10px 25px rgba(153, 51, 153, 0.3);
}

.link-card h3 {
 margin-top: 10px;
 color: #993399; 
 font-size: 1.4rem;
}

.icon-placeholder {
 font-size: 2.5rem;
 line-height: 1;
 margin-bottom: 10px;
}

.coming-soon {
 opacity: 0.7;
 cursor: not-allowed;
 border-style: dashed;
}

.coming-soon:hover {
 transform: none;
 box-shadow: none;
}

/* MEDIA QUERY: Tablet (Min-width 768px) - 2 colunas */
@media (min-width: 768px) {
  .links-grid {
    gap: 30px;
  }
  .link-card {
    /* Largura para 2 colunas */
    width: calc(50% - 15px); 
    max-width: 350px; 
  }
}

/* MEDIA QUERY: Desktop (Min-width 1024px) - 3 colunas */
@media (min-width: 1024px) {
  .link-card {
    /* Retorna à largura original de desktop (preservando o layout da V1.4) */
    width: 280px;
    max-width: 280px;
  }
}

/* Estilos para o novo logo de rodapé */
.footer-logo-container {
 margin-top: 50px;
 padding: 20px;
 /* Adicione um fundo se necessário para destacar o logo oval */
}

.footer-logo {
 max-width: 250px; /* Ajuste o tamanho conforme necessário */
 height: auto;
 opacity: 0.8; /* Suaviza um pouco o logo */
}
</style>