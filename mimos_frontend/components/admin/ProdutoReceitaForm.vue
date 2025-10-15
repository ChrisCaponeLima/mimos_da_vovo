// /mimos_frontend/components/admin/ProdutoReceitaForm.vue - V1.0 - Form para associar Receita a Produto Base
<template>
    <div class="action-box">
        <h3>Associar Receita (Parte)</h3>
        <p v-if="loadingList" class="hint">Carregando lista de receitas...</p>
        <form @submit.prevent="handleSubmit" v-else>
            <div class="form-group">
                <select v-model.number="form.id_receita_variacao" required>
                    <option :value="0" disabled>Selecione a Parte/Receita...</option>
                    <option v-for="receita in receitasDisponiveis" :key="receita.id" :value="receita.id">
                        {{ receita.parte_generica_nome }} - {{ receita.nome_variacao }} (Tam: {{ receita.tamanho }})
                    </option>
                </select>
            </div>
            <div class="form-group">
                <input v-model.number="form.quantidade" type="number" step="1" required placeholder="Quantidade (1 ou mais)" min="1" />
                <small class="hint">Ex: 2 para pernas, 1 para corpo.</small>
            </div>
            
            <BaseButton type="submit" :disabled="isLoading || form.id_receita_variacao === 0">
                {{ isLoading ? 'Adicionando...' : 'Adicionar Parte ao Produto' }}
            </BaseButton>
            <p v-if="error" class="error-message">{{ error }}</p>
        </form>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ProdutoService } from '~/services/ProdutoService';
import type { IProdutoReceita } from '~/src/interfaces/Produto';
import type { IReceitaVariacao } from '~/src/interfaces/Receita'; // Assume que IReceitaVariacao contém os nomes dos joins

const props = defineProps<{
    idProduto: number;
}>();

const emit = defineEmits(['itemAdicionado']);

const initialForm: IProdutoReceita = {
    id_produto_base: props.idProduto,
    id_receita_variacao: 0,
    quantidade: 1,
};

const form = ref<IProdutoReceita>({ ...initialForm });
const receitasDisponiveis = ref<IReceitaVariacao[]>([]);
const isLoading = ref(false);
const loadingList = ref(true);
const error = ref<string | null>(null);

onMounted(async () => {
    try {
        // Busca todas as receitas de variação para o select
        receitasDisponiveis.value = await ProdutoService.getReceitasVariacao(); 
    } catch (e) {
        error.value = "Erro ao carregar lista de receitas.";
    } finally {
        loadingList.value = false;
    }
});

async function handleSubmit() {
    isLoading.value = true;
    error.value = null;

    try {
        if (form.value.quantidade <= 0) {
            throw new Error("A quantidade deve ser maior ou igual a um.");
        }
        await ProdutoService.addProdutoReceita(form.value);
        emit('itemAdicionado');
        form.value = { ...initialForm }; 
    } catch (e) {
        error.value = (e as Error).message;
    } finally {
        isLoading.value = false;
    }
}
</script>

<style scoped>
.action-box {
    padding: 15px;
    background-color: #f0f0f0;
    border-radius: 4px;
    margin-bottom: 15px;
    border: 1px dashed #993399;
}
.form-group { margin-bottom: 10px; }
.form-group input, .form-group select { width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;}
.hint { font-size: 0.8em; color: #666; margin-top: 4px; display: block;}
.error-message { color: red; margin-top: 10px; }
</style>