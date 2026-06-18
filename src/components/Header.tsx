type HeaderProps = {
  activeView: string;
  onNavigate: (view: 'customer' | 'login' | 'dashboard' | 'summary') => void;
};

export function Header({ activeView, onNavigate }: HeaderProps) {
  return (
    <header className="app-header">
      <div>
        <p className="app-kicker">Restaurant Reservation Management</p>
        <h1>TableFlow</h1>
      </div>
      <nav className="app-nav" aria-label="Primary navigation">
        <button
          type="button"
          className={activeView === 'customer' ? 'nav-button nav-button--active' : 'nav-button'}
          onClick={() => onNavigate('customer')}
        >
          Customer Form
        </button>
        <button
          type="button"
          className={activeView === 'login' ? 'nav-button nav-button--active' : 'nav-button'}
          onClick={() => onNavigate('login')}
        >
          Staff Login
        </button>
        <button
          type="button"
          className={
            activeView === 'dashboard' || activeView === 'detail'
              ? 'nav-button nav-button--active'
              : 'nav-button'
          }
          onClick={() => onNavigate('dashboard')}
        >
          Dashboard
        </button>
        <button
          type="button"
          className={activeView === 'summary' ? 'nav-button nav-button--active' : 'nav-button'}
          onClick={() => onNavigate('summary')}
        >
          Daily Summary
        </button>
      </nav>
    </header>
  );
}
