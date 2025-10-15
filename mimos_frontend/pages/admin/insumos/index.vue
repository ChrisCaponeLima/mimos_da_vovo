// /mimos_frontend/pages/admin/insumos/index.vue - V1.12 - Ajuste de Estado: Forçando refresh e corrigindo manipulação de array após CRUD.
<template>
    <NuxtLayout name="admin-layout">
        <h1>Gestão de Materiais e Insumos</h1>

        <div class="insumos-grid">
            <div class="col-cadastro">
                <AdminInsumoForm 
                    :formTitle="insumoToEdit ? 'Editar Material de Custo' : 'Novo Material de Custo'" 
                    :insumoToEdit="insumoToEdit"
                    @insumo-created="handleInsumoCreated" 
                    @insumo-updated="handleInsumoUpdated"
                    @cancel-edit="insumoToEdit = null" 
                />
            </div>

            <div class="col-listagem">
                <BaseCard>
                    <h2>Lista de Insumos Cadastrados ({{ insumos?.length || 0 }})</h2>
                    
                    <p v-if="pending" class="loading-message">Carregando insumos...</p>
                    <p v-else-if="error" class="error-message">Erro ao carregar lista: {{ error.message }}</p>
                    <p v-else-if="!insumos || insumos.length === 0">Nenhum insumo cadastrado ainda.</p>
                    
                    <div v-else class="insumo-list">
                        <table>
                            <thead>
                                <tr>
                                    <th>Nome</th>
                                    <th>Unid.</th>
                                    <th>Custo Compra (R$)</th>
                                    <th>Metragem Total</th>
                                    <th>Custo / Metro (R$)</th>
                                    <th class="text-center">Ações</th> 
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="insumo in insumos!" :key="insumo.id">
                                    <td>{{ insumo.nome }}</td>
                                    <td>{{ insumo.unidade_compra }}</td>
                                    <td class="text-right">{{ formatCurrency(insumo.custo_unitario) }}</td>
                                    <td class="text-right">{{ insumo.metragem_total || '-' }}</td>
                                    <td :class="{'bg-yellow': insumo.custo_por_metro}" class="text-right">
                                        <span v-if="insumo.custo_por_metro !== null">
                                            {{ formatCurrency(insumo.custo_por_metro) }}
                                        </span>
                                        <span v-else-if="insumo.unidade_compra !== 'm'">
                                            {{ formatCurrency(insumo.custo_unitario) }}
                                        </span>
                                        <span v-else>-</span>
                                    </td>
                                    <td class="text-center">
                                        <button class="btn-action edit" @click="handleEditInsumo(insumo)">
                                            &#x270E;
                                        </button>
                                        <button class="btn-action delete" @click="handleDeleteInsumo(insumo.id!, insumo.nome)">
                                            &#x1F5D1;
                                        </button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </BaseCard>
            </div>
        </div>
    </NuxtLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { InsumoService } from '~/services/InsumoService';
import type { IInsumo } from '~/src/interfaces/Insumo'; 
import { useFormat } from '~/composables/useFormat';

// ----------------------------------------------------
// Setup de Layout e Composable
// ----------------------------------------------------
definePageMeta({
    layout: false 
});

const { formatCurrency } = useFormat();

// ----------------------------------------------------
// ESTADO DE EDIÇÃO
// ----------------------------------------------------
const insumoToEdit = ref<IInsumo | null>(null);

// ----------------------------------------------------
// Carregamento de Dados (Nuxt3-first)
// ----------------------------------------------------

const { data: insumos, pending, error, refresh } = await useAsyncData<IInsumo[]>(
    'admin-insumos', 
    () => InsumoService.getInsumos(),
    {
        default: () => [], 
        immediate: true
    }
);

// ----------------------------------------------------
// Funções
// ----------------------------------------------------

/**
 * Inicia o modo de edição.
 * @param insumo - O insumo selecionado da lista.
 */
function handleEditInsumo(insumo: IInsumo) {
    console.log('HANDLE_EDIT_INSUMO: Botão de Edição Clicado. Insumo ID:', insumo.id); 
    
    // Cria uma cópia profunda para garantir a reatividade e forçar o watcher
    const insumoCopy = JSON.parse(JSON.stringify(insumo)); 
    insumoToEdit.value = insumoCopy; 
    
    // Rola para o formulário
    document.querySelector('.col-cadastro')?.scrollIntoView({ behavior: 'smooth' });

    console.log('HANDLE_EDIT_INSUMO: insumoToEdit atualizado para:', insumoToEdit.value);
}

/**
 * Lida com a criação de um novo insumo.
 * Ação: Força o refresh da lista (recarga do servidor).
 * @param novoInsumo - O insumo criado pela API (Não é estritamente necessário para o refresh, mas é bom para tipagem).
 */
function handleInsumoCreated(novoInsumo: IInsumo) {
    // 1. Força a recarga completa dos dados, garantindo que a lista esteja 100% correta.
    refresh(); 
    // Nota: O Formulario deve limpar seu próprio estado internamente (próximo ajuste)
    console.log(`Insumo "${novoInsumo.nome}" criado. Lista será recarregada.`);
}

/**
 * Lida com a atualização de um insumo existente.
 * Ação: Força o refresh da lista e reseta o formulário de edição.
 * @param updatedInsumo - O insumo retornado pela API após a atualização.
 */
function handleInsumoUpdated(updatedInsumo: IInsumo) {
    // 1. Reseta o modo de edição no formulário.
    insumoToEdit.value = null; 
    
    // 2. Força a recarga completa dos dados.
    // Isso garante que o custo_por_metro, calculado e salvo pelo backend, seja exibido corretamente.
    refresh();
    
    console.log(`Insumo "${updatedInsumo.nome}" atualizado. Lista será recarregada.`);
}

/**
 * Lida com a exclusão de um insumo.
 * @param id - ID do insumo.
 * @param nome - Nome do insumo (para confirmação).
 */
async function handleDeleteInsumo(id: number | string, nome: string) {
    if (window.confirm(`Tem certeza que deseja DELETAR o insumo: ${nome}?`)) {
        try {
            // Garante que o ID seja uma string se a função do Service esperar string
            await InsumoService.deleteInsumo(String(id)); 
            
            // Força a recarga da lista
            refresh();
            
            console.log(`Insumo ${nome} deletado com sucesso. Lista recarregada.`);

        } catch (e) {
            alert(`Falha ao deletar o insumo. Detalhe: ${(e as Error).message}`);
        }
    }
}
</script>

<style scoped>
/* * MOBILE FIRST (Padrão: 1 Coluna) 
 * O grid principal é flexível para mobile
*/
.insumos-grid {
    display: grid;
    grid-template-columns: 1fr; /* Colunas empilhadas em telas pequenas */
    gap: 30px;
    margin-top: 20px;
}

/* CORREÇÃO DE RESPONSIVIDADE: Garante que os containers não criem overflow */
.col-cadastro,
.col-listagem {
    width: 100%; 
    min-width: 0; 
}


/* * RESPONSIVIDADE (Desktop/Tablet) 
 * Ativa o layout de duas colunas a partir de 768px
*/
@media (min-width: 768px) {
    .insumos-grid {
        /* Layout original: 350px fixo para o formulário, 1fr para a lista */
        grid-template-columns: 350px 1fr; 
    }
}

/* Estilos da Lista e Tabela */
.insumo-list {
    overflow-x: auto; 
    width: 100%;
}

table {
    width: 100%;
    border-collapse: collapse;
    min-width: 650px; 
}

th, td {
    padding: 12px 15px;
    border-bottom: 1px solid #eee;
    white-space: nowrap;
}

thead th {
    background-color: #f7f7f7;
    font-weight: 600;
    color: #333;
    text-align: left;
}

td:first-child {
    font-weight: 500;
    color: var(--color-primary, #660066);
}

.text-right {
    text-align: right;
}

.text-center {
    text-align: center;
}

.bg-yellow {
    background-color: #fffac8;
    font-weight: 500;
}

.error-message {
    color: #cc0000;
    font-weight: bold;
    margin-top: 10px;
}

/* Estilos para botões de Ação */
.btn-action {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.1rem;
    padding: 5px 8px;
    margin: 0 5px;
    transition: color 0.2s;
    line-height: 1;
}

.btn-action.edit {
    color: #007bff;
}

.btn-action.delete {
    color: #dc3545;
}

.btn-action:hover {
    opacity: 0.7;
}

.loading-message {
    color: #007bff;
}
</style>