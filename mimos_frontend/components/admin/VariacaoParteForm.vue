// /mimos_frontend/components/admin/VariacaoParteForm.vue - V1.0 - Formulário de cadastro de Variação de Parte
<template>
    <BaseCard>
        <h3>{{ formTitle }}</h3>
        <form @submit.prevent="handleSubmit" class="variacao-form">
            
            <div class="form-group">
                <label for="id_parte_generica">Parte Genérica (Ex: Braço)</label>
                <select id="id_parte_generica" v-model.number="form.id_parte_generica" required>
                    <option :value="0" disabled>Selecione a Parte...</option>
                    <option v-for="parte in partesGenericas" :key="parte.id" :value="parte.id">{{ parte.nome }}</option>
                </select>
                <small class="hint" v-if="partesGenericas.length === 0">Cadastre Partes Genéricas primeiro na tela de Produtos Base.</small>
            </div>

            <div class="form-group">
                <label for="nome_variacao">Nome da Variação (Ex: Braço Simples, Braço com Luva)</label>
                <input id="nome_variacao" v-model="form.nome_variacao" required placeholder="Ex: Simples, Com Sapato, Padrão" />
            </div>

            <BaseButton type="submit" :disabled="isLoading || partesGenericas.length === 0">
                {{ isLoading ? 'Salvando...' : 'Cadastrar Variação' }}
            </BaseButton>

            <div v-if="error" class="error-message">{{ error }}</div>
        </form>
    </BaseCard>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ProdutoService } from '~/services/ProdutoService';
import type { IParteGenerica, IVariacaoParte } from '~/src/interfaces/Produto'; 

const props = defineProps<{
    formTitle: string;
}>();

const emit = defineEmits(['variacaoParteCreated']);

// Estado de dados
const partesGenericas = ref<IParteGenerica[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);

const initialForm: IVariacaoParte = {
    id_parte_generica: 0,
    nome_variacao: '',
};

const form = ref<IVariacaoParte>({ ...initialForm });

onMounted(async () => {
    try {
        partesGenericas.value = await ProdutoService.getPartesGenericas();
    } catch (e) {
        // Ignora erro de lista (apenas impede o cadastro)
    }
});

async function handleSubmit() {
    isLoading.value = true;
    error.value = null;

    try {
        const novaVariacao = await ProdutoService.createVariacaoParte(form.value);
        
        // Adiciona o nome da parte para feedback visual
        const nomeParte = partesGenericas.value.find(p => p.id === novaVariacao.id_parte_generica)?.nome;

        emit('variacaoParteCreated', { ...novaVariacao, parte_generica_nome: nomeParte }); 

        form.value = { ...initialForm }; 
        alert(`Variação "${novaVariacao.nome_variacao}" para a parte "${nomeParte}" cadastrada com sucesso!`);
        
    } catch (e) {
        error.value = (e as Error).message;
    } finally {
        isLoading.value = false;
    }
}
</script>

<style scoped>
.variacao-form {
    display: flex;
    flex-direction: column;
    gap: 15px;
}
.form-group {
    display: flex;
    flex-direction: column;
}
.form-group label {
    font-weight: 600;
    margin-bottom: 5px;
}
.hint {
    font-size: 0.8em;
    color: #666;
    margin-top: 5px;
}
.error-message {
    padding: 10px;
    background-color: #fdd;
    border: 1px solid #f00;
    color: #900;
    border-radius: 4px;
}
</style>