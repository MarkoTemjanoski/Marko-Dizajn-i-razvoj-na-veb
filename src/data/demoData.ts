import type { DemoUser, Reservation, TableArea } from '../types';

export const demoTableAreas: TableArea[] = [
  {
    id: 'area-indoor',
    name: 'Indoor',
    capacity: 40,
    isActive: true,
  },
  {
    id: 'area-outdoor',
    name: 'Outdoor',
    capacity: 24,
    isActive: true,
  },
  {
    id: 'area-bar',
    name: 'Bar',
    capacity: 12,
    isActive: true,
  },
];

export const demoUsers: DemoUser[] = [
  {
    id: 'user-staff-1',
    fullName: 'Maya Petrova',
    role: 'Staff',
  },
  {
    id: 'user-manager-1',
    fullName: 'Alex Chen',
    role: 'Manager',
  },
];

export const demoReservations: Reservation[] = [
  {
    id: 'res-1001',
    customerName: 'Elena Morris',
    phone: '555-0137',
    date: '2026-06-18',
    time: '18:30',
    guests: 4,
    seatingArea: 'Indoor',
    status: 'Confirmed',
    createdAt: '2026-06-17T09:12:00.000Z',
    updatedAt: '2026-06-17T09:12:00.000Z',
  },
  {
    id: 'res-1002',
    customerName: 'Jonas Reed',
    phone: '555-0192',
    date: '2026-06-18',
    time: '19:00',
    guests: 2,
    seatingArea: 'Bar',
    status: 'Pending',
    createdAt: '2026-06-17T11:45:00.000Z',
    updatedAt: '2026-06-17T11:45:00.000Z',
  },
  {
    id: 'res-1003',
    customerName: 'Priya Shah',
    phone: '555-0155',
    date: '2026-06-19',
    time: '20:00',
    guests: 6,
    seatingArea: 'Outdoor',
    status: 'Confirmed',
    createdAt: '2026-06-17T14:08:00.000Z',
    updatedAt: '2026-06-17T14:08:00.000Z',
  },
  {
    id: 'res-1004',
    customerName: 'Marco Silva',
    phone: '555-0174',
    date: '2026-06-20',
    time: '17:45',
    guests: 3,
    seatingArea: 'Indoor',
    status: 'Cancelled',
    createdAt: '2026-06-16T16:20:00.000Z',
    updatedAt: '2026-06-17T10:05:00.000Z',
  },
];
