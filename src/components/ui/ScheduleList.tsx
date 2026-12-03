import { formatTime } from '../../lib/format'
import type { DaySchedule } from '../../types/business'

// Lista de tramos del horario: "Lunes a sábado · 12:00 p.m. – 10:30 p.m."
export function ScheduleList({ schedule, className = '' }: { schedule: DaySchedule[]; className?: string }) {
  return (
    <ul className={className}>
      {schedule.map((item) => (
        <li key={item.label} className="tabular-nums">
          {item.label} · <time dateTime={item.opens}>{formatTime(item.opens)}</time> –{' '}
          <time dateTime={item.closes}>{formatTime(item.closes)}</time>
        </li>
      ))}
    </ul>
  )
}
