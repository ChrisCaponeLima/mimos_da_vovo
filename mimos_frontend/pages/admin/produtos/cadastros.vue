// /mimos_frontend/pages/admin/produtos/cadastros.vue - V1.0 - CRUD e Listagem de Produtos Base
<template>
    <NuxtLayout name="admin-layout">
        <BaseLoading v-if="pageLoading" text="Carregando Produtos Base para Gerenciamento..." />
        <BaseError v-else-if="pageError" :message="pageError" />

        <div v-else class="produtos-cadastros-content">
            <header class="page-header">
                <h1>Gerenciamento de Produtos Base</h1>
                <BaseButton secondary @click="clearSelection">
                    {{ produtoSelecionado ? 'Cancelar Edição' : 'Novo Produto' }}
                </BaseButton>
            </header>

            <div class="content-grid">
                
                <div class="col-form">
                    <AdminProdutoBaseForm 
                        :produtoToEdit="produtoSelecionado"
                        @form-success="handleFormSuccess"
                    />
                </div>

                <div class="col-list">
                    <h2>Lista de Produtos Base ({{ produtos.length }})</h2>
                    <div class="product-list">
                        <BaseCard 
                            v-for="produto in produtos" 
                            :key="produto.id" 
                            class="product-item"
                            :class="{'item-selected': produto.id === produtoSelecionado?.id}"
                        >
                            <div class="item-details">
                                <strong>{{ produto.nome }}</strong>
                                <p class="description">{{ produto.descricao }}</p>
                                <span class="tamanhos">Tamanhos: {{ produto.tamanhos || 'Não definido' }}</span>
                            </div>
                            <div class="item-actions">
                                <BaseButton small @click="selectProduto(produto)">Editar</BaseButton>
                                <BaseButton 
                                    small 
                                    danger 
                                    @click="handleDeleteProduto(produto.id!)"
                                    class="ml-2"
                                >
                                    Excluir
                                </BaseButton>
                                <BaseButton 
                                    small 
                                    secondary 
                                    :to="`/admin/produtos/${produto.id}`" 
                                    class="ml-2"
                                >
                                    Receitas
                                </BaseButton>
                            </div>
                        </BaseCard>
                    </div>
                    <p v-if="!produtos.length" class="empty-state">
                        Nenhum Produto Base cadastrado. Use o formulário ao lado para criar um.
                    </p>
                </div>
            </div>
        </div>
    </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ProdutoService } from '~/services/ProdutoService';
import type { IProdutoBase } from '~/src/interfaces/Produto';

definePageMeta({
    layout: false 
});

// ----------------------------------------------------
// Estado
// ----------------------------------------------------
const pageLoading = ref(true);
const pageError = ref<string | null>(null);

const produtos = ref<IProdutoBase[]>([]);
const produtoSelecionado = ref<IProdutoBase | null>(null); // Produto sendo editado no formulário

// ----------------------------------------------------
// Funções de CRUD
// ----------------------------------------------------

async function fetchProdutosBase() {
    pageLoading.value = true;
    pageError.value = null;
    try {
        // Reutilizando o método sugerido anteriormente
        const data = await ProdutoService.getProdutosBase(); 
        produtos.value = data;
    } catch (e) {
        pageError.value = `Não foi possível carregar a lista de Produtos Base.`;
    } finally {
        pageLoading.value = false;
    }
}

function selectProduto(produto: IProdutoBase) {
    // Clona o objeto para evitar mutação direta no item da lista
    produtoSelecionado.value = { ...produto }; 
}

function clearSelection() {
    produtoSelecionado.value = null;
}

function handleFormSuccess() {
    // Limpa a seleção e recarrega a lista após o formulário salvar (criação ou edição)
    clearSelection();
    fetchProdutosBase();
}

async function handleDeleteProduto(id: number) {
     if (confirm("ATENÇÃO: Excluir este produto também removerá suas associações de Receitas. Tem certeza?")) {
        try {
            await ProdutoService.deleteProdutoBase(id);
            alert("Produto Base removido com sucesso.");
            await fetchProdutosBase(); // Recarrega a lista
        } catch (e) {
            alert(`Erro ao remover Produto Base: ${(e as Error).message}`);
        }
    }
}


// ----------------------------------------------------
// Montagem
// ----------------------------------------------------
onMounted(() => {
    fetchProdutosBase();
});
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

h1 {
    font-size: 1.8em;
    margin: 0;
    color: #333;
}
h2 {
    font-size: 1.4em;
    margin-top: 0;
    margin-bottom: 15px;
    border-bottom: 1px solid #eee;
    padding-bottom: 5px;
}
.content-grid {
    display: grid;
    grid-template-columns: 350px 1fr; /* Coluna para formulário e outra para lista */
    gap: 30px;
}

.col-form {
    padding-right: 20px;
    /* Remover a linha de separação pois o col-list já tem cards */
}

.product-list {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.product-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px;
    border: 1px solid #ddd;
    border-left: 4px solid #993399; /* Destaque Padrão */
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    transition: all 0.2s;
    cursor: pointer;
}

.product-item:hover {
    background-color: #f9f9f9;
}

.item-selected {
    border-left: 4px solid #3366ff; /* Destaque Azul para Selecionado */
    background-color: #eef4ff;
}

.item-details strong {
    display: block;
    font-size: 1.1em;
    color: #333;
    margin-bottom: 5px;
}

.item-details .description {
    font-size: 0.9em;
    color: #666;
    margin: 0;
}

.item-details .tamanhos {
    font-size: 0.8em;
    color: #888;
    display: block;
    margin-top: 5px;
}

.item-actions {
    display: flex;
    gap: 10px;
}
.empty-state {
    padding: 20px;
    background-color: #f7f7f7;
    border: 1px dashed #993399;
    text-align: center;
    color: #666;
    border-radius: 4px;
}
</style>