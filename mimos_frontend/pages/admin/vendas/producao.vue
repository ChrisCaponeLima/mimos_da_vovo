// /mimos_frontend/pages/admin/vendas/producao.vue - V1.0 - Confirmação e Envio para Confecção (Checkout de Produção)
<template>
    <NuxtLayout name="admin-layout">
        <BaseLoading v-if="loading.page" text="Carregando itens para produção..." />
        <BaseError v-else-if="error.page" :message="error.page" />

        <div v-else class="producao-checkout-container">
            <header class="page-header">
                <h1>Confirmação de Produção e Envio</h1>
                <p>Revise os itens e envie a Ordem de Produção para a Confecção e o Estoque.</p>
            </header>

            <div class="checkout-grid">
                
                <BaseCard class="col-itens">
                    <h2>Itens a Produzir (Simulação)</h2>
                    
                    <div v-for="item in itensParaProducao" :key="item.id" class="item-producao">
                        <div class="item-header">
                            <strong>{{ item.produtoNome }} ({{ item.tamanho }}) - Qtde: {{ item.quantidade }}</strong>
                            <BaseButton small danger @click="removeItem(item.id)">Remover</BaseButton>
                        </div>
                        <p class="customizacao-list">
                            Variações: 
                            <span v-for="(receitaId, parte) in item.customizacao" :key="receitaId" class="tag-variacao">
                                {{ parte }} (ID: {{ receitaId }})
                            </span>
                        </p>
                        <div class="item-footer">
                            <span>Custo Unitário: {{ formatCurrency(item.custoUnitario) }}</span>
                            <span class="custo-total-item">Custo Total: {{ formatCurrency(item.custoUnitario * item.quantidade) }}</span>
                        </div>
                    </div>
                    
                    <BaseError v-if="itensParaProducao.length === 0" message="Nenhum item adicionado para produção. Volte e crie um novo." />

                    <div v-if="itensParaProducao.length > 0" class="resumo-custo-total">
                        <p>Custo Total Previsto (Materiais + M.O.): 
                            <span class="custo-valor">{{ formatCurrency(custoTotalGeral) }}</span>
                        </p>
                        <p class="lucro-previsto">
                            Preço de Venda Total Sugerido: 
                            <span class="preco-valor">{{ formatCurrency(precoTotalGeral) }}</span>
                        </p>
                    </div>
                </BaseCard>

                <BaseCard class="col-detalhes">
                    <h2>Detalhes da Ordem de Produção</h2>

                    <BaseInput 
                        label="Referência/Cliente (Opcional)"
                        v-model="ordemDetails.referencia"
                        placeholder="Nome do Cliente ou Número da Venda Externa"
                        class="mb-3"
                    />

                    <BaseTextarea
                        label="Observações da Produção"
                        v-model="ordemDetails.observacoes"
                        placeholder="Instruções especiais para a costureira ou bordadeira."
                        class="mb-5"
                    />
                    
                    <h3 class="envio-title">Ações de Envio e Finalização</h3>
                    
                    <BaseButton 
                        large 
                        primary 
                        :loading="loading.producao"
                        :disabled="!itensParaProducao.length || loading.producao"
                        @click="handleConfirmarProducao"
                        class="confirmar-btn"
                    >
                        <i class="fas fa-check-circle"></i> Confirmar Ordem (Baixar Estoque & Gerar Arquivos)
                    </BaseButton>
                    
                    <div class="mt-4 info-producao-status">
                        <p class="mb-2"><i class="fas fa-box-open"></i> O que acontece ao confirmar:</p>
                        <ul>
                            <li>O estoque dos insumos é baixado automaticamente.</li>
                            <li>Os arquivos de bordado são copiados para a pasta `/Envio/`.</li>
                            <li>Uma **Lista de Corte** (relatório de materiais) é gerada.</li>
                            <li>O pedido é registrado no Histórico de Pedidos de Produção.</li>
                        </ul>
                    </div>
                    
                    <BaseButton 
                        large 
                        secondary 
                        @click="handleCopiarParaPendrive"
                        :disabled="!ordemFinalizada || loading.pendrive"
                        class="mt-4"
                    >
                        <i class="fas fa-usb"></i> Copiar Arquivos para Pendrive
                    </BaseButton>

                </BaseCard>
            </div>
        </div>
    </NuxtLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { VendaService } from '~/services/VendaService'; // Usado para finalizar a produção
import type { IItemCustomizado, IOrdemProducaoDetalhe } from '~/src/interfaces/Venda'; 

// Hooks e Composable
const { formatCurrency } = useFormat();

definePageMeta({
    layout: false 
});

// ----------------------------------------------------
// Estado Global
// ----------------------------------------------------
const loading = ref({ page: true, producao: false, pendrive: false });
const error = ref({ page: null as string | null, producao: null as string | null });

const ordemDetails = ref({
    referencia: '',
    observacoes: '',
});

const ordemFinalizada = ref(false); // Flag para liberar o botão de Pendrive

// Mockup: Simulação dos Itens Customizados vindos da página anterior
// Na implementação real, isso seria via Pinia Store, Query Params, ou buscando um "rascunho" do pedido.
const itensParaProducao = ref<IItemCustomizado[]>([
    {
        id: 1,
        produtoNome: 'Naninha Urso',
        tamanho: 'M',
        quantidade: 2,
        customizacao: { 'Cabeça': 101, 'Braço': 205, 'Perna': 301 }, // Parte: Receita_Variacao ID
        custoUnitario: 55.30, 
        precoUnitarioSugerido: 99.90
    },
    {
        id: 2,
        produtoNome: 'Boneca Clara',
        tamanho: 'P',
        quantidade: 1,
        customizacao: { 'Corpo': 402, 'Cabelo': 503 },
        custoUnitario: 42.15,
        precoUnitarioSugerido: 85.00
    }
]);

// ----------------------------------------------------
// Computed Properties
// ----------------------------------------------------

const custoTotalGeral = computed(() => {
    return itensParaProducao.value.reduce((sum, item) => sum + (item.custoUnitario * item.quantidade), 0);
});

const precoTotalGeral = computed(() => {
    return itensParaProducao.value.reduce((sum, item) => sum + (item.precoUnitarioSugerido * item.quantidade), 0);
});

// ----------------------------------------------------
// Funções de Ação
// ----------------------------------------------------

function removeItem(id: number) {
    itensParaProducao.value = itensParaProducao.value.filter(item => item.id !== id);
}

async function handleConfirmarProducao() {
    if (!itensParaProducao.value.length) {
        alert("A Ordem de Produção está vazia.");
        return;
    }

    if (!confirm(`Confirma o envio de ${itensParaProducao.value.length} itens para a produção? O estoque será baixado.`)) {
        return;
    }

    loading.value.producao = true;
    error.value.producao = null;

    try {
        const ordem: IOrdemProducaoDetalhe = {
            referencia: ordemDetails.value.referencia,
            observacoes: ordemDetails.value.observacoes,
            itens: itensParaProducao.value.map(item => ({
                receitaVariacaoIds: Object.values(item.customizacao),
                quantidade: item.quantidade
            })),
        };

        // O backend executa: Registro, Baixa de Estoque, Cópia para /Envio/, Geração da Lista de Corte
        const resultado = await VendaService.finalizarOrdemProducao(ordem);

        ordemFinalizada.value = true;
        alert(`Ordem de Produção #${resultado.id} confirmada!\n Arquivos gerados em /Envio/ e estoque baixado.`);
        
        // Limpar os itens após sucesso
        itensParaProducao.value = [];
        
    } catch (e) {
        error.value.producao = `Falha ao finalizar a ordem de produção: ${(e as Error).message}`;
        alert(error.value.producao);
    } finally {
        loading.value.producao = false;
    }
}

async function handleCopiarParaPendrive() {
    if (!ordemFinalizada.value) {
        alert("A ordem precisa ser confirmada (e os arquivos gerados) antes de copiar para o pendrive.");
        return;
    }

    loading.value.pendrive = true;
    try {
        // Método do backend que detecta o pendrive e copia o conteúdo de /Envio/
        const resultado = await VendaService.copiarArquivosParaPendrive();
        
        alert(`Cópia para Pendrive concluída!\n Status: ${resultado.status}`);
        // Se a cópia foi bem sucedida, podemos opcionalmente limpar a pasta /Envio/ e atualizar o status do pedido
        
    } catch (e) {
        alert(`Erro ao copiar para Pendrive: ${(e as Error).message}`);
    } finally {
        loading.value.pendrive = false;
    }
}

// ----------------------------------------------------
// Montagem
// ----------------------------------------------------
onMounted(() => {
    // Simulação de carregamento inicial (Em um ambiente real, buscaria o rascunho do carrinho/pedido)
    loading.value.page = false;
    // Verifica se já houve alguma ordem finalizada para liberar o botão da pendrive (se aplicável)
    // ordemFinalizada.value = VendaService.checkEnvioStatus(); 
});
</script>

<style scoped>
.page-header {
    margin-bottom: 25px;
    border-bottom: 2px solid #ccc;
    padding-bottom: 10px;
}
.checkout-grid {
    display: grid;
    grid-template-columns: 3fr 2fr;
    gap: 30px;
}
.col-itens h2 {
    color: #993399;
    margin-top: 0;
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
    margin-bottom: 20px;
}
.col-detalhes h2 {
    color: #333;
    margin-top: 0;
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
    margin-bottom: 20px;
}

/* Estilo do Item na Lista */
.item-producao {
    padding: 15px;
    margin-bottom: 15px;
    border: 1px solid #f0f0f0;
    border-left: 4px solid #993399;
    border-radius: 4px;
    background-color: #fcfcfc;
}
.item-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 5px;
}
.item-header strong {
    font-size: 1.1em;
    color: #333;
}
.customizacao-list {
    font-size: 0.85em;
    color: #666;
    margin: 5px 0;
}
.tag-variacao {
    display: inline-block;
    background-color: #eee;
    padding: 2px 6px;
    margin-right: 5px;
    border-radius: 3px;
    font-weight: 500;
}
.item-footer {
    display: flex;
    justify-content: space-between;
    font-size: 0.9em;
    padding-top: 5px;
    border-top: 1px dotted #eee;
    margin-top: 10px;
}
.custo-total-item {
    font-weight: 700;
    color: #d9534f; /* Vermelho para custo */
}

/* Resumo de Custo Total */
.resumo-custo-total {
    margin-top: 30px;
    padding: 20px;
    border-top: 2px solid #993399;
    background-color: #fff3e0;
}
.resumo-custo-total p {
    display: flex;
    justify-content: space-between;
    font-size: 1.2em;
    font-weight: 600;
    margin-bottom: 10px;
}
.custo-valor {
    color: #d9534f;
    font-size: 1.1em;
}
.preco-valor {
    color: #008000;
    font-size: 1.1em;
}

/* Detalhes e Ações */
.envio-title {
    font-size: 1.2em;
    color: #993399;
    margin-bottom: 20px;
    padding-top: 10px;
    border-top: 1px solid #eee;
}
.confirmar-btn {
    width: 100%;
}
.confirmar-btn i {
    margin-right: 8px;
}
.info-producao-status {
    padding: 15px;
    background-color: #f0f8ff;
    border: 1px solid #b0e0e6;
    border-radius: 4px;
    font-size: 0.9em;
    color: #333;
}
.info-producao-status ul {
    list-style-type: '— ';
    padding-left: 20px;
    margin: 5px 0 0 0;
}
</style>