import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { LABEL_COLORS, LABEL_COLOR_LABEL, type LabelColor } from '../state/board-state';
import { useBoard } from '../board/board-context';
import { trapTab } from '../ui/a11y';
import { Icon } from '../ui/icons';

export function LabelDialog() {
  const { board, setLabelsOpen, addLabel, renameLabel, deleteLabel, confirm } = useBoard();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState<LabelColor>('teal');

  useEffect(() => {
    const timer = window.setTimeout(() => document.getElementById('nova-etiqueta')?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  function close() {
    setLabelsOpen(false);
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (confirm) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (dialogRef.current) trapTab(event.nativeEvent, dialogRef.current);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" onMouseDown={close}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="label-dialog-title"
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-card p-4 shadow-pop sm:max-w-lg sm:rounded-3xl sm:p-6"
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="label-dialog-title" className="font-display text-xl font-semibold">
            Etiquetas do quadro
          </h2>
          <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-xl hover:bg-paper" aria-label="Fechar" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <ul className="mt-4 space-y-2">
          {board.labels.length === 0 ? <li className="text-sm text-muted">Este quadro não tem etiquetas.</li> : null}
          {board.labels.map((label) => (
            <li key={label.id} className="flex items-center gap-2">
              <span className={`h-3 w-3 shrink-0 rounded-full label-${label.color}`} aria-hidden="true" />
              <input
                aria-label={`Renomear etiqueta ${label.name}`}
                defaultValue={label.name}
                onBlur={(event) => renameLabel(label.id, event.target.value)}
                className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 text-sm"
              />
              <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-danger" aria-label={`Excluir etiqueta ${label.name}`} onClick={() => deleteLabel(label.id)}>
                <Icon name="trash" />
              </button>
            </li>
          ))}
        </ul>
        <form
          className="mt-5 border-t border-line pt-4"
          onSubmit={(event) => {
            event.preventDefault();
            const next = name.trim();
            if (!next) return;
            addLabel(next, color);
            setName('');
          }}
        >
          <p className="text-sm font-medium">Nova etiqueta</p>
          <label className="sr-only" htmlFor="nova-etiqueta">
            Nome da etiqueta
          </label>
          <input
            id="nova-etiqueta"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nome da etiqueta"
            className="mt-2 h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm"
          />
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Cor">
            {LABEL_COLORS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={color === item}
                aria-label={LABEL_COLOR_LABEL[item]}
                className={`h-9 w-9 rounded-full label-${item} ${color === item ? 'ring-2 ring-ink ring-offset-2 ring-offset-card' : ''}`}
                onClick={() => setColor(item)}
              />
            ))}
          </div>
          <button type="submit" className="mt-3 inline-flex h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink">
            Adicionar etiqueta
          </button>
        </form>
      </div>
    </div>
  );
}
