import { AfterViewInit, Component, inject, signal } from '@angular/core';
import { LABEL_COLORS, LABEL_COLOR_LABEL, type LabelColor } from './core/board-state';
import { BoardStore } from './core/board-store';
import { trapTab } from './ui/a11y';
import { Icon } from './icon';

@Component({
  selector: 'app-label-dialog',
  imports: [Icon],
  templateUrl: './label-dialog.html',
})
export class LabelDialog implements AfterViewInit {
  protected readonly store = inject(BoardStore);
  protected readonly colors = LABEL_COLORS;
  protected readonly colorLabel = LABEL_COLOR_LABEL;
  protected readonly name = signal('');
  protected readonly color = signal<LabelColor>('teal');

  ngAfterViewInit(): void {
    setTimeout(() => document.getElementById('nova-etiqueta')?.focus(), 0);
  }

  protected close() {
    this.store.setLabelsOpen(false);
  }

  protected onName(event: Event) {
    this.name.set((event.target as HTMLInputElement).value);
  }

  protected submit() {
    const next = this.name().trim();
    if (!next) return;
    this.store.addLabel(next, this.color());
    this.name.set('');
  }

  protected rename(id: string, event: Event) {
    this.store.renameLabel(id, (event.target as HTMLInputElement).value);
  }

  protected onKeydown(event: KeyboardEvent) {
    if (this.store.confirm()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close();
      return;
    }
    const container = event.currentTarget;
    if (container instanceof HTMLElement) trapTab(event, container);
  }
}
