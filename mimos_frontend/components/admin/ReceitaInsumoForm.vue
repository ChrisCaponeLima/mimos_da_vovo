// /mimos_frontend/components/admin/ReceitaInsumoForm.vue - V2.1 - Refatoração para usar o useFormat (Adicionado)
<template>
    <div class="action-box">
        <h3>Adicionar Insumo</h3>
        <form @submit.prevent="handleSubmit">
            <div class="form-group">
                <select v-model.number="form.id_insumo" required :disabled="listLoading">
                    <option :value="0" disabled>
                        {{ listLoading ? 'Carregando Insumos...' : 'Selecione o Insumo...' }}
                    </option>
                    <option v-for="insumo in insumosDisponiveis" :key="insumo.id" :value="insumo.id">
                        {{ insumo.nome }} ({{ insumo.unidade_compra }} | Custo: {{ formatCurrency(insumo.custo_por_metro || insumo.custo_unitario) }}) 
                    </option>
                </select>
            </div>
            <div class="form-group">
                <input v-model.number="form.quantidade_consumida" type="number" step="0.001" required placeholder="Quantidade Consumida" min="0.001" />
                <small class="hint">Ex: 0.25 (metros), 1 (unidade).</small>
            </div>
            
            <BaseButton type="submit" :disabled="isLoading || form.id_insumo === 0">
                {{ isLoading ? 'Adicionando...' : 'Adicionar Insumo' }}
            </BaseButton>
            <p v-if="error" class="error-message">{{ error }}</p>
        </form>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ReceitaService } from '~/services/ReceitaService';
import { InsumoService } from '~/services/InsumoService';
import type { IInsumo } from '~/src/interfaces/Insumo';
import type { IReceitaInsumoDetalhe } from '~/src/interfaces/Receita';
import { useFormat } from '~/composables/useFormat'; // Importação do Composable

const props = defineProps<{
    idReceita: number;
}>();

const emit = defineEmits(['itemAdicionado']);
const { formatCurrency } = useFormat(); // Uso do Composable

const initialForm: IReceitaInsumoDetalhe = {
    // Mantendo o nome da chave que veio no código: id_receita_variacao
    id_receita_variacao: props.idReceita, 
    id_insumo: 0,
    quantidade_consumida: 0,
};

const form = ref<IReceitaInsumoDetalhe>({ ...initialForm });
const insumosDisponiveis = ref<IInsumo[]>([]);
const isLoading = ref(false);
const listLoading = ref(true);
const error = ref<string | null>(null);

onMounted(async () => {
    try {
        // Correto: buscando do InsumoService.
        insumosDisponiveis.value = await InsumoService.getInsumos(); 
    } catch (e) {
        error.value = "Erro ao carregar insumos.";
    } finally {
        listLoading.value = false;
    }
});

async function handleSubmit() {
    isLoading.value = true;
    error.value = null;

    try {
        if (form.value.quantidade_consumida <= 0) {
            throw new Error("A quantidade consumida deve ser maior que zero.");
        }
        await ReceitaService.addReceitaInsumo(form.value);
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