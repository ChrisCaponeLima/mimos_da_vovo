// /mimos_frontend/components/admin/BordadoForm.vue - V1.0 - Formulário de cadastro de Bordados
<template>
    <BaseCard>
        <h2>{{ formTitle }}</h2>
        <form @submit.prevent="handleSubmit" class="bordado-form">
            
            <div class="form-group">
                <label for="nome">Nome do Bordado</label>
                <input id="nome" v-model="form.nome" required placeholder="Ex: Olhos Padrão, Nome Personalizado" />
            </div>

            <div class="form-group">
                <label for="custo_execucao">Custo de Execução (R$)</label>
                <input 
                    id="custo_execucao" 
                    v-model.number="form.custo_execucao" 
                    type="number" 
                    step="0.01" 
                    required 
                    min="0"
                    placeholder="Ex: 5.50 (Custo Fixo por bordado)"
                />
                <small class="hint">Custo fixo da execução (inclui linha e amortização da máquina).</small>
            </div>

            <BaseButton type="submit" :disabled="isLoading">
                {{ isLoading ? 'Salvando...' : 'Cadastrar Bordado' }}
            </BaseButton>

            <div v-if="error" class="error-message">{{ error }}</div>
        </form>
    </BaseCard>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { BordadoService } from '~/services/BordadoService'; // Assumindo BordadoService
import type { IBordado } from '~/src/interfaces/Produto'; // Tipagem do Bordado

const props = defineProps<{
    formTitle: string;
}>();

const emit = defineEmits(['bordadoCreated']);

const initialForm: IBordado = {
    nome: '',
    custo_execucao: 0,
};

const form = ref<IBordado>({ ...initialForm });
const isLoading = ref(false);
const error = ref<string | null>(null);

async function handleSubmit() {
    isLoading.value = true;
    error.value = null;

    try {
        const novoBordado = await BordadoService.createBordado(form.value);
        
        emit('bordadoCreated', novoBordado); 

        form.value = { ...initialForm }; 
        alert(`Bordado "${novoBordado.nome}" cadastrado com sucesso!`);
        
    } catch (e) {
        error.value = (e as Error).message;
    } finally {
        isLoading.value = false;
    }
}
</script>

<style scoped>
.bordado-form { display: grid; gap: 20px; }
.form-group { display: flex; flex-direction: column; }
.form-group label { font-weight: 600; margin-bottom: 5px; }
.hint { font-size: 0.8em; color: #666; margin-top: 5px; }
.error-message { padding: 10px; background-color: #fdd; border: 1px solid #f00; color: #900; border-radius: 4px; }
</style>