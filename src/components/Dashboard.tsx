import { useMemo, useState } from 'react';
import { StatusBadge } from './StatusBadge';
import type { DemoUser, Reservation, ReservationStatus } from '../types';

type DashboardProps = {
  reservations: Reservation[];
  selectedRole: DemoUser['role'] | null;
  onResetDemoData: () => void;
  onSelectReservation: (reservationId: string) => void;
  onUpdateReservationStatus: (reservationId: string, status: ReservationStatus) => void;
};

type StatusFilter = ReservationStatus | 'All';

function sortByDateTime(reservations: Reservation[]): Reservation[] {
  return [...reservations].sort((firstReservation, secondReservation) =>
    `${firstReservation.date}T${firstReservation.time}`.localeCompare(
      `${secondReservation.date}T${secondReservation.time}`,
    ),
  );
}

export function Dashboard({
  reservations,
  selectedRole,
  onResetDemoData,
  onSelectReservation,
  onUpdateReservationStatus,
}: DashboardProps) {
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredReservations = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return sortByDateTime(reservations).filter((reservation) => {
      const matchesDate = !dateFilter || reservation.date === dateFilter;
      const matchesStatus = statusFilter === 'All' || reservation.status === statusFilter;
      const matchesSearch =
        !normalizedSearch ||
        reservation.customerName.toLowerCase().includes(normalizedSearch) ||
        reservation.phone.toLowerCase().includes(normalizedSearch);

      return matchesDate && matchesStatus && matchesSearch;
    });
  }, [dateFilter, reservations, searchQuery, statusFilter]);

  return (
    <section className="panel dashboard-panel" aria-labelledby="dashboard-title">
      <div className="panel-header">
        <div>
          <p className="section-label">Staff workspace</p>
          <h3 id="dashboard-title">Dashboard</h3>
        </div>
        <div className="dashboard-header-actions">
          <span className="role-pill">{selectedRole ? `${selectedRole} mode` : 'No role selected'}</span>
          <button type="button" onClick={onResetDemoData}>
            Reset sample data
          </button>
        </div>
      </div>

      <div className="dashboard-controls" aria-label="Reservation filters">
        <label className="field">
          <span>Date filter</span>
          <input
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Status filter</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
          >
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </label>

        <label className="field">
          <span>Search</span>
          <input
            type="search"
            placeholder="Customer name or phone"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </label>
      </div>

      {filteredReservations.length > 0 ? (
        <div className="reservation-table-wrap">
          <table className="reservation-table">
            <thead>
              <tr>
                <th>Customer name</th>
                <th>Phone</th>
                <th>Date</th>
                <th>Time</th>
                <th>Guests</th>
                <th>Seating area</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.map((reservation) => (
                <tr
                  className="clickable-row"
                  key={reservation.id}
                  onClick={() => onSelectReservation(reservation.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open reservation for ${reservation.customerName}`}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelectReservation(reservation.id);
                    }
                  }}
                >
                  <td data-label="Customer name">{reservation.customerName}</td>
                  <td data-label="Phone">{reservation.phone}</td>
                  <td data-label="Date">{reservation.date}</td>
                  <td data-label="Time">{reservation.time}</td>
                  <td data-label="Guests">{reservation.guests}</td>
                  <td data-label="Seating area">{reservation.seatingArea}</td>
                  <td data-label="Status">
                    <StatusBadge status={reservation.status} />
                  </td>
                  <td data-label="Actions">
                    <div className="table-actions" onClick={(event) => event.stopPropagation()}>
                      <button
                        type="button"
                        className="button-secondary"
                        disabled={reservation.status !== 'Pending'}
                        onClick={(event) => {
                          event.stopPropagation();
                          onUpdateReservationStatus(reservation.id, 'Confirmed');
                        }}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        className="button-secondary button-danger"
                        disabled={reservation.status === 'Cancelled'}
                        onClick={(event) => {
                          event.stopPropagation();
                          onUpdateReservationStatus(reservation.id, 'Cancelled');
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty-state">No reservations found for this filter.</p>
      )}
    </section>
  );
}
