import { describe, expect, it } from 'vitest';
import {
  addBoard,
  addCard,
  addColumn,
  addLabel,
  cardCountLabel,
  cardMatches,
  countCards,
  countVisible,
  createMemoryStorage,
  createSeedState,
  deleteBoard,
  deleteCard,
  deleteColumn,
  deleteLabel,
  dueTone,
  formatDueLabel,
  getActiveBoard,
  loadState,
  moveCard,
  moveColumn,
  parseState,
  renameBoard,
  renameColumn,
  renameLabel,
  saveState,
  serializeState,
  setActiveBoard,
  setTheme,
  updateCard,
  visibleCards,
} from './board-state';

describe('estado do quadro', () => {
  it('começa com dois quadros de exemplo e o lançamento ativo', () => {
    const state = createSeedState();
    expect(state.boards.map((board) => board.title)).toEqual([
      'Lançamento do site',
      'Rotina da semana',
    ]);
    expect(getActiveBoard(state).id).toBe('board-lancamento');
    expect(getActiveBoard(state).columns.length).toBeGreaterThan(0);
    expect(countCards(getActiveBoard(state))).toBeGreaterThan(5);
  });

  it('cria, renomeia, ativa e recusa apagar o último quadro', () => {
    const seed = createSeedState();
    const created = addBoard(seed, '  Financeiro  ');
    expect(getActiveBoard(created).title).toBe('Financeiro');
    expect(getActiveBoard(created).columns.map((column) => column.title)).toEqual([
      'A fazer',
      'Em progresso',
      'Pronto',
    ]);
    expect(getActiveBoard(created).labels).toHaveLength(6);

    expect(addBoard(seed, '   ')).toBe(seed);
    const renamed = renameBoard(created, getActiveBoard(created).id, 'Caixa');
    expect(getActiveBoard(renamed).title).toBe('Caixa');
    expect(renameBoard(created, getActiveBoard(created).id, ' ')).toBe(created);

    const back = setActiveBoard(renamed, 'board-rotina');
    expect(back.activeBoardId).toBe('board-rotina');
    expect(setActiveBoard(back, 'nao-existe')).toBe(back);

    const oneLeft = deleteBoard(deleteBoard(renamed, 'board-lancamento'), 'board-rotina');
    const survivor = deleteBoard(oneLeft, getActiveBoard(oneLeft).id);
    expect(survivor.boards).toHaveLength(1);
    expect(survivor).toBe(oneLeft);
  });

  it('adiciona, renomeia, reordena e remove colunas com os cartões', () => {
    const seed = createSeedState();
    const added = addColumn(seed, 'board-lancamento', ' Bloqueado ');
    const columns = getActiveBoard(added).columns;
    expect(columns[columns.length - 1]?.title).toBe('Bloqueado');
    expect(addColumn(seed, 'board-lancamento', '  ')).toBe(seed);

    const renamed = renameColumn(added, 'board-lancamento', 'col-ideias', 'Algum dia');
    expect(getActiveBoard(renamed).columns[0]?.title).toBe('Algum dia');

    const moved = moveColumn(seed, 'board-lancamento', 0, 2);
    expect(getActiveBoard(moved).columns.map((column) => column.id)).toEqual([
      'col-fazer',
      'col-prog',
      'col-ideias',
      'col-rev',
      'col-pronto',
    ]);
    expect(moveColumn(seed, 'board-lancamento', 0, 0)).toBe(seed);
    expect(moveColumn(seed, 'board-lancamento', 9, 1)).toBe(seed);

    const removed = deleteColumn(seed, 'board-lancamento', 'col-ideias');
    expect(getActiveBoard(removed).columns.some((column) => column.id === 'col-ideias')).toBe(false);
    expect(countCards(getActiveBoard(removed))).toBe(countCards(getActiveBoard(seed)) - 2);
  });

  it('cria, atualiza, move e apaga cartões', () => {
    const seed = createSeedState();
    const added = addCard(seed, 'board-lancamento', 'col-fazer', {
      title: '  Publicar nota ',
      description: 'Um parágrafo curto.',
      priority: 'alta',
      dueDate: '2026-12-08',
      labelIds: ['lb-conteudo', 'fantasma'],
    });
    const column = getActiveBoard(added).columns.find((item) => item.id === 'col-fazer');
    const card = column?.cards[column.cards.length - 1];
    expect(card?.title).toBe('Publicar nota');
    expect(card?.labelIds).toEqual(['lb-conteudo']);
    expect(card?.priority).toBe('alta');
    expect(addCard(seed, 'board-lancamento', 'col-fazer', { title: '   ' })).toBe(seed);
    expect(addCard(seed, 'board-lancamento', 'ausente', { title: 'Oi' })).toBe(seed);

    const updated = updateCard(added, 'board-lancamento', card!.id, {
      title: '   ',
      description: 'Texto novo',
      priority: 'urgente',
      dueDate: '31/12/2026',
      labelIds: ['lb-bug', 'lb-design'],
    });
    const nextCard = getActiveBoard(updated)
      .columns.flatMap((item) => item.cards)
      .find((item) => item.id === card!.id);
    expect(nextCard?.title).toBe('Publicar nota');
    expect(nextCard?.description).toBe('Texto novo');
    expect(nextCard?.priority).toBe('urgente');
    expect(nextCard?.dueDate).toBeNull();
    expect(nextCard?.labelIds).toEqual(['lb-bug', 'lb-design']);
    expect(updateCard(updated, 'board-lancamento', card!.id, { description: 'Texto novo' })).toBe(updated);

    const down = moveCard(seed, 'board-lancamento', 'col-prog', 'col-prog', 0, 2);
    expect(getActiveBoard(down).columns.find((item) => item.id === 'col-prog')?.cards.map((item) => item.id)).toEqual([
      'card-contraste',
      'card-arraste',
      'card-mobile',
    ]);
    const up = moveCard(seed, 'board-lancamento', 'col-prog', 'col-prog', 2, 0);
    expect(getActiveBoard(up).columns.find((item) => item.id === 'col-prog')?.cards.map((item) => item.id)).toEqual([
      'card-arraste',
      'card-mobile',
      'card-contraste',
    ]);

    const pronto = getActiveBoard(seed).columns.find((item) => item.id === 'col-pronto');
    const across = moveCard(seed, 'board-lancamento', 'col-ideias', 'col-pronto', 0, pronto!.cards.length);
    const ideas = getActiveBoard(across).columns.find((item) => item.id === 'col-ideias');
    const done = getActiveBoard(across).columns.find((item) => item.id === 'col-pronto');
    expect(ideas?.cards.map((item) => item.id)).toEqual(['card-foco']);
    expect(done?.cards[done.cards.length - 1]?.id).toBe('card-entrevistas');

    expect(moveCard(seed, 'board-lancamento', 'col-prog', 'col-prog', 1, 1)).toBe(seed);
    expect(moveCard(seed, 'ausente', 'col-prog', 'col-rev', 0, 0)).toBe(seed);

    const removed = deleteCard(seed, 'board-lancamento', 'card-foco');
    expect(
      getActiveBoard(removed)
        .columns.flatMap((item) => item.cards)
        .some((item) => item.id === 'card-foco'),
    ).toBe(false);
  });

  it('filtra por texto e etiquetas sem alterar a coluna', () => {
    const board = getActiveBoard(createSeedState());
    const progress = board.columns.find((column) => column.id === 'col-prog')!;
    const ids = progress.cards.map((card) => card.id);

    expect(cardMatches(progress.cards[1], '  CONTRASTE ', [])).toBe(true);
    expect(cardMatches(progress.cards[0], 'foco', [])).toBe(false);
    expect(visibleCards(progress, 'arraste', []).map((card) => card.id)).toEqual(['card-arraste']);
    expect(visibleCards(progress, '', ['lb-bug', 'lb-design']).map((card) => card.id)).toEqual([
      'card-contraste',
      'card-arraste',
    ]);
    expect(visibleCards(progress, 'contraste', ['lb-bug'])).toEqual([]);
    expect(countVisible(board, 'contraste', ['lb-design'])).toBe(1);
    expect(progress.cards.map((card) => card.id)).toEqual(ids);
    expect(cardCountLabel(1)).toBe('1 cartão');
    expect(cardCountLabel(4)).toBe('4 cartões');
  });

  it('cria, renomeia e remove etiquetas também dos cartões', () => {
    const seed = createSeedState();
    const added = addLabel(seed, 'board-lancamento', ' Infra ', 'inexistente');
    const label = getActiveBoard(added).labels.at(-1);
    expect(label?.name).toBe('Infra');
    expect(label?.color).toBe('coral');
    expect(addLabel(seed, 'board-lancamento', '  ', 'teal')).toBe(seed);

    const renamed = renameLabel(added, 'board-lancamento', label!.id, 'Plataforma');
    expect(getActiveBoard(renamed).labels.at(-1)?.name).toBe('Plataforma');

    const removed = deleteLabel(seed, 'board-lancamento', 'lb-bug');
    const board = getActiveBoard(removed);
    expect(board.labels.some((item) => item.id === 'lb-bug')).toBe(false);
    expect(board.columns.flatMap((column) => column.cards).every((card) => !card.labelIds.includes('lb-bug'))).toBe(
      true,
    );
    expect(deleteLabel(seed, 'board-lancamento', 'ausente')).toBe(seed);
  });

  it('classifica datas e persiste só estado válido', () => {
    expect(dueTone(null, '2026-11-30')).toBe('none');
    expect(dueTone('ruim', '2026-11-30')).toBe('none');
    expect(dueTone('2026-11-28', '2026-11-30')).toBe('overdue');
    expect(dueTone('2026-11-30', '2026-11-30')).toBe('soon');
    expect(dueTone('2026-12-02', '2026-11-30')).toBe('soon');
    expect(dueTone('2026-12-03', '2026-11-30')).toBe('ok');
    expect(formatDueLabel('2026-11-28')).toContain('28');

    const seed = createSeedState();
    expect(setTheme(seed, 'dark').theme).toBe('dark');
    expect(setTheme(seed, 'light')).toBe(seed);

    expect(parseState(null)).toBeNull();
    expect(parseState('{')).toBeNull();
    expect(parseState(JSON.stringify({ theme: 'light', boards: [] }))).toBeNull();

    const saved = parseState(serializeState(seed));
    expect(saved).toEqual(seed);

    const storage = createMemoryStorage();
    expect(loadState(storage).activeBoardId).toBe('board-lancamento');
    const themed = setTheme(seed, 'dark');
    saveState(storage, themed);
    expect(loadState(storage)).toEqual(themed);

    const brokenLabels = structuredClone(seed);
    brokenLabels.boards[0]?.columns[0]?.cards[0]?.labelIds.push('nao-existe');
    const healed = parseState(serializeState(brokenLabels));
    expect(healed?.boards[0]?.columns[0]?.cards[0]?.labelIds).not.toContain('nao-existe');
  });
});
