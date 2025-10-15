// /mimos_frontend/pages/admin/receitas/index.vue - V1.1 - Adição de Link de Edição para Detalhe da Receita
<template>
  <NuxtLayout name="admin-layout">
    <h1>Gestão de Variações e Receitas Base</h1>
    <p>Este é o núcleo da customização. Primeiro criamos as variações de partes, depois a receita (custo/material) para cada variação/tamanho.</p>

    <div class="receitas-grid">
      <div class="col-cadastro">
        <AdminVariacaoParteForm formTitle="1. Cadastrar Variações de Parte" @variacao-parte-created="fetchVariacoesEreceitas" />
        <AdminReceitaVariacaoForm formTitle="2. Criar Receita Base (por Tamanho)" @receita-variacao-created="fetchVariacoesEreceitas" />
      </div>

      <div class="col-listagem">
        <BaseCard>
          <h2>Variações de Parte Cadastradas ({{ variacoesParte.length }})</h2>
          <p v-if="listLoading.variacoes">Carregando variações...</p>
          <table v-else>
            <thead>
              <tr>
                <th>Parte Genérica</th>
                <th>Nome da Variação</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="variacao in variacoesParte" :key="variacao.id">
                <td>{{ variacao.parte_generica_nome }}</td>
                <td>{{ variacao.nome_variacao }}</td>
              </tr>
            </tbody>
          </table>
        </BaseCard>

        <BaseCard class="receita-base-card">
          <h2>Receitas Base Criadas ({{ receitasVariacao.length }})</h2>
          <p v-if="listLoading.receitas">Carregando receitas...</p>
          <table v-else>
            <thead>
              <tr>
                <th>Parte Genérica</th>
                <th>Variação</th>
                <th>Tamanho</th>
                <th>Status</th>
                <th class="actions-col">Ações</th>               </tr>
            </thead>
            <tbody>
              <tr v-for="receita in receitasVariacao" :key="receita.id">
                <td>{{ receita.parte_generica_nome }}</td>
                <td>{{ receita.nome_variacao }}</td>
                <td>{{ receita.tamanho }}</td>
                <td><span class="status-alert">PENDENTE: Definir Insumos/Bordados</span></td>
                <td class="actions-col">
                                    <NuxtLink :to="`/admin/receitas/${receita.id}`">
                    <BaseButton small>Editar Receita</BaseButton>
                  </NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
        </BaseCard>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ProdutoService } from '~/services/ProdutoService';
import type { IVariacaoParte, IReceitaVariacao } from '~/src/interfaces/Produto';

definePageMeta({
 layout: false 
});

const variacoesParte = ref<IVariacaoParte[]>([]);
const receitasVariacao = ref<IReceitaVariacao[]>([]);

const listLoading = ref({
  variacoes: true,
  receitas: true
});

// Funções de Fetch (Mantidas)
async function fetchVariacoesParte() {
  listLoading.value.variacoes = true;
  try {
    variacoesParte.value = await ProdutoService.getVariacoesParte();
  } catch (e) {
    console.error("Erro ao buscar variações:", e);
  } finally {
    listLoading.value.variacoes = false;
  }
}

async function fetchReceitasVariacao() {
  listLoading.value.receitas = true;
  try {
    receitasVariacao.value = await ProdutoService.getReceitasVariacao();
  } catch (e) {
    console.error("Erro ao buscar receitas:", e);
  } finally {
    listLoading.value.receitas = false;
  }
}

function fetchVariacoesEreceitas() {
  fetchVariacoesParte();
  fetchReceitasVariacao();
}

// Carrega os dados na montagem
onMounted(fetchVariacoesEreceitas);
</script>

<style scoped>
/* Estilos Existentes */
.receitas-grid {
  display: flex;
  gap: 30px;
  margin-top: 20px;
}
.col-cadastro {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 400px;
  flex-shrink: 0;
}
.col-listagem {
  flex-grow: 1;
}
.receita-base-card {
  margin-top: 20px;
}
table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}
th, td {
  border: 1px solid #eee;
  padding: 10px;
  text-align: left;
}
th {
  background-color: #f0f0f0;
}
.status-alert {
  background-color: #fff9c4;
  color: #993300;
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 0.9em;
}

/* NOVO ESTILO: Coluna de Ações */
.actions-col {
  width: 150px; /* Garante que o botão caiba */
  text-align: center;
}
</style>