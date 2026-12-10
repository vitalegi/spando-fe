<script setup lang="ts">
import { computed } from 'vue'
import { monthGrid } from '@/cycle/calendar'

/**
 * Calendario di un mese (settimane da lunedi'). Ogni giorno e' un bottone: tocco = registra/toglie.
 * Registrato = cerchio pieno con spunta; stimato = cerchio tratteggiato: si distinguono anche senza colore.
 */
const props = defineProps<{
  year: number
  month: number
  marked: ReadonlySet<string>
  estimated: ReadonlySet<string>
  today: string
}>()
const emit = defineEmits<{ toggle: [date: string] }>()

const WEEKDAYS = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']
const weeks = computed(() => monthGrid(props.year, props.month))

const dateFormat = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

function label(date: string): string {
  const state = props.marked.has(date)
    ? ', registrato'
    : props.estimated.has(date)
      ? ', stimato'
      : ''
  return dateFormat.format(new Date(`${date}T00:00:00Z`)) + state
}
</script>

<template>
  <div class="calendar" role="grid" data-testid="month-calendar">
    <div class="row head" role="row">
      <span v-for="d in WEEKDAYS" :key="d" role="columnheader" class="weekday">{{ d }}</span>
    </div>
    <div v-for="(week, i) in weeks" :key="i" class="row" role="row">
      <template v-for="(date, j) in week" :key="j">
        <span v-if="date === null" class="empty" role="gridcell" />
        <button
          v-else
          type="button"
          role="gridcell"
          class="day"
          :class="{
            marked: marked.has(date),
            estimated: !marked.has(date) && estimated.has(date),
            today: date === today,
          }"
          :aria-label="label(date)"
          :aria-pressed="marked.has(date)"
          :aria-current="date === today ? 'date' : undefined"
          :data-date="date"
          @click="emit('toggle', date)"
        >
          {{ Number(date.slice(8)) }}
          <UIcon v-if="marked.has(date)" name="i-lucide-check" class="check" aria-hidden="true" />
        </button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-bottom: 4px;
}

.weekday {
  text-align: center;
  font-size: 0.75rem;
  color: var(--ui-text-muted);
  text-transform: uppercase;
}

.day,
.empty {
  min-height: 44px;
}

.day {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 2px solid transparent;
  background: transparent;
  color: var(--ui-text);
  font-size: 1rem;
  cursor: pointer;
}

.day.today {
  font-weight: 700;
  text-decoration: underline;
}

.day.marked {
  background: var(--ui-primary);
  color: var(--ui-bg);
}

.day.estimated {
  border: 2px dashed var(--ui-primary);
}

.check {
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 0.7rem;
  height: 0.7rem;
}
</style>
