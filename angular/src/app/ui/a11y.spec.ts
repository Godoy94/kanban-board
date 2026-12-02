import { afterEach, describe, expect, it } from 'vitest';
import { columnIndexLabel, trapTab } from './a11y';

function show(element: HTMLElement) {
  Object.defineProperty(element, 'offsetParent', {
    configurable: true,
    get: () => document.body,
  });
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('foco e numeração', () => {
  it('numera a coluna com dois dígitos', () => {
    expect(columnIndexLabel(0)).toBe('01');
    expect(columnIndexLabel(9)).toBe('10');
  });

  it('prende o Tab no diálogo e ignora outras teclas', () => {
    document.body.innerHTML = `
      <div id="dialog">
        <button id="primeiro">Primeiro</button>
        <button id="meio">Meio</button>
        <button id="desligado" disabled>Desligado</button>
        <input id="ultimo" />
      </div>`;
    const dialog = document.getElementById('dialog');
    const first = document.getElementById('primeiro');
    const middle = document.getElementById('meio');
    const last = document.getElementById('ultimo');
    if (!dialog || !first || !middle || !(last instanceof HTMLInputElement)) {
      throw new Error('o diálogo de teste não montou');
    }
    for (const element of [first, middle, last]) show(element);

    last.focus();
    const forward = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    trapTab(forward, dialog);
    expect(forward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(first);

    const backward = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true });
    trapTab(backward, dialog);
    expect(backward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(last);

    middle.focus();
    const stay = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    trapTab(stay, dialog);
    expect(stay.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(middle);

    const escape = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
    trapTab(escape, dialog);
    expect(escape.defaultPrevented).toBe(false);

    const empty = document.createElement('div');
    const stuck = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    trapTab(stuck, empty);
    expect(stuck.defaultPrevented).toBe(true);
  });
});
