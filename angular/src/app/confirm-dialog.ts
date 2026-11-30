import { Component, inject } from '@angular/core';
import { BoardStore } from './core/board-store';
import { trapTab } from './ui/a11y';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  protected readonly store = inject(BoardStore);

  protected onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.store.cancelConfirm();
      return;
    }
    const container = event.currentTarget;
    if (container instanceof HTMLElement) trapTab(event, container);
  }
}
