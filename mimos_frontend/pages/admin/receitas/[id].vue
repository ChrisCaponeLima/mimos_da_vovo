// /mimos_frontend/pages/admin/receitas/[id].vue - V4.0 - Cálculo e Exibição do Preço de Venda Sugerido

<template>
  <NuxtLayout name="admin-layout">
    <BaseCard v-if="loading.receita">
      <h2>Carregando Receita...</h2>
    </BaseCard>
    <BaseCard v-else-if="error.receita">
      <h2 class="error-message">Erro ao Carregar Receita: {{ error.receita }}</h2>
    </BaseCard>
    <div v-else class="receita-editor">
      
      <header class="editor-header">
        <h1>Detalhe da Receita: {{ receitaDetalhada.receita_base.parte_generica_nome }} - 
          <span class="highlight">{{ receitaDetalhada.receita_base.nome_variacao }}</span> (Tam: {{ receitaDetalhada.receita_base.tamanho }})
        </h1>
        <div class="header-custos">
          <div class="custo-total">
            Custo Total: <span class="custo-valor">{{ formatCurrency(receitaDetalhada.custo_final) }}</span>
          </div>
          <div v-if="receitaDetalhada.preco_venda_sugerido" class="preco-sugerido">
            PVS: <span class="preco-valor">{{ formatCurrency(receitaDetalhada.preco_venda_sugerido) }}</span>
          </div>
          <div v-else class="alerta-config">
            * Configure as taxas/margem para ver o PVS.
          </div>
        </div>
      </header>

      <div class="editor-grid">
        
                <div class="col-insumos">
          <section>
            <h2>Insumos (Materiais)</h2>
            <p class="section-custo">Custo: {{ formatCurrency(receitaDetalhada.custo_total_material) }}</p>
            
            <AdminReceitaInsumoForm :idReceita="idReceita" @item-adicionado="fetchReceitaDetalhe" />
            
            <table class="data-table">
              <thead>
                <tr><th>Material</th><th>Qtde</th><th>Custo/Un</th><th>Custo Total</th><th>Ação</th></tr>
              </thead>
              <tbody>
                <tr v-for="item in receitaDetalhada.insumos" :key="item.id">
                  <td>{{ item.insumo_nome }}</td>
                  <td>{{ item.quantidade_consumida }}</td>
                  <td>{{ formatCost(item) }}</td>
                  <td class="custo-cel">{{ formatCurrency(item.custo_total!) }}</td>
                  <td>
                    <BaseButton small danger @click="handleDeleteItem('insumo', item.id!)">X</BaseButton>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>

        <div class="col-processos">
          <section>
            <h2>Processos (Mão de Obra)</h2>
            <p class="section-custo">Custo: {{ formatCurrency(receitaDetalhada.custo_total_mo) }}</p>
            
            <AdminReceitaProcessoForm :idReceita="idReceita" @item-adicionado="fetchReceitaDetalhe" />
            
            <table class="data-table">
              <thead>
                <tr><th>Processo</th><th>Tempo (min)</th><th>Custo/min</th><th>Custo Total</th><th>Ação</th></tr>
              </thead>
              <tbody>
                <tr v-for="item in receitaDetalhada.processos" :key="item.id">
                  <td>{{ item.processo_nome }}</td>
                  <td>{{ item.tempo_minutos }}</td>
                  <td>{{ formatCurrency(item.custo_tempo_minuto!) }}</td>
                  <td class="custo-cel">{{ formatCurrency(item.custo_total!) }}</td>
                  <td>
                    <BaseButton small danger @click="handleDeleteItem('processo', item.id!)">X</BaseButton>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
          
          <section class="bordados-section">
            <h2>Bordados (Terceirização/Máquina)</h2>
            <p class="section-custo">Custo: {{ formatCurrency(receitaDetalhada.custo_total_bordado) }}</p>
            
            <AdminReceitaBordadoForm :idReceita="idReceita" @item-adicionado="fetchReceitaDetalhe" />
            
            <table class="data-table">
              <thead>
                <tr><th>Bordado</th><th>Qtde</th><th>Custo Fixo</th><th>Custo Total</th><th>Ação</th></tr>
              </thead>
              <tbody>
                <tr v-for="item in receitaDetalhada.bordados" :key="item.id">
                  <td>{{ item.bordado_nome }}</td>
                  <td>{{ item.quantidade }}</td>
                  <td>{{ formatCurrency(item.custo_execucao!) }}</td>
                  <td class="custo-cel">{{ formatCurrency(item.custo_total!) }}</td>
                  <td>
                    <BaseButton small danger @click="handleDeleteItem('bordado', item.id!)">X</BaseButton>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { ReceitaService } from '~/services/ReceitaService';
import { ProdutoService } from '~/services/ProdutoService';
// Importação do service de Configuração
import { ConfiguracaoService } from '~/services/ConfiguracaoService';

import type { IReceitaDetalhada, IReceitaInsumoDetalhe, IReceitaProcessoDetalhe, IReceitaBordadoDetalhe } from '~/src/interfaces/Receita';
import type { IReceitaVariacao, IVariacaoParte } from '~/src/interfaces/Produto';
// Importação da interface de Configuração
import type { IConfiguracaoFinanceiro } from '~/src/interfaces/Configuracao';


definePageMeta({
 layout: false 
});

const route = useRoute();
const idReceita = Number(route.params.id);

// Estado
const loading = ref({ receita: true, config: true }); // Adicionado loading de configuração
const error = ref({ receita: null as string | null });

const receitaBase = ref<IReceitaVariacao | null>(null);
const insumosDetalhe = ref<IReceitaInsumoDetalhe[]>([]);
const processosDetalhe = ref<IReceitaProcessoDetalhe[]>([]);
const bordadosDetalhe = ref<IReceitaBordadoDetalhe[]>([]);
const variacoesParte = ref<IVariacaoParte[]>([]); 

// NOVO: Estado para Configuração Financeira
const configFinanceiro = ref<IConfiguracaoFinanceiro | null>(null); 


// --- Funções de Cálculo (Mantidas) ---
const calcularCustoInsumo = (item: IReceitaInsumoDetalhe): number => {
  const custoUnidade = item.custo_por_metro !== null && item.custo_por_metro !== undefined ? item.custo_por_metro : item.custo_unitario!;
  return item.quantidade_consumida * custoUnidade;
};

const calcularCustoProcesso = (item: IReceitaProcessoDetalhe): number => {
  return item.tempo_minutos * item.custo_tempo_minuto!;
};

const calcularCustoBordado = (item: IReceitaBordadoDetalhe): number => {
  return item.quantidade * item.custo_execucao!;
};

// --- Cômputo da Receita Detalhada (Calculado) ---
const receitaDetalhada = computed<IReceitaDetalhada & { preco_venda_sugerido?: number }>(() => {
  if (!receitaBase.value) {
    return { 
      receita_base: {} as IReceitaVariacao,
      insumos: [], processos: [], bordados: [], 
      custo_total_material: 0, custo_total_mo: 0, custo_total_bordado: 0, custo_final: 0 
    } as IReceitaDetalhada;
  }

  // 1. Calcular Custos Totais por Item e Acumular
  let custoMaterial = 0;
  const insumosCalculados = insumosDetalhe.value.map(item => {
    item.custo_total = calcularCustoInsumo(item);
    custoMaterial += item.custo_total;
    return item;
  });

  let custoMO = 0;
  const processosCalculados = processosDetalhe.value.map(item => {
    item.custo_total = calcularCustoProcesso(item);
    custoMO += item.custo_total;
    return item;
  });

  let custoBordado = 0;
  const bordadosCalculados = bordadosDetalhe.value.map(item => {
    item.custo_total = calcularCustoBordado(item);
    custoBordado += item.custo_total;
    return item;
  });

  const custoFinal = custoMaterial + custoMO + custoBordado;
  let precoVendaSugerido = undefined;

  // 2. NOVO: Calcular Preço de Venda Sugerido (PVS)
  if (configFinanceiro.value && custoFinal > 0) {
    const config = configFinanceiro.value;
    
    // Converte as porcentagens para decimais (Ex: 10% = 0.10)
    const taxasTotais = (config.taxa_embalagem_perc! + config.taxa_impostos_perc! + config.taxa_comissao_perc!) / 100;
    const margemLucro = config.margem_lucro_minima_perc! / 100;
    
    const divisor = 1 - taxasTotais - margemLucro;
    
    if (divisor > 0) {
      // Fórmula do Markup: PVS = Custo / (1 - %Taxas - %Lucro)
      precoVendaSugerido = custoFinal / divisor;
    }
  }

  return {
    receita_base: receitaBase.value,
    insumos: insumosCalculados,
    processos: processosCalculados,
    bordados: bordadosCalculados,
    custo_total_material: custoMaterial,
    custo_total_mo: custoMO,
    custo_total_bordado: custoBordado,
    custo_final: custoFinal,
    preco_venda_sugerido: precoVendaSugerido
  };
});

// Função de exclusão genérica (Mantida)
async function handleDeleteItem(type: 'insumo' | 'processo' | 'bordado', id: number) {
  if (confirm(`Tem certeza que deseja remover este item de ${type} da receita?`)) {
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
      alert('Item removido com sucesso.');
      await fetchReceitaDetalhe(); // Recarrega os dados
    } catch (e) {
      alert(`Erro ao remover o item: ${(e as Error).message}`);
    }
  }
}


// --- Funções de Fetch ---
// NOVO: Função para buscar as configurações financeiras
async function fetchConfiguracaoFinanceira() {
  loading.value.config = true;
  try {
    // Supondo que você tem um endpoint que retorna uma única configuração ou um array (pegando o primeiro)
    const configs = await ConfiguracaoService.getConfiguracoesFinanceiro();
    if (configs.length > 0) {
      configFinanceiro.value = configs[0];
    } else {
      console.warn('Nenhuma configuração financeira encontrada.');
    }
  } catch (e) {
    console.error('Erro ao buscar configurações financeiras:', e);
  } finally {
    loading.value.config = false;
  }
}


async function fetchReceitaDetalhe() {
  loading.value.receita = true;
  error.value.receita = null;

  try {
    // 1. Buscar a receita base (mantido)
    const allReceitas = await ProdutoService.getReceitasVariacao();
    const foundReceita = allReceitas.find(r => r.id === idReceita);

    if (!foundReceita) {
      throw new Error(`Receita com ID ${idReceita} não encontrada.`);
    }
    receitaBase.value = foundReceita;
    
    // 2. Buscar detalhes da receita (mantido)
    const [insumos, processos, bordados] = await Promise.all([
      ReceitaService.getReceitaInsumos(idReceita),
      ReceitaService.getReceitaProcessos(idReceita),
      ReceitaService.getReceitaBordados(idReceita)
    ]);
    
    insumosDetalhe.value = insumos;
    processosDetalhe.value = processos;
    bordadosDetalhe.value = bordados;

  } catch (e) {
    error.value.receita = (e as Error).message;
  } finally {
    loading.value.receita = false;
  }
}

// Utilitários de Formatação (Mantidos)
function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 });
}

function formatCost(item: IReceitaInsumoDetalhe): string {
  if (item.custo_por_metro !== null && item.custo_por_metro !== undefined) {
    return item.custo_por_metro.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 4 }) + ' / m';
  }
  return formatCurrency(item.custo_unitario!) + ' / un';
}

onMounted(() => {
  fetchReceitaDetalhe();
  fetchConfiguracaoFinanceira(); // Chama a busca pela config
});
</script>

<style scoped>
/* Estilos existentes */
.receita-editor {
  padding: 20px 0;
}
.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 10px;
  margin-bottom: 20px;
  border-bottom: 2px solid #993399;
}
h1 {
  font-size: 1.5em;
  margin: 0;
}
.highlight {
  color: #993399;
  font-weight: 700;
}
.header-custos {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px; /* Espaçamento entre Custo Total e PVS */
}
.custo-total {
  font-size: 1.2em;
  font-weight: 600;
}
.custo-valor {
  font-size: 1.4em;
  color: #008000;
}

/* NOVO ESTILO para PVS */
.preco-sugerido {
  font-size: 1.4em;
  font-weight: 700;
  padding: 5px 10px;
  background-color: #e0f7fa; /* Cor de destaque para o preço */
  border-radius: 4px;
}
.preco-valor {
  color: #00bcd4; /* Azul vibrante */
}
.alerta-config {
  color: #ff9800; /* Laranja de alerta */
  font-size: 0.8em;
  font-weight: 500;
}


.editor-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}
.col-processos {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

section h2 {
  margin-top: 0;
  border-left: 5px solid #ccc;
  padding-left: 10px;
}
.section-custo {
  font-size: 1.1em;
  font-weight: 600;
  color: #666;
  margin-bottom: 15px;
}
.data-table {
  width: 100%;
  border-collapse: collapse;
}
.data-table th, .data-table td {
  border: 1px solid #eee;
  padding: 8px;
  text-align: left;
}
.data-table th {
  background-color: #f7f7f7;
}
.custo-cel {
  font-weight: 600;
  text-align: right;
  width: 120px;
}
.data-table td:last-child { 
  width: 50px;
  text-align: center;
}
.error-message {
  color: red;
}
</style>