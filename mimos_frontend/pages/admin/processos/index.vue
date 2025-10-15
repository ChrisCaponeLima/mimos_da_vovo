// /mimos_frontend/pages/admin/processos/index.vue - V3.1 - Correção de Hidratação: Chave useAsyncData única para SSR/CSR
<template>
<NuxtLayout name="admin-layout">
<h1>Gestão de Processos e Mão de Obra</h1>

<div class="processos-grid">
<div class="col-cadastro">
<AdminProcessoForm 
:formTitle="processoToEdit ? 'Editar Processo' : 'Novo Processo de Mão de Obra'" 
:processoToEdit="processoToEdit"
@processo-created="handleProcessoCreated" 
@processo-updated="handleProcessoUpdated"
@cancel-edit="processoToEdit = null" 
/>
</div>

<div class="col-listagem">
<BaseCard>
<h2>Lista de Processos Cadastrados ({{ processos?.length || 0 }})</h2>

<p v-if="pending" class="loading-message">Carregando processos...</p>
<p v-else-if="error" class="error-message">
 Erro ao carregar lista: {{ error.message }}
</p>
<p v-else-if="!processos || processos.length === 0">Nenhum processo cadastrado ainda.</p>

<div v-else class="processo-list">
<table>
<thead>
<tr>
<th>Nome do Processo</th>
<th>Custo/Minuto MO (R$)</th>
<th>Custo/Hora MO (R$)</th>
<th>Custo do Processo (R$)</th>
<th class="text-center">Ações</th> 
</tr>
</thead>
<tbody>
<tr v-for="processo in processos" :key="processo.id">
<td>{{ processo.nome }}</td>
   <td class="text-right">{{ formatCurrency(processo.custo_tempo_minuto) }}</td>

  <td class="text-right bg-yellow">
 {{ formatCurrency((processo.custo_tempo_minuto || 0) * 60) }}
 </td>

  <td class="text-right">{{ formatCurrency(processo.custo_processo || 0) }}</td> 

<td class="text-center">
<button class="btn-action edit" @click="handleEditProcesso(processo)">
&#x270E;
</button>
<button class="btn-action delete" @click="handleDeleteProcesso(processo.id!, processo.nome)">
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
import { ProcessoService } from '~/services/ProcessoService'; 
import type { IProcesso } from '~/src/interfaces/Processo';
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
const processoToEdit = ref<IProcesso | null>(null);

// ----------------------------------------------------
// Carregamento de Dados (usa IProcesso)
// ----------------------------------------------------
// 🛑 CORREÇÃO APLICADA: Chave explícita e única para garantir a hidratação correta no Nuxt 3 (SSR/Recarga)
const { data: processos, pending, error, refresh } = await useAsyncData<IProcesso[]>(
    'admin-processos-list', // Chave única e explícita
    async () => {
        return ProcessoService.getProcessos();
    },
    {
        default: () => [], 
        immediate: true,
    }
);

// ----------------------------------------------------
// Funções CRUD 
// ----------------------------------------------------

function handleEditProcesso(processo: IProcesso) {
// Garante que a cópia é completa para edição
processoToEdit.value = JSON.parse(JSON.stringify(processo)); 

document.querySelector('.col-cadastro')?.scrollIntoView({ behavior: 'smooth' });
}

function handleProcessoCreated() {
refresh(); 
}

function handleProcessoUpdated() {
processoToEdit.value = null; 
refresh();
}

async function handleDeleteProcesso(id: string | number, nome: string) {
if (!id) return;

if (confirm(`Tem certeza que deseja DELETAR o processo: ${nome}?`)) {
try {
// Usa o método estático e passa o ID como string (idêntico ao Insumos)
await ProcessoService.deleteProcesso(String(id)); 

refresh();

if (processoToEdit.value?.id === id) {
processoToEdit.value = null;
}

} catch (e) {
alert(`Falha ao deletar o processo. Detalhe: ${(e as Error).message}`);
}
}
}
</script>

<style scoped>
/* Estilos replicados do componente Insumos para fins de padronização visual */
/* * MOBILE FIRST (Padrão: 1 Coluna) 
* O grid principal é flexível para mobile
*/
.processos-grid {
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
.processos-grid {
 /* Layout original: 350px fixo para o formulário, 1fr para a lista */
 grid-template-columns: 350px 1fr; 
}
}

/* Estilos da Lista e Tabela */
.processo-list {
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