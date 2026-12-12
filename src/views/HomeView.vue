<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import MonthCalendar from '@/components/MonthCalendar.vue'
import { expandPeriods } from '@/cycle/calendar'
import { today as todayIso } from '@/cycle/dates'
import { swipeDirection } from '@/swipe'
import { activeLength, cycleLength } from '@/cycle/estimate'
import { useAuthStore } from '@/stores/auth'
import { useCycleStore } from '@/stores/cycle'
import { useSessionStore } from '@/stores/session'

const auth = useAuthStore()
const session = useSessionStore()
const cycle = useCycleStore()

const today = todayIso()
const year = ref(Number(today.slice(0, 4)))
const month = ref(Number(today.slice(5, 7)) - 1)

const marked = computed(() => new Set(cycle.days))
const estimatedDays = computed(() => expandPeriods(cycle.estimated))
const title = computed(() =>
  new Intl.DateTimeFormat('it-IT', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year.value, month.value, 1)),
  ),
)
const next = computed(() => cycle.estimated.find((period) => period.to >= today))
const dateFormat = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})
const nextLabel = computed(() =>
  next.value ? dateFormat.format(new Date(`${next.value.from}T00:00:00Z`)) : null,
)

function shift(delta: number) {
  const date = new Date(Date.UTC(year.value, month.value + delta, 1))
  year.value = date.getUTCFullYear()
  month.value = date.getUTCMonth()
}

// Swipe sul calendario: a sinistra mese successivo, a destra precedente
let touchStart: { x: number; y: number } | null = null

function onTouchStart(event: TouchEvent) {
  const touch = event.touches[0]
  touchStart = touch ? { x: touch.clientX, y: touch.clientY } : null
}

function onTouchEnd(event: TouchEvent) {
  const touch = event.changedTouches[0]
  if (!touchStart || !touch) return
  const direction = swipeDirection(touch.clientX - touchStart.x, touch.clientY - touchStart.y)
  touchStart = null
  if (direction === 'next') shift(1)
  else if (direction === 'previous') shift(-1)
}

onMounted(() => cycle.restore())
</script>

<template>
  <section class="home" data-testid="home-view">
    <template v-if="session.canUse">
      <header class="nav">
        <UButton
          icon="i-lucide-chevron-left"
          variant="ghost"
          aria-label="Mese precedente"
          data-testid="prev-month"
          @click="shift(-1)"
        />
        <h1 class="month" data-testid="month-title">{{ title }}</h1>
        <UButton
          icon="i-lucide-chevron-right"
          variant="ghost"
          aria-label="Mese successivo"
          data-testid="next-month"
          @click="shift(1)"
        />
      </header>
      <div
        class="calendar-area"
        data-testid="calendar-area"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <MonthCalendar
          :year="year"
          :month="month"
          :marked="marked"
          :estimated="estimatedDays"
          :today="today"
          @toggle="cycle.toggle"
        />
      </div>
      <p v-if="nextLabel" class="summary" data-testid="next-estimate">
        Prossimo inizio stimato: <strong>{{ nextLabel }}</strong> · ciclo di
        {{ cycleLength(cycle.periods) }} giorni, {{ activeLength(cycle.periods) }} di durata
      </p>
      <p v-else class="summary" data-testid="no-estimate">
        Tocca i giorni del ciclo per ottenere la stima delle prossime occorrenze.
      </p>
      <p class="legend">
        <span class="swatch marked" /> registrato <span class="swatch estimated" /> stimato
      </p>
      <p v-if="cycle.syncError" class="error" role="alert" data-testid="sync-error">
        Le modifiche non sono state accettate dal server: restano sul dispositivo.
      </p>
    </template>
    <template v-else>
      <h1>Spando</h1>
      <p>Traccia il ciclo e stima le prossime occorrenze, anche senza rete.</p>
      <UButton label="Accedi" icon="i-lucide-log-in" data-testid="login" @click="auth.login()" />
    </template>
  </section>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 28rem;
  margin: 0 auto;
  padding: 1rem;
}

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.month {
  font-size: 1.25rem;
  text-transform: capitalize;
}

.calendar-area {
  /* lo scorrimento verticale resta del browser, quello orizzontale e' lo swipe */
  touch-action: pan-y;
}

.summary {
  font-size: 0.95rem;
}

.legend {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: var(--ui-text-muted);
}

.swatch {
  display: inline-block;
  width: 1rem;
  height: 1rem;
  border-radius: 9999px;
  border: 2px solid var(--ui-primary);
}

.swatch.marked {
  background: var(--ui-primary);
}

.swatch.estimated {
  border-style: dashed;
}

.error {
  color: var(--ui-error);
}
</style>
