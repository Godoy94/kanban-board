<script setup lang="ts">
import { ref } from 'vue';
import { cardCountLabel, countCards } from '../state/board-state';
import { useBoard } from '../composables/useBoard';
import Icon from './Icon.vue';

const { state, board, sidebarOpen, addBoard, renameBoard, requestDeleteBoard, selectBoard, setSidebarOpen } = useBoard();
const draft = ref('');
const editingId = ref<string | null>(null);
const editingTitle = ref('');

function submitBoard() {
  const title = draft.value.trim();
  if (!title) return;
  addBoard(title);
  draft.value = '';
}

function startEdit(id: string, title: string) {
  editingId.value = id;
  editingTitle.value = title;
}

function commitEdit(id: string) {
  renameBoard(id, editingTitle.value);
  editingId.value = null;
}
</script>

<template>
  <aside class="fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col bg-sidebar text-sidebar-ink transition-transform duration-200 md:static md:translate-x-0" :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'">
    <div class="flex items-center gap-3 px-4 pt-5 pb-2">
      <span class="grid h-10 w-10 grid-cols-2 gap-1 rounded-xl bg-white/10 p-1.5" aria-hidden="true">
        <span class="rounded-[3px] bg-sidebar-ink" />
        <span class="rounded-[3px] bg-accent" />
        <span class="rounded-[3px] bg-sidebar-ink" />
        <span class="rounded-[3px] bg-sidebar-ink" />
      </span>
      <div>
        <p class="font-display text-[1.7rem] leading-none font-semibold tracking-tight">Quadro</p>
        <p class="mt-1 text-sm text-sidebar-muted">trabalho em colunas</p>
      </div>
    </div>
    <p class="mt-6 px-4 text-[11px] font-semibold tracking-[0.16em] text-sidebar-muted uppercase">Quadros</p>
    <ul class="mt-2 flex-1 space-y-1 overflow-y-auto px-2">
      <li v-for="item in state.boards" :key="item.id">
        <form v-if="editingId === item.id" class="px-1 py-1" @submit.prevent="commitEdit(item.id)">
          <input v-model="editingTitle" autofocus :aria-label="`Renomear quadro ${item.title}`" class="h-11 w-full rounded-xl border border-sidebar-line bg-white/5 px-3 text-sm text-sidebar-ink" @blur="commitEdit(item.id)" @keydown.esc.prevent="editingId = null" />
        </form>
        <div v-else class="flex items-center rounded-xl" :class="item.id === board.id ? 'bg-white/10' : 'hover:bg-white/5'">
          <button type="button" class="min-w-0 flex-1 px-3 py-2.5 text-left" :aria-current="item.id === board.id ? 'true' : undefined" @click="selectBoard(item.id)">
            <span class="block truncate text-sm font-medium">{{ item.title }}</span>
            <span class="text-xs text-sidebar-muted">{{ cardCountLabel(countCards(item)) }}</span>
          </button>
          <button type="button" class="inline-flex h-11 w-10 items-center justify-center text-sidebar-muted hover:text-sidebar-ink" :aria-label="`Renomear quadro ${item.title}`" @click="startEdit(item.id, item.title)">
            <Icon name="pencil" />
          </button>
          <button type="button" class="mr-1 inline-flex h-11 w-10 items-center justify-center text-sidebar-muted hover:text-sidebar-ink disabled:opacity-30" :aria-label="`Excluir quadro ${item.title}`" :disabled="state.boards.length <= 1" :title="state.boards.length <= 1 ? 'Mantenha ao menos um quadro' : undefined" @click="requestDeleteBoard(item.id)">
            <Icon name="trash" />
          </button>
        </div>
      </li>
    </ul>
    <form class="border-t border-sidebar-line p-3" @submit.prevent="submitBoard">
      <label class="sr-only" for="novo-quadro">Nome do quadro</label>
      <div class="flex gap-2">
        <input id="novo-quadro" v-model="draft" placeholder="Novo quadro" class="h-11 min-w-0 flex-1 rounded-xl border border-sidebar-line bg-white/5 px-3 text-sm text-sidebar-ink placeholder:text-sidebar-muted" />
        <button type="submit" class="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-ink" aria-label="Adicionar quadro">
          <Icon name="plus" />
        </button>
      </div>
    </form>
    <footer class="px-4 pt-1 pb-4">
      <a class="text-sm font-medium underline-offset-2 hover:underline" href="https://www.linkedin.com/in/gustavogodoy1994/" target="_blank" rel="noreferrer">Gustavo Godoy</a>
      <p class="text-xs text-sidebar-muted">Versão Vue</p>
      <button type="button" class="mt-3 text-sm text-sidebar-muted md:hidden" @click="setSidebarOpen(false)">Fechar menu</button>
    </footer>
  </aside>
</template>
