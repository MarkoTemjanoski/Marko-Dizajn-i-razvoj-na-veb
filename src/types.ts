export type ReservationStatus = 'Pending' | 'Confirmed' | 'Cancelled';

export type Reservation = {
  id: string;
  customerName: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  seatingArea: string;
  status: ReservationStatus;
  createdAt: string;
  updatedAt: string;
};

export type TableArea = {
  id: string;
  name: string;
  capacity: number;
  isActive: boolean;
};

export type DemoUser = {
  id: string;
  fullName: string;
  role: 'Staff' | 'Manager';
};

export type UiMessage = {
  id: string;
  reservationId: string;
  type: 'success' | 'error' | 'info';
  text: string;
  displayedAt: string;
};
