// /mimos_frontend/components/admin/ReceitaProcessoForm.vue - V1.1 - Padronização: Uso do useFormat
<template>
    <div class="action-box">
        <h3>Adicionar Processo (M.O.)</h3>
        <form @submit.prevent="handleSubmit">
            <div class="form-group">
                <select v-model.number="form.id_processo" required :disabled="listLoading">
                    <option :value="0" disabled>
                        {{ listLoading ? 'Carregando Processos...' : 'Selecione o Processo...' }}
                    </option>
                    <option v-for="processo in processosDisponiveis" :key="processo.id" :value="processo.id">
                        {{ processo.nome }} ({{ formatCurrency(processo.custo_tempo_minuto) }}/min)
                    </option>
                </select>
            </div>
            <div class="form-group">
                <input v-model.number="form.tempo_minutos" type="number" step="0.1" required placeholder="Tempo Gasto (minutos)" min="0.1" />
                <small class="hint">Ex: 15.5 (minutos para costurar a parte).</small>
            </div>
            
            <BaseButton type="submit" :disabled="isLoading || form.id_processo === 0">
                {{ isLoading ? 'Adicionando...' : 'Adicionar Processo' }}
            </BaseButton>
            <p v-if="error" class="error-message">{{ error }}</p>
        </form>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ReceitaService } from '~/services/ReceitaService';
import { InsumoService } from '~/services/InsumoService'; // Service para buscar processos
import type { IProcesso } from '~/src/interfaces/Insumo';
import type { IReceitaProcessoDetalhe } from '~/src/interfaces/Receita';
import { useFormat } from '~/composables/useFormat'; // Importação do Composable

const props = defineProps<{
    idReceita: number;
}>();

const emit = defineEmits(['itemAdicionado']);
const { formatCurrency } = useFormat(); // Uso do Composable

const initialForm: IReceitaProcessoDetalhe = {
    // Mantendo o nome da chave que veio no código: id_receita_variacao
    id_receita_variacao: props.idReceita,
    id_processo: 0,
    tempo_minutos: 0,
};

const form = ref<IReceitaProcessoDetalhe>({ ...initialForm });
const processosDisponiveis = ref<IProcesso[]>([]);
const isLoading = ref(false);
const listLoading = ref(true);
const error = ref<string | null>(null);

onMounted(async () => {
    try {
        // Correto: buscando do InsumoService (que lida com Processos)
        processosDisponiveis.value = await InsumoService.getProcessos(); 
    } catch (e) {
        error.value = "Erro ao carregar processos.";
    } finally {
        listLoading.value = false;
    }
});

async function handleSubmit() {
    isLoading.value = true;
    error.value = null;

    try {
        if (form.value.tempo_minutos <= 0) {
            throw new Error("O tempo consumido deve ser maior que zero.");
        }
        await ReceitaService.addReceitaProcesso(form.value);
        emit('itemAdicionado');
        // Reseta o formulário, mantendo o ID da Receita
        form.value = { 
            ...initialForm, 
            id_receita_variacao: props.idReceita 
        }; 
    } catch (e) {
        error.value = (e as Error).message;
    } finally {
        isLoading.value = false;
    }
}
</script>

<style scoped>
/* Omissão de CSS - Mantendo o estilo da página mãe */
.action-box {
    padding: 15px;
    background-color: #f0f0f0;
    border-radius: 4px;
    margin-bottom: 15px;
    border: 1px dashed #ccc;
}
.form-group { margin-bottom: 10px; }
.form-group input, .form-group select { width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;}
.hint { font-size: 0.8em; color: #666; margin-top: 4px; display: block;}
.error-message { color: red; margin-top: 10px; }
</style>