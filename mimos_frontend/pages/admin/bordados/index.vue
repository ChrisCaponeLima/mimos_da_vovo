// /mimos_frontend/pages/admin/bordados/index.vue - V2.0 - Padronização: Migração para useAsyncData (SSR-first)
<template>
  <NuxtLayout name="admin-layout">
    <h1>Gestão de Bordados</h1>

    <div class="bordados-grid">
      <div class="col-cadastro">
        <AdminBordadoForm formTitle="Novo Bordado Fixo" @bordado-created="handleBordadoCreated" />
      </div>

      <div class="col-listagem">
        <BaseCard>
          <h2>Lista de Bordados ({{ bordados?.length || 0 }})</h2>

          <p v-if="pending" class="loading-message">Carregando bordados...</p>
                    <p v-else-if="error" class="error-message">Erro ao carregar lista: {{ (error as Error).message }}</p>
          <p v-else-if="!bordados || bordados.length === 0">Nenhum bordado cadastrado ainda.</p>
          
          <div v-else class="bordado-list">
            <table>
              <thead>
                <tr>
                  <th>Nome do Bordado</th>
                  <th class="text-right">Custo de Execução (R$)</th>
                  <th class="text-center">Ações</th> </tr>
              </thead>
              <tbody>
                                <tr v-for="bordado in bordados" :key="bordado.id">
                  <td>{{ bordado.nome }}</td>
                  <td class="text-right">{{ formatCurrency(bordado.custo_execucao || 0) }}</td>
                  <td class="text-center">
                    <BaseButton small secondary>Editar</BaseButton>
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
// Removidos 'ref', 'onMounted' (agora usamos useAsyncData)
import { BordadoService } from '~/services/BordadoService';
// 🛑 Corrigindo o import da interface, você apontou para 'Produto', presumo que seja IBordado
import type { IBordado } from '~/src/interfaces/Produto'; 
import { useFormat } from '~/composables/useFormat';

definePageMeta({
  layout: false 
});

const { formatCurrency } = useFormat();

// ----------------------------------------------------
// Carregamento de Dados (Padrão Nuxt 3 / SSR)
// ----------------------------------------------------
// 🛑 Uso de useAsyncData com a chave explícita para SSR
const { 
    data: bordados, 
    pending, 
    error, 
    refresh: refreshBordados 
} = await useAsyncData<IBordado[]>(
    'admin-bordados-db-list', // Chave única para evitar conflitos
    async () => {
        return BordadoService.getBordados();
    },
    {
        default: () => [],
        immediate: true,
    }
);

// ----------------------------------------------------
// Funções CRUD 
// ----------------------------------------------------

// Atualiza a lista após a criação (Chama o refresh)
function handleBordadoCreated() {
  // Em vez de push, chamamos refresh para recarregar a lista via useAsyncData (melhor para sync)
  refreshBordados(); 
}
</script>

<style scoped>
/* Estilos inalterados (removido apenas o 'listLoading' e 'listError' do template) */
.bordados-grid {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 30px;
  margin-top: 20px;
}
.bordado-list table {
  width: 100%;
  border-collapse: collapse;
}
.bordado-list th, .bordado-list td {
  border: 1px solid #eee;
  padding: 10px;
  text-align: left;
}
.bordado-list th {
  background-color: #f0f0f0;
}
.text-right {
  text-align: right;
}
.text-center {
  text-align: center;
}
.error-message {
  color: red;
  font-weight: bold;
}
</style>