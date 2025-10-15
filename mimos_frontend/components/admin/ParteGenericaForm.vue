// /mimos_frontend/components/admin/ParteGenericaForm.vue - V1.0 - Formulário de cadastro de Parte Genérica
<template>
    <BaseCard>
        <h3>{{ formTitle }}</h3>
        <form @submit.prevent="handleSubmit" class="parte-generica-form">
            
            <div class="form-group">
                <label for="nome">Nome da Parte Genérica</label>
                <input id="nome" v-model="form.nome" required placeholder="Ex: Cabeça, Braço, Perna, Corpo, Orelha" />
                <small class="hint">Define os blocos estruturais que compõem o produto.</small>
            </div>

            <BaseButton type="submit" :disabled="isLoading">
                {{ isLoading ? 'Salvando...' : 'Cadastrar Parte' }}
            </BaseButton>

            <div v-if="error" class="error-message">{{ error }}</div>
        </form>
    </BaseCard>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ProdutoService } from '~/services/ProdutoService';
import type { IParteGenerica } from '~/src/interfaces/Produto'; 

const props = defineProps<{
    formTitle: string;
}>();

const emit = defineEmits(['parteGenericaCreated']);

const initialForm: IParteGenerica = {
    nome: '',
};

const form = ref<IParteGenerica>({ ...initialForm });
const isLoading = ref(false);
const error = ref<string | null>(null);

async function handleSubmit() {
    isLoading.value = true;
    error.value = null;

    try {
        const novaParte = await ProdutoService.createParteGenerica(form.value);
        
        emit('parteGenericaCreated', novaParte); 

        form.value = { ...initialForm }; 
        alert(`Parte "${novaParte.nome}" cadastrada com sucesso!`);
        
    } catch (e) {
        error.value = (e as Error).message;
    } finally {
        isLoading.value = false;
    }
}
</script>

<style scoped>
.parte-generica-form {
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