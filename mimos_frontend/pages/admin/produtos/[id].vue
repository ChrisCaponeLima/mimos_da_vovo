// /mimos_frontend/pages/admin/produtos/[id].vue - V3.0 - Uso do useFormat Composable
<template>
    <NuxtLayout name="admin-layout">
        <BaseCard v-if="loading.produto">
            <h2>Carregando Produto...</h2>
        </BaseCard>
        <BaseCard v-else-if="error.produto">
            <h2 class="error-message">Erro ao Carregar Produto: {{ error.produto }}</h2>
        </BaseCard>
        <div v-else class="produto-editor">
            
            <header class="editor-header">
                <h1>Montagem e Custo Final: <span class="highlight">{{ produtoBase?.nome }}</span></h1>
            </header>

            <div class="editor-grid">
                
                <div class="col-montagem">
                    <section>
                        <h2>Receitas que Compõem o Produto</h2>
                        
                        <AdminProdutoReceitaForm :idProduto="idProduto" @item-adicionado="fetchProdutoDetalhe" />
                        
                        <table class="data-table">
                            <thead>
                                <tr><th>Parte</th><th>Variação/Tamanho</th><th>Qtde</th><th>Ação</th></tr>
                            </thead>
                            <tbody>
                                <tr v-for="item in produtoReceitas" :key="item.id">
                                    <td>{{ item.parte_generica_nome }}</td>
                                    <td>{{ item.nome_variacao }} ({{ item.tamanho }})</td>
                                    <td>{{ item.quantidade }}</td>
                                    <td>
                                        <BaseButton small danger @click="handleDeleteReceita(item.id!)">X</BaseButton>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </section>
                </div>

                <div class="col-custo">
                    <BaseCard class="custo-card">
                        <h2>Análise de Preço de Venda</h2>
                        <p v-if="loading.custo" class="loading-custo">Calculando Custo e Preço...</p>
                        <p v-else-if="error.custo" class="error-message">Erro: {{ error.custo }}</p>
                        <div v-else>
                            
                            <p v-if="custoFinal?.mensagem" class="hint-message">{{ custoFinal.mensagem }}</p>
                            
                            <div class="resultado-final">
                                <p class="custo-total">Custo Base (Material + M.O.): 
                                    <span class="custo-valor">{{ formatCurrency(custoFinal?.custo_total || 0) }}</span>
                                </p>
                                <p class="preco-sugerido">Preço de Venda Sugerido: 
                                    <span class="preco-valor">{{ formatCurrency(custoFinal?.preco_venda_sugerido || 0) }}</span>
                                </p>
                            </div>

                            <h3 class="detalhes-title">Composição do Preço</h3>
                            <table class="data-table detalhes-calculo">
                                <tbody>
                                    <tr>
                                        <td>**Custo Base**</td>
                                        <td class="custo-cel">{{ formatCurrency(custoFinal?.custo_total || 0) }}</td>
                                    </tr>
                                    <tr>
                                        <td>Taxa de Embalagem ({{ formatPercent(custoFinal?.detalhes_financeiros.taxa_embalagem || 0) }})</td>
                                        <td class="custo-cel">{{ formatCurrency(custoFinal?.taxa_embalagem || 0) }}</td>
                                    </tr>
                                    <tr>
                                        <td>Taxa de Impostos ({{ formatPercent(custoFinal?.detalhes_financeiros.taxa_impostos || 0) }})</td>
                                        <td class="custo-cel">{{ formatCurrency(custoFinal?.taxa_impostos || 0) }}</td>
                                    </tr>
                                    <tr>
                                        <td>Taxa de Comissão ({{ formatPercent(custoFinal?.detalhes_financeiros.taxa_comissao || 0) }})</td>
                                        <td class="custo-cel">{{ formatCurrency(custoFinal?.taxa_comissao || 0) }}</td>
                                    </tr>
                                    <tr class="custo-com-taxas">
                                        <td>**Custo Total com Taxas**</td>
                                        <td class="custo-cel">{{ formatCurrency(custoFinal?.custo_com_taxas || 0) }}</td>
                                    </tr>
                                    <tr class="margem-lucro">
                                        <td>Lucro Desejado ({{ formatPercent(custoFinal?.detalhes_financeiros.margem_lucro_minima || 0) }})</td>
                                        <td class="custo-cel">{{ formatCurrency(custoFinal?.lucro_desejado || 0) }}</td>
                                    </tr>
                                    <tr class="preco-venda-final">
                                        <td>**PREÇO DE VENDA SUGERIDO**</td>
                                        <td class="custo-cel">{{ formatCurrency(custoFinal?.preco_venda_sugerido || 0) }}</td>
                                    </tr>
                                </tbody>
                            </table>

                            <h3 class="detalhes-title mt-3">Custo Agregado por Parte</h3>
                            <table class="data-table detalhes-custo">
                                <thead>
                                    <tr>
                                        <th>Parte</th>
                                        <th>Qtde</th>
                                        <th>Custo Unit.</th>
                                        <th>Custo Agregado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="detalhe in custoFinal?.detalhes_receitas" :key="detalhe.id_receita">
                                        <td>{{ detalhe.nome_receita }}</td>
                                        <td>{{ detalhe.quantidade_usada }}</td>
                                        <td>{{ formatCurrency(detalhe.custo_unitario_receita) }}</td>
                                        <td class="custo-cel">{{ formatCurrency(detalhe.custo_agregado) }}</td>
                                    </tr>
                                </tbody>
                            </table>
                            
                        </div>
                    </BaseCard>
                </div>

            </div>
        </div>
    </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ProdutoService } from '~/services/ProdutoService';
import type { IProdutoBase, IProdutoReceita, ICustoFinalResponse } from '~/src/interfaces/Produto';

// Adição do Composable (Hook)
const { formatCurrency, formatPercent } = useFormat();

definePageMeta({
  layout: false 
});
// ... (O restante do script é mantido inalterado) ...
const route = useRoute();
const idProduto = Number(route.params.id);
const loading = ref({ produto: true, custo: false });
const error = ref({ produto: null as string | null, custo: null as string | null });
const produtoBase = ref<IProdutoBase | null>(null);
const produtoReceitas = ref<IProdutoReceita[]>([]);
const custoFinal = ref<ICustoFinalResponse | null>(null);

async function fetchProdutoBase() {
    try {
        const allProdutos = await ProdutoService.getProdutosBase();
        const foundProduto = allProdutos.find(p => p.id === idProduto);
        if (!foundProduto) {
            throw new Error(`Produto Base com ID ${idProduto} não encontrado.`);
        }
        produtoBase.value = foundProduto;
    } catch (e) {
        error.value.produto = (e as Error).message;
    }
}

async function fetchProdutoReceitas() {
    try {
        produtoReceitas.value = await ProdutoService.getProdutoReceitas(idProduto);
    } catch (e) {
        error.value.produto = (e as Error).message;
    }
}

async function fetchCustoTotal() {
    loading.value.custo = true;
    error.value.custo = null;
    custoFinal.value = null; 
    try {
        if (produtoReceitas.value.length === 0) {
            custoFinal.value = { 
                custo_total: 0, taxa_embalagem: 0, taxa_impostos: 0, taxa_comissao: 0,
                custo_com_taxas: 0, lucro_desejado: 0, preco_venda_sugerido: 0,
                detalhes_financeiros: { id: 1, taxa_embalagem: 0, taxa_impostos: 0, taxa_comissao: 0, margem_lucro_minima: 0 },
                detalhes_receitas: [], 
                mensagem: "Adicione receitas para calcular o custo e o preço de venda." 
            };
            return;
        }
        custoFinal.value = await ProdutoService.getCustoTotal(idProduto);
    } catch (e) {
        error.value.custo = (e as Error).message;
    } finally {
        loading.value.custo = false;
    }
}

async function fetchProdutoDetalhe() {
    loading.value.produto = true;
    await Promise.all([
        fetchProdutoBase(),
        fetchProdutoReceitas()
    ]);
    loading.value.produto = false;
    await fetchCustoTotal();
}

async function handleDeleteReceita(id: number) {
    if (confirm('Tem certeza que deseja remover esta receita do produto?')) {
        try {
            await ProdutoService.deleteProdutoReceita(id);
            alert('Receita removida do produto com sucesso.');
            await fetchProdutoDetalhe();
        } catch (e) {
            alert(`Erro ao remover a receita: ${(e as Error).message}`);
        }
    }
}

onMounted(fetchProdutoDetalhe);

watch(produtoReceitas, () => {
    if (!loading.value.produto) {
        fetchCustoTotal();
    }
}, { deep: true });
</script>
<style scoped>
.produto-editor {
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
.editor-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 30px;
}
section h2 {
    margin-top: 0;
    border-left: 5px solid #ccc;
    padding-left: 10px;
    margin-bottom: 15px;
}
.custo-card {
    padding: 20px;
    background-color: #f9f9f9;
    border: 1px solid #ddd;
}
.loading-custo {
    color: #666;
    font-style: italic;
}
.resultado-final {
    background-color: #e6f7ff;
    padding: 15px;
    border-radius: 6px;
    margin-bottom: 20px;
    border: 2px solid #993399;
}
.custo-total, .preco-sugerido {
    font-size: 1.2em;
    font-weight: 600;
    margin: 5px 0;
}
.custo-valor {
    color: #666;
}
.preco-valor {
    color: #008000;
    font-size: 1.3em;
}
.detalhes-title {
    font-weight: 600;
    margin-bottom: 10px;
    border-top: 1px solid #eee;
    padding-top: 10px;
}
.detalhes-calculo td {
    padding: 5px 8px;
    font-size: 0.9em;
}
.detalhes-calculo tr:nth-child(even) {
    background-color: #fafafa;
}
.custo-com-taxas, .preco-venda-final {
    font-weight: 700;
    border-top: 1px dashed #ccc;
}
.preco-venda-final td:last-child {
    color: #008000;
    font-size: 1.1em;
}
.margem-lucro {
    background-color: #f0fff0;
}
.mt-3 {
    margin-top: 15px;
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
.hint-message {
    font-size: 0.9em;
    color: #999;
    margin-top: 10px;
}
.error-message {
    color: red;
}
</style>