<script setup lang="ts">
import { ref } from 'vue';
import draggable from 'vuedraggable';
import { visibleCards, type Column } from '../state/board-state';
import { useBoard } from '../composables/useBoard';
import { columnIndexLabel } from '../ui/a11y';
import CardItem from './CardItem.vue';
import Icon from './Icon.vue';

const props = defineProps<{ column: Column; index: number }>();
const { board, today, query, filterLabelIds, filtering, openCard, renameColumn, requestDeleteColumn, moveColumnBy, addCard } = useBoard();
const editing = ref(false);
const draft = ref(props.column.title);
const adding = ref(false);
const cardTitle = ref('');
const menu = ref<HTMLDetailsElement | null>(null);

function closeMenu() {
  if (menu.value) menu.value.open = false;
}

function startEdit() {
  draft.value = props.column.title;
  editing.value = true;
  closeMenu();
}

function commitTitle() {
  renameColumn(props.column.id, draft.value);
  editing.value = false;
}

function submitCard() {
  const title = cardTitle.value.trim();
  if (!title) return;
  addCard(props.column.id, title);
  cardTitle.value = '';
  adding.value = false;
}
</script>

<template>
  <section class="flex max-h-full w-[280px] shrink-0 flex-col rounded-2xl bg-column md:w-[300px]">
    <div class="flex items-center gap-1 px-2 pt-2">
      <button type="button" class="column-handle inline-flex h-11 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-card disabled:opacity-40" :aria-label="`Arrastar coluna ${column.title}`" :disabled="filtering">
        <Icon name="grip" />
      </button>
      <form v-if="editing" class="min-w-0 flex-1" @submit.prevent="commitTitle">
        <input v-model="draft" autofocus :aria-label="`Nome da coluna ${column.title}`" class="h-10 w-full rounded-lg border border-line bg-card px-2 text-sm font-semibold" @blur="commitTitle" @keydown.esc.prevent="editing = false" />
      </form>
      <button v-else type="button" class="min-w-0 flex-1 truncate rounded-lg px-1 text-left font-semibold" @click="startEdit">
        <span class="mr-2 font-display text-xs font-medium text-muted">{{ columnIndexLabel(index) }}</span>
        {{ column.title }}
      </button>
      <span class="rounded-full bg-card px-2 py-0.5 text-xs text-muted">{{ column.cards.length }}</span>
      <details ref="menu" class="relative">
        <summary class="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-card" :aria-label="`Ações da coluna ${column.title}`">
          <Icon name="more" />
        </summary>
        <div class="absolute right-0 z-20 mt-1 w-56 rounded-xl border border-line bg-card p-1 shadow-pop">
          <button type="button" class="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-paper" @click="startEdit">Renomear</button>
          <button type="button" class="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-paper disabled:opacity-40" :disabled="index === 0" @click="closeMenu(); moveColumnBy(index, -1)">Mover para a esquerda</button>
          <button type="button" class="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-paper disabled:opacity-40" :disabled="index === board.columns.length - 1" @click="closeMenu(); moveColumnBy(index, 1)">Mover para a direita</button>
          <button type="button" class="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm text-danger hover:bg-paper" @click="closeMenu(); requestDeleteColumn(column.id)">Excluir coluna</button>
        </div>
      </details>
    </div>
    <draggable
      v-if="!filtering"
      :list="column.cards"
      item-key="id"
      group="cards"
      handle=".card-handle"
      tag="div"
      class="scroller flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto px-2 py-2"
      :animation="180"
      :delay="180"
      :delay-on-touch-only="true"
      :force-fallback="true"
      :fallback-on-body="true"
    >
      <template #item="{ element }">
        <CardItem :card="element" :labels="board.labels" :today="today" :draggable="true" @open="openCard(element.id)" />
      </template>
      <template #footer>
        <p v-if="column.cards.length === 0" class="px-2 py-6 text-center text-sm text-muted">Nenhum cartão ainda</p>
      </template>
    </draggable>
    <div v-else class="scroller flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto px-2 py-2">
      <CardItem v-for="card in visibleCards(column, query, filterLabelIds)" :key="card.id" :card="card" :labels="board.labels" :today="today" :draggable="false" @open="openCard(card.id)" />
      <p v-if="visibleCards(column, query, filterLabelIds).length === 0" class="px-2 py-6 text-center text-sm text-muted">Nada por aqui</p>
    </div>
    <div class="px-2 pb-2">
      <button v-if="!adding" type="button" class="inline-flex h-11 items-center gap-2 rounded-xl px-2 text-sm font-medium text-muted hover:bg-card hover:text-ink" @click="adding = true">
        <Icon name="plus" />
        Adicionar cartão
      </button>
      <form v-else @submit.prevent="submitCard">
        <label class="sr-only" :for="`card-${column.id}`">Título do cartão</label>
        <input :id="`card-${column.id}`" v-model="cardTitle" autofocus placeholder="Título do cartão" class="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm" />
        <div class="mt-2 flex gap-2">
          <button type="submit" class="inline-flex h-10 items-center rounded-xl bg-accent px-3 text-sm font-semibold text-accent-ink">Adicionar</button>
          <button type="button" class="inline-flex h-10 items-center rounded-xl px-3 text-sm" @click="cardTitle = ''; adding = false">Cancelar</button>
        </div>
      </form>
    </div>
  </section>
</template>
