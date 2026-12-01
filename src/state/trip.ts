import { useMemo } from 'react'
import { useApp } from './store'
import { bookingFor, datesLabel, planDayOf, TRIP, weekday, weekdayShort } from '../data/trip'

/**
 * The trip as the person has set it: dates, nights, budget and the booking choices,
 * with everything that follows from them (labels, costs, which options fit).
 */
export function useTrip() {
  const start = useApp((s) => s.start)
  const nights = useApp((s) => s.nights)
  const budgetEach = useApp((s) => s.budgetEach)
  const flightId = useApp((s) => s.flightId)
  const stayId = useApp((s) => s.stayId)
  return useMemo(() => {
    const day = planDayOf(start)
    return {
      start,
      nights,
      budgetEach,
      budgetGroup: budgetEach * TRIP.people,
      dates: datesLabel(start, nights),
      /** The day planned in detail, e.g. "Saturday 12 June". */
      dayLabel: `${weekday(day)} ${day} ${TRIP.month}`,
      dayShort: `${weekdayShort(day)} ${day} ${TRIP.month.slice(0, 3)}`,
      weekday: weekday(day),
      booking: bookingFor({ nights, budgetEach, flightId, stayId }),
    }
  }, [start, nights, budgetEach, flightId, stayId])
}
