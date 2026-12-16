<script setup lang="ts">
import { STORY_SCREENS, type StoryScreenSlug } from '#shared/types/wrapped'

const props = withDefaults(
  defineProps<{
    username: string
    currentScreen: StoryScreenSlug
    durationMs?: number
    disableAutoAdvance?: boolean
  }>(),
  {
    durationMs: 7000,
    disableAutoAdvance: false,
  },
)

const router = useRouter()
const storyProgress = useState<number>('story-progress', () => 0)
const isStoryPaused = useState<boolean>('story-paused', () => false)

const currentIndex = computed(() => STORY_SCREENS.indexOf(props.currentScreen))
const prevScreen = computed(() =>
  currentIndex.value > 0 ? STORY_SCREENS[currentIndex.value - 1] : null,
)
const nextScreen = computed(() =>
  currentIndex.value < STORY_SCREENS.length - 1 ? STORY_SCREENS[currentIndex.value + 1] : null,
)

function goPrev() {
  if (prevScreen.value) {
    router.push(`/${props.username}/${prevScreen.value}`)
  } else {
    router.push(`/${props.username}`)
  }
}

function goNext() {
  if (nextScreen.value) {
    router.push(`/${props.username}/${nextScreen.value}`)
  }
}

function handleSurfaceClick(event: MouseEvent) {
  const target = event.target as HTMLElement | null
  if (target?.closest('a, button, input, textarea, [role="dialog"]')) {
    return
  }

  const container = event.currentTarget as HTMLElement | null
  if (!container) return

  const rect = container.getBoundingClientRect()
  const clickX = event.clientX - rect.left
  if (clickX < rect.width * 0.35) {
    goPrev()
  } else {
    goNext()
  }
}

function handleKeyDown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return

  if (event.key === 'ArrowRight') {
    event.preventDefault()
    goNext()
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    goPrev()
  } else if (event.key === ' ') {
    event.preventDefault()
    isStoryPaused.value = !isStoryPaused.value
  }
}

let timerId: ReturnType<typeof setInterval> | null = null

function startTimer() {
  if (timerId) clearInterval(timerId)
  storyProgress.value = 0

  if (props.disableAutoAdvance || !nextScreen.value) {
    storyProgress.value = 100
    return
  }

  const tickMs = 50
  const step = (tickMs / props.durationMs) * 100

  timerId = setInterval(() => {
    if (isStoryPaused.value) return
    storyProgress.value = Math.min(100, storyProgress.value + step)
    if (storyProgress.value >= 100) {
      if (timerId) clearInterval(timerId)
      goNext()
    }
  }, tickMs)
}

watch(
  () => [props.currentScreen, props.disableAutoAdvance],
  () => {
    if (import.meta.client) {
      startTimer()
    }
  },
)

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
  startTimer()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  if (timerId) clearInterval(timerId)
})
</script>

<template>
  <div class="relative flex-1 flex flex-col select-none" @click="handleSurfaceClick">
    <slot />
  </div>
</template>
