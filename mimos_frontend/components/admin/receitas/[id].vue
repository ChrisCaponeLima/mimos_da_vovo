// /mimos_frontend/pages/admin/receitas/[id].vue - V1.0 - Detalhamento e Cálculo de Custos da Receita
<template>
    <NuxtLayout name="admin-layout">
        <BaseLoading v-if="pageLoading" text="Carregando Detalhes da Receita..." />
        <BaseError v-else-if="pageError" :message="pageError" />

        <div v-else>
            <h1>Detalhe da Receita: {{ receitaDetalhe.parte_generica_nome }} - {{ receitaDetalhe.nome_variacao }} (Tamanho: {{ receitaDetalhe.tamanho }})</h1>
            
            <div class="cost-summary">
                <BaseCard title="Custo Total da Receita" class="summary-card">
                    <p class="cost-value">{{ formatCurrency(custoTotal) }}</p>
                    <p class="cost-breakdown">
                        Materiais: {{ formatCurrency(custoMateriais) }} | 
                        Mão de Obra: {{ formatCurrency(custoProcessos) }} |
                        Bordados: {{ formatCurrency(custoBordados) }}
                    </p>
                </BaseCard>
            </div>

            <div class="receita-details-grid">
                
                <div class="col-add-forms">
                    <h2>Adicionar Componentes</h2>
                    <AdminReceitaInsumoForm :idReceita="receitaId" @item-adicionado="fetchReceitaDetalhes" />
                    <AdminReceitaProcessoForm :idReceita="receitaId" @item-adicionado="fetchReceitaDetalhes" />
                    <AdminReceitaBordadoForm :idReceita="receitaId" @item-adicionado="fetchReceitaDetalhes" />
                </div>
                
                <div class="col-list-details">
                    
                    <BaseCard title="Materiais/Insumos Adicionados" class="list-card">
                        <p v-if="!receitaDetalhe.insumos || receitaDetalhe.insumos.length === 0">Nenhum insumo adicionado.</p>
                        <table v-else class="data-table">
                            <thead>
                                <tr><th>Material</th><th>Qtd.</th><th class="text-right">Custo Unitário</th><th class="text-right">Subtotal</th><th></th></tr>
                            </thead>
                            <tbody>
                                <tr v-for="item in receitaDetalhe.insumos" :key="item.id">
                                    <td>{{ item.insumo_nome }}</td>
                                    <td>{{ item.quantidade_consumida }} {{ item.unidade_compra }}</td>
                                    <td class="text-right">{{ formatCurrency(item.custo_unitario_real) }}</td>
                                    <td class="text-right">{{ formatCurrency(item.custo_total) }}</td>
                                    <td><BaseButton small danger @click="handleDeleteDetalhe('insumo', item.id!)">X</BaseButton></td>
                                </tr>
                            </tbody>
                        </table>
                    </BaseCard>

                    <BaseCard title="Processos (Mão de Obra) Adicionados" class="list-card">
                        <p v-if="!receitaDetalhe.processos || receitaDetalhe.processos.length === 0">Nenhum processo adicionado.</p>
                        <table v-else class="data-table">
                            <thead>
                                <tr><th>Processo</th><th>Tempo (Min)</th><th class="text-right">Custo/Min</th><th class="text-right">Subtotal</th><th></th></tr>
                            </thead>
                            <tbody>
                                <tr v-for="item in receitaDetalhe.processos" :key="item.id">
                                    <td>{{ item.processo_nome }}</td>
                                    <td>{{ item.tempo_minutos }} min</td>
                                    <td class="text-right">{{ formatCurrency(item.custo_minuto_real) }}</td>
                                    <td class="text-right">{{ formatCurrency(item.custo_total) }}</td>
                                    <td><BaseButton small danger @click="handleDeleteDetalhe('processo', item.id!)">X</BaseButton></td>
                                </tr>
                            </tbody>
                        </table>
                    </BaseCard>
                    
                    <BaseCard title="Bordados Adicionados" class="list-card">
                        <p v-if="!receitaDetalhe.bordados || receitaDetalhe.bordados.length === 0">Nenhum bordado adicionado.</p>
                        <table v-else class="data-table">
                            <thead>
                                <tr><th>Bordado</th><th>Qtd.</th><th class="text-right">Custo Fixo</th><th class="text-right">Subtotal</th><th></th></tr>
                            </thead>
                            <tbody>
                                <tr v-for="item in receitaDetalhe.bordados" :key="item.id">
                                    <td>{{ item.bordado_nome }}</td>
                                    <td>{{ item.quantidade }} un</td>
                                    <td class="text-right">{{ formatCurrency(item.custo_execucao_real) }}</td>
                                    <td class="text-right">{{ formatCurrency(item.custo_total) }}</td>
                                    <td><BaseButton small danger @click="handleDeleteDetalhe('bordado', item.id!)">X</BaseButton></td>
                                </tr>
                            </tbody>
                        </table>
                    </BaseCard>

                </div>
            </div>
        </div>
    </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ReceitaService } from '~/services/ReceitaService';
import type { IReceitaDetalheCalculada } from '~/src/interfaces/Receita'; // Nova interface para o detalhe com custos calculados
import { useFormat } from '~/composables/useFormat';

definePageMeta({
    layout: false 
});

const route = useRoute();
const receitaId = Number(route.params.id);
const { formatCurrency } = useFormat();

// ----------------------------------------------------
// Estado
// ----------------------------------------------------
const pageLoading = ref(true);
const pageError = ref<string | null>(null);

// Inicializa a receitaDetalhe com a estrutura vazia
const initialReceitaDetalhe: IReceitaDetalheCalculada = {
    id: receitaId,
    id_variacao_parte: 0,
    tamanho: '',
    parte_generica_nome: 'Carregando...',
    nome_variacao: 'Carregando...',
    insumos: [],
    processos: [],
    bordados: [],
};
const receitaDetalhe = ref<IReceitaDetalheCalculada>(initialReceitaDetalhe);

// ----------------------------------------------------
// Funções de Cálculo (Computed Properties)
// ----------------------------------------------------

const custoMateriais = computed(() => 
    receitaDetalhe.value.insumos.reduce((sum, item) => sum + (item.custo_total || 0), 0)
);

const custoProcessos = computed(() => 
    receitaDetalhe.value.processos.reduce((sum, item) => sum + (item.custo_total || 0), 0)
);

const custoBordados = computed(() => 
    receitaDetalhe.value.bordados.reduce((sum, item) => sum + (item.custo_total || 0), 0)
);

const custoTotal = computed(() => 
    custoMateriais.value + custoProcessos.value + custoBordados.value
);

// ----------------------------------------------------
// Funções de CRUD
// ----------------------------------------------------

async function fetchReceitaDetalhes() {
    pageLoading.value = true;
    pageError.value = null;
    try {
        // Presume um novo método no Service que retorna os detalhes já calculados
        const data = await ReceitaService.getReceitaDetalhesCalculados(receitaId); 
        receitaDetalhe.value = data;
    } catch (e) {
        pageError.value = `Não foi possível carregar os detalhes da Receita. ID: ${receitaId}`;
    } finally {
        pageLoading.value = false;
    }
}

async function handleDeleteDetalhe(type: 'insumo' | 'processo' | 'bordado', id: number) {
    if (confirm(`Tem certeza que deseja remover este item de ${type}?`)) {
        try {
            switch (type) {
                case 'insumo':
                    await ReceitaService.deleteReceitaInsumo(id);
                    break;
                case 'processo':
                    await ReceitaService.deleteReceitaProcesso(id);
                    break;
                case 'bordado':
                    await ReceitaService.deleteReceitaBordado(id);
                    break;
            }
            alert(`Item de ${type} removido com sucesso.`);
            await fetchReceitaDetalhes();
        } catch (e) {
            alert(`Erro ao remover item: ${(e as Error).message}`);
        }
    }
}

// ----------------------------------------------------
// Montagem
// ----------------------------------------------------
onMounted(() => {
    if (!receitaId || isNaN(receitaId)) {
        pageError.value = "ID da Receita inválido.";
        pageLoading.value = false;
        return;
    }
    fetchReceitaDetalhes();
});
</script>

<style scoped>
.cost-summary {
    margin-bottom: 30px;
    margin-top: 15px;
}
.summary-card {
    border-left: 5px solid #993399;
    padding: 20px;
    background-color: #f7f3f9;
}
.cost-value {
    font-size: 2em;
    font-weight: bold;
    color: #993399;
    margin: 0 0 5px 0;
}
.cost-breakdown {
    font-size: 0.9em;
    color: #666;
}
.receita-details-grid {
    display: grid;
    grid-template-columns: 350px 1fr;
    gap: 30px;
}
.col-add-forms > * {
    margin-bottom: 20px;
}
.col-list-details > * {
    margin-bottom: 20px;
}
.data-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 10px;
}
.data-table th, .data-table td {
    border: 1px solid #eee;
    padding: 8px;
    text-align: left;
}
.data-table th {
    background-color: #f0f0f0;
}
.text-right {
    text-align: right;
}
</style>