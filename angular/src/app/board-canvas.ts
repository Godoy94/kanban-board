import { Component, computed, inject, signal } from '@angular/core';
import { CdkDrag, CdkDragHandle, CdkDropList, type CdkDragDrop } from '@angular/cdk/drag-drop';
import { PRIORITY_LABEL, dueTone, formatDueLabel, resolveLabels, type Card, type Column } from './core/board-state';
import { BoardStore } from './core/board-store';
import { columnIndexLabel } from './ui/a11y';
import { Icon } from './icon';

@Component({
  selector: 'app-board-canvas',
  imports: [CdkDropList, CdkDrag, CdkDragHandle, Icon],
  templateUrl: './board-canvas.html',
})
export class BoardCanvas {
  protected readonly store = inject(BoardStore);
  protected readonly priorityLabel = PRIORITY_LABEL;
  protected readonly resolveLabels = resolveLabels;
  protected readonly dueTone = dueTone;
  protected readonly formatDueLabel = formatDueLabel;
  protected readonly columnIndexLabel = columnIndexLabel;
  protected readonly dragDelay = { touch: 180, mouse: 0 };
  protected readonly listIds = computed(() => this.store.board().columns.map((column) => column.id));
  protected readonly editingId = signal<string | null>(null);
  protected readonly editingTitle = signal('');
  protected readonly addingId = signal<string | null>(null);
  protected readonly cardTitle = signal('');
  protected readonly creating = signal(false);
  protected readonly columnTitle = signal('');

  protected shown(column: Column) {
    return this.store.shown(column);
  }

  protected dropColumn(event: CdkDragDrop<Column[]>) {
    if (this.store.filtering()) return;
    this.store.moveColumn(event.previousIndex, event.currentIndex);
  }

  protected dropCard(event: CdkDragDrop<Card[]>) {
    if (this.store.filtering()) return;
    this.store.moveCard(event.previousContainer.id, event.container.id, event.previousIndex, event.currentIndex);
  }

  protected startEdit(column: Column) {
    this.editingId.set(column.id);
    this.editingTitle.set(column.title);
  }

  protected onEditingTitle(event: Event) {
    this.editingTitle.set((event.target as HTMLInputElement).value);
  }

  protected commitColumn(id: string) {
    this.store.renameColumn(id, this.editingTitle());
    this.editingId.set(null);
  }

  protected cancelEdit(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.editingId.set(null);
    }
  }

  protected closeMenu(event: Event) {
    const details = (event.currentTarget as HTMLElement).closest('details');
    if (details) details.open = false;
  }

  protected onCardTitle(event: Event) {
    this.cardTitle.set((event.target as HTMLInputElement).value);
  }

  protected submitCard(columnId: string) {
    const title = this.cardTitle().trim();
    if (!title) return;
    this.store.addCard(columnId, title);
    this.cardTitle.set('');
    this.addingId.set(null);
  }

  protected onColumnTitle(event: Event) {
    this.columnTitle.set((event.target as HTMLInputElement).value);
  }

  protected submitColumn() {
    const title = this.columnTitle().trim();
    if (!title) return;
    this.store.addColumn(title);
    this.columnTitle.set('');
    this.creating.set(false);
  }
}
