<script setup lang="ts">
import { ref, watch } from 'vue';
import { useBoard } from '../composables/useBoard';
import { trapTab } from '../ui/a11y';

const { confirm, acceptConfirm, cancelConfirm } = useBoard();
const dialogRef = ref<HTMLDivElement | null>(null);

watch(confirm, (value) => {
  if (!value) return;
  window.setTimeout(() => document.getElementById('confirm-cancel')?.focus(), 0);
});

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    cancelConfirm();
    return;
  }
  if (dialogRef.value) trapTab(event, dialogRef.value);
}
</script>

<template>
  <div v-if="confirm" class="fixed inset-0 z-[60] flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" @mousedown="cancelConfirm">
    <div ref="dialogRef" role="dialog" aria-modal="true" aria-labelledby="confirm-title" class="w-full rounded-t-3xl bg-card p-5 shadow-pop sm:max-w-md sm:rounded-3xl" @mousedown.stop @keydown="onKeydown">
      <h2 id="confirm-title" class="font-display text-xl font-semibold">{{ confirm.title }}</h2>
      <p class="mt-2 text-sm leading-6 text-muted">{{ confirm.message }}</p>
      <div class="mt-5 flex justify-end gap-2">
        <button id="confirm-cancel" type="button" class="inline-flex h-11 items-center rounded-xl px-4 text-sm font-medium" @click="cancelConfirm">Cancelar</button>
        <button type="button" class="inline-flex h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink" @click="acceptConfirm">{{ confirm.confirmLabel }}</button>
      </div>
    </div>
  </div>
</template>
