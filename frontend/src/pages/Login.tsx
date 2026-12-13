import { useState, type FormEvent } from "react"
import { login } from "../api"
import { Icon } from "../components/ui"

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      await login(email.trim(), password)
      onLogin()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }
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
        <form className="login-card" onSubmit={submit}>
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
          <label>Email address or mobile number</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@lioma.in"
            autoComplete="username"
            required
          />
          <div className="label-row">
            <label>Password</label>
            <button className="link" type="button">Forgot password?</button>
          </div>
                    <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
          
          {error && <p className="form-error">{error}</p>}
          <button className="primary login-btn" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in to LIOMA"} <span>→</span>
          </button>

          <div className="authorized">
            <Icon name="shield" size={14} /> Authorized users only. All activity
            is monitored.
          </div>
          </form>
      </section>
    </div>
  )
}
