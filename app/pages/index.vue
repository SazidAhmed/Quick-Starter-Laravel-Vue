<script setup lang="ts">
import {
  ArrowRight,
  LayoutTemplate,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-vue-next'

useSeoMeta({
  title: 'Nuxt + shadcn-vue Starter',
  description: 'A Nuxt 4 starter website configured with shadcn-vue components.',
})

const highlights = [
  {
    title: 'Nuxt-ready foundation',
    description: 'Routing, SSR, and a clean app structure already in place for your next build.',
    icon: Rocket,
  },
  {
    title: 'Reusable UI system',
    description: 'shadcn-vue components are installed as source so you can edit them directly.',
    icon: LayoutTemplate,
  },
  {
    title: 'Practical starting point',
    description: 'A simple landing page gives you a real screen to expand instead of an empty app shell.',
    icon: ShieldCheck,
  },
]

const stats = [
  { label: 'Nuxt', value: '4.x' },
  { label: 'Tailwind', value: 'v4' },
  { label: 'Style', value: 'shadcn-vue' },
]
</script>

<template>
  <main class="min-h-screen bg-background text-foreground">
    <section class="relative overflow-hidden">
      <div class="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.16),_transparent_32%),radial-gradient(circle_at_80%_20%,_rgba(14,165,233,0.12),_transparent_28%),linear-gradient(to_bottom,_rgba(250,250,249,0.94),_rgba(255,255,255,1))]" />
      <div class="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8 lg:px-8">
        <header class="flex items-center justify-between border-b border-border/60 pb-5">
          <div class="flex items-center gap-3">
            <div class="flex size-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Sparkles class="size-5" />
            </div>
            <div>
              <p class="text-sm font-medium tracking-[0.2em] text-muted-foreground uppercase">
                Starter Kit
              </p>
              <h1 class="text-base font-semibold">
                Nuxt + shadcn-vue
              </h1>
            </div>
          </div>

          <Button as-child>
            <a href="#launch">Launch Your Build</a>
          </Button>
        </header>

        <div class="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div class="flex flex-col gap-8">
            <div class="flex flex-col gap-4">
              <Badge variant="secondary" class="w-fit">
                Ready for custom pages, sections, and components
              </Badge>
              <div class="flex flex-col gap-5">
                <h2 class="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                  Build your website on Nuxt with a shadcn-style component system already wired in.
                </h2>
                <p class="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                  This project now includes Nuxt 4, Tailwind CSS v4, shadcn-nuxt, and starter UI components
                  so you can move straight into designing pages and features.
                </p>
              </div>
            </div>

            <div class="flex flex-col gap-3 sm:flex-row">
              <Button as-child size="lg">
                <a href="#features">
                  Explore the setup
                  <ArrowRight />
                </a>
              </Button>
              <Button as-child variant="outline" size="lg">
                <a href="https://www.shadcn-vue.com/docs/installation" target="_blank" rel="noreferrer">
                  Open shadcn-vue docs
                </a>
              </Button>
            </div>

            <div class="grid gap-4 sm:grid-cols-3">
              <Card
                v-for="item in stats"
                :key="item.label"
                class="border-border/60 bg-background/80 backdrop-blur"
              >
                <CardHeader class="gap-1 pb-3">
                  <CardDescription>{{ item.label }}</CardDescription>
                  <CardTitle class="text-2xl">
                    {{ item.value }}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>
          </div>

          <Card class="border-border/60 bg-background/90 shadow-xl shadow-black/5">
            <CardHeader class="gap-3">
              <Badge variant="outline" class="w-fit">
                Current setup
              </Badge>
              <CardTitle class="text-2xl">
                Your workspace is ready for real page work.
              </CardTitle>
              <CardDescription class="text-sm leading-6">
                Use this starter as the base for a company site, portfolio, dashboard shell, or product landing
                page.
              </CardDescription>
            </CardHeader>
            <CardContent class="flex flex-col gap-4">
              <div class="rounded-2xl border border-border/60 bg-muted/50 p-4">
                <p class="text-sm font-medium">
                  Installed starter components
                </p>
                <p class="mt-2 text-sm leading-6 text-muted-foreground">
                  Button, Card, Badge, Input, and Label are already added under <code>@/components/ui</code>.
                </p>
              </div>

              <div class="rounded-2xl border border-dashed border-border/80 p-4">
                <p class="text-sm font-medium">
                  Suggested next step
                </p>
                <p class="mt-2 text-sm leading-6 text-muted-foreground">
                  Replace this page content with your brand sections, then add more components with the
                  <code>shadcn-vue</code> CLI as needed.
                </p>
              </div>
            </CardContent>
            <CardFooter class="flex flex-col items-stretch gap-3 sm:flex-row">
              <div class="flex-1">
                <Label for="email" class="sr-only">Email address</Label>
                <Input id="email" type="email" placeholder="name@company.com" />
              </div>
              <Button id="launch" size="lg">
                Start building
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>

    <section id="features" class="border-t border-border/60 bg-background">
      <div class="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-20 lg:px-8">
        <div class="max-w-2xl">
          <Badge variant="secondary" class="mb-4">
            What is configured
          </Badge>
          <h3 class="text-3xl font-semibold tracking-tight sm:text-4xl">
            A practical Nuxt base with editable UI source files.
          </h3>
        </div>

        <div class="grid gap-4 lg:grid-cols-3">
          <Card
            v-for="item in highlights"
            :key="item.title"
            class="h-full border-border/60"
          >
            <CardHeader class="gap-4">
              <div class="flex size-12 items-center justify-center rounded-2xl bg-muted">
                <component :is="item.icon" class="size-5" />
              </div>
              <div class="flex flex-col gap-2">
                <CardTitle>{{ item.title }}</CardTitle>
                <CardDescription class="leading-6">
                  {{ item.description }}
                </CardDescription>
              </div>
            </CardHeader>
          </Card>
        </div>
      </div>
    </section>
  </main>
</template>
