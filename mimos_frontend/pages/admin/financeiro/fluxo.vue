// /mimos_frontend/pages/admin/financeiro/fluxo.vue - V1.0 - Gestão de Fluxo de Caixa (Entradas e Saídas)
<template>
    <NuxtLayout name="admin-layout">
        <header class="page-header">
            <h1>Fluxo de Caixa</h1>
            <BaseButton @click="showForm = true" primary>
                + Registrar Nova Transação
            </BaseButton>
        </header>

        <BaseCard v-if="showForm" class="form-card mb-4">
            <h2>{{ isEditing ? 'Editar Transação' : 'Nova Transação' }}</h2>
            <form @submit.prevent="handleSaveTransacao" class="transacao-form">
                
                <div class="form-row">
                    <BaseSelect
                        label="Tipo"
                        v-model="form.tipo"
                        :options="tipoOptions"
                        required
                        class="half-width"
                    />
                    <BaseInput
                        label="Valor"
                        type="number"
                        v-model.number="form.valor"
                        step="0.01"
                        min="0.01"
                        prefix="R$"
                        required
                        class="half-width"
                    />
                </div>
                
                <BaseInput
                    label="Descrição/Referência"
                    v-model="form.descricao"
                    placeholder="Ex: Compra de Tecido XYZ, Venda Externa #123"
                    required
                />
                
                <div class="form-row">
                    <BaseInput
                        label="Data da Transação"
                        type="date"
                        v-model="form.data_transacao"
                        required
                        class="half-width"
                    />
                    <BaseSelect
                        label="Categoria"
                        v-model="form.categoria"
                        :options="categoriaOptions"
                        placeholder="Selecione a categoria"
                        required
                        class="half-width"
                    />
                </div>

                <div class="form-actions">
                    <BaseButton type="submit" :loading="isSaving" primary>
                        <i class="fas fa-save"></i> {{ isSaving ? 'Salvando...' : 'Salvar Transação' }}
                    </BaseButton>
                    <BaseButton type="button" secondary @click="clearForm">
                        Cancelar
                    </BaseButton>
                </div>
            </form>
            <BaseError v-if="saveError" :message="saveError" class="mt-2" />
        </BaseCard>

        <BaseCard class="data-card">
            <BaseLoading v-if="isLoading" text="Carregando transações..." />
            <BaseError v-else-if="fetchError" :message="fetchError" />

            <div v-else class="fluxo-content">
                <div class="fluxo-resumo">
                    <div class="resumo-item entrada">
                        <i class="fas fa-arrow-up"></i>
                        <span>Total de Entradas:</span>
                        <strong class="valor-entrada">{{ formatCurrency(totalEntradas) }}</strong>
                    </div>
                    <div class="resumo-item saida">
                        <i class="fas fa-arrow-down"></i>
                        <span>Total de Saídas:</span>
                        <strong class="valor-saida">{{ formatCurrency(totalSaidas) }}</strong>
                    </div>
                    <div :class="['resumo-item saldo', {'saldo-negativo': saldoAtual < 0}]">
                        <i class="fas fa-wallet"></i>
                        <span>Saldo Atual:</span>
                        <strong class="valor-saldo">{{ formatCurrency(saldoAtual) }}</strong>
                    </div>
                </div>

                <h2 class="table-title mt-4">Transações Registradas</h2>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Data</th>
                            <th>Descrição</th>
                            <th>Categoria</th>
                            <th>Tipo</th>
                            <th class="text-right">Valor</th>
                            <th class="text-center">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="transacao in transacoes" :key="transacao.id">
                            <td>{{ formatDate(transacao.data_transacao) }}</td>
                            <td>{{ transacao.descricao }}</td>
                            <td>{{ transacao.categoria }}</td>
                            <td>
                                <span :class="['tag', transacao.tipo.toLowerCase()]">{{ transacao.tipo }}</span>
                            </td>
                            <td :class="['text-right', { 'valor-positivo': transacao.tipo === 'Entrada', 'valor-negativo': transacao.tipo === 'Saída' }]">
                                {{ formatCurrency(transacao.valor) }}
                            </td>
                            <td class="text-center">
                                <BaseButton small secondary @click="handleEdit(transacao)">Editar</BaseButton>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <p v-if="transacoes.length === 0" class="empty-message">Nenhuma transação registrada. Comece pelo registro de compras (saídas) ou vendas (entradas).</p>
            </div>
        </BaseCard>
    </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { FinanceiroService } from '~/services/FinanceiroService'; // Novo Service de Finanças
import type { ITransacao } from '~/src/interfaces/Financeiro'; // Nova Interface

// Hooks e Composable
const { formatCurrency, formatDate } = useFormat(); 

definePageMeta({
    layout: false 
});

// ----------------------------------------------------
// Estado
// ----------------------------------------------------
const isLoading = ref(true);
const isSaving = ref(false);
const showForm = ref(false);
const isEditing = ref(false);

const fetchError = ref<string | null>(null);
const saveError = ref<string | null>(null);

const transacoes = ref<ITransacao[]>([]);

const initialForm: ITransacao = {
    id: 0,
    tipo: 'Entrada',
    valor: 0,
    descricao: '',
    data_transacao: new Date().toISOString().substring(0, 10), // Data atual no formato YYYY-MM-DD
    categoria: '',
};
const form = ref<ITransacao>({ ...initialForm });

const tipoOptions = [
    { value: 'Entrada', label: 'Entrada (Venda, Recebimento)' },
    { value: 'Saída', label: 'Saída (Compra, Despesa)' },
];

const categoriaOptions = [
    { value: 'Venda de Produto', label: 'Venda de Produto' },
    { value: 'Compra de Insumo', label: 'Compra de Insumo' },
    { value: 'Custo Fixo (Aluguel, Luz)', label: 'Custo Fixo (Aluguel, Luz)' },
    { value: 'Despesa Variável', label: 'Despesa Variável' },
    { value: 'Outros', label: 'Outros' },
];

// ----------------------------------------------------
// Computed
// ----------------------------------------------------

const totalEntradas = computed(() => {
    return transacoes.value
        .filter(t => t.tipo === 'Entrada')
        .reduce((sum, t) => sum + t.valor, 0);
});

const totalSaidas = computed(() => {
    return transacoes.value
        .filter(t => t.tipo === 'Saída')
        .reduce((sum, t) => sum + t.valor, 0);
});

const saldoAtual = computed(() => totalEntradas.value - totalSaidas.value);

// ----------------------------------------------------
// Funções de CRUD
// ----------------------------------------------------

async function fetchTransacoes() {
    isLoading.value = true;
    fetchError.value = null;
    try {
        // Implementação real: const data = await FinanceiroService.getTransacoes();
        
        // Mockup
        await new Promise(resolve => setTimeout(resolve, 500));
        const mockData: ITransacao[] = [
            { id: 1, tipo: 'Entrada', valor: 150.00, descricao: 'Venda de Naninha Urso - Pedido #12', data_transacao: '2025-10-10', categoria: 'Venda de Produto' },
            { id: 2, tipo: 'Saída', valor: 85.50, descricao: 'Compra de Linhas e Enchimento', data_transacao: '2025-10-08', categoria: 'Compra de Insumo' },
            { id: 3, tipo: 'Entrada', valor: 450.00, descricao: 'Venda via Marketplace', data_transacao: '2025-10-05', categoria: 'Venda de Produto' },
            { id: 4, tipo: 'Saída', valor: 120.00, descricao: 'Conta de Luz', data_transacao: '2025-10-01', categoria: 'Custo Fixo (Aluguel, Luz)' },
        ];
        transacoes.value = mockData.sort((a, b) => new Date(b.data_transacao).getTime() - new Date(a.data_transacao).getTime());
        
    } catch (e) {
        fetchError.value = `Não foi possível carregar o Fluxo de Caixa: ${(e as Error).message}`;
    } finally {
        isLoading.value = false;
    }
}

function handleEdit(transacao: ITransacao) {
    form.value = { ...transacao };
    isEditing.value = true;
    showForm.value = true;
}

function clearForm() {
    form.value = { ...initialForm };
    isEditing.value = false;
    showForm.value = false;
    saveError.value = null;
}

async function handleSaveTransacao() {
    isSaving.value = true;
    saveError.value = null;

    try {
        // Ação de salvar (Criação ou Edição)
        if (isEditing.value) {
            // await FinanceiroService.updateTransacao(form.value);
            alert(`Transação #${form.value.id} atualizada! (Simulação)`);
        } else {
            // const newId = await FinanceiroService.createTransacao(form.value);
            alert(`Nova Transação registrada! (Simulação)`);
        }
        
        await fetchTransacoes(); // Recarrega a lista
        clearForm();

    } catch (e) {
        saveError.value = `Erro ao salvar a transação: ${(e as Error).message}`;
    } finally {
        isSaving.value = false;
    }
}

// ----------------------------------------------------
// Montagem
// ----------------------------------------------------
onMounted(fetchTransacoes);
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

.form-card {
    padding: 20px;
    border-left: 5px solid #993399;
}
.transacao-form {
    display: flex;
    flex-direction: column;
    gap: 15px;
}
.form-row {
    display: flex;
    gap: 20px;
}
.half-width {
    flex: 1;
}
.form-actions {
    display: flex;
    gap: 10px;
    margin-top: 10px;
}

.data-card {
    padding: 20px;
}
.table-title {
    font-size: 1.2em;
    color: #333;
    border-bottom: 1px solid #eee;
    padding-bottom: 5px;
    margin-bottom: 15px;
}
.fluxo-resumo {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    margin-bottom: 30px;
}
.resumo-item {
    padding: 15px;
    border-radius: 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
}
.resumo-item i {
    font-size: 1.5em;
    margin-bottom: 5px;
}
.resumo-item span {
    font-size: 0.9em;
    color: #666;
}
.resumo-item strong {
    font-size: 1.5em;
    margin-top: 5px;
    font-weight: 700;
}
.entrada { background-color: #e8f5e9; border: 1px solid #a5d6a7; }
.valor-entrada { color: #4caf50; }
.saida { background-color: #ffebee; border: 1px solid #ef9a9a; }
.valor-saida { color: #f44336; }
.saldo { background-color: #fffde7; border: 1px solid #ffcc80; }
.valor-saldo { color: #ff9800; }
.saldo-negativo { background-color: #fce4ec; border: 1px solid #f48fb1; }
.saldo-negativo .valor-saldo { color: #c2185b; }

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
.tag {
    display: inline-block;
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 0.8em;
    font-weight: 600;
    color: white;
}
.entrada.tag { background-color: #4caf50; }
.saída.tag { background-color: #f44336; }
.valor-positivo { color: #4caf50; }
.valor-negativo { color: #f44336; }
.empty-message {
    padding: 20px;
    text-align: center;
    color: #666;
    background-color: #f0f0f0;
    border-radius: 4px;
    margin-top: 15px;
}
</style>