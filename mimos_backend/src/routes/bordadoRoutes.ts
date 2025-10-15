// /mimos_backend/src/routes/bordadoRoutes.ts - V2.1 - Suporte a pastas reais do sistema
import { Router, Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';

const router = Router();

const CONFIG_PATH = path.join(__dirname, '..', '..', 'config', 'bordadoConfig.json');

// Helper para carregar e salvar config
function loadConfig(): { pastas: string[] } {
    if (!fs.existsSync(CONFIG_PATH)) {
        return { pastas: [] };
    }
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
}

function saveConfig(config: { pastas: string[] }) {
    const dir = path.dirname(CONFIG_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

/**
 * GET /api/bordados/pastas
 * Retorna lista de pastas configuradas.
 */
router.get('/pastas', (req: Request, res: Response) => {
    try {
        const config = loadConfig();
        return res.json(config.pastas);
    } catch (error) {
        console.error('Erro ao ler config de bordados:', error);
        res.status(500).json({ error: 'Falha ao ler configuração de pastas de bordados.' });
    }
});

/**
 * POST /api/bordados/pastas
 * Salva lista de pastas configuradas.
 */
router.post('/pastas', (req: Request, res: Response) => {
    try {
        const { pastas } = req.body;
        if (!Array.isArray(pastas)) {
            return res.status(400).json({ error: 'Formato inválido. Esperado: { pastas: string[] }' });
        }
        saveConfig({ pastas });
        return res.json({ message: 'Configuração salva com sucesso.', pastas });
    } catch (error) {
        console.error('Erro ao salvar config de bordados:', error);
        res.status(500).json({ error: 'Falha ao salvar configuração de pastas.' });
    }
});

/**
 * GET /api/bordados/arquivos
 * Lista arquivos em TODAS as pastas configuradas.
 */
router.get('/arquivos', async (req: Request, res: Response) => {
    try {
        const config = loadConfig();
        const arquivos: any[] = [];

        for (const pasta of config.pastas) {
            if (!fs.existsSync(pasta)) continue;
            const items = await fs.promises.readdir(pasta, { withFileTypes: true });

            for (const item of items) {
                if (item.isFile()) {
                    const fullPath = path.join(pasta, item.name);
                    const stats = await fs.promises.stat(fullPath);
                    arquivos.push({
                        nome: item.name,
                        caminho_relativo: fullPath,
                        extensao: path.extname(item.name).toLowerCase(),
                        tamanho_bytes: stats.size,
                        pasta_base: pasta
                    });
                }
            }
        }

        return res.json(arquivos);
    } catch (error) {
        console.error('Erro ao listar arquivos de bordados:', error);
        res.status(500).json({ error: 'Falha interna ao ler arquivos de bordado.' });
    }
});

export default router;
