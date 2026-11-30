import { Component, inject, signal } from '@angular/core';
import { cardCountLabel, countCards, countVisible } from './core/board-state';
import { BoardStore } from './core/board-store';
import { Icon } from './icon';

@Component({
  selector: 'app-board-header',
  imports: [Icon],
  templateUrl: './board-header.html',
})
export class BoardHeader {
  protected readonly store = inject(BoardStore);
  protected readonly editing = signal(false);
  protected readonly title = signal('');

  protected summary() {
    const total = countCards(this.store.board());
    if (!this.store.filtering()) return cardCountLabel(total);
    const visible = countVisible(this.store.board(), this.store.query(), this.store.filterLabelIds());
    return `${visible} de ${total} ${total === 1 ? 'cartão' : 'cartões'}`;
  }

  protected startEdit() {
    this.title.set(this.store.board().title);
    this.editing.set(true);
  }

  protected onTitle(event: Event) {
    this.title.set((event.target as HTMLInputElement).value);
  }

  protected commit() {
    this.store.renameBoard(this.store.board().id, this.title());
    this.editing.set(false);
  }

  protected onKey(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.editing.set(false);
    }
  }

  protected onQuery(event: Event) {
    this.store.setQuery((event.target as HTMLInputElement).value);
  }
}
