import { computed, ref, watch } from 'vue';
import {
  addBoard as addBoardState,
  addCard as addCardState,
  addColumn as addColumnState,
  addLabel as addLabelState,
  createMemoryStorage,
  deleteBoard as deleteBoardState,
  deleteCard as deleteCardState,
  deleteColumn as deleteColumnState,
  deleteLabel as deleteLabelState,
  findCard,
  getActiveBoard,
  loadState,
  moveCard as moveCardState,
  moveColumn as moveColumnState,
  renameBoard as renameBoardState,
  renameColumn as renameColumnState,
  renameLabel as renameLabelState,
  saveState,
  setActiveBoard,
  setTheme,
  todayIso,
  updateCard as updateCardState,
  type AppState,
  type CardPatch,
  type StorageLike,
} from '../state/board-state';

export interface ConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  action: () => void;
}

function browserStorage(): StorageLike {
  try {
    localStorage.setItem('__quadro_probe__', '1');
    localStorage.removeItem('__quadro_probe__');
    return localStorage;
  } catch {
    return createMemoryStorage();
  }
}

const storage = browserStorage();
const state = ref<AppState>(loadState(storage));
const query = ref('');
const filterLabelIds = ref<string[]>([]);
const sidebarOpen = ref(false);
const labelsOpen = ref(false);
const openCardId = ref<string | null>(null);
const confirm = ref<ConfirmState | null>(null);
const today = todayIso();
let returnFocus: HTMLElement | null = null;

saveState(storage, state.value);
document.documentElement.classList.toggle('dark', state.value.theme === 'dark');

watch(
  state,
  (value) => {
    saveState(storage, value);
    document.documentElement.classList.toggle('dark', value.theme === 'dark');
  },
  { deep: true },
);

watch([openCardId, labelsOpen, confirm], () => {
  document.body.style.overflow = openCardId.value || labelsOpen.value || confirm.value ? 'hidden' : '';
});

const board = computed(() => getActiveBoard(state.value));
const filtering = computed(() => query.value.trim().length > 0 || filterLabelIds.value.length > 0);
const opened = computed(() => {
  if (!openCardId.value) return null;
  const found = findCard(state.value, openCardId.value);
  if (!found || found.boardId !== board.value.id) return null;
  return found;
});

export function useBoard() {
  return {
    state,
    board,
    today,
    query,
    filterLabelIds,
    filtering,
    sidebarOpen,
    labelsOpen,
    confirm,
    opened,
    setQuery(value: string) {
      query.value = value;
    },
    toggleLabel(id: string) {
      filterLabelIds.value = filterLabelIds.value.includes(id)
        ? filterLabelIds.value.filter((item) => item !== id)
        : [...filterLabelIds.value, id];
    },
    clearFilters() {
      query.value = '';
      filterLabelIds.value = [];
    },
    toggleTheme() {
      state.value = setTheme(state.value, state.value.theme === 'dark' ? 'light' : 'dark');
    },
    setSidebarOpen(open: boolean) {
      sidebarOpen.value = open;
    },
    selectBoard(id: string) {
      state.value = setActiveBoard(state.value, id);
      query.value = '';
      filterLabelIds.value = [];
      openCardId.value = null;
      sidebarOpen.value = false;
    },
    addBoard(title: string) {
      state.value = addBoardState(state.value, title);
      query.value = '';
      filterLabelIds.value = [];
      openCardId.value = null;
      sidebarOpen.value = false;
    },
    renameBoard(id: string, title: string) {
      state.value = renameBoardState(state.value, id, title);
    },
    requestDeleteBoard(id: string) {
      const target = state.value.boards.find((item) => item.id === id);
      if (!target || state.value.boards.length <= 1) return;
      confirm.value = {
        title: 'Excluir quadro',
        message: `Excluir o quadro “${target.title}”? Os cartões dele saem junto. Essa ação não pode ser desfeita.`,
        confirmLabel: 'Excluir quadro',
        action: () => {
          state.value = deleteBoardState(state.value, id);
          openCardId.value = null;
          query.value = '';
          filterLabelIds.value = [];
        },
      };
    },
    addColumn(title: string) {
      state.value = addColumnState(state.value, board.value.id, title);
    },
    renameColumn(id: string, title: string) {
      state.value = renameColumnState(state.value, board.value.id, id, title);
    },
    requestDeleteColumn(id: string) {
      const column = board.value.columns.find((item) => item.id === id);
      if (!column) return;
      const count = column.cards.length;
      const noun = count === 1 ? '1 cartão sai junto' : `${count} cartões saem junto`;
      confirm.value = {
        title: 'Excluir coluna',
        message: `Excluir a coluna “${column.title}”? ${noun}.`,
        confirmLabel: 'Excluir coluna',
        action: () => {
          state.value = deleteColumnState(state.value, board.value.id, id);
        },
      };
    },
    moveColumnBy(index: number, direction: -1 | 1) {
      state.value = moveColumnState(state.value, board.value.id, index, index + direction);
    },
    addCard(columnId: string, title: string) {
      state.value = addCardState(state.value, board.value.id, columnId, { title });
    },
    updateCard(cardId: string, patch: CardPatch) {
      state.value = updateCardState(state.value, board.value.id, cardId, patch);
    },
    requestDeleteCard(cardId: string) {
      const card = board.value.columns.flatMap((column) => column.cards).find((item) => item.id === cardId);
      if (!card) return;
      confirm.value = {
        title: 'Excluir cartão',
        message: `Excluir o cartão “${card.title}”?`,
        confirmLabel: 'Excluir cartão',
        action: () => {
          state.value = deleteCardState(state.value, board.value.id, cardId);
          openCardId.value = null;
        },
      };
    },
    moveCardToColumn(cardId: string, toColumnId: string) {
      const active = getActiveBoard(state.value);
      const found = findCard(state.value, cardId);
      const destination = active.columns.find((column) => column.id === toColumnId);
      if (!found || found.boardId !== active.id || !destination || destination.id === found.columnId) return;
      state.value = moveCardState(state.value, active.id, found.columnId, destination.id, found.cardIndex, destination.cards.length);
    },
    openCard(id: string) {
      returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      openCardId.value = id;
    },
    closeCard() {
      openCardId.value = null;
      const element = returnFocus;
      returnFocus = null;
      window.setTimeout(() => element?.focus(), 0);
    },
    setLabelsOpen(open: boolean) {
      labelsOpen.value = open;
    },
    addLabel(name: string, color: string) {
      state.value = addLabelState(state.value, board.value.id, name, color);
    },
    renameLabel(id: string, name: string) {
      state.value = renameLabelState(state.value, board.value.id, id, name);
    },
    deleteLabel(id: string) {
      state.value = deleteLabelState(state.value, board.value.id, id);
      filterLabelIds.value = filterLabelIds.value.filter((item) => item !== id);
    },
    acceptConfirm() {
      const action = confirm.value?.action;
      confirm.value = null;
      action?.();
    },
    cancelConfirm() {
      confirm.value = null;
    },
  };
}
