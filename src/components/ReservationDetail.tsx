import { useState } from 'react';
import { StatusBadge } from './StatusBadge';
import { UiAlert } from './UiAlert';
import type { Reservation, ReservationStatus, UiMessage } from '../types';

type ReservationDetailProps = {
  reservation: Reservation;
  onBack: () => void;
  onUpdateReservationStatus: (reservationId: string, status: ReservationStatus) => void;
};

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function createUiMessage(
  reservationId: string,
  type: UiMessage['type'],
  text: string,
): UiMessage {
  return {
    id: `message-${Date.now()}`,
    reservationId,
    type,
    text,
    displayedAt: new Date().toISOString(),
  };
}

export function ReservationDetail({
  reservation,
  onBack,
  onUpdateReservationStatus,
}: ReservationDetailProps) {
  const [message, setMessage] = useState<UiMessage | null>(null);
  const canConfirm = reservation.status === 'Pending';
  const canCancel = reservation.status === 'Pending' || reservation.status === 'Confirmed';

  function handleConfirm() {
    if (!canConfirm) {
      return;
    }

    onUpdateReservationStatus(reservation.id, 'Confirmed');
    setMessage(
      createUiMessage(
        reservation.id,
        'success',
        'Reservation confirmed.',
      ),
    );
  }

  function handleCancel() {
    if (!canCancel) {
      return;
    }

    onUpdateReservationStatus(reservation.id, 'Cancelled');
    setMessage(
      createUiMessage(
        reservation.id,
        'info',
        'Reservation cancelled.',
      ),
    );
  }

  return (
    <section className="panel detail-panel" aria-labelledby="reservation-detail-title">
      <div className="panel-header">
        <div>
          <p className="section-label">Reservation record</p>
          <h3 id="reservation-detail-title">{reservation.customerName}</h3>
        </div>
        <button type="button" className="button-secondary" onClick={onBack}>
          Back to Dashboard
        </button>
      </div>

      <div className="detail-body">
        <UiAlert message={message} />

        <dl className="detail-grid">
          <div>
            <dt>Customer name</dt>
            <dd>{reservation.customerName}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{reservation.phone}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{reservation.date}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{reservation.time}</dd>
          </div>
          <div>
            <dt>Guests</dt>
            <dd>{reservation.guests}</dd>
          </div>
          <div>
            <dt>Seating area</dt>
            <dd>{reservation.seatingArea}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <StatusBadge status={reservation.status} />
            </dd>
          </div>
          <div>
            <dt>Created at</dt>
            <dd>{formatDateTime(reservation.createdAt)}</dd>
          </div>
          <div>
            <dt>Updated at</dt>
            <dd>{formatDateTime(reservation.updatedAt)}</dd>
          </div>
        </dl>

        <div className="detail-actions">
          <button type="button" disabled={!canConfirm} onClick={handleConfirm}>
            Confirm
          </button>
          <button
            type="button"
            className="button-secondary button-danger"
            disabled={!canCancel}
            onClick={handleCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    </section>
  );
}
