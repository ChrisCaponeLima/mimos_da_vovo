// /mimos_frontend/components/admin/InsumoForm.vue - V1.9 - Ajuste de Estado: Limpando o formulário após a criação
<template>
    <BaseCard>
        <h2>{{ formTitle }}</h2> 
        <form @submit.prevent="handleSubmit" class="insumo-form">
            
            <div class="form-group">
                <label for="nome">Nome do Insumo</label>
                <input id="nome" v-model="form.nome" required placeholder="Ex: Linha de algodão, Olho de segurança, Feltro" />
            </div>

            <div class="form-group-row">
                <div class="form-group">
                    <label for="unidade_compra">Unidade de Compra</label>
                    <select id="unidade_compra" v-model="form.unidade_compra" required>
                        <option value="" disabled>Selecione a unidade</option>
                        <option value="unidade">Unidade (un)</option>
                        <option value="m">Metro (m)</option>
                        <option value="kg">Quilograma (kg)</option>
                        <option value="pacote">Pacote</option>
                        <option value="rolo">Rolo</option>
                    </select>
                    <small class="hint">A forma como você compra este insumo no fornecedor.</small>
                </div>
                
                <div class="form-group">
                    <label for="custo_unitario">Custo na Compra (R$)</label>
                    <input id="custo_unitario" v-model.number="form.custo_unitario" type="number" step="0.01" required min="0.01" />
                    <small class="hint">Custo total do pacote/rolo/unidade.</small>
                </div>
            </div>

            <div class="form-group" v-if="form.unidade_compra && form.unidade_compra !== 'unidade'">
                <label for="metragem_total">Metragem ou Peso Total na Compra ({{ form.unidade_compra }})</label>
                <input 
                    id="metragem_total" 
                    v-model.number="form.metragem_total" 
                    type="number" 
                    step="0.01" 
                    :required="form.unidade_compra && form.unidade_compra !== 'unidade'"
                    min="0.01"
                    :placeholder="form.unidade_compra === 'm' ? 'Ex: 1000 metros no rolo' : 'Ex: 1 kg no pacote'"
                />
                <small class="hint">Quantos metros (ou kg) vêm na embalagem que você compra.</small>
            </div>

            <div class="form-group custo-calculado" v-if="isRateCalculated">
                <label>Custo por {{ displayUnitLabel }} (Calculado)</label>
                <p class="valor-calculado">
                    {{ formatCurrency(calculatedCostRate) }}
                </p>
            </div>
            
            <div class="form-group">
                <label for="estoque_atual">Estoque Atual (Unidades)</label>
                <input id="estoque_atual" v-model.number="form.estoque_atual" type="number" step="any" min="0" />
            </div>

            <div class="actions">
                <BaseButton type="submit" :disabled="isLoading || !isFormValid">
                    {{ isLoading 
                        ? (props.insumoToEdit ? 'Atualizando...' : 'Salvando...') 
                        : (props.insumoToEdit ? 'Atualizar Insumo' : 'Cadastrar Insumo') 
                    }}
                </BaseButton>

                <BaseButton 
                    v-if="props.insumoToEdit" 
                    type="button" 
                    class="btn-cancel" 
                    @click="emit('cancelEdit')"
                    :disabled="isLoading"
                >
                    Cancelar Edição
                </BaseButton>
            </div>

            <div v-if="error" class="error-message">{{ error }}</div>
        </form>
    </BaseCard>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { InsumoService } from '~/services/InsumoService';
import type { IInsumo } from '~/src/interfaces/Insumo';
import { useFormat } from '~/composables/useFormat';

// ----------------------------------------------------
// Setup de Props, Emits e Composable
// ----------------------------------------------------
const props = defineProps<{
    formTitle: string;
    insumoToEdit: IInsumo | null; 
}>();

const emit = defineEmits(['insumoCreated', 'insumoUpdated', 'cancelEdit']);
const { formatCurrency, formatNumber } = useFormat(); 

// ----------------------------------------------------
// Estado
// ----------------------------------------------------
const initialForm: IInsumo = {
    nome: '',
    unidade_compra: '',
    custo_unitario: 0,
    metragem_total: null,
    custo_por_metro: null,
    estoque_atual: 0,
};

const form = ref<IInsumo>({ ...initialForm });
const isLoading = ref(false);
const error = ref<string | null>(null);

// ----------------------------------------------------
// Lógica Computada
// ----------------------------------------------------

/**
 * Calcula o custo por unidade base (metro ou kg).
 */
const calculatedCostRate = computed(() => {
    const custo = form.value.custo_unitario || 0;
    const metragem = form.value.metragem_total || 0;
    
    if (custo > 0 && metragem > 0) {
        // Arredondando para 4 casas decimais para precisão de centavos
        return Math.round((custo / metragem) * 10000) / 10000;
    }
    return 0;
});

const isRateCalculated = computed(() => {
    return form.value.unidade_compra && 
                form.value.unidade_compra !== 'unidade' && 
                calculatedCostRate.value > 0;
});

const displayUnitLabel = computed(() => {
    if (form.value.unidade_compra === 'm') return 'Metro';
    if (form.value.unidade_compra === 'kg') return 'Kg';
    return form.value.unidade_compra;
});

const isFormValid = computed(() => {
    // Validação básica de campos obrigatórios
    if (!form.value.nome || !form.value.unidade_compra || form.value.custo_unitario <= 0) {
        return false;
    }
    
    // Validação de metragem/peso se a unidade não for 'unidade'
    if (form.value.unidade_compra !== 'unidade' && (form.value.metragem_total === null || form.value.metragem_total <= 0)) {
        return false;
    }

    return true;
});


// ----------------------------------------------------
// WATCHER: Carrega os dados de edição ou reseta o formulário
// ----------------------------------------------------
watch(() => props.insumoToEdit, (newInsumo) => {
    // V1.5 DEBUG: console.log('INSUMO_FORM_WATCHER: Disparado. Novo Insumo:', newInsumo?.id);

    if (newInsumo && newInsumo.id) {
        // Modo Edição: Copia os dados
        // Utilizamos o spread para garantir que não estamos editando a prop diretamente.
        form.value = { ...newInsumo };
        error.value = null;
    } else {
        // Modo Criação ou Edição Cancelada: Reseta o formulário
        form.value = { ...initialForm };
    }
}, { immediate: true }); 

// ----------------------------------------------------
// Função de Submissão (Criar ou Atualizar)
// ----------------------------------------------------
async function handleSubmit() {
    if (!isFormValid.value) return;

    isLoading.value = true;
    error.value = null;

    try {
        let insumoToSend: Partial<IInsumo> = { ...form.value }; 
        
        // 1. Atualiza o custo por metro/kg antes de enviar
        insumoToSend.custo_por_metro = isRateCalculated.value ? calculatedCostRate.value : null;

        // 2. Garante que campos não aplicáveis sejam nulos (API cleaner)
        if (insumoToSend.unidade_compra === 'unidade') {
            insumoToSend.metragem_total = null;
        }

        let resultInsumo: IInsumo;

        if (props.insumoToEdit && props.insumoToEdit.id) {
            // MODO EDIÇÃO
            // O ID deve ser passado como string, conforme a tipagem no InsumoService
            resultInsumo = await InsumoService.updateInsumo(String(props.insumoToEdit.id), insumoToSend);
            emit('insumoUpdated', resultInsumo); 
            alert(`Insumo "${resultInsumo.nome}" atualizado com sucesso!`);
            // Nota: O reset de form é feito pelo watcher na página principal (insumoToEdit = null)
        } else {
            // MODO CRIAÇÃO
            resultInsumo = await InsumoService.createInsumo(insumoToSend as IInsumo); 
            emit('insumoCreated', resultInsumo); 
            alert(`Insumo "${resultInsumo.nome}" cadastrado com sucesso!`);
            
            // 3. *O GRANDE AJUSTE:* Reseta o estado local do formulário após a criação
            form.value = { ...initialForm };
        }
        
    } catch (e) {
        error.value = (e as Error).message;
        console.error("Erro no InsumoForm (handleSubmit):", e);
    } finally {
        isLoading.value = false;
    }
}
</script>

<style scoped>
/* Estilos mantidos para o componente */
.insumo-form {
    display: grid;
    gap: 20px;
}
.form-group {
    display: flex;
    flex-direction: column;
}
.form-group-row {
    display: flex;
    gap: 15px;
}
.form-group-row > .form-group {
    flex: 1;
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
.custo-calculado {
    background-color: #e8f5e9; /* Light green */
    padding: 11px; /* Aumentado para melhor visualização */
    border-radius: 4px;
    border: 1px solid #4caf50; /* Green */
}
.valor-calculado {
    font-size: 1.2em;
    font-weight: 700;
    color: #2e7d32;
    margin: 5px 0 0 0;
}

.actions {
    display: flex;
    gap: 10px;
    margin-top: 10px;
}

.actions .btn-cancel {
    background-color: #ccc;
    color: #333;
}
.actions .btn-cancel:hover {
    background-color: #bbb;
}
</style>