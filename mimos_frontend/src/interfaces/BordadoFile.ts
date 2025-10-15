// /mimos_frontend/src/interfaces/BordadoFile.ts - V1.0 - Interface para metadados de arquivo de bordado

/**
 * Representa os metadados de um arquivo de bordado lido do sistema.
 */
export interface IBordadoFile {
    nome: string;
    caminho_relativo: string;
    extensao: string;
    tamanho_bytes: number;
} 