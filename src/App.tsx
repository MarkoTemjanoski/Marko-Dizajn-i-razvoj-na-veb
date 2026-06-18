import { useEffect, useState } from 'react';
import { DailySummary } from './components/DailySummary';
import { Dashboard } from './components/Dashboard';
import { DemoLogin } from './components/DemoLogin';
import { Header } from './components/Header';
import { ReservationDetail } from './components/ReservationDetail';
import { ReservationForm } from './components/ReservationForm';
import type { DemoUser, Reservation, ReservationStatus } from './types';
import { demoTableAreas } from './data/demoData';
import { loadReservations, resetReservations, saveReservations } from './utils/storage';

type AppView = 'customer' | 'login' | 'dashboard' | 'summary' | 'detail';

export default function App() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [activeView, setActiveView] = useState<AppView>('customer');
  const [selectedRole, setSelectedRole] = useState<DemoUser['role'] | null>(null);
  const [selectedReservationId, setSelectedReservationId] = useState<string | null>(null);

  const selectedReservation =
    reservations.find((reservation) => reservation.id === selectedReservationId) ?? null;

  useEffect(() => {
    setReservations(loadReservations());
  }, []);

  function handleResetDemoData() {
    setSelectedReservationId(null);
    setReservations(resetReservations());
  }

  function handleCreateReservation(reservation: Reservation) {
    setReservations((currentReservations) => {
      const nextReservations = [reservation, ...currentReservations];
      saveReservations(nextReservations);
      return nextReservations;
    });
  }

  function handleSelectRole(role: DemoUser['role']) {
    setSelectedRole(role);
    setActiveView('dashboard');
  }

  function handleSelectReservation(reservationId: string) {
    setSelectedReservationId(reservationId);
    setActiveView('detail');
  }

  function handleBackToDashboard() {
    setActiveView('dashboard');
  }

  function handleNavigate(view: Exclude<AppView, 'detail'>) {
    setSelectedReservationId(null);
    setActiveView(view);
  }

  function handleUpdateReservationStatus(reservationId: string, status: ReservationStatus) {
    setReservations((currentReservations) => {
      const now = new Date().toISOString();
      const nextReservations = currentReservations.map((reservation) => {
        if (reservation.id !== reservationId) {
          return reservation;
        }

        const canConfirm = reservation.status === 'Pending' && status === 'Confirmed';
        const canCancel =
          (reservation.status === 'Pending' || reservation.status === 'Confirmed') &&
          status === 'Cancelled';

        if (!canConfirm && !canCancel) {
          return reservation;
        }

        return { ...reservation, status, updatedAt: now };
      });
      saveReservations(nextReservations);
      return nextReservations;
    });
  }

  useEffect(() => {
    if (reservations.length > 0) {
      saveReservations(reservations);
    }
  }, [reservations]);

  return (
    <main className="app-shell">
      <Header activeView={activeView} onNavigate={handleNavigate} />

      <section className="home-screen" aria-labelledby="home-title">
        <div className="home-summary">
          <p className="section-label">Restaurant floor control</p>
          <h2 id="home-title">TableFlow reservation workspace</h2>
          <p>
            Manage guest requests, staff review, and daily service capacity from one local
            workspace.
          </p>
        </div>

        {activeView === 'customer' ? (
          <ReservationForm
            reservations={reservations}
            tableAreas={demoTableAreas}
            onCreateReservation={handleCreateReservation}
          />
        ) : null}

        {activeView === 'login' ? (
          <DemoLogin selectedRole={selectedRole} onSelectRole={handleSelectRole} />
        ) : null}

        {activeView === 'dashboard' ? (
          <Dashboard
            reservations={reservations}
            selectedRole={selectedRole}
            onResetDemoData={handleResetDemoData}
            onSelectReservation={handleSelectReservation}
            onUpdateReservationStatus={handleUpdateReservationStatus}
          />
        ) : null}

        {activeView === 'summary' ? (
          <DailySummary
            reservations={reservations}
            tableAreas={demoTableAreas}
            selectedRole={selectedRole}
            onSelectReservation={handleSelectReservation}
          />
        ) : null}

        {activeView === 'detail' && selectedReservation ? (
          <ReservationDetail
            reservation={selectedReservation}
            onBack={handleBackToDashboard}
            onUpdateReservationStatus={handleUpdateReservationStatus}
          />
        ) : null}

        {activeView === 'detail' && !selectedReservation ? (
          <section className="panel">
            <div className="panel-header">
              <div>
                <p className="section-label">Reservation record</p>
                <h3>Reservation not found</h3>
              </div>
              <button type="button" className="button-secondary" onClick={handleBackToDashboard}>
                Back to Dashboard
              </button>
            </div>
            <p className="empty-state">
              This reservation is no longer available. It may have been reset with the sample data.
            </p>
          </section>
        ) : null}
      </section>
    </main>
  );
}
