import { useState } from 'react';
import { cardCountLabel, countCards } from '../state/board-state';
import { useBoard } from '../board/board-context';
import { Icon, Mark } from '../ui/icons';

const FRAMEWORK = 'React';

export function Sidebar() {
  const { state, board, sidebarOpen, setSidebarOpen, selectBoard, addBoard, renameBoard, requestDeleteBoard } = useBoard();
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col bg-sidebar text-sidebar-ink transition-transform duration-200 md:static md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
    >
      <div className="flex items-center gap-3 px-4 pb-2 pt-5">
        <Mark />
        <div>
          <p className="font-display text-[1.7rem] leading-none font-semibold tracking-tight">Quadro</p>
          <p className="mt-1 text-sm text-sidebar-muted">trabalho em colunas</p>
        </div>
      </div>
      <p className="mt-6 px-4 text-[11px] font-semibold tracking-[0.16em] text-sidebar-muted uppercase">Quadros</p>
      <ul className="mt-2 flex-1 space-y-1 overflow-y-auto px-2">
        {state.boards.map((item) => {
          const active = item.id === board.id;
          const editing = editingId === item.id;
          return (
            <li key={item.id}>
              {editing ? (
                <form
                  className="px-1 py-1"
                  onSubmit={(event) => {
                    event.preventDefault();
                    renameBoard(item.id, editingTitle);
                    setEditingId(null);
                  }}
                >
                  <input
                    autoFocus
                    aria-label={`Renomear quadro ${item.title}`}
                    value={editingTitle}
                    onChange={(event) => setEditingTitle(event.target.value)}
                    onBlur={() => {
                      renameBoard(item.id, editingTitle);
                      setEditingId(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') {
                        event.preventDefault();
                        setEditingId(null);
                      }
                    }}
                    className="h-11 w-full rounded-xl border border-sidebar-line bg-white/5 px-3 text-sm text-sidebar-ink"
                  />
                </form>
              ) : (
                <div className={`flex items-center rounded-xl ${active ? 'bg-white/10' : 'hover:bg-white/5'}`}>
                  <button
                    type="button"
                    className="min-w-0 flex-1 px-3 py-2.5 text-left"
                    aria-current={active ? 'true' : undefined}
                    onClick={() => selectBoard(item.id)}
                  >
                    <span className="block truncate text-sm font-medium">{item.title}</span>
                    <span className="text-xs text-sidebar-muted">{cardCountLabel(countCards(item))}</span>
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-11 w-10 items-center justify-center text-sidebar-muted hover:text-sidebar-ink"
                    aria-label={`Renomear quadro ${item.title}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setEditingTitle(item.title);
                    }}
                  >
                    <Icon name="pencil" />
                  </button>
                  <button
                    type="button"
                    className="mr-1 inline-flex h-11 w-10 items-center justify-center text-sidebar-muted hover:text-sidebar-ink disabled:opacity-30"
                    aria-label={`Excluir quadro ${item.title}`}
                    disabled={state.boards.length <= 1}
                    title={state.boards.length <= 1 ? 'Mantenha ao menos um quadro' : undefined}
                    onClick={() => requestDeleteBoard(item.id)}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <form
        className="border-t border-sidebar-line p-3"
        onSubmit={(event) => {
          event.preventDefault();
          const title = draft.trim();
          if (!title) return;
          addBoard(title);
          setDraft('');
        }}
      >
        <label className="sr-only" htmlFor="novo-quadro">
          Nome do quadro
        </label>
        <div className="flex gap-2">
          <input
            id="novo-quadro"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Novo quadro"
            className="h-11 min-w-0 flex-1 rounded-xl border border-sidebar-line bg-white/5 px-3 text-sm text-sidebar-ink placeholder:text-sidebar-muted"
          />
          <button
            type="submit"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-ink"
            aria-label="Adicionar quadro"
          >
            <Icon name="plus" />
          </button>
        </div>
      </form>
      <footer className="px-4 pt-1 pb-4">
        <a
          className="text-sm font-medium underline-offset-2 hover:underline"
          href="https://www.linkedin.com/in/gustavogodoy1994/"
          target="_blank"
          rel="noreferrer"
        >
          Gustavo Godoy
        </a>
        <p className="text-xs text-sidebar-muted">Versão {FRAMEWORK}</p>
        <button type="button" className="mt-3 text-sm text-sidebar-muted md:hidden" onClick={() => setSidebarOpen(false)}>
          Fechar menu
        </button>
      </footer>
    </aside>
  );
}
