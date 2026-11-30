import { useEffect } from 'react';
import { BoardProvider, useBoard } from './board/board-context';
import { BoardCanvas } from './components/BoardCanvas';
import { BoardHeader } from './components/BoardHeader';
import { CardDialog } from './components/CardDialog';
import { ConfirmDialog } from './components/ConfirmDialog';
import { LabelDialog } from './components/LabelDialog';
import { Sidebar } from './components/Sidebar';

function Shell() {
  const { sidebarOpen, setSidebarOpen, labelsOpen, setLabelsOpen, openedCard, closeCard, confirm, cancelConfirm } = useBoard();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
      if (event.key === 'Escape') {
        if (confirm) {
          cancelConfirm();
          return;
        }
        if (openedCard) {
          closeCard();
          return;
        }
        if (labelsOpen) {
          setLabelsOpen(false);
          return;
        }
        if (sidebarOpen) setSidebarOpen(false);
        return;
      }
      if (event.key === '/' && !typing && !openedCard && !labelsOpen && !confirm) {
        event.preventDefault();
        document.getElementById('busca')?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [cancelConfirm, closeCard, confirm, labelsOpen, openedCard, setLabelsOpen, setSidebarOpen, sidebarOpen]);

  return (
    <div className="flex h-dvh overflow-hidden bg-paper text-ink">
      <a
        href="#quadro"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-card focus:px-3 focus:py-2"
      >
        Ir para o quadro
      </a>
      {sidebarOpen ? (
        <button type="button" className="fixed inset-0 z-30 bg-ink/40 md:hidden" aria-label="Fechar painel" onClick={() => setSidebarOpen(false)} />
      ) : null}
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col">
        <BoardHeader />
        <BoardCanvas />
      </main>
      {openedCard ? <CardDialog /> : null}
      {labelsOpen ? <LabelDialog /> : null}
      {confirm ? <ConfirmDialog /> : null}
    </div>
  );
}

export default function App() {
  return (
    <BoardProvider>
      <Shell />
    </BoardProvider>
  );
}
