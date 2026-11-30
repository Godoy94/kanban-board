import { Component, inject, signal } from '@angular/core';
import { cardCountLabel, countCards } from './core/board-state';
import { BoardStore } from './core/board-store';
import { Icon } from './icon';

@Component({
  selector: 'app-sidebar',
  imports: [Icon],
  templateUrl: './sidebar.html',
})
export class Sidebar {
  protected readonly store = inject(BoardStore);
  protected readonly cardCountLabel = cardCountLabel;
  protected readonly countCards = countCards;
  protected readonly draft = signal('');
  protected readonly editingId = signal<string | null>(null);
  protected readonly editingTitle = signal('');

  protected submitBoard() {
    const title = this.draft().trim();
    if (!title) return;
    this.store.addBoard(title);
    this.draft.set('');
  }

  protected startEdit(id: string, title: string) {
    this.editingId.set(id);
    this.editingTitle.set(title);
  }

  protected commitEdit(id: string) {
    this.store.renameBoard(id, this.editingTitle());
    this.editingId.set(null);
  }

  protected onDraft(event: Event) {
    this.draft.set((event.target as HTMLInputElement).value);
  }

  protected onEditingTitle(event: Event) {
    this.editingTitle.set((event.target as HTMLInputElement).value);
  }

  protected cancelEdit(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.editingId.set(null);
    }
  }
}
