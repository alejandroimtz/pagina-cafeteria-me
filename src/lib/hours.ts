import type { DaySchedule, OpeningHours, Weekday } from '../types/business'

const WEEKDAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

// Intl devuelve el día en inglés ("Sun", "Mon"...) cuando usamos 'en-US'.
// Lo usamos SOLO como clave interna (nunca se muestra), y así no dependemos de acentos.
const WEEKDAY_BY_SHORT_NAME: Record<string, Weekday> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
}

/** "08:30" -> 510 (minutos desde la medianoche). Comparar números es más fácil que comparar horas. */
function toMinutes(time24: string): number {
  const [hours, minutes] = time24.split(':').map(Number)
  return hours * 60 + minutes
}

/**
 * Día de la semana y minutos desde la medianoche de `date`, pero EN LA ZONA HORARIA indicada.
 * Así, alguien que ve la página desde Madrid o Los Ángeles obtiene
 * la hora de Tehuacán y no la de su computadora.
 */
function nowInTimeZone(date: Date, timeZone: string): { weekday: Weekday; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23', // 0-23, sin a.m./p.m.
  }).formatToParts(date)

  // parts = [{type:'weekday', value:'Wed'}, ..., {type:'hour', value:'14'}, ..., {type:'minute', value:'05'}]
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
  return {
    weekday: WEEKDAY_BY_SHORT_NAME[get('weekday')],
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  }
}

function scheduleFor(hours: OpeningHours, weekday: Weekday): DaySchedule | undefined {
  return hours.schedule.find((item) => item.days.includes(weekday))
}

/**
 * Resultado del cálculo. Es una "unión discriminada": según `isOpen`,
 * TypeScript sabe qué otros campos existen (parecido a una sealed class de Dart 3).
 */
export type OpenStatus =
  | { isOpen: true; closes: string }
  | { isOpen: false; next: { opens: string; dayOffset: number; dayName: string } | null }

/**
 * ¿Está abierto en el momento `date`? Y si no, ¿cuándo abre?
 * Función PURA: mismo resultado para los mismos datos, sin leer el reloj por su cuenta.
 */
export function getOpenStatus(date: Date, hours: OpeningHours): OpenStatus {
  const { weekday, minutes } = nowInTimeZone(date, hours.timeZone)
  const today = scheduleFor(hours, weekday)

  if (today) {
    const opens = toMinutes(today.opens)
    const closes = toMinutes(today.closes)
    if (minutes >= opens && minutes < closes) return { isOpen: true, closes: today.closes }
    if (minutes < opens) {
      return { isOpen: false, next: { opens: today.opens, dayOffset: 0, dayName: WEEKDAY_NAMES[weekday] } }
    }
  }

  // Ya cerró hoy (o no abre hoy): buscamos el siguiente día con horario
  for (let offset = 1; offset <= 7; offset++) {
    const day = ((weekday + offset) % 7) as Weekday
    const next = scheduleFor(hours, day)
    if (next) {
      return { isOpen: false, next: { opens: next.opens, dayOffset: offset, dayName: WEEKDAY_NAMES[day] } }
    }
  }

  return { isOpen: false, next: null } // no hay horario ningún día
}
