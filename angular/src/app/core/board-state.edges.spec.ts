import { describe, expect, it } from 'vitest';
import {
  addBoard,
  addCard,
  addColumn,
  addLabel,
  cardCountLabel,
  cardMatches,
  createMemoryStorage,
  createSeedState,
  deleteBoard,
  deleteCard,
  deleteColumn,
  deleteLabel,
  dueTone,
  findCard,
  formatDueLabel,
  getActiveBoard,
  loadState,
  moveCard,
  moveColumn,
  parseState,
  renameBoard,
  renameColumn,
  renameLabel,
  resolveLabels,
  setActiveBoard,
  setTheme,
  STORAGE_KEY,
  todayIso,
  updateCard,
  type LabelColor,
  type Priority,
  type Theme,
} from './board-state';

function snapshot(state: ReturnType<typeof createSeedState>): string {
  return JSON.stringify(state);
}

describe('bordas do estado', () => {
  it('acha o cartão em qualquer quadro e ignora id inexistente', () => {
    const state = createSeedState();
    const found = findCard(state, 'card-prs');
    expect(found).toMatchObject({
      boardId: 'board-rotina',
      columnId: 'col-hoje',
      columnIndex: 0,
      cardIndex: 0,
    });
    expect(found?.card.title).toBe('Revisar os quadros abertos');
    expect(findCard(state, 'nao-existe')).toBeNull();
  });

  it('resolve só etiquetas que existem no quadro', () => {
    const board = getActiveBoard(createSeedState());
    const card = board.columns
      .find((column) => column.id === 'col-prog')
      ?.cards.find((item) => item.id === 'card-arraste');
    expect(card).toBeTruthy();
    expect(resolveLabels(card!, board.labels).map((label) => label.name)).toEqual(['Engenharia', 'Bug']);
    expect(resolveLabels({ ...card!, labelIds: ['sumiu', 'lb-bug'] }, board.labels).map((label) => label.id)).toEqual([
      'lb-bug',
    ]);
  });

  it('conta zero, busca na descrição e ignora consulta só com espaço', () => {
    const board = getActiveBoard(createSeedState());
    const card = board.columns.flatMap((column) => column.cards).find((item) => item.id === 'card-paleta');
    expect(card).toBeTruthy();
    expect(cardCountLabel(0)).toBe('0 cartões');
    expect(cardMatches(card!, '  fraunces ', [])).toBe(true);
    expect(cardMatches(card!, '   ', [])).toBe(true);
    expect(cardMatches(card!, 'xyz', [])).toBe(false);
    expect(cardMatches({ ...card!, title: 'Outro', description: '' }, 'fraunces', [])).toBe(false);
  });

  it('corta título, nome e descrição no limite', () => {
    const seed = createSeedState();
    const board = addBoard(seed, `  ${'á'.repeat(200)}  `);
    expect(getActiveBoard(board).title).toHaveLength(80);

    const labeled = addLabel(seed, 'board-lancamento', 'n'.repeat(120), 'violet');
    expect(getActiveBoard(labeled).labels.at(-1)).toMatchObject({ name: 'n'.repeat(80), color: 'violet' });

    const column = addColumn(seed, 'board-lancamento', 'c'.repeat(100));
    expect(getActiveBoard(column).columns.at(-1)?.title).toHaveLength(80);

    const withCard = addCard(seed, 'board-lancamento', 'col-ideias', {
      title: ` ${'t'.repeat(200)} `,
      description: 'd'.repeat(4500),
    });
    const created = getActiveBoard(withCard).columns[0]?.cards.at(-1);
    expect(created?.title).toHaveLength(140);
    expect(created?.description).toHaveLength(4000);
  });

  it('usa prioridade média e descarta data inválida quando o rascunho vem torto', () => {
    const added = addCard(createSeedState(), 'board-lancamento', 'col-ideias', {
      title: 'Nota',
      priority: 'critica' as Priority,
      dueDate: '2026/12/01',
    });
    const card = getActiveBoard(added).columns[0]?.cards.at(-1);
    expect(card).toMatchObject({ priority: 'media', dueDate: null, description: '' });
  });

  it('escolhe o quadro que fica ao apagar e não mexe no último', () => {
    const seed = createSeedState();
    const droppedOther = deleteBoard(seed, 'board-rotina');
    expect(droppedOther.activeBoardId).toBe('board-lancamento');
    expect(droppedOther.boards.map((board) => board.id)).toEqual(['board-lancamento']);

    expect(deleteBoard(seed, 'board-lancamento').activeBoardId).toBe('board-rotina');

    const withExtra = addBoard(seed, 'Extra');
    const extraId = getActiveBoard(withExtra).id;
    const back = setActiveBoard(withExtra, 'board-lancamento');
    const removedFirst = deleteBoard(back, 'board-lancamento');
    expect(removedFirst.activeBoardId).toBe('board-rotina');
    expect(removedFirst.boards.map((board) => board.id)).toEqual(['board-rotina', extraId]);

    expect(deleteBoard(seed, 'nao-existe')).toBe(seed);
    expect(setActiveBoard(seed, seed.activeBoardId)).toBe(seed);
  });

  it('recusa movimento impossível e limita o índice quando passa do fim', () => {
    const seed = createSeedState();
    expect(moveCard(seed, 'board-lancamento', 'col-ideias', 'sumiu', 0, 0)).toBe(seed);
    expect(moveCard(seed, 'board-lancamento', 'col-ideias', 'col-fazer', -1, 0)).toBe(seed);
    expect(moveCard(seed, 'board-lancamento', 'col-ideias', 'col-fazer', 0, -1)).toBe(seed);
    expect(moveColumn(seed, 'ausente', 0, 1)).toBe(seed);

    const movedCard = moveCard(seed, 'board-lancamento', 'col-ideias', 'col-fazer', 0, 99);
    expect(getActiveBoard(movedCard).columns.find((column) => column.id === 'col-fazer')?.cards.at(-1)?.id).toBe(
      'card-entrevistas',
    );

    const movedColumn = moveColumn(seed, 'board-lancamento', 0, 99);
    expect(getActiveBoard(movedColumn).columns.at(-1)?.id).toBe('col-ideias');
  });

  it('devolve o mesmo estado quando o nome novo é vazio, igual ou de um id que não existe', () => {
    const seed = createSeedState();
    expect(renameBoard(seed, 'board-lancamento', '  Lançamento do site  ')).toBe(seed);
    expect(renameBoard(seed, 'ausente', 'Outro')).toBe(seed);
    expect(renameColumn(seed, 'board-lancamento', 'col-ideias', 'Ideias')).toBe(seed);
    expect(renameColumn(seed, 'board-lancamento', 'ausente', 'Outra')).toBe(seed);
    expect(renameLabel(seed, 'board-lancamento', 'lb-bug', 'Bug')).toBe(seed);
    expect(renameLabel(seed, 'board-lancamento', 'ausente', 'Outra')).toBe(seed);
    expect(updateCard(seed, 'ausente', 'card-foco', { title: 'X' })).toBe(seed);
    expect(updateCard(seed, 'board-lancamento', 'ausente', { title: 'X' })).toBe(seed);
    expect(deleteCard(seed, 'board-lancamento', 'ausente')).toBe(seed);
    expect(deleteColumn(seed, 'board-lancamento', 'ausente')).toBe(seed);
    expect(deleteLabel(seed, 'ausente', 'lb-bug')).toBe(seed);
    expect(addColumn(seed, 'ausente', 'Nova')).toBe(seed);
    expect(setTheme(seed, 'azul' as Theme)).toBe(seed);
  });

  it('descarta estado salvo inválido e corrige texto e data ao normalizar', () => {
    const seed = createSeedState();
    expect(parseState('')).toBeNull();
    expect(parseState('null')).toBeNull();
    expect(parseState('[]')).toBeNull();
    expect(parseState(JSON.stringify({ theme: 'sepia', boards: seed.boards, activeBoardId: 'board-lancamento' }))).toBeNull();
    expect(parseState(JSON.stringify({ theme: 'light', boards: seed.boards, activeBoardId: 'sumiu' }))).toBeNull();

    const badPriority = structuredClone(seed);
    badPriority.boards[0]!.columns[0]!.cards[0]!.priority = 'critica' as Priority;
    expect(parseState(JSON.stringify(badPriority))).toBeNull();

    const badColor = structuredClone(seed);
    badColor.boards[0]!.labels[0]!.color = 'pink' as LabelColor;
    expect(parseState(JSON.stringify(badColor))).toBeNull();

    const dirty = structuredClone(seed);
    dirty.boards[0]!.title = '   ';
    dirty.boards[0]!.labels[0]!.name = '  ';
    dirty.boards[0]!.columns[0]!.title = '\n';
    dirty.boards[0]!.columns[0]!.cards[0]!.title = '   ';
    dirty.boards[0]!.columns[0]!.cards[0]!.description = 'x'.repeat(4500);
    dirty.boards[0]!.columns[0]!.cards[0]!.dueDate = 'ontem';
    const healed = parseState(JSON.stringify(dirty));
    expect(healed?.boards[0]?.title).toBe('Quadro');
    expect(healed?.boards[0]?.labels[0]?.name).toBe('Etiqueta');
    expect(healed?.boards[0]?.columns[0]?.title).toBe('Coluna');
    expect(healed?.boards[0]?.columns[0]?.cards[0]).toMatchObject({ title: 'Sem título', dueDate: null });
    expect(healed?.boards[0]?.columns[0]?.cards[0]?.description).toHaveLength(4000);

    const storage = createMemoryStorage();
    storage.setItem(STORAGE_KEY, '{nao');
    expect(loadState(storage).boards[0]?.id).toBe('board-lancamento');
    storage.setItem(STORAGE_KEY, '1');
    expect(loadState(storage).theme).toBe('light');
  });

  it('formata a data de hoje e trata prazo ilegível', () => {
    expect(todayIso(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(todayIso(new Date(2026, 11, 2))).toBe('2026-12-02');
    expect(formatDueLabel('ontem')).toBe('ontem');
    expect(dueTone('2026-12-01', 'hoje')).toBe('none');
    expect(dueTone('2026-12-01', '')).toBe('none');
  });

  it('não altera o estado recebido', () => {
    const seed = createSeedState();
    const before = snapshot(seed);
    moveCard(seed, 'board-lancamento', 'col-ideias', 'col-pronto', 0, 0);
    moveColumn(seed, 'board-lancamento', 0, 2);
    updateCard(seed, 'board-lancamento', 'card-foco', { description: 'nova' });
    deleteCard(seed, 'board-lancamento', 'card-foco');
    deleteLabel(seed, 'board-lancamento', 'lb-bug');
    addCard(seed, 'board-lancamento', 'col-ideias', { title: 'Extra' });
    expect(snapshot(seed)).toBe(before);

    const missing = { ...seed, activeBoardId: 'sumiu' };
    expect(getActiveBoard(missing).id).toBe('board-lancamento');
  });
});
