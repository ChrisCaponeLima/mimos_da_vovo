// /mimos_frontend/services/ReceitaService.ts - V2.0 - Adição de DELETEs

// ... (Imports OMITIDOS) ...

export const ReceitaService = {
    // ------------------- CRUD RECEITA_INSUMO -------------------
    // ... (getReceitaInsumos, addReceitaInsumo Mantidos) ...

    async deleteReceitaInsumo(id: number): Promise<void> {
        const { error } = await useFetch(`${API_URL}/receita-insumo/${id}`, {
            method: 'DELETE',
        });
        if (error.value) throw new Error('Erro ao excluir insumo da receita: ' + error.value.message);
    },

    // ------------------- CRUD RECEITA_PROCESSO -------------------
    // ... (getReceitaProcessos, addReceitaProcesso Mantidos) ...
    
    async deleteReceitaProcesso(id: number): Promise<void> {
        const { error } = await useFetch(`${API_URL}/receita-processo/${id}`, {
            method: 'DELETE',
        });
        if (error.value) throw new Error('Erro ao excluir processo da receita: ' + error.value.message);
    },
    
    // ------------------- CRUD RECEITA_BORDADO -------------------
    // ... (getReceitaBordados, addReceitaBordado Mantidos) ...

    async deleteReceitaBordado(id: number): Promise<void> {
        const { error } = await useFetch(`${API_URL}/receita-bordado/${id}`, {
            method: 'DELETE',
        });
        if (error.value) throw new Error('Erro ao excluir bordado da receita: ' + error.value.message);
    },

    // ------------------- CRUD BORDADOS (Geral) -------------------
    // ... (getBordados Mantido) ...
    
    async createBordado(bordado: IBordado): Promise<IBordado> {
        const { data, error } = await useFetch<IBordado>(`${API_URL}/bordados`, {
            method: 'POST',
            body: bordado,
        });

        if (error.value || !data.value) {
            throw new Error('Erro ao cadastrar Bordado. Verifique os campos.');
        }
        return data.value;
    },

    async deleteBordado(id: number): Promise<void> {
        const { error } = await useFetch(`${API_URL}/bordados/${id}`, {
            method: 'DELETE',
        });
        if (error.value) throw new Error('Erro ao excluir Bordado: ' + error.value.message);
    },
};