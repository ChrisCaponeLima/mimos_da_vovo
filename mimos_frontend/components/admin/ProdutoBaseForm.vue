// /mimos_frontend/components/admin/ProdutoBaseForm.vue - V1.2 - Correção Definitiva de Setup e Propriedades

<template>
    <BaseCard>
        <h2>{{ formTitle }}</h2>
        <form @submit.prevent="handleSubmit" class="produto-base-form">
            
            <div class="form-group">
                <label for="nome">Nome do Produto Base</label>
                <input id="nome" v-model="form.nome" required placeholder="Ex: Naninha Urso, Boneca Clara, Capa de Caderneta" />
            </div>

            <div class="form-group">
                <label for="tamanhos">Tamanhos Disponíveis (separados por vírgula)</label>
                <input id="tamanhos" v-model="form.tamanhos" required placeholder="Ex: P, M, G, Único" />
                <small class="hint">Define as opções de tamanho para customização.</small>
            </div>

            <div class="form-group">
                <label for="descricao">Descrição (Opcional)</label>
                <textarea id="descricao" v-model="form.descricao" rows="2" placeholder="Breve descrição do produto..."></textarea>
            </div>

            <BaseButton type="submit" :disabled="isLoading">
                {{ isLoading ? 'Salvando...' : (form.id ? 'Atualizar Produto Base' : 'Cadastrar Produto Base') }}
            </BaseButton>

            <div v-if="error" class="error-message">{{ error }}</div>
        </form>
    </BaseCard>
</template>

<script setup lang="ts">
// Linha 17: IMPORTS ESSENCIAIS
import { ref, computed, watch } from 'vue'; 
import { ProdutoService } from '~/services/ProdutoService';
import type { IProdutoBase } from '~/src/interfaces/Produto'; 

const props = defineProps<{
    // A prop que vem do pai (/cadastros.vue)
    produtoToEdit: IProdutoBase | null; 
}>();

const emit = defineEmits(['formSuccess']);

const initialForm: IProdutoBase = {
    nome: '',
    tamanhos: 'Único',
    descricao: ''
};

const form = ref<IProdutoBase>({ ...initialForm });
const isLoading = ref(false);
const error = ref<string | null>(null);

// Linha 36: COMPUTED para o título
const formTitle = computed(() => {
    // Usa props.produtoToEdit com navegação segura (?)
    return props.produtoToEdit?.id ? `Editando: ${props.produtoToEdit.nome}` : 'Novo Produto Base';
});

// Linha 44: WATCH para sincronizar prop -> estado local
watch(() => props.produtoToEdit, (newVal) => {
    if (newVal) {
        // Modo de edição: carrega os dados
        form.value = { ...initialForm, ...newVal }; 
    } else {
        // Modo de criação: limpa o formulário
        form.value = { ...initialForm };
    }
}, { immediate: true }); // Executa imediatamente, o que é seguro por causa do "newVal"


async function handleSubmit() {
    isLoading.value = true;
    error.value = null;

    try {
        let result: IProdutoBase;

        if (form.value.id) {
            // Edição
            await ProdutoService.updateProdutoBase(form.value.id, form.value);
            result = form.value;
            alert(`Produto Base "${result.nome}" atualizado com sucesso!`);
        } else {
            // Criação
            result = await ProdutoService.createProdutoBase(form.value);
            alert(`Produto Base "${result.nome}" cadastrado com sucesso!`);
        }
        
        emit('formSuccess'); 

        if (!form.value.id) {
             form.value = { ...initialForm }; 
        }

    } catch (e) {
        error.value = (e as Error).message;
    } finally {
        isLoading.value = false;
    }
}
</script>

<style scoped>
/* Estilos omitidos */
</style>