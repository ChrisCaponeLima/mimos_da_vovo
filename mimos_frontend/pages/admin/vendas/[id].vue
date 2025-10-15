// /mimos_frontend/pages/admin/vendas/[id].vue - V1.0 - Detalhe e Rastreamento de Pedido de Produção
<template>
    <NuxtLayout name="admin-layout">
        <BaseLoading v-if="loading" text="Carregando detalhes do Pedido de Produção..." />
        <BaseError v-else-if="error" :message="error" />

        <div v-else class="pedido-detail-container">
            <header class="page-header">
                <h1>Pedido de Produção #{{ pedido.id }}</h1>
                <div class="header-actions">
                    <BaseButton secondary @click="handlePrintCorte">
                        <i class="fas fa-print"></i> Imprimir Lista de Corte
                    </BaseButton>
                    <BaseButton primary class="ml-2" @click="handleUpdateStatus">
                        <i class="fas fa-exchange-alt"></i> Mudar Status ({{ pedido.status }})
                    </BaseButton>
                </div>
            </header>

            <div class="metadata-grid">
                <BaseCard class="metadata-card">
                    <div class="metadata-row">
                        <strong>Status Atual:</strong>
                        <span :class="['status-tag', `status-${pedido.status.toLowerCase().replace(' ', '-')}`]">
                            {{ pedido.status }}
                        </span>
                    </div>
                    <div class="metadata-row">
                        <strong>Referência/Cliente:</strong>
                        <span>{{ pedido.referencia || 'N/A' }}</span>
                    </div>
                    <div class="metadata-row">
                        <strong>Data da Ordem:</strong>
                        <span>{{ formatDate(pedido.data_criacao) }}</span>
                    </div>
                </BaseCard>
                <BaseCard class="metadata-card">
                    <div class="metadata-row financial-data">
                        <strong>Custo de Produção Total:</strong>
                        <span class="custo-total">{{ formatCurrency(pedido.custo_total) }}</span>
                    </div>
                    <div class="metadata-row financial-data">
                        <strong>Preço de Venda Sugerido:</strong>
                        <span class="preco-sugerido">{{ formatCurrency(pedido.preco_sugerido_total) }}</span>
                    </div>
                    <div class="metadata-row financial-data">
                        <strong>Lucro Bruto Previsto:</strong>
                        <span :class="['lucro-previsto', {'lucro-negativo': pedido.lucro_previsto <= 0}]">
                            {{ formatCurrency(pedido.lucro_previsto) }}
                        </span>
                    </div>
                </BaseCard>
            </div>

            <BaseCard class="itens-card mt-4">
                <h2>Itens Customizados ({{ pedido.itens.length }})</h2>
                <div class="item-list">
                    <div v-for="item in pedido.itens" :key="item.id" class="item-detail">
                        <div class="item-info">
                            <h3>{{ item.produtoNome }} ({{ item.tamanho }}) x{{ item.quantidade }}</h3>
                            <p class="customizacao-info">
                                <strong>Customização:</strong> 
                                <span v-for="(nome, parte) in item.customizacaoDesc" :key="parte" class="tag-variacao">
                                    {{ parte }}: {{ nome }}
                                </span>
                            </p>
                            <p class="observacoes">Obs: {{ item.observacoesItem || 'Sem observações.' }}</p>
                        </div>
                        <div class="item-custo">
                            <span>Custo Unitário: {{ formatCurrency(item.custo_unitario) }}</span>
                            <span class="custo-total-item">Subtotal Custo: {{ formatCurrency(item.custo_unitario * item.quantidade) }}</span>
                        </div>
                    </div>
                </div>
            </BaseCard>

            <BaseCard class="observacoes-card mt-4">
                <h2>Observações Gerais da Ordem</h2>
                <p>{{ pedido.observacoes || 'Nenhuma observação geral registrada.' }}</p>
            </BaseCard>
        </div>
    </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { VendaService } from '~/services/VendaService'; 
import type { IPedidoVendaDetalhe } from '~/src/interfaces/Venda'; // Nova Interface Detalhada

// Hooks e Composable
const route = useRoute();
const { formatCurrency, formatDate } = useFormat(); 

definePageMeta({
    layout: false 
});

// ----------------------------------------------------
// Estado
// ----------------------------------------------------
const loading = ref(true);
const error = ref<string | null>(null);
const pedido = ref<IPedidoVendaDetalhe | null>(null);

// Dados de Mockup (Simulação do retorno da API)
const mockPedidoDetalhe: IPedidoVendaDetalhe = {
    id: Number(route.params.id) || 42,
    referencia: 'Pedido #42 - Cliente Silva',
    data_criacao: new Date().toISOString(),
    status: 'Em Produção',
    custo_total: 165.45,
    preco_sugerido_total: 284.90,
    lucro_previsto: 119.45,
    observacoes: 'Prioridade alta. Entregar até sexta-feira. Usar linha de bordado importada.',
    itens: [
        {
            id: 1,
            produtoNome: 'Naninha Urso',
            tamanho: 'M',
            quantidade: 2,
            customizacaoDesc: { 'Cabeça': 'Cabeça Urso Padrão', 'Braço': 'Braço com Luva', 'Perna': 'Perna Simples' },
            custo_unitario: 55.30,
            observacoesItem: 'Bordado com nome "Leo" em azul.',
        },
        {
            id: 2,
            produtoNome: 'Boneca Clara',
            tamanho: 'P',
            quantidade: 1,
            customizacaoDesc: { 'Corpo': 'Corpo Padrão', 'Cabelo': 'Cabelo Cacheado Loiro' },
            custo_unitario: 54.85,
            observacoesItem: null,
        },
    ]
};

// ----------------------------------------------------
// Funções de Ação e Fetch
// ----------------------------------------------------

async function fetchPedidoDetalhe() {
    loading.value = true;
    error.value = null;
    try {
        // Implementação real buscaria: await VendaService.getPedidoDetalhe(pedidoId);
        
        // Simulação:
        await new Promise(resolve => setTimeout(resolve, 500)); 
        pedido.value = mockPedidoDetalhe; 
    } catch (e) {
        error.value = `Erro ao carregar o detalhe do pedido: ${(e as Error).message}`;
    } finally {
        loading.value = false;
    }
}

function handlePrintCorte() {
    alert(`Simulação: Gerando PDF/HTML da Lista de Corte para o Pedido #${pedido.value!.id}.`);
    // Lógica real: Chamada para o backend gerar o PDF
    // VendaService.gerarListaDeCorte(pedido.value!.id);
}

function handleUpdateStatus() {
    // Lógica real: Abrir um modal para selecionar o novo status
    const novoStatus = prompt(`Mudar status do pedido #${pedido.value!.id} (Status atual: ${pedido.value!.status}) para:`, pedido.value!.status);
    if (novoStatus && pedido.value) {
        // VendaService.updateStatus(pedido.value!.id, novoStatus);
        alert(`Status do Pedido #${pedido.value!.id} atualizado para: ${novoStatus} (Simulação)`);
        pedido.value.status = novoStatus;
    }
}

// ----------------------------------------------------
// Montagem
// ----------------------------------------------------
onMounted(fetchPedidoDetalhe);
</script>

<style scoped>
.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 25px;
    border-bottom: 2px solid #ccc;
    padding-bottom: 10px;
}
.header-actions {
    display: flex;
    gap: 10px;
}
.metadata-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
}
.metadata-card {
    padding: 15px 20px;
    background-color: #f7f7f7;
    border-left: 5px solid #993399;
}
.metadata-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
}
.metadata-row strong {
    font-weight: 600;
}
.financial-data strong {
    font-size: 1.1em;
}
.custo-total {
    color: #d9534f; /* Vermelho para Custo */
    font-weight: 700;
}
.preco-sugerido {
    color: #008000; /* Verde para Preço */
    font-weight: 700;
}
.lucro-previsto {
    font-weight: 700;
}
.lucro-negativo {
    color: red;
}
.status-tag {
    padding: 4px 10px;
    border-radius: 15px;
    font-weight: 700;
    color: white;
}
.status-pendente { background-color: #ff9800; }
.status-em-produção { background-color: #2196f3; }
.status-finalizado { background-color: #4caf50; }
.status-cancelado { background-color: #f44336; }

/* Detalhes dos Itens */
.itens-card, .observacoes-card {
    padding: 20px;
}
.itens-card h2, .observacoes-card h2 {
    color: #333;
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
    margin-top: 0;
    margin-bottom: 20px;
}
.item-list {
    display: flex;
    flex-direction: column;
    gap: 15px;
}
.item-detail {
    display: flex;
    justify-content: space-between;
    border: 1px solid #eee;
    padding: 15px;
    border-radius: 4px;
}
.item-info {
    flex-basis: 70%;
}
.item-info h3 {
    margin-top: 0;
    font-size: 1.2em;
    color: #333;
}
.customizacao-info {
    font-size: 0.9em;
    color: #666;
    margin: 5px 0;
}
.tag-variacao {
    display: inline-block;
    background-color: #e9e9e9;
    padding: 2px 6px;
    margin-right: 5px;
    border-radius: 3px;
    font-size: 0.8em;
}
.observacoes {
    font-style: italic;
    font-size: 0.85em;
    color: #999;
}
.item-custo {
    flex-basis: 25%;
    display: flex;
    flex-direction: column;
    text-align: right;
    border-left: 1px solid #eee;
    padding-left: 15px;
}
.item-custo span {
    margin-bottom: 5px;
}
.custo-total-item {
    font-weight: 700;
    font-size: 1.1em;
    color: #d9534f;
}
</style>