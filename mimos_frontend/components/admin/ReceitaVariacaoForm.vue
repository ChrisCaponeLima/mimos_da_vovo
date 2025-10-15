// /mimos_frontend/components/admin/ReceitaVariacaoForm.vue - V1.0 - Formulário de cadastro de Receita de Variação
<template>
    <BaseCard>
        <h3>{{ formTitle }}</h3>
        <form @submit.prevent="handleSubmit" class="receita-form">
            
            <div class="form-group">
                <label for="id_variacao_parte">Variação de Parte (Ex: Perna com Sapato)</label>
                <select id="id_variacao_parte" v-model.number="form.id_variacao_parte" required>
                    <option :value="0" disabled>Selecione a Variação...</option>
                    <option v-for="variacao in variacoesParte" :key="variacao.id" :value="variacao.id">
                        {{ variacao.parte_generica_nome }} - {{ variacao.nome_variacao }}
                    </option>
                </select>
                <small class="hint" v-if="variacoesParte.length === 0">Cadastre Variações de Parte primeiro.</small>
            </div>

            <div class="form-group">
                <label for="tamanho">Tamanho</label>
                <input id="tamanho" v-model="form.tamanho" required placeholder="Ex: P, M, G, Único" />
                <small class="hint">Defina o tamanho exato da variação (Ex: Perna no tamanho M).</small>
            </div>

            <BaseButton type="submit" :disabled="isLoading || variacoesParte.length === 0">
                {{ isLoading ? 'Salvando...' : 'Criar Receita Base' }}
            </BaseButton>

            <div v-if="error" class="error-message">{{ error }}</div>
        </form>
    </BaseCard>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ProdutoService } from '~/services/ProdutoService';
import type { IVariacaoParte, IReceitaVariacao } from '~/src/interfaces/Produto'; 

const props = defineProps<{
    formTitle: string;
}>();

const emit = defineEmits(['receitaVariacaoCreated']);

// Estado de dados
const variacoesParte = ref<IVariacaoParte[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);

const initialForm: IReceitaVariacao = {
    id_variacao_parte: 0,
    tamanho: 'Único',
};

const form = ref<IReceitaVariacao>({ ...initialForm });

onMounted(async () => {
    try {
        variacoesParte.value = await ProdutoService.getVariacoesParte();
    } catch (e) {
        // Ignora erro de lista (apenas impede o cadastro)
    }
});

async function handleSubmit() {
    isLoading.value = true;
    error.value = null;

    try {
        const novaReceita = await ProdutoService.createReceitaVariacao(form.value);
        
        // Adiciona dados de display para feedback
        const variacao = variacoesParte.value.find(v => v.id === novaReceita.id_variacao_parte);
        
        emit('receitaVariacaoCreated', { 
            ...novaReceita, 
            nome_variacao: variacao?.nome_variacao, 
            parte_generica_nome: variacao?.parte_generica_nome 
        }); 

        form.value = { ...initialForm }; 
        alert(`Receita Base para ${variacao?.nome_variacao} (Tamanho ${novaReceita.tamanho}) criada com sucesso!`);
        
    } catch (e) {
        error.value = (e as Error).message;
    } finally {
        isLoading.value = false;
    }
}
</script>

<style scoped>
/* Omissão de CSS duplicado. As classes base-button e form-group já estão definidas. */
</style>