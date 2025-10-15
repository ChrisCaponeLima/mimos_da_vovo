// /mimos_frontend/components/admin/ReceitaBordadoForm.vue - V1.1 - Padronização: Uso do useFormat
<template>
    <div class="action-box">
        <h3>Adicionar Bordado</h3>
        <form @submit.prevent="handleSubmit">
            <div class="form-group">
                <select v-model.number="form.id_bordado" required :disabled="listLoading">
                    <option :value="0" disabled>
                        {{ listLoading ? 'Carregando Bordados...' : 'Selecione o Bordado...' }}
                    </option>
                    <option v-for="bordado in bordadosDisponiveis" :key="bordado.id" :value="bordado.id">
                        {{ bordado.nome }} ({{ formatCurrency(bordado.custo_execucao) }})
                    </option>
                </select>
            </div>
            <div class="form-group">
                <input v-model.number="form.quantidade" type="number" step="1" required placeholder="Quantidade (vezes)" min="1" />
                <small class="hint">Normalmente é 1, mas pode ser 2 ou mais bordados por peça.</small>
            </div>
            
            <BaseButton type="submit" :disabled="isLoading || form.id_bordado === 0">
                {{ isLoading ? 'Adicionando...' : 'Adicionar Bordado' }}
            </BaseButton>
            <p v-if="error" class="error-message">{{ error }}</p>
        </form>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ReceitaService } from '~/services/ReceitaService';
import type { IBordado, IReceitaBordadoDetalhe } from '~/src/interfaces/Receita'; // Presumindo IReceita e IBordado
import { useFormat } from '~/composables/useFormat'; // Importação do Composable

// ----------------------------------------------------
// Setup de Props, Emits e Composable
// ----------------------------------------------------
const props = defineProps<{
    idReceita: number;
}>();

const emit = defineEmits(['itemAdicionado']);
const { formatCurrency } = useFormat(); // Uso do composable

// ----------------------------------------------------
// Estado
// ----------------------------------------------------
const initialForm: IReceitaBordadoDetalhe = {
    // Note: O id_receita_variacao estava sendo usado, mas vou manter idReceita como prop
    id_receita: props.idReceita, // Ajustado para id_receita se for o caso, mantendo o contexto da prop
    id_bordado: 0,
    quantidade: 1,
};

const form = ref<IReceitaBordadoDetalhe>({ ...initialForm });
const bordadosDisponiveis = ref<IBordado[]>([]);
const isLoading = ref(false);
const listLoading = ref(true);
const error = ref<string | null>(null);

// ----------------------------------------------------
// Funções
// ----------------------------------------------------
onMounted(async () => {
    try {
        // Presume que ReceitaService.getBordados() retorna todos os bordados cadastrados
        bordadosDisponiveis.value = await ReceitaService.getBordados(); 
    } catch (e) {
        error.value = "Erro ao carregar bordados.";
    } finally {
        listLoading.value = false;
    }
});

async function handleSubmit() {
    isLoading.value = true;
    error.value = null;

    try {
        if (form.value.quantidade <= 0) {
            throw new Error("A quantidade deve ser maior ou igual a um.");
        }
        
        // Cria o payload de envio, garantindo que o idReceita está no payload
        const payload = {
            ...form.value,
            // id_receita_variacao: props.idReceita, // Descomente/ajuste se for este o nome correto da chave no backend
        };
        
        await ReceitaService.addReceitaBordado(payload);
        
        emit('itemAdicionado');
        
        // Reseta o formulário, mantendo o ID da Receita
        form.value = { 
            ...initialForm,
            id_receita: props.idReceita 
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