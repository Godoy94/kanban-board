import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { LABEL_COLOR_LABEL, PRIORITIES, PRIORITY_LABEL, resolveLabels } from '../state/board-state';
import { useBoard } from '../board/board-context';
import { trapTab } from '../ui/a11y';
import { Icon } from '../ui/icons';

export function CardDialog() {
  const { openedCard, openedColumnId, board, closeCard, updateCard, moveCardToColumn, requestDeleteCard, confirm } = useBoard();
  const dialogRef = useRef<HTMLDivElement>(null);
  const loadedId = useRef<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!openedCard) {
      loadedId.current = null;
      return;
    }
    if (loadedId.current === openedCard.id) return;
    loadedId.current = openedCard.id;
    setTitle(openedCard.title);
    setDescription(openedCard.description);
    const timer = window.setTimeout(() => document.getElementById('card-title-input')?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [openedCard]);

  if (!openedCard || !openedColumnId) return null;
  const card = openedCard;
  const selected = new Set(card.labelIds);

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (confirm) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeCard();
      return;
    }
    if (dialogRef.current) trapTab(event.nativeEvent, dialogRef.current);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" onMouseDown={closeCard}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-dialog-title"
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-card p-4 shadow-pop sm:max-w-lg sm:rounded-3xl sm:p-6"
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-start justify-between gap-3">
          <p id="card-dialog-title" className="font-display text-xl font-semibold">
            Cartão
          </p>
          <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-xl hover:bg-paper" aria-label="Fechar" onClick={closeCard}>
            <Icon name="close" />
          </button>
        </div>
        <label className="mt-4 block text-sm font-medium" htmlFor="card-title-input">
          Título
        </label>
        <input
          id="card-title-input"
          value={title}
          onChange={(event) => {
            const next = event.target.value;
            setTitle(next);
            updateCard(card.id, { title: next });
          }}
          onBlur={() => {
            if (title.trim() === '') setTitle(card.title);
          }}
          className="mt-1 h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm"
        />
        <label className="mt-4 block text-sm font-medium" htmlFor="card-description-input">
          Descrição
        </label>
        <textarea
          id="card-description-input"
          value={description}
          rows={4}
          onChange={(event) => {
            const next = event.target.value;
            setDescription(next);
            updateCard(card.id, { description: next });
          }}
          className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm"
        />
        <fieldset className="mt-4">
          <legend className="text-sm font-medium">Prioridade</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {PRIORITIES.map((priority) => (
              <label key={priority} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm ${card.priority === priority ? 'border-accent bg-accent-soft' : 'border-line'}`}>
                <input
                  type="radio"
                  name="prioridade"
                  value={priority}
                  checked={card.priority === priority}
                  onChange={() => updateCard(card.id, { priority })}
                />
                {PRIORITY_LABEL[priority]}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="mt-4 block text-sm font-medium" htmlFor="card-due-input">
          Entrega
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="card-due-input"
            type="date"
            value={card.dueDate ?? ''}
            onChange={(event) => updateCard(card.id, { dueDate: event.target.value || null })}
            className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 text-sm"
          />
          <button type="button" className="inline-flex h-11 items-center rounded-xl px-3 text-sm" onClick={() => updateCard(card.id, { dueDate: null })}>
            Remover data
          </button>
        </div>
        <fieldset className="mt-4">
          <legend className="text-sm font-medium">Etiquetas</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {board.labels.length === 0 ? <p className="text-sm text-muted">Este quadro não tem etiquetas.</p> : null}
            {board.labels.map((label) => {
              const pressed = selected.has(label.id);
              return (
                <button
                  key={label.id}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => {
                    const labelIds = pressed ? card.labelIds.filter((id) => id !== label.id) : [...card.labelIds, label.id];
                    updateCard(card.id, { labelIds });
                  }}
                  className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-sm ${pressed ? 'border-accent bg-accent-soft' : 'border-line'}`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full label-${label.color}`} />
                  {label.name}
                  <span className="sr-only">{LABEL_COLOR_LABEL[label.color]}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
        <label className="mt-4 block text-sm font-medium" htmlFor="card-move-input">
          Mover para
        </label>
        <select
          id="card-move-input"
          className="mt-1 h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm"
          value={openedColumnId}
          onChange={(event) => moveCardToColumn(card.id, event.target.value)}
        >
          {board.columns.map((column) => (
            <option key={column.id} value={column.id}>
              {column.title}
            </option>
          ))}
        </select>
        <div className="mt-6 flex items-center justify-between gap-3">
          <button type="button" className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-danger" onClick={() => requestDeleteCard(card.id)}>
            <Icon name="trash" />
            Excluir cartão
          </button>
          <button type="button" className="inline-flex h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink" onClick={closeCard}>
            Concluir
          </button>
        </div>
        <p className="sr-only">Etiquetas deste cartão: {resolveLabels(card, board.labels).map((label) => label.name).join(', ') || 'nenhuma'}.</p>
      </div>
    </div>
  );
}
