<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>

<template>
  <main class="min-h-screen bg-muted/30 px-4 py-10">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <header class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-3xl font-semibold tracking-tight">{{ title }}</h1>
          <p class="text-sm text-muted-foreground">
            {{ description }}
          </p>
        </div>

        <div class="flex items-center gap-3">
          <slot name="actions" />
        </div>
      </header>

      <slot />
    </div>
  </main>
</template>