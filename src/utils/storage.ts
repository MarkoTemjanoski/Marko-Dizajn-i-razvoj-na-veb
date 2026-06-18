import { demoReservations } from '../data/demoData';
import type { Reservation, ReservationStatus } from '../types';

const RESERVATIONS_STORAGE_KEY = 'tableflow.reservations';
const reservationStatuses: ReservationStatus[] = ['Pending', 'Confirmed', 'Cancelled'];

function cloneDemoReservations(): Reservation[] {
  return demoReservations.map((reservation) => ({ ...reservation }));
}

function isReservation(value: unknown): value is Reservation {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const reservation = value as Partial<Reservation>;

  return (
    typeof reservation.id === 'string' &&
    typeof reservation.customerName === 'string' &&
    typeof reservation.phone === 'string' &&
    typeof reservation.date === 'string' &&
    typeof reservation.time === 'string' &&
    typeof reservation.guests === 'number' &&
    typeof reservation.seatingArea === 'string' &&
    typeof reservation.status === 'string' &&
    reservationStatuses.includes(reservation.status as ReservationStatus) &&
    typeof reservation.createdAt === 'string' &&
    typeof reservation.updatedAt === 'string'
  );
}

function seedReservations(): Reservation[] {
  const reservations = cloneDemoReservations();
  saveReservations(reservations);
  return reservations;
}

export function loadReservations(): Reservation[] {
  const storedReservations = localStorage.getItem(RESERVATIONS_STORAGE_KEY);

  if (!storedReservations) {
    return seedReservations();
  }

  try {
    const parsedReservations: unknown = JSON.parse(storedReservations);

    if (!Array.isArray(parsedReservations) || !parsedReservations.every(isReservation)) {
      return seedReservations();
    }

    return parsedReservations;
  } catch {
    return seedReservations();
  }
}

export function saveReservations(reservations: Reservation[]): void {
  localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(reservations));
}

export function resetReservations(): Reservation[] {
  return seedReservations();
}
