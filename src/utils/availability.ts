import type { Reservation, TableArea } from '../types';

const RESERVATION_BLOCK_MINUTES = 90;
const SUGGESTION_INTERVAL_MINUTES = 30;
const OPENING_TIME = '10:00';
const LAST_SEATING_TIME = '22:00';

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(remainingMinutes).padStart(2, '0')}`;
}

function rangesOverlap(startA: number, endA: number, startB: number, endB: number): boolean {
  return startA < endB && startB < endA;
}

export function hasReservationConflict(
  reservations: Reservation[],
  seatingArea: string,
  date: string,
  time: string,
): boolean {
  const requestedStart = timeToMinutes(time);
  const requestedEnd = requestedStart + RESERVATION_BLOCK_MINUTES;

  return reservations
    .some(
      (reservation) =>
        reservation.seatingArea === seatingArea &&
        reservation.date === date &&
        (reservation.status === 'Pending' || reservation.status === 'Confirmed') &&
        rangesOverlap(
          requestedStart,
          requestedEnd,
          timeToMinutes(reservation.time),
          timeToMinutes(reservation.time) + RESERVATION_BLOCK_MINUTES,
        ),
    );
}

export function hasAvailability(
  reservations: Reservation[],
  tableArea: TableArea,
  date: string,
  time: string,
  requestedGuests: number,
): boolean {
  if (!tableArea.isActive) {
    return false;
  }

  if (requestedGuests < 1 || requestedGuests > tableArea.capacity) {
    return false;
  }

  return !hasReservationConflict(reservations, tableArea.name, date, time);
}

export function getSuggestedTimeSlots(
  reservations: Reservation[],
  tableArea: TableArea,
  date: string,
  time: string,
  requestedGuests: number,
  limit = 3,
): string[] {
  const suggestions: string[] = [];
  const openingMinutes = timeToMinutes(OPENING_TIME);
  const lastSeatingMinutes = timeToMinutes(LAST_SEATING_TIME);
  const requestedMinutes = timeToMinutes(time);
  const firstCandidate =
    Math.max(openingMinutes, requestedMinutes + SUGGESTION_INTERVAL_MINUTES);

  for (
    let candidate = firstCandidate;
    candidate <= lastSeatingMinutes && suggestions.length < limit;
    candidate += SUGGESTION_INTERVAL_MINUTES
  ) {
    const candidateTime = minutesToTime(candidate);

    if (hasAvailability(reservations, tableArea, date, candidateTime, requestedGuests)) {
      suggestions.push(candidateTime);
    }
  }

  return suggestions;
}
