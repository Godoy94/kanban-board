<script setup lang="ts">
defineProps<{ name: 'plus' | 'search' | 'moon' | 'sun' | 'menu' | 'close' | 'grip' | 'trash' | 'pencil' | 'calendar' | 'more' }>();
</script>

<template>
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path v-if="name === 'plus'" d="M12 5v14M5 12h14" />
    <path v-else-if="name === 'search'" d="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14ZM20 20l-3.5-3.5" />
    <path v-else-if="name === 'moon'" d="M16 3.5A8.5 8.5 0 1 0 20.5 15 7 7 0 0 1 16 3.5Z" />
    <path v-else-if="name === 'sun'" d="M12 4v1.5M12 18.5V20M4 12H5.5M18.5 12H20M6.4 6.4l1 1M16.6 16.6l1 1M17.6 6.4l-1 1M7.4 16.6l-1 1M12 8.2A3.8 3.8 0 1 0 12 15.8 3.8 3.8 0 0 0 12 8.2Z" />
    <path v-else-if="name === 'menu'" d="M4 7h16M4 12h16M4 17h16" />
    <path v-else-if="name === 'close'" d="M6 6l12 12M18 6 6 18" />
    <g v-else-if="name === 'grip'" fill="currentColor" stroke="none">
      <circle cx="9" cy="7" r="1.2" />
      <circle cx="15" cy="7" r="1.2" />
      <circle cx="9" cy="12" r="1.2" />
      <circle cx="15" cy="12" r="1.2" />
      <circle cx="9" cy="17" r="1.2" />
      <circle cx="15" cy="17" r="1.2" />
    </g>
    <path v-else-if="name === 'trash'" d="M5 7h14M9 7V5h6v2M8 7l.7 12h6.6L16 7" />
    <path v-else-if="name === 'pencil'" d="M4 20h4l10-10-4-4L4 16v4ZM13 7l4 4" />
    <path v-else-if="name === 'calendar'" d="M7 4v2M17 4v2M5 9h14M6 6h12a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z" />
    <g v-else fill="currentColor" stroke="none">
      <circle cx="6" cy="12" r="1.3" />
      <circle cx="12" cy="12" r="1.3" />
      <circle cx="18" cy="12" r="1.3" />
    </g>
  </svg>
</template>
