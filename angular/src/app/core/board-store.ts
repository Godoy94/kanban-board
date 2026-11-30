import { Injectable, computed, effect, signal } from '@angular/core';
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
  visibleCards,
  type AppState,
  type CardPatch,
  type Column,
  type StorageLike,
} from './board-state';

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

@Injectable({ providedIn: 'root' })
export class BoardStore {
  private readonly storage = browserStorage();
  private readonly state = signal<AppState>(loadState(this.storage));
  readonly query = signal('');
  readonly filterLabelIds = signal<string[]>([]);
  readonly sidebarOpen = signal(false);
  readonly labelsOpen = signal(false);
  readonly openCardId = signal<string | null>(null);
  readonly confirm = signal<ConfirmState | null>(null);
  readonly today = todayIso();
  private returnFocus: HTMLElement | null = null;

  readonly boards = computed(() => this.state().boards);
  readonly theme = computed(() => this.state().theme);
  readonly board = computed(() => getActiveBoard(this.state()));
  readonly filtering = computed(() => this.query().trim().length > 0 || this.filterLabelIds().length > 0);
  readonly opened = computed(() => {
    const id = this.openCardId();
    if (!id) return null;
    const found = findCard(this.state(), id);
    if (!found || found.boardId !== this.board().id) return null;
    return found;
  });

  constructor() {
    effect(() => {
      const current = this.state();
      saveState(this.storage, current);
      document.documentElement.classList.toggle('dark', current.theme === 'dark');
    });
    effect(() => {
      const locked = Boolean(this.openCardId() || this.labelsOpen() || this.confirm());
      document.body.style.overflow = locked ? 'hidden' : '';
    });
  }

  shown(column: Column) {
    return this.filtering() ? visibleCards(column, this.query(), this.filterLabelIds()) : column.cards;
  }

  private commit(next: AppState) {
    this.state.set(next);
  }

  setQuery(value: string) {
    this.query.set(value);
  }

  toggleLabel(id: string) {
    const current = this.filterLabelIds();
    this.filterLabelIds.set(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  labelPressed(id: string) {
    return this.filterLabelIds().includes(id);
  }

  clearFilters() {
    this.query.set('');
    this.filterLabelIds.set([]);
  }

  toggleTheme() {
    this.commit(setTheme(this.state(), this.theme() === 'dark' ? 'light' : 'dark'));
  }

  setSidebarOpen(open: boolean) {
    this.sidebarOpen.set(open);
  }

  selectBoard(id: string) {
    this.commit(setActiveBoard(this.state(), id));
    this.query.set('');
    this.filterLabelIds.set([]);
    this.openCardId.set(null);
    this.sidebarOpen.set(false);
  }

  addBoard(title: string) {
    this.commit(addBoardState(this.state(), title));
    this.query.set('');
    this.filterLabelIds.set([]);
    this.openCardId.set(null);
    this.sidebarOpen.set(false);
  }

  renameBoard(id: string, title: string) {
    this.commit(renameBoardState(this.state(), id, title));
  }

  requestDeleteBoard(id: string) {
    const target = this.boards().find((item) => item.id === id);
    if (!target || this.boards().length <= 1) return;
    this.confirm.set({
      title: 'Excluir quadro',
      message: `Excluir o quadro “${target.title}”? Os cartões dele saem junto. Essa ação não pode ser desfeita.`,
      confirmLabel: 'Excluir quadro',
      action: () => {
        this.commit(deleteBoardState(this.state(), id));
        this.openCardId.set(null);
        this.query.set('');
        this.filterLabelIds.set([]);
      },
    });
  }

  addColumn(title: string) {
    this.commit(addColumnState(this.state(), this.board().id, title));
  }

  renameColumn(id: string, title: string) {
    this.commit(renameColumnState(this.state(), this.board().id, id, title));
  }

  requestDeleteColumn(id: string) {
    const column = this.board().columns.find((item) => item.id === id);
    if (!column) return;
    const count = column.cards.length;
    const noun = count === 1 ? '1 cartão sai junto' : `${count} cartões saem junto`;
    this.confirm.set({
      title: 'Excluir coluna',
      message: `Excluir a coluna “${column.title}”? ${noun}.`,
      confirmLabel: 'Excluir coluna',
      action: () => this.commit(deleteColumnState(this.state(), this.board().id, id)),
    });
  }

  moveColumn(from: number, to: number) {
    this.commit(moveColumnState(this.state(), this.board().id, from, to));
  }

  moveColumnBy(index: number, direction: -1 | 1) {
    this.moveColumn(index, index + direction);
  }

  addCard(columnId: string, title: string) {
    this.commit(addCardState(this.state(), this.board().id, columnId, { title }));
  }

  updateCard(cardId: string, patch: CardPatch) {
    this.commit(updateCardState(this.state(), this.board().id, cardId, patch));
  }

  requestDeleteCard(cardId: string) {
    const card = this.board().columns.flatMap((column) => column.cards).find((item) => item.id === cardId);
    if (!card) return;
    this.confirm.set({
      title: 'Excluir cartão',
      message: `Excluir o cartão “${card.title}”?`,
      confirmLabel: 'Excluir cartão',
      action: () => {
        this.commit(deleteCardState(this.state(), this.board().id, cardId));
        this.openCardId.set(null);
      },
    });
  }

  moveCard(fromColumnId: string, toColumnId: string, fromIndex: number, toIndex: number) {
    this.commit(moveCardState(this.state(), this.board().id, fromColumnId, toColumnId, fromIndex, toIndex));
  }

  moveCardToColumn(cardId: string, toColumnId: string) {
    const active = this.board();
    const found = findCard(this.state(), cardId);
    const destination = active.columns.find((column) => column.id === toColumnId);
    if (!found || found.boardId !== active.id || !destination || destination.id === found.columnId) return;
    this.commit(moveCardState(this.state(), active.id, found.columnId, destination.id, found.cardIndex, destination.cards.length));
  }

  openCard(id: string) {
    this.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.openCardId.set(id);
  }

  closeCard() {
    this.openCardId.set(null);
    const element = this.returnFocus;
    this.returnFocus = null;
    setTimeout(() => element?.focus(), 0);
  }

  setLabelsOpen(open: boolean) {
    this.labelsOpen.set(open);
  }

  addLabel(name: string, color: string) {
    this.commit(addLabelState(this.state(), this.board().id, name, color));
  }

  renameLabel(id: string, name: string) {
    this.commit(renameLabelState(this.state(), this.board().id, id, name));
  }

  deleteLabel(id: string) {
    this.commit(deleteLabelState(this.state(), this.board().id, id));
    this.filterLabelIds.set(this.filterLabelIds().filter((item) => item !== id));
  }

  acceptConfirm() {
    const action = this.confirm()?.action;
    this.confirm.set(null);
    action?.();
  }

  cancelConfirm() {
    this.confirm.set(null);
  }
}
