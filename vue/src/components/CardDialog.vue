<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { LABEL_COLOR_LABEL, PRIORITIES, PRIORITY_LABEL, resolveLabels } from '../state/board-state';
import { useBoard } from '../composables/useBoard';
import { trapTab } from '../ui/a11y';
import Icon from './Icon.vue';

const { opened, board, closeCard, updateCard, moveCardToColumn, requestDeleteCard, confirm } = useBoard();
const dialogRef = ref<HTMLDivElement | null>(null);
const title = ref('');
const description = ref('');
const loadedId = ref<string | null>(null);
const card = computed(() => opened.value?.card ?? null);

watch(
  card,
  (value) => {
    if (!value) {
      loadedId.value = null;
      return;
    }
    if (loadedId.value === value.id) return;
    loadedId.value = value.id;
    title.value = value.title;
    description.value = value.description;
    window.setTimeout(() => document.getElementById('card-title-input')?.focus(), 0);
  },
  { immediate: true },
);

function onTitle(value: string) {
  title.value = value;
  if (card.value) updateCard(card.value.id, { title: value });
}

function onDescription(value: string) {
  description.value = value;
  if (card.value) updateCard(card.value.id, { description: value });
}

function onKeydown(event: KeyboardEvent) {
  if (confirm.value) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    closeCard();
    return;
  }
  if (dialogRef.value) trapTab(event, dialogRef.value);
}

function toggleLabel(id: string) {
  if (!card.value) return;
  const pressed = card.value.labelIds.includes(id);
  const labelIds = pressed ? card.value.labelIds.filter((item) => item !== id) : [...card.value.labelIds, id];
  updateCard(card.value.id, { labelIds });
}
</script>

<template>
  <div v-if="card && opened" class="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" @mousedown="closeCard">
    <div ref="dialogRef" role="dialog" aria-modal="true" aria-labelledby="card-dialog-title" class="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-card p-4 shadow-pop sm:max-w-lg sm:rounded-3xl sm:p-6" @mousedown.stop @keydown="onKeydown">
      <div class="flex items-start justify-between gap-3">
        <p id="card-dialog-title" class="font-display text-xl font-semibold">Cartão</p>
        <button type="button" class="inline-flex h-11 w-11 items-center justify-center rounded-xl hover:bg-paper" aria-label="Fechar" @click="closeCard">
          <Icon name="close" />
        </button>
      </div>
      <label class="mt-4 block text-sm font-medium" for="card-title-input">Título</label>
      <input id="card-title-input" :value="title" class="mt-1 h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm" @input="onTitle(($event.target as HTMLInputElement).value)" @blur="title.trim() === '' ? (title = card.title) : null" />
      <label class="mt-4 block text-sm font-medium" for="card-description-input">Descrição</label>
      <textarea id="card-description-input" :value="description" rows="4" class="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm" @input="onDescription(($event.target as HTMLTextAreaElement).value)" />
      <fieldset class="mt-4">
        <legend class="text-sm font-medium">Prioridade</legend>
        <div class="mt-2 grid grid-cols-2 gap-2">
          <label v-for="priority in PRIORITIES" :key="priority" class="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm" :class="card.priority === priority ? 'border-accent bg-accent-soft' : 'border-line'">
            <input type="radio" name="prioridade" :value="priority" :checked="card.priority === priority" @change="updateCard(card.id, { priority })" />
            {{ PRIORITY_LABEL[priority] }}
          </label>
        </div>
      </fieldset>
      <label class="mt-4 block text-sm font-medium" for="card-due-input">Entrega</label>
      <div class="mt-1 flex gap-2">
        <input id="card-due-input" type="date" :value="card.dueDate ?? ''" class="h-11 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 text-sm" @input="updateCard(card.id, { dueDate: ($event.target as HTMLInputElement).value || null })" />
        <button type="button" class="inline-flex h-11 items-center rounded-xl px-3 text-sm" @click="updateCard(card.id, { dueDate: null })">Remover data</button>
      </div>
      <fieldset class="mt-4">
        <legend class="text-sm font-medium">Etiquetas</legend>
        <div class="mt-2 flex flex-wrap gap-2">
          <p v-if="board.labels.length === 0" class="text-sm text-muted">Este quadro não tem etiquetas.</p>
          <button v-for="label in board.labels" :key="label.id" type="button" :aria-pressed="card.labelIds.includes(label.id)" class="inline-flex h-9 items-center gap-2 rounded-full border px-3 text-sm" :class="card.labelIds.includes(label.id) ? 'border-accent bg-accent-soft' : 'border-line'" @click="toggleLabel(label.id)">
            <span class="h-2.5 w-2.5 rounded-full" :class="`label-${label.color}`" />
            {{ label.name }}
            <span class="sr-only">{{ LABEL_COLOR_LABEL[label.color] }}</span>
          </button>
        </div>
      </fieldset>
      <label class="mt-4 block text-sm font-medium" for="card-move-input">Mover para</label>
      <select id="card-move-input" class="mt-1 h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm" :value="opened.columnId" @change="moveCardToColumn(card.id, ($event.target as HTMLSelectElement).value)">
        <option v-for="column in board.columns" :key="column.id" :value="column.id">{{ column.title }}</option>
      </select>
      <div class="mt-6 flex items-center justify-between gap-3">
        <button type="button" class="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-danger" @click="requestDeleteCard(card.id)">
          <Icon name="trash" />
          Excluir cartão
        </button>
        <button type="button" class="inline-flex h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink" @click="closeCard">Concluir</button>
      </div>
      <p class="sr-only">Etiquetas deste cartão: {{ resolveLabels(card, board.labels).map((label) => label.name).join(', ') || 'nenhuma' }}.</p>
    </div>
  </div>
</template>
