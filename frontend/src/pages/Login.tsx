import { useEffect, useState, type FormEvent } from "react"
import { login } from "../api"
import { Icon } from "../components/ui"

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  useEffect(() => {
  const api = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"
  fetch(`${api}/`, { mode: "no-cors" }).catch(() => {})
}, [])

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
          <div className="password-wrap">
                    <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
          <button
    type="button"
    className="eye-btn"
    aria-label={showPassword ? "Hide password" : "Show password"}
    onClick={() => setShowPassword(!showPassword)}
  >
    {showPassword ? (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
    ) : (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
    )}
  </button>
</div>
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
