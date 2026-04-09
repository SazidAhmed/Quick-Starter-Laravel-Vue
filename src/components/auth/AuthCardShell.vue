<script setup lang="ts">
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

defineProps<{
  title: string
  description: string
}>()
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
    <div class="w-full max-w-md">
      <Card>
        <CardHeader class="flex flex-col gap-2">
          <CardTitle>{{ title }}</CardTitle>
          <CardDescription>{{ description }}</CardDescription>
        </CardHeader>

        <CardContent>
          <slot />
        </CardContent>

        <CardFooter class="flex flex-col items-start gap-3">
          <slot name="footer" />
        </CardFooter>
      </Card>
    </div>
  </main>
</template>