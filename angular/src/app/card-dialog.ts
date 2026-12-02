import { Component, effect, inject, signal } from '@angular/core';
import { LABEL_COLOR_LABEL, PRIORITIES, PRIORITY_LABEL, resolveLabels, type Priority } from './core/board-state';
import { BoardStore } from './core/board-store';
import { trapTab } from './ui/a11y';
import { Icon } from './icon';

@Component({
  selector: 'app-card-dialog',
  imports: [Icon],
  templateUrl: './card-dialog.html',
})
export class CardDialog {
  protected readonly store = inject(BoardStore);
  protected readonly priorities = PRIORITIES;
  protected readonly priorityLabel = PRIORITY_LABEL;
  protected readonly colorLabel = LABEL_COLOR_LABEL;
  protected readonly title = signal('');
  protected readonly description = signal('');
  private loadedId = '';

  constructor() {
    effect(() => {
      const opened = this.store.opened();
      const id = opened?.card.id ?? '';
      if (!id || !opened) {
        this.loadedId = '';
        return;
      }
      if (this.loadedId === id) return;
      this.loadedId = id;
      this.title.set(opened.card.title);
      this.description.set(opened.card.description);
      setTimeout(() => document.getElementById('card-title-input')?.focus(), 0);
    });
  }

  protected onTitle(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.title.set(value);
    const card = this.store.opened()?.card;
    if (card) this.store.updateCard(card.id, { title: value });
  }

  protected onDescription(event: Event) {
    const value = (event.target as HTMLTextAreaElement).value;
    this.description.set(value);
    const card = this.store.opened()?.card;
    if (card) this.store.updateCard(card.id, { description: value });
  }

  protected restoreTitle() {
    const card = this.store.opened()?.card;
    if (card && this.title().trim() === '') this.title.set(card.title);
  }

  protected setPriority(priority: Priority) {
    const card = this.store.opened()?.card;
    if (card) this.store.updateCard(card.id, { priority });
  }

  protected onDue(event: Event) {
    const card = this.store.opened()?.card;
    if (!card) return;
    const value = (event.target as HTMLInputElement).value;
    this.store.updateCard(card.id, { dueDate: value || null });
  }

  protected toggleLabel(id: string) {
    const card = this.store.opened()?.card;
    if (!card) return;
    const labelIds = card.labelIds.includes(id) ? card.labelIds.filter((item) => item !== id) : [...card.labelIds, id];
    this.store.updateCard(card.id, { labelIds });
  }

  protected onMove(event: Event) {
    const card = this.store.opened()?.card;
    if (!card) return;
    this.store.moveCardToColumn(card.id, (event.target as HTMLSelectElement).value);
  }

  protected labelSummary(): string {
    const opened = this.store.opened();
    if (!opened) return 'nenhuma';
    const names = resolveLabels(opened.card, this.store.board().labels).map((label) => label.name);
    return names.length > 0 ? names.join(', ') : 'nenhuma';
  }

  protected onKeydown(event: KeyboardEvent) {
    if (this.store.confirm()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.store.closeCard();
      return;
    }
    const container = event.currentTarget;
    if (container instanceof HTMLElement) trapTab(event, container);
  }
}
