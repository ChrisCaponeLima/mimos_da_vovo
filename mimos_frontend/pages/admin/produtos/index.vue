// /mimos_frontend/pages/admin/produtos/index.vue - V1.1 - Uso do useFormat Composable
<template>
    <NuxtLayout name="admin-layout">
        <header class="page-header">
            <h1>Visão Geral de Produtos e Preços</h1>
            <BaseButton :to="`/admin/produtos/cadastros`">
                + Gerenciar Cadastros
            </BaseButton>
        </header>

        <BaseCard class="table-card">
            <h2 class="sub-header">Relatório de Custo e Preço de Venda Sugerido</h2>

            <p v-if="loading" class="loading-message">
                <i class="fas fa-spinner fa-spin"></i> Calculando custos de todos os produtos...
            </p>
            <p v-else-if="error" class="error-message">Erro ao carregar o relatório: {{ error }}</p>
            <p v-else-if="produtos.length === 0" class="empty-message">
                Nenhum Produto Base cadastrado. <NuxtLink to="/admin/produtos/cadastros">Crie um agora</NuxtLink> para começar a precificar.
            </p>

            <table v-else class="data-table">
                <thead>
                    <tr>
                        <th>Produto</th>
                        <th class="text-right">Custo Base</th>
                        <th class="text-right">Lucro Previsto</th>
                        <th class="text-right">Preço Sugerido</th>
                        <th class="text-center">Detalhes</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="produto in produtos" :key="produto.id">
                        <td>{{ produto.nome }}</td>
                        <td class="text-right">
                            <span v-if="!produto.tem_receita" class="warning-text">SEM RECEITA</span>
                            <span v-else>{{ formatCurrency(produto.custo_total) }}</span>
                        </td>
                        <td class="text-right">
                            <span :class="{'lucro-negativo': produto.lucro_previsto <= 0}">
                                {{ formatCurrency(produto.lucro_previsto) }}
                            </span>
                        </td>
                        <td class="text-right preco-sugerido-cel">{{ formatCurrency(produto.preco_venda_sugerido) }}</td>
                        <td class="text-center">
                            <NuxtLink :to="`/admin/produtos/${produto.id}`">
                                <BaseButton small>Ver Custo</BaseButton>
                            </NuxtLink>
                        </td>
                    </tr>
                </tbody>
            </table>
        </BaseCard>

    </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ProdutoService } from '~/services/ProdutoService';
import type { IProdutoRelatorio } from '~/src/interfaces/Produto';

// Adição do Composable (Hook)
const { formatCurrency } = useFormat();

definePageMeta({
    layout: false 
});

const produtos = ref<IProdutoRelatorio[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

async function fetchRelatorio() {
    loading.value = true;
    error.value = null;
    try {
        produtos.value = await ProdutoService.getRelatorioProdutosPrecos();
    } catch (e) {
        error.value = (e as Error).message;
    } finally {
        loading.value = false;
    }
}

onMounted(fetchRelatorio);
</script>

<style scoped>
/* ... (Estilos mantidos inalterados) ... */
.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    border-bottom: 2px solid #ccc;
    padding-bottom: 10px;
}
.sub-header {
    margin-top: 0;
    margin-bottom: 20px;
}
.table-card {
    padding: 20px;
}
.data-table {
    width: 100%;
    border-collapse: collapse;
}
.data-table th, .data-table td {
    border: 1px solid #eee;
    padding: 10px;
    text-align: left;
}
.data-table th {
    background-color: #f7f7f7;
}
.text-right {
    text-align: right;
    font-weight: 600;
}
.text-center {
    text-align: center;
}
.preco-sugerido-cel {
    color: #008000; /* Verde */
    font-weight: 700;
}
.warning-text {
    color: orange;
    font-weight: 400;
    font-size: 0.9em;
}
.lucro-negativo {
    color: red;
}
.loading-message {
    font-style: italic;
    color: #666;
}
.error-message {
    color: red;
}
.empty-message {
    padding: 20px;
    background-color: #fff3e0;
    border: 1px solid #ff9800;
    border-radius: 4px;
}
</style>