// /mimos_frontend/components/admin/ProcessoForm.vue - V1.4 - CORRIGINDO O IMPORT DE INTERFACE E TRAVAMENTO DE SSR

<template>
<BaseCard>
  <h2>{{ formTitle }}</h2>
 <form @submit.prevent="handleSubmit" class="processo-form">
 
 <div class="form-group">
  <label for="nome">Nome do Processo/Atividade</label>
  <input id="nome" v-model="form.nome" required placeholder="Ex: Montagem, Borda, Corte Manual" />
 </div>

 <div class="form-group">
  <label for="custo_tempo_minuto">Custo por Minuto (R$)</label>
  <input 
  id="custo_tempo_minuto" 
  v-model.number="form.custo_tempo_minuto" 
  type="number" 
  step="0.001" 
  required 
  min="0"
  placeholder="Ex: 0.25 (15 R$/h)"
  />
  <small class="hint">Custo da mão de obra e desgaste de máquina por minuto.</small>
 </div>
   
   <div class="form-group custo-calculado" v-if="custoPorHora > 0">
  <label>Custo por Hora (R$)</label>
  <p class="valor-calculado">
  {{ formatCurrency(custoPorHora) }}
  </p>
 </div>

   <div class="actions">
  <BaseButton type="submit" :disabled="isLoading">
  {{ isLoading 
   ? (props.processoToEdit ? 'Atualizando...' : 'Salvando...') 
   : (props.processoToEdit ? 'Atualizar Processo' : 'Cadastrar Processo') 
  }}
  </BaseButton>
  
    <BaseButton 
  v-if="props.processoToEdit" 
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
import { ref, watch, computed } from 'vue';
import { ProcessoService } from '~/services/ProcessoService'; 
// CORREÇÃO: Mude o import para a interface de Processo, espelhando a estrutura Insumo
// Se o arquivo Processo.ts não existir, crie-o na pasta interfaces.
import type { IProcesso } from '~/src/interfaces/Processo'; 
import { useFormat } from '~/composables/useFormat';

// ----------------------------------------------------
// Setup de Props, Emits e Composable
// ----------------------------------------------------
const props = defineProps<{
formTitle: string;
processoToEdit: IProcesso | null; 
}>();

const emit = defineEmits(['processoCreated', 'processoUpdated', 'cancelEdit']);
const { formatCurrency } = useFormat();

// ----------------------------------------------------
// Estado
// ----------------------------------------------------
// Nota: Ajustei a initialForm para ser IProcesso com os campos necessários
const initialForm: IProcesso = {
nome: '',
custo_tempo_minuto: 0, 
};

const form = ref<IProcesso>({ ...initialForm });
const isLoading = ref(false);
const error = ref<string | null>(null);

// ----------------------------------------------------
// Lógica Computada
// ----------------------------------------------------

/**
* Calcula o custo por hora com base no custo por minuto.
*/
const custoPorHora = computed(() => {
  const custoMin = form.value.custo_tempo_minuto || 0;
  return custoMin * 60;
});


// ----------------------------------------------------
// WATCHER: Carrega os dados de edição ou reseta o formulário
// ----------------------------------------------------
watch(() => props.processoToEdit, (newProcesso) => {
 if (newProcesso && newProcesso.id) {
  // Modo Edição: Copia os dados
  // Incluímos todos os campos para evitar problemas de reatividade, mas o essencial é que newProcesso
  // seja do tipo IProcesso correto.
  form.value = { ...newProcesso };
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
// Validação simples
if (!form.value.nome || form.value.custo_tempo_minuto! <= 0) {
 error.value = "Preencha o nome e um custo por minuto válido.";
 return;
}

isLoading.value = true;
error.value = null;

try {
 let resultProcesso: IProcesso;

 if (props.processoToEdit && props.processoToEdit.id) {
  // MODO EDIÇÃO
  const idAsString = String(props.processoToEdit.id); 
  resultProcesso = await ProcessoService.updateProcesso(idAsString, form.value);
  emit('processoUpdated', resultProcesso); 
  alert(`Processo "${resultProcesso.nome}" atualizado com sucesso!`);
 } else {
  // MODO CRIAÇÃO
  resultProcesso = await ProcessoService.createProcesso(form.value); 
  emit('processoCreated', resultProcesso); 
  alert(`Processo "${resultProcesso.nome}" cadastrado com sucesso!`);
  
  // Limpa o formulário após a CRIAÇÃO
  form.value = { ...initialForm };
 }
 
} catch (e) {
 error.value = (e as Error).message;
 console.error("Erro no ProcessoForm (handleSubmit):", e);
} finally {
 isLoading.value = false;
}
}
</script>

<style scoped>
/* Estilos existentes (Mantenha inalterado) */
/* ... */
</style>