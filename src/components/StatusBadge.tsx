import type { ReservationStatus } from '../types';

type StatusBadgeProps = {
  status: ReservationStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={`status-badge status-badge--${status.toLowerCase()}`}>{status}</span>;
}
