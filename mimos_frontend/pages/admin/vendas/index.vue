// /mimos_frontend/pages/admin/vendas/index.vue - V1.0 - Listagem e Status de Pedidos de Venda
<template>
    <NuxtLayout name="admin-layout">
        <header class="page-header">
            <h1>Gestão de Pedidos de Venda</h1>
            <BaseButton :to="`/admin/vendas/novo`" primary>
                + Iniciar Novo Pedido
            </BaseButton>
        </header>

        <BaseLoading v-if="loading" text="Carregando Histórico de Pedidos..." />
        <BaseError v-else-if="error" :message="error" />

        <BaseCard v-else class="pedidos-card">
            <h2 class="sub-header">Pedidos Recentes ({{ pedidos.length }})</h2>
            
            <p v-if="pedidos.length === 0" class="empty-message">
                Nenhum pedido de venda registrado. Clique em "Iniciar Novo Pedido" para começar.
            </p>

            <table v-else class="data-table">
                <thead>
                    <tr>
                        <th>ID Pedido</th>
                        <th>Cliente/Descrição</th>
                        <th class="text-right">Data/Hora</th>
                        <th class="text-right">Valor Total</th>
                        <th class="text-center">Status</th>
                        <th class="text-center">Ações</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="pedido in pedidos" :key="pedido.id">
                        <td>#{{ pedido.id }}</td>
                        <td>{{ pedido.cliente || 'Pedido Padrão' }} - {{ pedido.descricao.substring(0, 40) + '...' }}</td>
                        <td class="text-right">{{ formatDate(pedido.data_criacao) }}</td>
                        <td class="text-right valor-total">{{ formatCurrency(pedido.valor_total) }}</td>
                        <td class="text-center">
                            <span :class="['status-tag', `status-${pedido.status.toLowerCase().replace(' ', '-')}`]">
                                {{ pedido.status }}
                            </span>
                        </td>
                        <td class="text-center">
                            <NuxtLink :to="`/admin/vendas/${pedido.id}`">
                                <BaseButton small secondary>Detalhes</BaseButton>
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
import { VendaService } from '~/services/VendaService'; // Novo Service para Vendas
import type { IPedidoVenda } from '~/src/interfaces/Venda'; // Nova Interface

// Hooks e Composable
const { formatCurrency, formatDate } = useFormat(); // Presume-se que useFormat também tenha formatDate

definePageMeta({
    layout: false 
});

// ----------------------------------------------------
// Estado
// ----------------------------------------------------
const loading = ref(true);
const error = ref<string | null>(null);
const pedidos = ref<IPedidoVenda[]>([]);

// Dados de Exemplo (Para garantir que a tabela renderize enquanto o Service é implementado)
const examplePedidos: IPedidoVenda[] = [
    { id: 1, cliente: 'Ana Paula', descricao: 'Naninha Urso G - Braço com Luva e Bordado Personalizado', data_criacao: new Date().toISOString(), valor_total: 125.50, status: 'Pendente' },
    { id: 2, cliente: 'Loja Kids', descricao: '20x Boneca Clara P - Perna Simples', data_criacao: new Date(Date.now() - 86400000).toISOString(), valor_total: 2500.00, status: 'Finalizado' },
    { id: 3, cliente: 'Pedro Souza', descricao: 'Manta de Bebê com 3 Bordados', data_criacao: new Date(Date.now() - 86400000 * 3).toISOString(), valor_total: 95.00, status: 'Em Produção' },
];

// ----------------------------------------------------
// Funções de Fetch
// ----------------------------------------------------

async function fetchPedidos() {
    loading.value = true;
    error.value = null;
    try {
        // Mockup temporário, substituir pelo fetch real:
        // pedidos.value = await VendaService.getPedidos();
        pedidos.value = examplePedidos; 
        
    } catch (e) {
        error.value = (e as Error).message;
    } finally {
        loading.value = false;
    }
}

// ----------------------------------------------------
// Montagem
// ----------------------------------------------------
onMounted(fetchPedidos);
</script>

<style scoped>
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
    margin-bottom: 15px;
}
.pedidos-card {
    padding: 20px;
}
.data-table {
    width: 100%;
    border-collapse: collapse;
}
.data-table th, .data-table td {
    border: 1px solid #eee;
    padding: 12px 10px;
    text-align: left;
}
.data-table th {
    background-color: #f7f7f7;
    font-weight: 700;
}
.text-right {
    text-align: right;
}
.text-center {
    text-align: center;
}
.valor-total {
    font-weight: 700;
    color: #008000; /* Verde para total */
}
.empty-message {
    padding: 20px;
    background-color: #f0f0f0;
    text-align: center;
    border-radius: 4px;
    color: #666;
}

/* Estilos para Tags de Status */
.status-tag {
    display: inline-block;
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 0.8em;
    font-weight: 600;
    color: white;
}
.status-pendente {
    background-color: #ff9800; /* Laranja */
}
.status-em-produção {
    background-color: #2196f3; /* Azul */
}
.status-finalizado {
    background-color: #4caf50; /* Verde */
}
.status-cancelado {
    background-color: #f44336; /* Vermelho */
}
/* Adicione mais status conforme necessário */
</style>