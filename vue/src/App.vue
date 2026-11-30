<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { useBoard } from './composables/useBoard';
import AppSidebar from './components/AppSidebar.vue';
import BoardHeader from './components/BoardHeader.vue';
import BoardCanvas from './components/BoardCanvas.vue';
import CardDialog from './components/CardDialog.vue';
import LabelDialog from './components/LabelDialog.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';

const { sidebarOpen, setSidebarOpen, labelsOpen, setLabelsOpen, opened, closeCard, confirm, cancelConfirm } = useBoard();

function onKeyDown(event: KeyboardEvent) {
  const target = event.target;
  const typing = target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
  if (event.key === 'Escape') {
    if (confirm.value) {
      cancelConfirm();
      return;
    }
    if (opened.value) {
      closeCard();
      return;
    }
    if (labelsOpen.value) {
      setLabelsOpen(false);
      return;
    }
    if (sidebarOpen.value) setSidebarOpen(false);
    return;
  }
  if (event.key === '/' && !typing && !opened.value && !labelsOpen.value && !confirm.value) {
    event.preventDefault();
    document.getElementById('busca')?.focus();
  }
}

onMounted(() => document.addEventListener('keydown', onKeyDown));
onUnmounted(() => document.removeEventListener('keydown', onKeyDown));
</script>

<template>
  <div class="flex h-dvh overflow-hidden bg-paper text-ink">
    <a href="#quadro" class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-card focus:px-3 focus:py-2">Ir para o quadro</a>
    <button v-if="sidebarOpen" type="button" class="fixed inset-0 z-30 bg-ink/40 md:hidden" aria-label="Fechar painel" @click="setSidebarOpen(false)" />
    <AppSidebar />
    <main class="flex min-w-0 flex-1 flex-col">
      <BoardHeader />
      <BoardCanvas />
    </main>
    <CardDialog />
    <LabelDialog v-if="labelsOpen" />
    <ConfirmDialog />
  </div>
</template>
