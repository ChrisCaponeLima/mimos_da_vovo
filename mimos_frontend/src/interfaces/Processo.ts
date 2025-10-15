// /mimos_frontend/src/interfaces/Processo.ts - V1.4 - Remoção de campo não persistido (tempo_medio_minutos)
/**
 * Interface que representa um Processo (Mão de Obra) cadastrado, alinhada aos campos do BD.
 */
export interface IProcesso {
    id?: string | number; 
    nome: string; 
    
    // INPUT DE USUÁRIO: Custo (unidade primária)
    // Este é o campo real de persistência no BD, conforme setupSimpleCrud
    custo_tempo_minuto: number; 
    
    // CAMPO DE EXIBIÇÃO CALCULADO OU LEGADO (Opcional, se o backend retornar)
    custo_processo?: number; // Calculado ou Opcional no retorno da API
}