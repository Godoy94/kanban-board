import { Component, HostListener, inject } from '@angular/core';
import { BoardStore } from './core/board-store';
import { Sidebar } from './sidebar';
import { BoardHeader } from './board-header';
import { BoardCanvas } from './board-canvas';
import { CardDialog } from './card-dialog';
import { LabelDialog } from './label-dialog';
import { ConfirmDialog } from './confirm-dialog';

@Component({
  selector: 'app-root',
  imports: [Sidebar, BoardHeader, BoardCanvas, CardDialog, LabelDialog, ConfirmDialog],
  templateUrl: './app.html',
})
export class App {
  protected readonly store = inject(BoardStore);

  @HostListener('document:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent) {
    const target = event.target;
    const typing =
      target instanceof HTMLElement &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
    if (event.key === 'Escape') {
      if (this.store.confirm()) {
        this.store.cancelConfirm();
        return;
      }
      if (this.store.opened()) {
        this.store.closeCard();
        return;
      }
      if (this.store.labelsOpen()) {
        this.store.setLabelsOpen(false);
        return;
      }
      if (this.store.sidebarOpen()) this.store.setSidebarOpen(false);
      return;
    }
    if (event.key === '/' && !typing && !this.store.opened() && !this.store.labelsOpen() && !this.store.confirm()) {
      event.preventDefault();
      document.getElementById('busca')?.focus();
    }
  }
}
