import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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
  type Board,
  type Card,
  type CardPatch,
  type StorageLike,
} from '../state/board-state';

export interface ConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  action: () => void;
}

interface BoardContextValue {
  state: AppState;
  board: Board;
  today: string;
  query: string;
  filterLabelIds: string[];
  filtering: boolean;
  sidebarOpen: boolean;
  labelsOpen: boolean;
  confirm: ConfirmState | null;
  openedCard: Card | null;
  openedColumnId: string | null;
  setQuery: (value: string) => void;
  toggleLabel: (id: string) => void;
  clearFilters: () => void;
  toggleTheme: () => void;
  setSidebarOpen: (open: boolean) => void;
  selectBoard: (id: string) => void;
  addBoard: (title: string) => void;
  renameBoard: (id: string, title: string) => void;
  requestDeleteBoard: (id: string) => void;
  addColumn: (title: string) => void;
  renameColumn: (id: string, title: string) => void;
  requestDeleteColumn: (id: string) => void;
  moveColumnBy: (index: number, direction: -1 | 1) => void;
  moveColumn: (from: number, to: number) => void;
  addCard: (columnId: string, title: string) => void;
  updateCard: (cardId: string, patch: CardPatch) => void;
  requestDeleteCard: (cardId: string) => void;
  moveCard: (fromColumnId: string, toColumnId: string, fromIndex: number, toIndex: number) => void;
  moveCardToColumn: (cardId: string, toColumnId: string) => void;
  openCard: (id: string) => void;
  closeCard: () => void;
  setLabelsOpen: (open: boolean) => void;
  addLabel: (name: string, color: string) => void;
  renameLabel: (id: string, name: string) => void;
  deleteLabel: (id: string) => void;
  acceptConfirm: () => void;
  cancelConfirm: () => void;
}

const BoardContext = createContext<BoardContextValue | null>(null);

function browserStorage(): StorageLike {
  try {
    localStorage.setItem('__quadro_probe__', '1');
    localStorage.removeItem('__quadro_probe__');
    return localStorage;
  } catch {
    return createMemoryStorage();
  }
}

export function BoardProvider({ children }: { children: ReactNode }) {
  const storage = useMemo(() => browserStorage(), []);
  const [state, setState] = useState<AppState>(() => loadState(storage));
  const [query, setQuery] = useState('');
  const [filterLabelIds, setFilterLabelIds] = useState<string[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [labelsOpen, setLabelsOpen] = useState(false);
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const today = useMemo(() => todayIso(), []);

  useEffect(() => {
    saveState(storage, state);
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [storage, state]);

  useEffect(() => {
    const locked = Boolean(openCardId || labelsOpen || confirm);
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [openCardId, labelsOpen, confirm]);

  const board = getActiveBoard(state);
  const filtering = query.trim().length > 0 || filterLabelIds.length > 0;
  const location = openCardId ? findCard(state, openCardId) : null;
  const openedHere = location && location.boardId === board.id ? location : null;

  const value = useMemo<BoardContextValue>(() => {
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
      openedCard: openedHere?.card ?? null,
      openedColumnId: openedHere?.columnId ?? null,
      setQuery,
      toggleLabel(id) {
        setFilterLabelIds((current) =>
          current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
        );
      },
      clearFilters() {
        setQuery('');
        setFilterLabelIds([]);
      },
      toggleTheme() {
        setState((current) => setTheme(current, current.theme === 'dark' ? 'light' : 'dark'));
      },
      setSidebarOpen,
      selectBoard(id) {
        setState((current) => setActiveBoard(current, id));
        setQuery('');
        setFilterLabelIds([]);
        setOpenCardId(null);
        setSidebarOpen(false);
      },
      addBoard(title) {
        setState((current) => addBoardState(current, title));
        setQuery('');
        setFilterLabelIds([]);
        setOpenCardId(null);
        setSidebarOpen(false);
      },
      renameBoard(id, title) {
        setState((current) => renameBoardState(current, id, title));
      },
      requestDeleteBoard(id) {
        const target = state.boards.find((item) => item.id === id);
        if (!target || state.boards.length <= 1) return;
        setConfirm({
          title: 'Excluir quadro',
          message: `Excluir o quadro “${target.title}”? Os cartões dele saem junto. Essa ação não pode ser desfeita.`,
          confirmLabel: 'Excluir quadro',
          action: () => {
            setState((current) => deleteBoardState(current, id));
            setOpenCardId(null);
            setQuery('');
            setFilterLabelIds([]);
          },
        });
      },
      addColumn(title) {
        setState((current) => addColumnState(current, board.id, title));
      },
      renameColumn(id, title) {
        setState((current) => renameColumnState(current, board.id, id, title));
      },
      requestDeleteColumn(id) {
        const column = board.columns.find((item) => item.id === id);
        if (!column) return;
        const count = column.cards.length;
        const noun = count === 1 ? '1 cartão sai junto' : `${count} cartões saem junto`;
        setConfirm({
          title: 'Excluir coluna',
          message: `Excluir a coluna “${column.title}”? ${noun}.`,
          confirmLabel: 'Excluir coluna',
          action: () => setState((current) => deleteColumnState(current, board.id, id)),
        });
      },
      moveColumnBy(index, direction) {
        setState((current) => moveColumnState(current, getActiveBoard(current).id, index, index + direction));
      },
      moveColumn(from, to) {
        setState((current) => moveColumnState(current, getActiveBoard(current).id, from, to));
      },
      addCard(columnId, title) {
        setState((current) => addCardState(current, getActiveBoard(current).id, columnId, { title }));
      },
      updateCard(cardId, patch) {
        setState((current) => updateCardState(current, getActiveBoard(current).id, cardId, patch));
      },
      requestDeleteCard(cardId) {
        const card = board.columns.flatMap((column) => column.cards).find((item) => item.id === cardId);
        if (!card) return;
        setConfirm({
          title: 'Excluir cartão',
          message: `Excluir o cartão “${card.title}”?`,
          confirmLabel: 'Excluir cartão',
          action: () => {
            setState((current) => deleteCardState(current, getActiveBoard(current).id, cardId));
            setOpenCardId(null);
          },
        });
      },
      moveCard(fromColumnId, toColumnId, fromIndex, toIndex) {
        setState((current) =>
          moveCardState(current, getActiveBoard(current).id, fromColumnId, toColumnId, fromIndex, toIndex),
        );
      },
      moveCardToColumn(cardId, toColumnId) {
        setState((current) => {
          const active = getActiveBoard(current);
          const found = findCard(current, cardId);
          const destination = active.columns.find((column) => column.id === toColumnId);
          if (!found || found.boardId !== active.id || !destination || destination.id === found.columnId) return current;
          return moveCardState(current, active.id, found.columnId, destination.id, found.cardIndex, destination.cards.length);
        });
      },
      openCard(id) {
        returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setOpenCardId(id);
      },
      closeCard() {
        setOpenCardId(null);
        const element = returnFocus.current;
        returnFocus.current = null;
        window.setTimeout(() => element?.focus(), 0);
      },
      setLabelsOpen,
      addLabel(name, color) {
        setState((current) => addLabelState(current, getActiveBoard(current).id, name, color));
      },
      renameLabel(id, name) {
        setState((current) => renameLabelState(current, getActiveBoard(current).id, id, name));
      },
      deleteLabel(id) {
        setState((current) => deleteLabelState(current, getActiveBoard(current).id, id));
        setFilterLabelIds((current) => current.filter((item) => item !== id));
      },
      acceptConfirm() {
        const action = confirm?.action;
        setConfirm(null);
        action?.();
      },
      cancelConfirm() {
        setConfirm(null);
      },
    };
  }, [board, confirm, filterLabelIds, filtering, labelsOpen, openedHere, query, sidebarOpen, state, today]);

  return <BoardContext value={value}>{children}</BoardContext>;
}

export function useBoard(): BoardContextValue {
  const value = useContext(BoardContext);
  if (!value) throw new Error('useBoard precisa do BoardProvider');
  return value;
}
