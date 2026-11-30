export type Priority = 'baixa' | 'media' | 'alta' | 'urgente';
export type LabelColor = 'coral' | 'amber' | 'teal' | 'violet' | 'slate' | 'emerald';
export type Theme = 'light' | 'dark';
export type DueTone = 'none' | 'overdue' | 'soon' | 'ok';

export const PRIORITIES: readonly Priority[] = ['baixa', 'media', 'alta', 'urgente'];
export const LABEL_COLORS: readonly LabelColor[] = [
  'coral',
  'amber',
  'teal',
  'violet',
  'slate',
  'emerald',
];

export const PRIORITY_LABEL: Record<Priority, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
  urgente: 'Urgente',
};

export const LABEL_COLOR_LABEL: Record<LabelColor, string> = {
  coral: 'Coral',
  amber: 'Âmbar',
  teal: 'Verde-água',
  violet: 'Violeta',
  slate: 'Ardósia',
  emerald: 'Esmeralda',
};

export const STORAGE_KEY = 'quadro.v1';
const TITLE_MAX = 140;
const NAME_MAX = 80;
const DESCRIPTION_MAX = 4000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export interface Label {
  id: string;
  name: string;
  color: LabelColor;
}

export interface Card {
  id: string;
  title: string;
  description: string;
  labelIds: string[];
  dueDate: string | null;
  priority: Priority;
}

export interface Column {
  id: string;
  title: string;
  cards: Card[];
}

export interface Board {
  id: string;
  title: string;
  labels: Label[];
  columns: Column[];
}

export interface AppState {
  boards: Board[];
  activeBoardId: string;
  theme: Theme;
}

export interface CardDraft {
  title: string;
  description?: string;
  labelIds?: string[];
  dueDate?: string | null;
  priority?: Priority;
}

export interface CardPatch {
  title?: string;
  description?: string;
  labelIds?: string[];
  dueDate?: string | null;
  priority?: Priority;
}

export interface CardLocation {
  boardId: string;
  columnId: string;
  columnIndex: number;
  cardIndex: number;
  card: Card;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createMemoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem(key) {
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      data.set(key, value);
    },
  };
}

function cloneState<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function clampText(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function isPriority(value: string): value is Priority {
  return (PRIORITIES as readonly string[]).includes(value);
}

function isLabelColor(value: string): value is LabelColor {
  return (LABEL_COLORS as readonly string[]).includes(value);
}

function isTheme(value: string): value is Theme {
  return value === 'light' || value === 'dark';
}

function sameIds(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((id, index) => id === right[index]);
}

function defaultLabels(): Label[] {
  return [
    { id: createId(), name: 'Produto', color: 'teal' },
    { id: createId(), name: 'Design', color: 'violet' },
    { id: createId(), name: 'Engenharia', color: 'slate' },
    { id: createId(), name: 'Bug', color: 'coral' },
    { id: createId(), name: 'Conteúdo', color: 'amber' },
    { id: createId(), name: 'Pesquisa', color: 'emerald' },
  ];
}

export function createSeedState(): AppState {
  return {
    theme: 'light',
    activeBoardId: 'board-lancamento',
    boards: [
      {
        id: 'board-lancamento',
        title: 'Lançamento do site',
        labels: [
          { id: 'lb-produto', name: 'Produto', color: 'teal' },
          { id: 'lb-design', name: 'Design', color: 'violet' },
          { id: 'lb-eng', name: 'Engenharia', color: 'slate' },
          { id: 'lb-bug', name: 'Bug', color: 'coral' },
          { id: 'lb-conteudo', name: 'Conteúdo', color: 'amber' },
          { id: 'lb-pesquisa', name: 'Pesquisa', color: 'emerald' },
        ],
        columns: [
          {
            id: 'col-ideias',
            title: 'Ideias',
            cards: [
              {
                id: 'card-entrevistas',
                title: 'Entrevistar quem usa o quadro',
                description:
                  'Conversar com três pessoas sobre como organizam tarefas hoje e o que ainda falta no quadro.',
                labelIds: ['lb-pesquisa'],
                dueDate: null,
                priority: 'baixa',
              },
              {
                id: 'card-foco',
                title: 'Experimentar um modo foco',
                description: 'Esconder as outras colunas e deixar só o que está em progresso na tela.',
                labelIds: ['lb-produto'],
                dueDate: null,
                priority: 'baixa',
              },
            ],
          },
          {
            id: 'col-fazer',
            title: 'A fazer',
            cards: [
              {
                id: 'card-microcopy',
                title: 'Escrever a microcopy dos estados vazios',
                description: 'Textos curtos para coluna sem cartões, busca sem resultado e quadro novo.',
                labelIds: ['lb-conteudo'],
                dueDate: '2026-12-05',
                priority: 'media',
              },
              {
                id: 'card-a11y',
                title: 'Preparar o checklist de acessibilidade',
                description: 'Foco visível, rótulos nos botões, diálogo pelo teclado e contraste das etiquetas.',
                labelIds: ['lb-pesquisa'],
                dueDate: '2026-12-02',
                priority: 'alta',
              },
              {
                id: 'card-meta',
                title: 'Definir a meta description',
                description: 'Uma frase para a página inicial, em português, dizendo o que o quadro faz.',
                labelIds: ['lb-conteudo'],
                dueDate: '2026-12-10',
                priority: 'baixa',
              },
            ],
          },
          {
            id: 'col-prog',
            title: 'Em progresso',
            cards: [
              {
                id: 'card-mobile',
                title: 'Montar a grade no celular',
                description: 'Colunas com largura confortável para o dedo e rolagem horizontal do quadro.',
                labelIds: ['lb-eng'],
                dueDate: '2026-11-30',
                priority: 'alta',
              },
              {
                id: 'card-contraste',
                title: 'Ajustar o contraste das etiquetas',
                description: 'As faixas de cor no topo do cartão precisam continuar legíveis no modo escuro.',
                labelIds: ['lb-design'],
                dueDate: '2026-11-28',
                priority: 'media',
              },
              {
                id: 'card-arraste',
                title: 'Revisar o arraste entre colunas',
                description: 'Soltar um cartão em outra coluna tem que preservar a ordem e funcionar no toque.',
                labelIds: ['lb-eng', 'lb-bug'],
                dueDate: '2026-11-27',
                priority: 'urgente',
              },
            ],
          },
          {
            id: 'col-rev',
            title: 'Revisão',
            cards: [
              {
                id: 'card-teclado',
                title: 'Validar a ordem de leitura',
                description: 'Percorrer o quadro só com o teclado e anotar onde o foco se perde.',
                labelIds: ['lb-pesquisa'],
                dueDate: '2026-12-01',
                priority: 'alta',
              },
              {
                id: 'card-portugues',
                title: 'Conferir os textos em português',
                description: 'Revisar rótulos, botões e mensagens de confirmação antes de publicar.',
                labelIds: ['lb-conteudo'],
                dueDate: '2026-12-03',
                priority: 'media',
              },
            ],
          },
          {
            id: 'col-pronto',
            title: 'Pronto',
            cards: [
              {
                id: 'card-paleta',
                title: 'Escolher paleta e tipografia',
                description: 'Papel quente, acento terracota e o par Fraunces com Outfit.',
                labelIds: ['lb-design'],
                dueDate: '2026-11-20',
                priority: 'media',
              },
              {
                id: 'card-exemplo',
                title: 'Publicar o quadro de exemplo',
                description: 'Dados iniciais para a primeira visita, salvos só neste navegador.',
                labelIds: ['lb-produto'],
                dueDate: '2026-11-22',
                priority: 'alta',
              },
              {
                id: 'card-foco-dialogo',
                title: 'Corrigir o foco no diálogo',
                description: 'O foco entra no título e volta ao cartão quando o diálogo fecha.',
                labelIds: ['lb-bug'],
                dueDate: '2026-11-18',
                priority: 'urgente',
              },
            ],
          },
        ],
      },
      {
        id: 'board-rotina',
        title: 'Rotina da semana',
        labels: [
          { id: 'lb-trabalho', name: 'Trabalho', color: 'slate' },
          { id: 'lb-casa', name: 'Casa', color: 'amber' },
          { id: 'lb-saude', name: 'Saúde', color: 'emerald' },
        ],
        columns: [
          {
            id: 'col-hoje',
            title: 'Hoje',
            cards: [
              {
                id: 'card-prs',
                title: 'Revisar os quadros abertos',
                description: 'Passar pelas colunas e arquivar o que já ficou parado.',
                labelIds: ['lb-trabalho'],
                dueDate: '2026-11-30',
                priority: 'alta',
              },
            ],
          },
          {
            id: 'col-semana',
            title: 'Esta semana',
            cards: [
              {
                id: 'card-daily',
                title: 'Atualizar as anotações da daily',
                description: 'Registrar o que avançou e o que ainda bloqueia o lançamento.',
                labelIds: ['lb-trabalho'],
                dueDate: '2026-12-04',
                priority: 'baixa',
              },
              {
                id: 'card-separar',
                title: 'Separar tarefas pessoais das do produto',
                description: 'Deixar neste quadro só o que cabe na rotina, sem misturar com o lançamento.',
                labelIds: ['lb-casa'],
                dueDate: '2026-12-06',
                priority: 'media',
              },
            ],
          },
          {
            id: 'col-depois',
            title: 'Depois',
            cards: [
              {
                id: 'card-pesquisa',
                title: 'Planejar a próxima rodada de pesquisa',
                description: 'Escolher o roteiro e as pessoas antes de marcar as conversas.',
                labelIds: ['lb-saude'],
                dueDate: null,
                priority: 'baixa',
              },
            ],
          },
        ],
      },
    ],
  };
}

export function getActiveBoard(state: AppState): Board {
  return state.boards.find((board) => board.id === state.activeBoardId) ?? state.boards[0];
}

export function countCards(board: Board): number {
  return board.columns.reduce((total, column) => total + column.cards.length, 0);
}

export function cardCountLabel(count: number): string {
  return count === 1 ? '1 cartão' : `${count} cartões`;
}

export function resolveLabels(card: Card, labels: Label[]): Label[] {
  const byId = new Map(labels.map((label) => [label.id, label]));
  return card.labelIds.flatMap((id) => {
    const label = byId.get(id);
    return label ? [label] : [];
  });
}

export function cardMatches(card: Card, query: string, labelIds: readonly string[]): boolean {
  const normalized = query.trim().toLowerCase();
  const matchesQuery =
    normalized.length === 0 ||
    card.title.toLowerCase().includes(normalized) ||
    card.description.toLowerCase().includes(normalized);
  const matchesLabels =
    labelIds.length === 0 || card.labelIds.some((id) => labelIds.includes(id));
  return matchesQuery && matchesLabels;
}

export function visibleCards(column: Column, query: string, labelIds: readonly string[]): Card[] {
  return column.cards.filter((card) => cardMatches(card, query, labelIds));
}

export function countVisible(board: Board, query: string, labelIds: readonly string[]): number {
  return board.columns.reduce(
    (total, column) => total + visibleCards(column, query, labelIds).length,
    0,
  );
}

export function findCard(state: AppState, cardId: string): CardLocation | null {
  for (const board of state.boards) {
    for (let columnIndex = 0; columnIndex < board.columns.length; columnIndex += 1) {
      const column = board.columns[columnIndex];
      const cardIndex = column.cards.findIndex((card) => card.id === cardId);
      if (cardIndex >= 0) {
        return {
          boardId: board.id,
          columnId: column.id,
          columnIndex,
          cardIndex,
          card: column.cards[cardIndex],
        };
      }
    }
  }
  return null;
}

export function todayIso(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function dueTone(dueDate: string | null, today: string): DueTone {
  if (!dueDate || !ISO_DATE.test(dueDate) || !ISO_DATE.test(today)) return 'none';
  if (dueDate < today) return 'overdue';
  const start = Date.parse(`${today}T00:00:00`);
  const end = Date.parse(`${dueDate}T00:00:00`);
  const diff = Math.round((end - start) / 86_400_000);
  return diff <= 2 ? 'soon' : 'ok';
}

export function formatDueLabel(dueDate: string): string {
  if (!ISO_DATE.test(dueDate)) return dueDate;
  const [year, month, day] = dueDate.split('-').map((part) => Number(part));
  return new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' }).format(
    new Date(year, month - 1, day),
  );
}

function updateBoard(state: AppState, boardId: string, updater: (board: Board) => Board): AppState {
  const index = state.boards.findIndex((board) => board.id === boardId);
  if (index < 0) return state;
  const current = state.boards[index];
  const nextBoard = updater(current);
  if (nextBoard === current) return state;
  const boards = state.boards.slice();
  boards[index] = nextBoard;
  return { ...state, boards };
}

export function setActiveBoard(state: AppState, boardId: string): AppState {
  if (state.activeBoardId === boardId) return state;
  if (!state.boards.some((board) => board.id === boardId)) return state;
  return { ...state, activeBoardId: boardId };
}

export function setTheme(state: AppState, theme: Theme): AppState {
  if (!isTheme(theme) || state.theme === theme) return state;
  return { ...state, theme };
}

export function addBoard(state: AppState, title: string): AppState {
  const name = clampText(title, NAME_MAX);
  if (!name) return state;
  const board: Board = {
    id: createId(),
    title: name,
    labels: defaultLabels(),
    columns: [
      { id: createId(), title: 'A fazer', cards: [] },
      { id: createId(), title: 'Em progresso', cards: [] },
      { id: createId(), title: 'Pronto', cards: [] },
    ],
  };
  return {
    ...state,
    boards: [...state.boards, board],
    activeBoardId: board.id,
  };
}

export function renameBoard(state: AppState, boardId: string, title: string): AppState {
  const name = clampText(title, NAME_MAX);
  if (!name) return state;
  return updateBoard(state, boardId, (board) => (board.title === name ? board : { ...board, title: name }));
}

export function deleteBoard(state: AppState, boardId: string): AppState {
  if (state.boards.length <= 1) return state;
  const index = state.boards.findIndex((board) => board.id === boardId);
  if (index < 0) return state;
  const boards = state.boards.filter((board) => board.id !== boardId);
  const activeBoardId =
    state.activeBoardId === boardId ? boards[Math.max(0, index - 1)].id : state.activeBoardId;
  return { ...state, boards, activeBoardId };
}

export function addColumn(state: AppState, boardId: string, title: string): AppState {
  const name = clampText(title, NAME_MAX);
  if (!name) return state;
  return updateBoard(state, boardId, (board) => ({
    ...board,
    columns: [...board.columns, { id: createId(), title: name, cards: [] }],
  }));
}

export function renameColumn(state: AppState, boardId: string, columnId: string, title: string): AppState {
  const name = clampText(title, NAME_MAX);
  if (!name) return state;
  return updateBoard(state, boardId, (board) => {
    let changed = false;
    const columns = board.columns.map((column) => {
      if (column.id !== columnId || column.title === name) return column;
      changed = true;
      return { ...column, title: name };
    });
    return changed ? { ...board, columns } : board;
  });
}

export function deleteColumn(state: AppState, boardId: string, columnId: string): AppState {
  return updateBoard(state, boardId, (board) => {
    if (!board.columns.some((column) => column.id === columnId)) return board;
    return { ...board, columns: board.columns.filter((column) => column.id !== columnId) };
  });
}

export function moveColumn(state: AppState, boardId: string, fromIndex: number, toIndex: number): AppState {
  return updateBoard(state, boardId, (board) => {
    if (fromIndex < 0 || fromIndex >= board.columns.length) return board;
    const target = Math.max(0, Math.min(toIndex, board.columns.length - 1));
    if (target === fromIndex) return board;
    const columns = board.columns.slice();
    const [column] = columns.splice(fromIndex, 1);
    columns.splice(target, 0, column);
    return { ...board, columns };
  });
}

export function addCard(state: AppState, boardId: string, columnId: string, draft: CardDraft): AppState {
  const title = clampText(draft.title, TITLE_MAX);
  if (!title) return state;
  return updateBoard(state, boardId, (board) => {
    let changed = false;
    const known = new Set(board.labels.map((label) => label.id));
    const columns = board.columns.map((column) => {
      if (column.id !== columnId) return column;
      changed = true;
      const card: Card = {
        id: createId(),
        title,
        description: clampText(draft.description ?? '', DESCRIPTION_MAX),
        priority: draft.priority && isPriority(draft.priority) ? draft.priority : 'media',
        dueDate: draft.dueDate && ISO_DATE.test(draft.dueDate) ? draft.dueDate : null,
        labelIds: (draft.labelIds ?? []).filter((id) => known.has(id)),
      };
      return { ...column, cards: [...column.cards, card] };
    });
    return changed ? { ...board, columns } : board;
  });
}

function applyPatch(board: Board, card: Card, patch: CardPatch): Card | null {
  const next: Card = { ...card, labelIds: card.labelIds.slice() };
  if (patch.title !== undefined) {
    const title = clampText(patch.title, TITLE_MAX);
    if (title) next.title = title;
  }
  if (patch.description !== undefined) {
    next.description = clampText(patch.description, DESCRIPTION_MAX);
  }
  if (patch.priority !== undefined && isPriority(patch.priority)) {
    next.priority = patch.priority;
  }
  if (patch.dueDate !== undefined) {
    next.dueDate = patch.dueDate && ISO_DATE.test(patch.dueDate) ? patch.dueDate : null;
  }
  if (patch.labelIds !== undefined) {
    const known = new Set(board.labels.map((label) => label.id));
    next.labelIds = patch.labelIds.filter((id) => known.has(id));
  }
  if (
    next.title === card.title &&
    next.description === card.description &&
    next.priority === card.priority &&
    next.dueDate === card.dueDate &&
    sameIds(next.labelIds, card.labelIds)
  ) {
    return null;
  }
  return next;
}

export function updateCard(state: AppState, boardId: string, cardId: string, patch: CardPatch): AppState {
  return updateBoard(state, boardId, (board) => {
    let changed = false;
    const columns = board.columns.map((column) => {
      const index = column.cards.findIndex((card) => card.id === cardId);
      if (index < 0) return column;
      const nextCard = applyPatch(board, column.cards[index], patch);
      if (!nextCard) return column;
      changed = true;
      const cards = column.cards.slice();
      cards[index] = nextCard;
      return { ...column, cards };
    });
    return changed ? { ...board, columns } : board;
  });
}

export function deleteCard(state: AppState, boardId: string, cardId: string): AppState {
  return updateBoard(state, boardId, (board) => {
    let changed = false;
    const columns = board.columns.map((column) => {
      if (!column.cards.some((card) => card.id === cardId)) return column;
      changed = true;
      return { ...column, cards: column.cards.filter((card) => card.id !== cardId) };
    });
    return changed ? { ...board, columns } : board;
  });
}

export function moveCard(
  state: AppState,
  boardId: string,
  fromColumnId: string,
  toColumnId: string,
  fromIndex: number,
  toIndex: number,
): AppState {
  const board = state.boards.find((item) => item.id === boardId);
  if (!board) return state;
  const fromColumn = board.columns.find((column) => column.id === fromColumnId);
  const toColumn = board.columns.find((column) => column.id === toColumnId);
  if (!fromColumn || !toColumn) return state;
  if (fromIndex < 0 || fromIndex >= fromColumn.cards.length || toIndex < 0) return state;
  if (fromColumnId === toColumnId && fromIndex === toIndex) return state;

  const next = cloneState(state);
  const targetBoard = next.boards.find((item) => item.id === boardId);
  if (!targetBoard) return state;
  const source = targetBoard.columns.find((column) => column.id === fromColumnId);
  const destination = targetBoard.columns.find((column) => column.id === toColumnId);
  if (!source || !destination) return state;
  const [card] = source.cards.splice(fromIndex, 1);
  if (!card) return state;
  const index = Math.max(0, Math.min(toIndex, destination.cards.length));
  destination.cards.splice(index, 0, card);
  return next;
}

export function addLabel(state: AppState, boardId: string, name: string, color: string): AppState {
  const labelName = clampText(name, NAME_MAX);
  if (!labelName) return state;
  const labelColor: LabelColor = isLabelColor(color) ? color : 'coral';
  return updateBoard(state, boardId, (board) => ({
    ...board,
    labels: [...board.labels, { id: createId(), name: labelName, color: labelColor }],
  }));
}

export function renameLabel(state: AppState, boardId: string, labelId: string, name: string): AppState {
  const labelName = clampText(name, NAME_MAX);
  if (!labelName) return state;
  return updateBoard(state, boardId, (board) => {
    let changed = false;
    const labels = board.labels.map((label) => {
      if (label.id !== labelId || label.name === labelName) return label;
      changed = true;
      return { ...label, name: labelName };
    });
    return changed ? { ...board, labels } : board;
  });
}

export function deleteLabel(state: AppState, boardId: string, labelId: string): AppState {
  return updateBoard(state, boardId, (board) => {
    if (!board.labels.some((label) => label.id === labelId)) return board;
    return {
      ...board,
      labels: board.labels.filter((label) => label.id !== labelId),
      columns: board.columns.map((column) => ({
        ...column,
        cards: column.cards.map((card) =>
          card.labelIds.includes(labelId)
            ? { ...card, labelIds: card.labelIds.filter((id) => id !== labelId) }
            : card,
        ),
      })),
    };
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCard(value: unknown): value is Card {
  if (!isRecord(value)) return false;
  return (
    typeof value['id'] === 'string' &&
    value['id'].length > 0 &&
    typeof value['title'] === 'string' &&
    typeof value['description'] === 'string' &&
    Array.isArray(value['labelIds']) &&
    value['labelIds'].every((id) => typeof id === 'string') &&
    (value['dueDate'] === null || typeof value['dueDate'] === 'string') &&
    typeof value['priority'] === 'string' &&
    isPriority(value['priority'])
  );
}

function isColumn(value: unknown): value is Column {
  if (!isRecord(value)) return false;
  return (
    typeof value['id'] === 'string' &&
    value['id'].length > 0 &&
    typeof value['title'] === 'string' &&
    Array.isArray(value['cards']) &&
    value['cards'].every((card) => isCard(card))
  );
}

function isLabel(value: unknown): value is Label {
  if (!isRecord(value)) return false;
  return (
    typeof value['id'] === 'string' &&
    value['id'].length > 0 &&
    typeof value['name'] === 'string' &&
    typeof value['color'] === 'string' &&
    isLabelColor(value['color'])
  );
}

function isBoard(value: unknown): value is Board {
  if (!isRecord(value)) return false;
  return (
    typeof value['id'] === 'string' &&
    value['id'].length > 0 &&
    typeof value['title'] === 'string' &&
    Array.isArray(value['labels']) &&
    value['labels'].every((label) => isLabel(label)) &&
    Array.isArray(value['columns']) &&
    value['columns'].every((column) => isColumn(column))
  );
}

function isAppState(value: unknown): value is AppState {
  if (!isRecord(value)) return false;
  if (typeof value['theme'] !== 'string' || !isTheme(value['theme'])) return false;
  if (!Array.isArray(value['boards']) || value['boards'].length === 0) return false;
  if (!value['boards'].every((board) => isBoard(board))) return false;
  return (
    typeof value['activeBoardId'] === 'string' &&
    value['boards'].some((board) => board.id === value['activeBoardId'])
  );
}

function normalizeState(state: AppState): AppState {
  return {
    ...state,
    boards: state.boards.map((board) => {
      const known = new Set(board.labels.map((label) => label.id));
      return {
        ...board,
        title: clampText(board.title, NAME_MAX) || 'Quadro',
        labels: board.labels.map((label) => ({ ...label, name: clampText(label.name, NAME_MAX) || 'Etiqueta' })),
        columns: board.columns.map((column) => ({
          ...column,
          title: clampText(column.title, NAME_MAX) || 'Coluna',
          cards: column.cards.map((card) => ({
            ...card,
            title: clampText(card.title, TITLE_MAX) || 'Sem título',
            description: clampText(card.description, DESCRIPTION_MAX),
            dueDate: card.dueDate && ISO_DATE.test(card.dueDate) ? card.dueDate : null,
            labelIds: card.labelIds.filter((id) => known.has(id)),
          })),
        })),
      };
    }),
  };
}

export function serializeState(state: AppState): string {
  return JSON.stringify(state);
}

export function parseState(raw: string | null): AppState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isAppState(parsed)) return null;
    return normalizeState(parsed);
  } catch {
    return null;
  }
}

export function loadState(storage: StorageLike): AppState {
  return parseState(storage.getItem(STORAGE_KEY)) ?? createSeedState();
}

export function saveState(storage: StorageLike, state: AppState): void {
  storage.setItem(STORAGE_KEY, serializeState(state));
}
