import { Icon } from "../components/ui"

export default function Login({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="login-page">
      <section className="login-visual">
        <div className="brand light">
          <span className="logo-mark">L</span>
          <div>
            <strong>LIOMA</strong>
            <small>CRM + SALES</small>
          </div>
        </div>
        <div className="login-copy">
          <span className="eyebrow">BUSINESS OPERATIONS, SIMPLIFIED</span>
          <h1>Service, Sales & Customer Management — All in One Place</h1>
          <p>
            One intelligent platform to connect your teams, delight customers
            and accelerate growth.
          </p>
          <div className="login-features">
            <div>
              <span>
                <Icon name="check" />
              </span>{" "}
              End-to-end service visibility
            </div>
            <div>
              <span>
                <Icon name="check" />
              </span>{" "}
              Connected sales operations
            </div>
            <div>
              <span>
                <Icon name="check" />
              </span>{" "}
              Actionable business insights
            </div>
          </div>
        </div>
        <div className="login-foot">
          © 2026 Lioma. Enterprise operations platform.
        </div>
      </section>
      <section className="login-form-wrap">
        <div className="login-card">
          <div className="mobile-brand brand">
            <span className="logo-mark">L</span>
            <div>
              <strong>LIOMA</strong>
              <small>CRM + SALES</small>
            </div>
          </div>
          <span className="secure-pill">
            <Icon name="shield" size={14} /> SECURE PORTAL
          </span>
          <h2>Welcome back</h2>
          <p>Enter your credentials to access your workspace.</p>
          <label>Email or mobile number</label>
          <input defaultValue="admin@lioma.in" />
          <div className="label-row">
            <label>Password</label>
            <button className="link">Forgot password?</button>
          </div>
          <input type="password" defaultValue="password123" />
          <label className="check-row">
            <input type="checkbox" defaultChecked />{" "}
            <span>Keep me signed in on this device</span>
          </label>
          <button className="primary login-btn" onClick={onLogin}>
            Sign in to LIOMA <span>→</span>
          </button>
          <div className="authorized">
            <Icon name="shield" size={14} /> Authorized users only. All activity
            is monitored.
          </div>
        </div>
      </section>
    </div>
  )
}
