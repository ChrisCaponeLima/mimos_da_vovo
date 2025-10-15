// /mimos_frontend/pages/admin/bordados/bordados.vue - V1.0 - Administração de pastas de bordado
<template>
  <div class="p-8">
    <h1 class="text-2xl font-bold mb-4">Pastas de Bordado</h1>

    <div class="space-y-4">
      <div v-for="(pasta, index) in pastas" :key="index" class="flex items-center gap-2">
        <input
          v-model="pastas[index]"
          type="text"
          class="border rounded p-2 w-full"
          placeholder="Caminho completo da pasta..."
        />
        <button @click="removerPasta(index)" class="bg-red-500 text-white px-3 py-1 rounded">Remover</button>
      </div>

      <button @click="adicionarPasta" class="bg-blue-500 text-white px-4 py-2 rounded">+ Adicionar pasta</button>
      <button @click="salvar" class="bg-green-600 text-white px-4 py-2 rounded">Salvar alterações</button>
    </div>

    <p v-if="mensagem" class="mt-4 text-green-700">{{ mensagem }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { BordadoService } from '~/services/BordadoService';

const pastas = ref<string[]>([]);
const mensagem = ref('');

async function carregar() {
  try {
    pastas.value = await BordadoService.getPastasBordado();
  } catch (error: any) {
    mensagem.value = error.message;
  }
}

function adicionarPasta() {
  pastas.value.push('');
}

function removerPasta(index: number) {
  pastas.value.splice(index, 1);
}

async function salvar() {
  try {
    await BordadoService.savePastasBordado(pastas.value);
    mensagem.value = 'Pastas salvas com sucesso!';
  } catch (error: any) {
    mensagem.value = error.message;
  }
}

onMounted(carregar);
</script>
