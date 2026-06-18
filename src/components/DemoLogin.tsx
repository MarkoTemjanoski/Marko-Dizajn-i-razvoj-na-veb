import type { DemoUser } from '../types';

type DemoLoginProps = {
  selectedRole: DemoUser['role'] | null;
  onSelectRole: (role: DemoUser['role']) => void;
};

export function DemoLogin({ selectedRole, onSelectRole }: DemoLoginProps) {
  return (
    <section className="panel demo-login" aria-labelledby="demo-login-title">
      <div className="panel-header">
        <div>
          <p className="section-label">Staff area</p>
          <h3 id="demo-login-title">Staff login</h3>
        </div>
        {selectedRole ? <span className="role-pill">Current mode: {selectedRole}</span> : null}
      </div>

      <div className="demo-login-body">
        <p>
          Choose a staff role to open reservation workflows.
        </p>
        <p>
          Manager mode highlights the Daily Summary view for service totals and seating capacity.
          Staff can still open it when needed.
        </p>
        <div className="role-actions">
          <button type="button" onClick={() => onSelectRole('Staff')}>
            Continue as Staff
          </button>
          <button type="button" onClick={() => onSelectRole('Manager')}>
            Continue as Manager
          </button>
        </div>
      </div>
    </section>
  );
}
