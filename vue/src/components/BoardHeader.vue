<script setup lang="ts">
import { ref, watch } from 'vue';
import { cardCountLabel, countCards, countVisible } from '../state/board-state';
import { useBoard } from '../composables/useBoard';
import Icon from './Icon.vue';

const { board, query, setQuery, filterLabelIds, toggleLabel, filtering, clearFilters, state, toggleTheme, setSidebarOpen, renameBoard, setLabelsOpen } = useBoard();
const editing = ref(false);
const title = ref(board.value.title);

watch(
  () => board.value.title,
  (value) => {
    if (!editing.value) title.value = value;
  },
);

function startEdit() {
  title.value = board.value.title;
  editing.value = true;
}

function commit() {
  renameBoard(board.value.id, title.value);
  editing.value = false;
}
</script>

<template>
  <header class="shrink-0 border-b border-line bg-paper/90 px-3 py-3 backdrop-blur md:px-5">
    <div class="flex items-center gap-2">
      <button type="button" class="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-paper-deep md:hidden" aria-label="Abrir menu" @click="setSidebarOpen(true)">
        <Icon name="menu" />
      </button>
      <div class="min-w-0 flex-1">
        <form v-if="editing" @submit.prevent="commit">
          <input v-model="title" autofocus aria-label="Nome do quadro" class="h-11 w-full max-w-xl rounded-xl border border-line bg-card px-3 text-lg font-semibold" @blur="commit" @keydown.esc.prevent="editing = false" />
        </form>
        <button v-else type="button" class="block max-w-full truncate rounded-lg text-left font-display text-2xl font-semibold tracking-tight md:text-3xl" @click="startEdit">
          {{ board.title }}
        </button>
      </div>
      <button type="button" class="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-paper-deep" :aria-label="state.theme === 'dark' ? 'Usar modo claro' : 'Usar modo escuro'" @click="toggleTheme">
        <Icon :name="state.theme === 'dark' ? 'sun' : 'moon'" />
      </button>
    </div>
    <div class="mt-3 flex flex-col gap-2 md:flex-row md:items-center">
      <div class="relative min-w-0 md:w-80">
        <Icon name="search" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
        <input id="busca" :value="query" placeholder="Buscar cartões" aria-label="Buscar cartões" class="h-11 w-full rounded-xl border border-line bg-card pr-3 pl-10 text-sm" @input="setQuery(($event.target as HTMLInputElement).value)" />
      </div>
      <p class="text-sm text-muted" aria-live="polite">
        {{ filtering ? `${countVisible(board, query, filterLabelIds)} de ${countCards(board)} ${countCards(board) === 1 ? 'cartão' : 'cartões'}` : cardCountLabel(countCards(board)) }}
      </p>
    </div>
    <div class="mt-3 flex items-start gap-2">
      <div class="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrar por etiqueta">
        <button
          v-for="label in board.labels"
          :key="label.id"
          type="button"
          :aria-pressed="filterLabelIds.includes(label.id)"
          class="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3 text-sm"
          :class="filterLabelIds.includes(label.id) ? 'border-accent bg-accent-soft text-ink' : 'border-line bg-card text-ink'"
          @click="toggleLabel(label.id)"
        >
          <span class="h-2.5 w-2.5 rounded-full" :class="`label-${label.color}`" />
          {{ label.name }}
        </button>
      </div>
      <button type="button" class="inline-flex h-9 shrink-0 items-center rounded-full border border-line bg-card px-3 text-sm font-medium" @click="setLabelsOpen(true)">Etiquetas</button>
    </div>
    <div v-if="filtering" class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-accent-soft px-3 py-2 text-sm">
      <p>A ordenação fica pausada enquanto a busca ou o filtro de etiquetas estiver ativo.</p>
      <button type="button" class="font-semibold underline underline-offset-2" @click="clearFilters">Limpar filtros</button>
    </div>
  </header>
</template>
