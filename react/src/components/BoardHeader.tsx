import { useState } from 'react';
import { cardCountLabel, countCards, countVisible } from '../state/board-state';
import { useBoard } from '../board/board-context';
import { Icon } from '../ui/icons';

export function BoardHeader() {
  const {
    board,
    query,
    setQuery,
    filterLabelIds,
    toggleLabel,
    filtering,
    clearFilters,
    state,
    toggleTheme,
    setSidebarOpen,
    renameBoard,
    setLabelsOpen,
  } = useBoard();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(board.title);
  const total = countCards(board);
  const visible = countVisible(board, query, filterLabelIds);
  const summary = filtering ? `${visible} de ${total} ${total === 1 ? 'cartão' : 'cartões'}` : cardCountLabel(total);

  function startEdit() {
    setTitle(board.title);
    setEditing(true);
  }

  function commit() {
    renameBoard(board.id, title);
    setEditing(false);
  }

  return (
    <header className="shrink-0 border-b border-line bg-paper/90 px-3 py-3 backdrop-blur md:px-5">
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-paper-deep md:hidden"
          aria-label="Abrir menu"
          onClick={() => setSidebarOpen(true)}
        >
          <Icon name="menu" />
        </button>
        <div className="min-w-0 flex-1">
          {editing ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                commit();
              }}
            >
              <input
                autoFocus
                aria-label="Nome do quadro"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                onBlur={commit}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    setEditing(false);
                  }
                }}
                className="h-11 w-full max-w-xl rounded-xl border border-line bg-card px-3 text-lg font-semibold"
              />
            </form>
          ) : (
            <button
              type="button"
              className="block max-w-full truncate rounded-lg text-left font-display text-2xl font-semibold tracking-tight md:text-3xl"
              onClick={startEdit}
            >
              {board.title}
            </button>
          )}
        </div>
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-paper-deep"
          aria-label={state.theme === 'dark' ? 'Usar modo claro' : 'Usar modo escuro'}
          onClick={toggleTheme}
        >
          <Icon name={state.theme === 'dark' ? 'sun' : 'moon'} />
        </button>
      </div>
      <div className="mt-3 flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative min-w-0 md:w-80">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input
            id="busca"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar cartões"
            aria-label="Buscar cartões"
            className="h-11 w-full rounded-xl border border-line bg-card pr-3 pl-10 text-sm"
          />
        </div>
        <p className="text-sm text-muted" aria-live="polite">
          {summary}
        </p>
      </div>
      <div className="mt-3 flex items-start gap-2">
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrar por etiqueta">
          {board.labels.map((label) => {
            const pressed = filterLabelIds.includes(label.id);
            return (
              <button
                key={label.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => toggleLabel(label.id)}
                className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3 text-sm ${pressed ? 'border-accent bg-accent-soft text-ink' : 'border-line bg-card text-ink'}`}
              >
                <span className={`h-2.5 w-2.5 rounded-full label-${label.color}`} />
                {label.name}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="inline-flex h-9 shrink-0 items-center rounded-full border border-line bg-card px-3 text-sm font-medium"
          onClick={() => setLabelsOpen(true)}
        >
          Etiquetas
        </button>
      </div>
      {filtering ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-accent-soft px-3 py-2 text-sm">
          <p>A ordenação fica pausada enquanto a busca ou o filtro de etiquetas estiver ativo.</p>
          <button type="button" className="font-semibold underline underline-offset-2" onClick={clearFilters}>
            Limpar filtros
          </button>
        </div>
      ) : null}
    </header>
  );
}
