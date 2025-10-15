// /mimos_frontend/pages/admin/configuracoes/financeiro.vue - V1.0 - Configurações de Taxas e Margem
<template>
    <NuxtLayout name="admin-layout">
        <h1>Configurações Financeiras</h1>

        <BaseCard class="config-card">
            <h2>Taxas e Margem de Lucro Global</h2>
            <p class="hint">Valores em porcentagem (Ex: 0.10 para 10%). Estes valores afetam o cálculo do Preço de Venda Sugerido em todos os produtos.</p>
            
            <form @submit.prevent="handleSave">
                
                <div class="form-group">
                    <label for="embalagem">Taxa de Embalagem (%)</label>
                    <input id="embalagem" v-model.number="form.taxa_embalagem" type="number" step="0.01" min="0" max="1" required />
                    <small class="hint-input">Valor aplicado sobre o Custo Base. (Ex: 0.05 = 5%)</small>
                </div>

                <div class="form-group">
                    <label for="impostos">Taxa de Impostos/Tributos (%)</label>
                    <input id="impostos" v-model.number="form.taxa_impostos" type="number" step="0.01" min="0" max="1" required />
                    <small class="hint-input">Valor aplicado sobre o Custo Base. (Ex: 0.08 = 8%)</small>
                </div>

                <div class="form-group">
                    <label for="comissao">Taxa de Comissão/Plataforma (%)</label>
                    <input id="comissao" v-model.number="form.taxa_comissao" type="number" step="0.01" min="0" max="1" required />
                    <small class="hint-input">Valor aplicado sobre o Custo Base (Ex: comissão do marketplace/site).</small>
                </div>

                <div class="form-group lucros">
                    <label for="lucro">Margem de Lucro Mínima Desejada (%)</label>
                    <input id="lucro" v-model.number="form.margem_lucro_minima" type="number" step="0.01" min="0" max="2" required />
                    <small class="hint-input">Margem aplicada sobre (Custo Base + Taxas). (Ex: 0.50 = 50% de lucro).</small>
                </div>

                <BaseButton type="submit" :disabled="isLoading">
                    {{ isLoading ? 'Salvando...' : 'Salvar Configurações' }}
                </BaseButton>

                <p v-if="successMessage" class="success-message">{{ successMessage }}</p>
                <p v-if="error" class="error-message">{{ error }}</p>
            </form>
        </BaseCard>
    </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ProdutoService } from '~/services/ProdutoService';
import type { IConfiguracaoFinanceira } from '~/src/interfaces/Produto';

definePageMeta({
    layout: false 
});

const initialForm: IConfiguracaoFinanceira = {
    id: 1, // Fixo
    taxa_embalagem: 0,
    taxa_impostos: 0,
    taxa_comissao: 0,
    margem_lucro_minima: 0,
};

const form = ref<IConfiguracaoFinanceira>({ ...initialForm });
const isLoading = ref(false);
const error = ref<string | null>(null);
const successMessage = ref<string | null>(null);

async function fetchConfig() {
    isLoading.value = true;
    error.value = null;
    try {
        const config = await ProdutoService.getConfiguracaoFinanceira();
        form.value = config;
    } catch (e) {
        error.value = (e as Error).message;
    } finally {
        isLoading.value = false;
    }
}

async function handleSave() {
    isLoading.value = true;
    error.value = null;
    successMessage.value = null;

    try {
        await ProdutoService.updateConfiguracaoFinanceira(form.value);
        successMessage.value = 'Configurações salvas com sucesso!';
    } catch (e) {
        error.value = (e as Error).message;
    } finally {
        isLoading.value = false;
    }
}

onMounted(fetchConfig);
</script>

<style scoped>
.config-card {
    max-width: 600px;
    margin-top: 20px;
}
.hint {
    margin-bottom: 20px;
    font-size: 0.9em;
    color: #666;
}
form {
    display: flex;
    flex-direction: column;
    gap: 15px;
}
.form-group {
    display: flex;
    flex-direction: column;
    padding: 10px;
    border: 1px solid #eee;
    border-radius: 4px;
}
.form-group label {
    font-weight: 600;
    margin-bottom: 5px;
}
.form-group input {
    padding: 8px;
    border: 1px solid #ccc;
    border-radius: 4px;
    width: 100%;
    box-sizing: border-box;
}
.hint-input {
    font-size: 0.8em;
    color: #999;
    margin-top: 5px;
}
.lucros {
    border-color: #993399;
    background-color: #fff5f5;
}
.error-message {
    color: red;
    margin-top: 10px;
}
.success-message {
    color: green;
    margin-top: 10px;
}
</style>