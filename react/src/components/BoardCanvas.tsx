import { useState, type HTMLAttributes } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { SortableContext, horizontalListSortingStrategy, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import {
  PRIORITY_LABEL,
  cardCountLabel,
  dueTone,
  formatDueLabel,
  resolveLabels,
  visibleCards,
  type Card,
  type Column,
  type Label,
} from '../state/board-state';
import { useBoard } from '../board/board-context';
import { columnIndexLabel } from '../ui/a11y';
import { Icon } from '../ui/icons';

type DragKind = 'card' | 'column' | 'list';

interface DragInfo {
  type: DragKind;
  columnId: string;
}

function readDragInfo(data: { current?: unknown } | undefined): DragInfo | null {
  const current = data?.current as Partial<DragInfo> | undefined;
  if (!current || (current.type !== 'card' && current.type !== 'column' && current.type !== 'list')) return null;
  if (typeof current.columnId !== 'string') return null;
  return { type: current.type, columnId: current.columnId };
}

const collisionDetection: CollisionDetection = (args) => {
  const kind = readDragInfo(args.active.data)?.type;
  const containers = args.droppableContainers.filter((container) => {
    const type = readDragInfo(container.data)?.type;
    if (kind === 'column') return type === 'column';
    return type === 'card' || type === 'list';
  });
  const next = { ...args, droppableContainers: containers };
  const pointed = pointerWithin(next);
  return pointed.length > 0 ? pointed : closestCorners(next);
};

function CardFace({ card, today }: { card: Card; today: string }) {
  const tone = dueTone(card.dueDate, today);
  return (
    <>
      <div className="px-1 pt-1 pb-2">
        <span className="block font-medium leading-snug">{card.title}</span>
        {card.description ? <span className="mt-1 line-clamp-2 block text-sm leading-5 text-muted">{card.description}</span> : null}
        <span className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className={`prio prio-${card.priority}`}>{PRIORITY_LABEL[card.priority]}</span>
          {card.dueDate && tone !== 'none' ? (
            <span className={`due-pill due-${tone}`}>
              <Icon name="calendar" width="14" height="14" />
              {tone === 'overdue' ? `Atrasado · ${formatDueLabel(card.dueDate)}` : formatDueLabel(card.dueDate)}
            </span>
          ) : null}
        </span>
      </div>
    </>
  );
}

function SortableCard({
  card,
  columnId,
  labels,
  today,
  disabled,
  onOpen,
}: {
  card: Card;
  columnId: string;
  labels: Label[];
  today: string;
  disabled: boolean;
  onOpen: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', columnId },
    disabled,
  });
  const handleProps = { ...attributes, ...listeners } as HTMLAttributes<HTMLButtonElement>;
  const resolved = resolveLabels(card, labels);
  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-xl border border-line bg-card shadow-card ${isDragging ? 'opacity-40' : ''}`}
    >
      {resolved.length > 0 ? (
        <div className="flex gap-1 px-2 pt-2">
          {resolved.map((label) => (
            <span key={label.id} className={`h-1.5 flex-1 rounded-full label-${label.color}`} title={label.name} />
          ))}
        </div>
      ) : null}
      <div className="flex items-start">
        <button
          type="button"
          className="card-handle mt-1 inline-flex h-11 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-paper-deep hover:text-ink disabled:opacity-40"
          aria-label={`Arrastar cartão ${card.title}`}
          disabled={disabled}
          ref={(node) => setActivatorNodeRef(node)}
          {...handleProps}
        >
          <Icon name="grip" />
        </button>
        <button type="button" className="min-w-0 flex-1 rounded-lg px-1 py-1 text-left" aria-label={`Abrir cartão ${card.title}`} onClick={() => onOpen(card.id)}>
          <CardFace card={card} today={today} />
        </button>
      </div>
    </article>
  );
}

function AddCard({ columnId }: { columnId: string }) {
  const { addCard } = useBoard();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');

  if (!open) {
    return (
      <button
        type="button"
        className="inline-flex h-11 items-center gap-2 rounded-xl px-2 text-sm font-medium text-muted hover:bg-card hover:text-ink"
        onClick={() => setOpen(true)}
      >
        <Icon name="plus" />
        Adicionar cartão
      </button>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const next = title.trim();
        if (!next) return;
        addCard(columnId, next);
        setTitle('');
        setOpen(false);
      }}
    >
      <label className="sr-only" htmlFor={`card-${columnId}`}>
        Título do cartão
      </label>
      <input
        id={`card-${columnId}`}
        autoFocus
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Título do cartão"
        className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm"
      />
      <div className="mt-2 flex gap-2">
        <button type="submit" className="inline-flex h-10 items-center rounded-xl bg-accent px-3 text-sm font-semibold text-accent-ink">
          Adicionar
        </button>
        <button
          type="button"
          className="inline-flex h-10 items-center rounded-xl px-3 text-sm"
          onClick={() => {
            setTitle('');
            setOpen(false);
          }}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

function SortableColumn({ column, index }: { column: Column; index: number }) {
  const { board, today, query, filterLabelIds, filtering, openCard, renameColumn, requestDeleteColumn, moveColumnBy } = useBoard();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: column.id,
    data: { type: 'column', columnId: column.id },
    disabled: filtering,
  });
  const { setNodeRef: setListRef } = useDroppable({
    id: `list:${column.id}`,
    data: { type: 'list', columnId: column.id },
    disabled: filtering,
  });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(column.title);
  const cards = filtering ? visibleCards(column, query, filterLabelIds) : column.cards;
  const handleProps = { ...attributes, ...listeners } as HTMLAttributes<HTMLButtonElement>;

  function startEdit() {
    setDraft(column.title);
    setEditing(true);
  }

  function commit() {
    renameColumn(column.id, draft);
    setEditing(false);
  }

  return (
    <section
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex max-h-full w-[280px] shrink-0 flex-col rounded-2xl bg-column md:w-[300px] ${isDragging ? 'opacity-70' : ''}`}
    >
      <div className="flex items-center gap-1 px-2 pt-2">
        <button
          type="button"
          className="column-handle inline-flex h-11 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-card disabled:opacity-40"
          aria-label={`Arrastar coluna ${column.title}`}
          disabled={filtering}
          ref={(node) => setActivatorNodeRef(node)}
          {...handleProps}
        >
          <Icon name="grip" />
        </button>
        {editing ? (
          <form
            className="min-w-0 flex-1"
            onSubmit={(event) => {
              event.preventDefault();
              commit();
            }}
          >
            <input
              autoFocus
              aria-label={`Nome da coluna ${column.title}`}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commit}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  event.preventDefault();
                  setEditing(false);
                }
              }}
              className="h-10 w-full rounded-lg border border-line bg-card px-2 text-sm font-semibold"
            />
          </form>
        ) : (
          <button type="button" className="min-w-0 flex-1 truncate rounded-lg px-1 text-left font-semibold" onClick={startEdit}>
            <span className="mr-2 font-display text-xs font-medium text-muted">{columnIndexLabel(index)}</span>
            {column.title}
          </button>
        )}
        <span className="rounded-full bg-card px-2 py-0.5 text-xs text-muted">{column.cards.length}</span>
        <details className="relative">
          <summary className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-card" aria-label={`Ações da coluna ${column.title}`}>
            <Icon name="more" />
          </summary>
          <div className="absolute right-0 z-20 mt-1 w-56 rounded-xl border border-line bg-card p-1 shadow-pop">
            <button type="button" className="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-paper" onClick={(event) => {
              event.currentTarget.closest('details')?.removeAttribute('open');
              startEdit();
            }}>
              Renomear
            </button>
            <button type="button" className="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-paper disabled:opacity-40" disabled={index === 0} onClick={(event) => {
              event.currentTarget.closest('details')?.removeAttribute('open');
              moveColumnBy(index, -1);
            }}>
              Mover para a esquerda
            </button>
            <button type="button" className="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-paper disabled:opacity-40" disabled={index === board.columns.length - 1} onClick={(event) => {
              event.currentTarget.closest('details')?.removeAttribute('open');
              moveColumnBy(index, 1);
            }}>
              Mover para a direita
            </button>
            <button type="button" className="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm text-danger hover:bg-paper" onClick={(event) => {
              event.currentTarget.closest('details')?.removeAttribute('open');
              requestDeleteColumn(column.id);
            }}>
              Excluir coluna
            </button>
          </div>
        </details>
      </div>
      <SortableContext id={`cards:${column.id}`} items={cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
        <div ref={setListRef} className="scroller flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto px-2 py-2">
          {cards.map((card) => (
            <SortableCard key={card.id} card={card} columnId={column.id} labels={board.labels} today={today} disabled={filtering} onOpen={openCard} />
          ))}
          {cards.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted">{filtering ? 'Nada por aqui' : 'Nenhum cartão ainda'}</p>
          ) : null}
        </div>
      </SortableContext>
      <div className="px-2 pb-2">
        <AddCard columnId={column.id} />
      </div>
    </section>
  );
}

function NewColumn() {
  const { addColumn } = useBoard();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');

  if (!open) {
    return (
      <button
        type="button"
        className="flex h-12 w-[280px] shrink-0 items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-card/60 text-sm font-semibold text-muted hover:text-ink md:w-[300px]"
        onClick={() => setOpen(true)}
      >
        <Icon name="plus" />
        Nova coluna
      </button>
    );
  }

  return (
    <form
      className="w-[280px] shrink-0 rounded-2xl border border-line bg-card p-3 md:w-[300px]"
      onSubmit={(event) => {
        event.preventDefault();
        const next = title.trim();
        if (!next) return;
        addColumn(next);
        setTitle('');
        setOpen(false);
      }}
    >
      <label className="text-sm font-medium" htmlFor="nova-coluna">
        Nome da coluna
      </label>
      <input
        id="nova-coluna"
        autoFocus
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        className="mt-2 h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm"
      />
      <div className="mt-2 flex gap-2">
        <button type="submit" className="inline-flex h-11 items-center rounded-xl bg-accent px-3 text-sm font-semibold text-accent-ink">
          Adicionar coluna
        </button>
        <button
          type="button"
          className="inline-flex h-11 items-center rounded-xl px-3 text-sm"
          onClick={() => {
            setTitle('');
            setOpen(false);
          }}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

export function BoardCanvas() {
  const { board, filtering, moveCard, moveColumn, today } = useBoard();
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over || filtering) return;
    const activeInfo = readDragInfo(active.data);
    const overInfo = readDragInfo(over.data);
    if (!activeInfo) return;
    if (activeInfo.type === 'column') {
      if (overInfo?.type !== 'column') return;
      const from = board.columns.findIndex((column) => column.id === active.id);
      const to = board.columns.findIndex((column) => column.id === over.id);
      if (from >= 0 && to >= 0 && from !== to) moveColumn(from, to);
      return;
    }
    if (activeInfo.type !== 'card' || !overInfo) return;
    const fromColumn = board.columns.find((column) => column.id === activeInfo.columnId);
    const toColumn = board.columns.find((column) => column.id === overInfo.columnId);
    if (!fromColumn || !toColumn) return;
    const fromIndex = fromColumn.cards.findIndex((card) => card.id === active.id);
    const toIndex = overInfo.type === 'card' ? toColumn.cards.findIndex((card) => card.id === over.id) : toColumn.cards.length;
    if (fromIndex < 0 || toIndex < 0) return;
    moveCard(fromColumn.id, toColumn.id, fromIndex, toIndex);
  }

  const activeCard = board.columns.flatMap((column) => column.cards).find((card) => card.id === activeId) ?? null;
  const activeColumn = board.columns.find((column) => column.id === activeId) ?? null;

  return (
    <div id="quadro" className="board-surface scroller min-h-0 flex-1 overflow-auto">
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={() => setActiveId(null)}
        accessibility={{
          screenReaderInstructions: {
            draggable:
              'Para pegar um item, pressione a barra de espaço. Use as setas para mover. Espaço solta o item. Escape cancela.',
          },
        }}
      >
        <SortableContext items={board.columns.map((column) => column.id)} strategy={horizontalListSortingStrategy}>
          <div className="flex h-full min-h-full items-stretch gap-3 px-3 py-3 md:px-5">
            {board.columns.map((column, index) => (
              <SortableColumn key={column.id} column={column} index={index} />
            ))}
            <NewColumn />
          </div>
        </SortableContext>
        <DragOverlay>
          {activeCard ? (
            <div className="w-[280px] rounded-xl border border-line bg-card shadow-pop">
              {resolveLabels(activeCard, board.labels).length > 0 ? (
                <div className="flex gap-1 px-2 pt-2">
                  {resolveLabels(activeCard, board.labels).map((label) => (
                    <span key={label.id} className={`h-1.5 flex-1 rounded-full label-${label.color}`} />
                  ))}
                </div>
              ) : null}
              <CardFace card={activeCard} today={today} />
            </div>
          ) : null}
          {activeColumn ? (
            <div className="w-[280px] rounded-2xl bg-column p-4 shadow-pop">
              <p className="font-semibold">{activeColumn.title}</p>
              <p className="text-sm text-muted">{cardCountLabel(activeColumn.cards.length)}</p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
