// /mimos_frontend/components/admin/AdminSidebar.vue - V1.2 - Adição do link Bordados
<template>
    <aside class="sidebar">
        <nav>
            <ul>
                <li v-for="link in navLinks" :key="link.path" :class="{ active: $route.path.startsWith(link.path) && link.path !== '/admin' }">
                    <NuxtLink :to="link.path">{{ link.name }}</NuxtLink>
                </li>
            </ul>
        </nav>
    </aside>
</template>

<script setup lang="ts">
// Definição dos links do menu
const navLinks = [
    { name: 'Dashboard', path: '/admin' },
    { name: 'Produtos (Visão Geral)', path: '/admin/produtos' },
    { name: 'Materiais (Insumos)', path: '/admin/insumos' },
    { name: 'Processos e M.O.', path: '/admin/processos' },
    { name: 'Bordados Fixos', path: '/admin/bordados' }, // NOVO LINK ADICIONADO
    { name: 'Cadastros Base', path: '/admin/produtos/cadastros' }, 
    { name: 'Config. Financeira', path: '/admin/configuracoes/financeiro' }, 
    { name: 'Config. Pastas', path: '/admin/configuracao' }, 
    { name: 'Relatórios', path: '/admin/relatorios' }, 
];
</script>

<style scoped>
/* A regra 'active' foi ajustada para usar 'startsWith' e acomodar sub-rotas como '/admin/produtos/[id]' */
.sidebar {
    width: 200px;
    background-color: #f0f0f0;
    padding: 20px 0;
    height: 100vh;
    box-shadow: 2px 0 5px rgba(0, 0, 0, 0.05);
}
ul {
    list-style: none;
    padding: 0;
}
li {
    margin-bottom: 5px;
}
a {
    display: block;
    padding: 10px 20px;
    text-decoration: none;
    color: #333;
    font-weight: 500;
    transition: background-color 0.2s;
}
a:hover {
    background-color: #ddd;
}
/* A regra 'active' foi ligeiramente modificada no template para funcionar melhor com sub-rotas */
.active a {
    background-color: #993399;
    color: white;
    font-weight: bold;
}
</style>