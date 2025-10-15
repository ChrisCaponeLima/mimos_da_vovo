// /mimos_frontend/pages/admin/vendas/novo.vue - V1.0 - Início do Processo de Venda e Customização
<template>
    <NuxtLayout name="admin-layout">
        <BaseLoading v-if="loading.page" text="Carregando dados para customização..." />
        <BaseError v-else-if="error.page" :message="error.page" />

        <div v-else class="venda-novo-container">
            <header class="page-header">
                <h1>Novo Pedido: Customização e Cálculo de Custo</h1>
            </header>

            <div class="customization-grid">
                
                <BaseCard class="col-selectors">
                    <h2>1. Selecione o Produto Base</h2>

                    <BaseSelect
                        label="Produto Base"
                        v-model="produtoSelecionadoId"
                        :options="produtosBaseOptions"
                        placeholder="Escolha um produto (Ex: Naninha Urso)"
                        @change="handleProdutoChange"
                    />

                    <div v-if="produtoSelecionado && produtoTamanhos.length > 0" class="mt-4">
                        <BaseSelect
                            label="Tamanho"
                            v-model="tamanhoSelecionado"
                            :options="tamanhoOptions"
                            placeholder="Escolha o tamanho (P, M, G)"
                            @change="handleTamanhoChange"
                        />
                        <p class="tamanhos-info">Tamanhos disponíveis: {{ produtoSelecionado.tamanhos }}</p>
                    </div>

                    <div v-if="temReceitasDisponiveis" class="mt-5 customization-details">
                        <h3 class="customization-title">2. Customizar Partes</h3>
                        
                        <div v-for="(parte, parteNome) in partesCustomizaveis" :key="parteNome" class="parte-group">
                            <strong>{{ parteNome }}</strong>
                            <BaseSelect
                                :label="`Variação de ${parteNome}`"
                                v-model="customizacaoSelecionada[parteNome]"
                                :options="parte.options"
                                placeholder="Escolha a variação de design"
                                @change="recalcularCusto"
                            />
                            <p class="default-info">Padrão: {{ parte.defaultName }}</p>
                        </div>
                    </div>
                    <BaseError v-else-if="produtoSelecionadoId && tamanhoSelecionado && !loading.customization" 
                               message="Nenhuma Receita de Variação encontrada para este Produto/Tamanho. Cadastre as receitas primeiro." />

                </BaseCard>

                <BaseCard class="col-summary">
                    <h2>3. Resumo de Custo e Ações</h2>
                    
                    <div v-if="!customizacaoPronta" class="summary-placeholder">
                        <i class="fas fa-magic"></i>
                        <p>Selecione o Produto, Tamanho e as Variações para calcular o custo.</p>
                    </div>

                    <div v-else class="summary-results">
                        <p class="cost-line">Custo de Material Direto (CMD): <span class="cost-value">{{ formatCurrency(custo.material) }}</span></p>
                        <p class="cost-line">Custo de Mão de Obra (MO): <span class="cost-value">{{ formatCurrency(custo.mo) }}</span></p>
                        <p class="cost-line">Custo de Bordado/Terceirização: <span class="cost-value">{{ formatCurrency(custo.bordado) }}</span></p>
                        
                        <hr class="summary-separator"/>
                        
                        <p class="total-line">
                            Custo de Produção Total: 
                            <span class="total-value">{{ formatCurrency(custoTotal) }}</span>
                        </p>
                        
                        <p class="sugerido-line">
                            Preço de Venda Sugerido (com Lucro e Overhead):
                            <span class="sugerido-value">{{ formatCurrency(precoSugerido) }}</span>
                        </p>
                        
                        <BaseButton primary large @click="addToCart" class="mt-4 add-to-cart-btn">
                            Adicionar ao Carrinho/Pedido
                        </BaseButton>
                    </div>
                </BaseCard>
            </div>
        </div>
    </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { ProdutoService } from '~/services/ProdutoService';
import { ReceitaService } from '~/services/ReceitaService';
import { VendaService } from '~/services/VendaService'; // Usado para adicionar ao carrinho
import type { IProdutoBase, IReceitaVariacao, IVariacaoParte } from '~/src/interfaces/Produto';
import type { ICustomizationOptions, ICustoCalculado } from '~/src/interfaces/Venda'; // Novas Interfaces

// Hooks e Composable
const { formatCurrency } = useFormat();

definePageMeta({
    layout: false 
});

// ----------------------------------------------------
// Estado Global
// ----------------------------------------------------
const loading = ref({ page: true, customization: false });
const error = ref({ page: null as string | null, customization: null as string | null });

// Dados Base
const produtosBase = ref<IProdutoBase[]>([]);
const todasReceitas = ref<IReceitaVariacao[]>([]); // Receitas de Variação (custos)

// Seleções do Usuário
const produtoSelecionadoId = ref<number | null>(null);
const tamanhoSelecionado = ref<string | null>(null);
const customizacaoSelecionada = ref<Record<string, number>>({}); // { 'ParteNome': ReceitaVariacaoID }

// Resultados do Cálculo
const custo = ref<ICustoCalculado>({ material: 0, mo: 0, bordado: 0 });
const precoSugerido = ref(0); // Resultado do cálculo de custo + overhead + margem

// ----------------------------------------------------
// Computed Properties e Mapeamentos
// ----------------------------------------------------

const produtoSelecionado = computed(() => {
    return produtosBase.value.find(p => p.id === produtoSelecionadoId.value) || null;
});

const produtosBaseOptions = computed(() => {
    return produtosBase.value.map(p => ({ value: p.id!, label: p.nome }));
});

const produtoTamanhos = computed<string[]>(() => {
    return produtoSelecionado.value?.tamanhos.split(',').map(t => t.trim()) || [];
});

const tamanhoOptions = computed(() => {
    return produtoTamanhos.value.map(t => ({ value: t, label: t }));
});

const receitasFiltradas = computed(() => {
    if (!produtoSelecionado.value || !tamanhoSelecionado.value) return [];
    
    // Filtra todas as receitas pela Receita_Variacao associada ao Produto e pelo Tamanho
    // A lógica de associação Produto_Base -> Receita_Variacao (via ProdutoReceita) é complexa e será simulada aqui:
    // SIMULAÇÃO: Filtramos todas as receitas de variação que tenham o mesmo tamanho. 
    // O BACKEND deve fazer o mapeamento correto Produto -> Variacao_Parte -> Receita_Variacao
    return todasReceitas.value.filter(r => r.tamanho === tamanhoSelecionado.value);
});

const temReceitasDisponiveis = computed(() => receitasFiltradas.value.length > 0);

const partesCustomizaveis = computed<ICustomizationOptions>(() => {
    const options: ICustomizationOptions = {};
    const receitas = receitasFiltradas.value;

    receitas.forEach(receita => {
        const parteNome = receita.parte_generica_nome;
        
        if (!options[parteNome]) {
            options[parteNome] = { options: [], defaultName: '' };
        }
        
        const option = { 
            value: receita.id!, 
            label: receita.nome_variacao 
        };
        options[parteNome].options.push(option);
        
        // Define a primeira variação como default
        if (options[parteNome].options.length === 1) {
             options[parteNome].defaultName = receita.nome_variacao;
        }
    });

    return options;
});

const customizacaoPronta = computed(() => {
    if (!produtoSelecionadoId.value || !tamanhoSelecionado.value) return false;
    
    // Verifica se uma variação foi selecionada para CADA parte customizável
    const partesNecessarias = Object.keys(partesCustomizaveis.value);
    return partesNecessarias.every(parte => customizacaoSelecionada.value[parte] !== undefined);
});

const custoTotal = computed(() => custo.value.material + custo.value.mo + custo.value.bordado);

// ----------------------------------------------------
// Funções de Ação
// ----------------------------------------------------

function handleProdutoChange() {
    // Resetar tamanho e customização ao mudar o produto
    tamanhoSelecionado.value = null;
    customizacaoSelecionada.value = {};
    custo.value = { material: 0, mo: 0, bordado: 0 };
    precoSugerido.value = 0;
}

function handleTamanhoChange() {
    // Resetar customização ao mudar o tamanho
    customizacaoSelecionada.value = {};
    
    // Tenta preencher a customização com a primeira opção (default)
    const partes = partesCustomizaveis.value;
    for (const parteNome in partes) {
        if (partes[parteNome].options.length > 0) {
            customizacaoSelecionada.value[parteNome] = partes[parteNome].options[0].value;
        }
    }

    recalcularCusto();
}

async function recalcularCusto() {
    if (!customizacaoPronta.value) {
        custo.value = { material: 0, mo: 0, bordado: 0 };
        precoSugerido.value = 0;
        return;
    }

    loading.value.customization = true;
    error.value.customization = null;

    try {
        // Envia uma lista de IDs de Receita de Variação selecionadas para o backend
        const receitaIds = Object.values(customizacaoSelecionada.value);
        
        // Novo método no Service para calcular o custo total de um conjunto de receitas (Customização)
        const calculo: ICustoCalculado = await VendaService.calcularCustoCustomizado(receitaIds);
        
        custo.value = calculo;

        // Nova chamada para calcular o preço sugerido com base no custo total e margens de lucro definidas no Admin
        // O backend deve ter a lógica de Custo Total * (1 + Overhead) * (1 + Margem)
        const { preco_sugerido } = await VendaService.calcularPrecoSugerido(custoTotal.value);
        precoSugerido.value = preco_sugerido;

    } catch (e) {
        error.value.customization = `Erro ao calcular custo: ${(e as Error).message}`;
        custo.value = { material: 0, mo: 0, bordado: 0 };
        precoSugerido.value = 0;
    } finally {
        loading.value.customization = false;
    }
}

function addToCart() {
    if (!customizacaoPronta.value || custoTotal.value === 0) {
        alert("Selecione o produto e suas customizações antes de adicionar ao pedido.");
        return;
    }
    
    const customizacaoFinal = {
        produtoBaseId: produtoSelecionadoId.value,
        tamanho: tamanhoSelecionado.value,
        receitaIds: Object.values(customizacaoSelecionada.value),
        custoFinal: custoTotal.value,
        precoSugerido: precoSugerido.value,
        // ... outros dados do pedido (quantidade, cliente, etc.)
    };

    // VendaService.adicionarItemAoCarrinho(customizacaoFinal);
    alert(`Item customizado (Custo: ${formatCurrency(custoTotal.value)}) adicionado ao carrinho/pedido! (Simulação)`);
    // Redirecionar para a página de fechamento de pedido (carrinho)
    // navigateTo('/admin/vendas/carrinho');
}

// ----------------------------------------------------
// Montagem
// ----------------------------------------------------
async function fetchData() {
    loading.value.page = true;
    error.value.page = null;
    try {
        const [produtos, receitas] = await Promise.all([
            ProdutoService.getProdutosBase(),
            ReceitaService.getReceitasVariacao() // Método que busca todas as Receitas (com nome da parte e variação)
        ]);

        produtosBase.value = produtos;
        todasReceitas.value = receitas;

    } catch (e) {
        error.value.page = `Não foi possível carregar os dados base: ${(e as Error).message}`;
    } finally {
        loading.value.page = false;
    }
}

onMounted(fetchData);

// Watchers para reagir a mudanças no custo de customização (útil se as Receitas forem dinâmicas)
// watch(customizacaoSelecionada, recalcularCusto, { deep: true });
</script>

<style scoped>
.page-header {
    margin-bottom: 30px;
    border-bottom: 2px solid #ccc;
    padding-bottom: 10px;
}
.customization-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 30px;
}

.col-selectors, .col-summary {
    padding: 20px;
}
.col-selectors h2 {
    color: #993399;
    margin-top: 0;
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
    margin-bottom: 20px;
}
.col-summary h2 {
    color: #008000;
    margin-top: 0;
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
    margin-bottom: 20px;
}
.tamanhos-info {
    font-size: 0.85em;
    color: #888;
    margin-top: 5px;
}
.customization-details {
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid #f0f0f0;
}
.customization-title {
    color: #333;
    font-size: 1.2em;
    margin-bottom: 15px;
}
.parte-group {
    margin-bottom: 20px;
    padding: 10px;
    border: 1px solid #f7f7f7;
    border-radius: 4px;
}
.parte-group strong {
    display: block;
    margin-bottom: 5px;
    font-size: 1.1em;
}
.default-info {
    font-size: 0.75em;
    color: #999;
    margin-top: 5px;
}

/* Resumo de Custo */
.summary-placeholder {
    text-align: center;
    padding: 50px 20px;
    background-color: #f7f7f7;
    border: 1px dashed #ccc;
    border-radius: 4px;
}
.summary-placeholder i {
    font-size: 3em;
    color: #993399;
    margin-bottom: 10px;
}
.summary-placeholder p {
    color: #666;
}

.summary-results {
    font-size: 1.1em;
}
.cost-line {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    border-bottom: 1px dotted #eee;
    padding-bottom: 5px;
}
.cost-value {
    font-weight: 600;
}
.summary-separator {
    margin: 15px 0;
    border: 0;
    border-top: 2px solid #ddd;
}
.total-line {
    display: flex;
    justify-content: space-between;
    font-weight: 700;
    font-size: 1.2em;
    color: #333;
    margin-bottom: 15px;
}
.total-value {
    color: #d9534f; /* Vermelho para Custo Total */
}
.sugerido-line {
    display: flex;
    flex-direction: column;
    text-align: center;
    padding: 15px;
    background-color: #e6ffe6; /* Verde claro */
    border: 1px solid #4caf50;
    border-radius: 4px;
}
.sugerido-line span {
    margin-top: 5px;
}
.sugerido-value {
    font-size: 1.8em;
    font-weight: 900;
    color: #008000;
}
.add-to-cart-btn {
    width: 100%;
}
</style>