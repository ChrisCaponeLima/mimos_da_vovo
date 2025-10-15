// /mimos_frontend/composables/useFormat.ts - V1.0 - Hook para formatação de valores
/**
 * Composable para fornecer utilitários de formatação de dados.
 */
export const useFormat = () => {
    
    /**
     * Formata um número como moeda brasileira (BRL).
     * @param value O valor numérico a ser formatado.
     * @returns A string formatada (Ex: R$ 1.234,56).
     */
    const formatCurrency = (value: number): string => {
        // Garante que o valor é um número finito antes de formatar
        if (typeof value !== 'number' || !isFinite(value)) {
            return 'R$ 0,00';
        }
        return value.toLocaleString('pt-BR', { 
            style: 'currency', 
            currency: 'BRL', 
            minimumFractionDigits: 2 
        });
    };

    /**
     * Formata um número como porcentagem.
     * @param value O valor numérico (entre 0 e 1, ex: 0.5 para 50%).
     * @returns A string formatada (Ex: 50,0%).
     */
    const formatPercent = (value: number): string => {
        if (typeof value !== 'number' || !isFinite(value)) {
            return '0,0%';
        }
        return (value * 100).toLocaleString('pt-BR', {
            style: 'decimal',
            minimumFractionDigits: 1,
            maximumFractionDigits: 1
        }) + '%';
    };

    return {
        formatCurrency,
        formatPercent,
    };
};