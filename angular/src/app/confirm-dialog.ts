import { AfterViewInit, Component, inject } from '@angular/core';
import { BoardStore } from './core/board-store';
import { trapTab } from './ui/a11y';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog implements AfterViewInit {
  protected readonly store = inject(BoardStore);

  ngAfterViewInit(): void {
    setTimeout(() => document.getElementById('confirm-cancel')?.focus(), 0);
  }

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
