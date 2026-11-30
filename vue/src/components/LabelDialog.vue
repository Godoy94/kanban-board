<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { LABEL_COLORS, LABEL_COLOR_LABEL, type LabelColor } from '../state/board-state';
import { useBoard } from '../composables/useBoard';
import { trapTab } from '../ui/a11y';
import Icon from './Icon.vue';

const { board, setLabelsOpen, addLabel, renameLabel, deleteLabel, confirm } = useBoard();
const dialogRef = ref<HTMLDivElement | null>(null);
const name = ref('');
const color = ref<LabelColor>('teal');

onMounted(() => {
  window.setTimeout(() => document.getElementById('nova-etiqueta')?.focus(), 0);
});

function close() {
  setLabelsOpen(false);
}

function onKeydown(event: KeyboardEvent) {
  if (confirm.value) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    close();
    return;
  }
  if (dialogRef.value) trapTab(event, dialogRef.value);
}

function submit() {
  const next = name.value.trim();
  if (!next) return;
  addLabel(next, color.value);
  name.value = '';
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" @mousedown="close">
    <div ref="dialogRef" role="dialog" aria-modal="true" aria-labelledby="label-dialog-title" class="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-card p-4 shadow-pop sm:max-w-lg sm:rounded-3xl sm:p-6" @mousedown.stop @keydown="onKeydown">
      <div class="flex items-start justify-between gap-3">
        <h2 id="label-dialog-title" class="font-display text-xl font-semibold">Etiquetas do quadro</h2>
        <button type="button" class="inline-flex h-11 w-11 items-center justify-center rounded-xl hover:bg-paper" aria-label="Fechar" @click="close">
          <Icon name="close" />
        </button>
      </div>
      <ul class="mt-4 space-y-2">
        <li v-if="board.labels.length === 0" class="text-sm text-muted">Este quadro não tem etiquetas.</li>
        <li v-for="label in board.labels" :key="label.id" class="flex items-center gap-2">
          <span class="h-3 w-3 shrink-0 rounded-full" :class="`label-${label.color}`" aria-hidden="true" />
          <input :aria-label="`Renomear etiqueta ${label.name}`" :value="label.name" class="h-11 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 text-sm" @blur="renameLabel(label.id, ($event.target as HTMLInputElement).value)" />
          <button type="button" class="inline-flex h-11 w-11 items-center justify-center rounded-xl text-danger" :aria-label="`Excluir etiqueta ${label.name}`" @click="deleteLabel(label.id)">
            <Icon name="trash" />
          </button>
        </li>
      </ul>
      <form class="mt-5 border-t border-line pt-4" @submit.prevent="submit">
        <p class="text-sm font-medium">Nova etiqueta</p>
        <label class="sr-only" for="nova-etiqueta">Nome da etiqueta</label>
        <input id="nova-etiqueta" v-model="name" placeholder="Nome da etiqueta" class="mt-2 h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm" />
        <div class="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Cor">
          <button v-for="item in LABEL_COLORS" :key="item" type="button" :aria-pressed="color === item" :aria-label="LABEL_COLOR_LABEL[item]" class="h-9 w-9 rounded-full" :class="[`label-${item}`, color === item ? 'ring-2 ring-ink ring-offset-2 ring-offset-card' : '']" @click="color = item" />
        </div>
        <button type="submit" class="mt-3 inline-flex h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink">Adicionar etiqueta</button>
      </form>
    </div>
  </div>
</template>
