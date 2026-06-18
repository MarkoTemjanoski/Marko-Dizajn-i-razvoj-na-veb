import { useMemo, useState } from 'react';
import { StatusBadge } from './StatusBadge';
import type { DemoUser, Reservation, ReservationStatus, TableArea } from '../types';
import { getLocalDateValue } from '../utils/date';

type DailySummaryProps = {
  reservations: Reservation[];
  tableAreas: TableArea[];
  selectedRole: DemoUser['role'] | null;
  onSelectReservation: (reservationId: string) => void;
};

const statuses: ReservationStatus[] = ['Pending', 'Confirmed', 'Cancelled'];

function sortByDateTime(reservations: Reservation[]): Reservation[] {
  return [...reservations].sort((firstReservation, secondReservation) =>
    `${firstReservation.date}T${firstReservation.time}`.localeCompare(
      `${secondReservation.date}T${secondReservation.time}`,
    ),
  );
}

export function DailySummary({
  reservations,
  tableAreas,
  selectedRole,
  onSelectReservation,
}: DailySummaryProps) {
  const [selectedDate, setSelectedDate] = useState(getLocalDateValue());

  const dailyReservations = useMemo(
    () => sortByDateTime(reservations.filter((reservation) => reservation.date === selectedDate)),
    [reservations, selectedDate],
  );

  const summary = useMemo(() => {
    const pending = dailyReservations.filter((reservation) => reservation.status === 'Pending');
    const confirmed = dailyReservations.filter((reservation) => reservation.status === 'Confirmed');
    const cancelled = dailyReservations.filter((reservation) => reservation.status === 'Cancelled');
    const totalConfirmedGuests = confirmed.reduce(
      (total, reservation) => total + reservation.guests,
      0,
    );

    const capacityByArea = tableAreas.map((area) => {
      const confirmedGuests = confirmed
        .filter((reservation) => reservation.seatingArea === area.name)
        .reduce((total, reservation) => total + reservation.guests, 0);

      return {
        id: area.id,
        name: area.name,
        capacity: area.capacity,
        available: Math.max(area.capacity - confirmedGuests, 0),
      };
    });

    return {
      total: dailyReservations.length,
      pending: pending.length,
      confirmed: confirmed.length,
      cancelled: cancelled.length,
      totalConfirmedGuests,
      capacityByArea,
    };
  }, [dailyReservations, tableAreas]);

  return (
    <section className="summary-screen" aria-labelledby="daily-summary-title">
      <div className="panel summary-hero">
        <div className="panel-header">
          <div>
            <p className="section-label">Manager tools</p>
            <h3 id="daily-summary-title">Daily Summary</h3>
          </div>
          <span className="role-pill">
            {selectedRole === 'Manager'
              ? 'Manager view'
              : 'Staff view'}
          </span>
        </div>

        <div className="summary-controls">
          <label className="field">
            <span>Selected date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </label>
          <p>
            Summary cards reflect the selected service date and update immediately when
            reservations are confirmed, cancelled, submitted, or reset.
          </p>
        </div>
      </div>

      <div className="summary-card-grid" aria-label="Daily reservation totals">
        <article className="summary-card">
          <span>{summary.total}</span>
          <p>Total reservations</p>
        </article>
        <article className="summary-card">
          <span>{summary.pending}</span>
          <p>Pending reservations</p>
        </article>
        <article className="summary-card">
          <span>{summary.confirmed}</span>
          <p>Confirmed reservations</p>
        </article>
        <article className="summary-card">
          <span>{summary.cancelled}</span>
          <p>Cancelled reservations</p>
        </article>
        <article className="summary-card summary-card--wide">
          <span>{summary.totalConfirmedGuests}</span>
          <p>Total confirmed guests</p>
        </article>
      </div>

      <section className="panel capacity-panel" aria-labelledby="capacity-title">
        <div className="panel-header">
          <div>
            <p className="section-label">Seating plan</p>
            <h3 id="capacity-title">Estimated available capacity</h3>
          </div>
        </div>
        <div className="capacity-grid">
          {summary.capacityByArea.map((area) => (
            <article className="capacity-card" key={area.id}>
              <h4>{area.name}</h4>
              <p>
                {area.available} of {area.capacity} seats available
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="status-groups" aria-label="Reservations grouped by status">
        {statuses.map((status) => {
          const reservationsByStatus = dailyReservations.filter(
            (reservation) => reservation.status === status,
          );

          return (
            <section className="panel status-group" key={status} aria-labelledby={`${status}-title`}>
              <div className="panel-header">
                <div>
                  <p className="section-label">{selectedDate}</p>
                  <h3 id={`${status}-title`}>{status}</h3>
                </div>
                <StatusBadge status={status} />
              </div>

              {reservationsByStatus.length > 0 ? (
                <div className="summary-reservation-list">
                  {reservationsByStatus.map((reservation) => (
                    <button
                      type="button"
                      className="summary-reservation"
                      key={reservation.id}
                      onClick={() => onSelectReservation(reservation.id)}
                    >
                      <span>
                        <strong>{reservation.customerName}</strong>
                        <small>
                          {reservation.time} - {reservation.guests} guests - {reservation.seatingArea}
                        </small>
                      </span>
                      <span>{reservation.phone}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="empty-state">No {status.toLowerCase()} reservations for this date.</p>
              )}
            </section>
          );
        })}
      </section>
    </section>
  );
}
