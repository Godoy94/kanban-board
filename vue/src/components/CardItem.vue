<script setup lang="ts">
import { PRIORITY_LABEL, dueTone, formatDueLabel, resolveLabels, type Card, type Label } from '../state/board-state';
import Icon from './Icon.vue';

defineProps<{ card: Card; labels: Label[]; today: string; draggable: boolean }>();
const emit = defineEmits<{ open: [] }>();
</script>

<template>
  <article class="rounded-xl border border-line bg-card shadow-card">
    <div v-if="resolveLabels(card, labels).length" class="flex gap-1 px-2 pt-2">
      <span v-for="label in resolveLabels(card, labels)" :key="label.id" class="h-1.5 flex-1 rounded-full" :class="`label-${label.color}`" :title="label.name" />
    </div>
    <div class="flex items-start">
      <button
        type="button"
        class="card-handle mt-1 inline-flex h-11 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-paper-deep hover:text-ink disabled:opacity-40"
        :aria-label="`Arrastar cartão ${card.title}`"
        :disabled="!draggable"
      >
        <Icon name="grip" />
      </button>
      <button type="button" class="min-w-0 flex-1 rounded-lg px-1 py-1 text-left" :aria-label="`Abrir cartão ${card.title}`" @click="emit('open')">
        <span class="block px-1 pt-1 font-medium leading-snug">{{ card.title }}</span>
        <span v-if="card.description" class="mt-1 line-clamp-2 block px-1 text-sm leading-5 text-muted">{{ card.description }}</span>
        <span class="mt-2 flex flex-wrap items-center gap-1.5 px-1 pb-2">
          <span class="prio" :class="`prio-${card.priority}`">{{ PRIORITY_LABEL[card.priority] }}</span>
          <span v-if="card.dueDate && dueTone(card.dueDate, today) !== 'none'" class="due-pill" :class="`due-${dueTone(card.dueDate, today)}`">
            <Icon name="calendar" width="14" height="14" />
            {{ dueTone(card.dueDate, today) === 'overdue' ? `Atrasado · ${formatDueLabel(card.dueDate)}` : formatDueLabel(card.dueDate) }}
          </span>
        </span>
      </button>
    </div>
  </article>
</template>
