<script setup lang="ts">
import { ref } from 'vue';
import draggable from 'vuedraggable';
import { useBoard } from '../composables/useBoard';
import ColumnView from './ColumnView.vue';
import Icon from './Icon.vue';

const { board, filtering, addColumn } = useBoard();
const creating = ref(false);
const title = ref('');

function submitColumn() {
  const next = title.value.trim();
  if (!next) return;
  addColumn(next);
  title.value = '';
  creating.value = false;
}
</script>

<template>
  <div id="quadro" class="board-surface scroller min-h-0 flex-1 overflow-auto">
    <draggable
      :list="board.columns"
      item-key="id"
      handle=".column-handle"
      direction="horizontal"
      tag="div"
      class="flex h-full min-h-full w-max items-stretch gap-3 px-3 py-3 md:px-5"
      :animation="180"
      :delay="180"
      :delay-on-touch-only="true"
      :force-fallback="true"
      :fallback-on-body="true"
      :disabled="filtering"
    >
      <template #item="{ element, index }">
        <ColumnView :column="element" :index="index" />
      </template>
      <template #footer>
        <button
          v-if="!creating"
          type="button"
          class="flex h-12 w-[280px] shrink-0 items-center justify-center gap-2 self-start rounded-2xl border border-dashed border-line bg-card/60 text-sm font-semibold text-muted hover:text-ink md:w-[300px]"
          @click="creating = true"
        >
          <Icon name="plus" />
          Nova coluna
        </button>
        <form v-else class="w-[280px] shrink-0 self-start rounded-2xl border border-line bg-card p-3 md:w-[300px]" @submit.prevent="submitColumn">
          <label class="text-sm font-medium" for="nova-coluna">Nome da coluna</label>
          <input id="nova-coluna" v-model="title" autofocus class="mt-2 h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm" />
          <div class="mt-2 flex gap-2">
            <button type="submit" class="inline-flex h-11 items-center rounded-xl bg-accent px-3 text-sm font-semibold text-accent-ink">Adicionar coluna</button>
            <button type="button" class="inline-flex h-11 items-center rounded-xl px-3 text-sm" @click="title = ''; creating = false">Cancelar</button>
          </div>
        </form>
      </template>
    </draggable>
  </div>
</template>
