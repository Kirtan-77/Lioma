import { useEffect, useState } from "react"
import { apiGet, getName, getRole } from "../api"
import { Badge, Icon } from "../components/ui"
import type { CentreStats, DashboardSummary, Page } from "../types"

const ADMIN_ROLES = ["Super Admin", "System Admin"]
const STATUS_ORDER = ["New", "Assigned", "In Progress", "Completed", "Closed", "Rejected"]

type Kpi = {
  label: string
  value: string
  hint: string
  icon: string
  tone: string
  bad?: boolean
}

function hoursText(hours: number | null) {
  if (hours === null) return "—"
  return hours < 48 ? `${hours} h` : `${(hours / 24).toFixed(1)} days`
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

function subtitleFor(role: string) {
  if (role === "Service Centre Admin") return "Overview of your service centre"
  if (role === "Technician") return "Overview of complaints assigned to you"
  return "Overview of complaints across all service centres"
}

function buildKpis(s: DashboardSummary): Kpi[] {
  return [
    { label: "Total complaints", value: String(s.total), hint: "All statuses", icon: "complaint", tone: "indigo" },
    { label: "Pending", value: String(s.pending), hint: "New, assigned and in progress", icon: "clock", tone: "amber" },
    { label: "In progress", value: String(s.by_status["In Progress"] ?? 0), hint: "Technician is working", icon: "tech", tone: "orange" },
    { label: "Completed", value: String(s.completed), hint: "Completed and closed", icon: "check", tone: "green" },
    { label: "Rejected", value: String(s.rejected), hint: "Rejected after OTP check", icon: "shield", tone: "rose", bad: s.rejected > 0 },
    { label: "Overdue", value: String(s.sla_breached), hint: `Pending for more than ${s.sla_days} days`, icon: "clock", tone: "rose", bad: s.sla_breached > 0 },
    { label: "Avg. turnaround", value: hoursText(s.avg_turnaround_hours), hint: "Registration to first completion", icon: "chart", tone: "blue" },
    { label: "Completed within SLA", value: s.completed_within_sla_pct === null ? "—" : `${s.completed_within_sla_pct}%`, hint: `Finished within ${s.sla_days} days`, icon: "target", tone: "teal" },
  ]
}

function BarRows({ rows }: { rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]))
  return (
    <div className="age-chart">
      {rows.map(([label, value]) => (
        <div key={label}>
          <span>{label}</span>
          <i>
            <b style={{ width: `${(value / max) * 100}%` }} />
          </i>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard({ go }: { go: (p: Page) => void }) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [centres, setCentres] = useState<CentreStats[]>([])
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const isAdmin = ADMIN_ROLES.includes(getRole())

  useEffect(() => {
    let cancelled = false
    async function load() {
      setError("")
      try {
        const [s, c] = await Promise.all([
          apiGet<DashboardSummary>("/dashboard/summary"),
          isAdmin
            ? apiGet<CentreStats[]>("/dashboard/centres")
            : Promise.resolve([] as CentreStats[]),
        ])
        if (!cancelled) {
          setSummary(s)
          setCentres(c)
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Something went wrong")
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [isAdmin, reloadKey])

  if (error) {
    return (
      <div className="page">
        <div className="empty-state">
          {error}
          <br />
          <button className="secondary" onClick={() => setReloadKey((k) => k + 1)}>
            Try again
          </button>
        </div>
      </div>
    )
  }
  if (!summary) {
    return (
      <div className="page">
        <div className="empty-state">Loading dashboard...</div>
      </div>
    )
  }

  const firstName = getName().split(" ")[0] || "there"
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })

  return (
    <div className="page">
      <div className="page-title">
        <div>
          <span className="eyebrow dark">{today.toUpperCase()}</span>
          <h1>
            {greeting()}, {firstName}
          </h1>
          <p>{subtitleFor(getRole())}</p>
        </div>
        <div className="actions">
          <button className="secondary" onClick={() => setReloadKey((k) => k + 1)}>
            Refresh
          </button>
          <button className="primary" onClick={() => go("complaints")}>
            <Icon name="complaint" /> View complaints
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        {buildKpis(summary).map((k) => (
          <div className="kpi-card" key={k.label}>
            <div>
              <span className="kpi-label">{k.label}</span>
              <strong>{k.value}</strong>
              <small className={k.bad ? "negative" : "hint"}>{k.hint}</small>
            </div>
            <span className={`kpi-icon ${k.tone}`}>
              <Icon name={k.icon} />
            </span>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Complaints by status</h3>
              <p>Current status of every complaint</p>
            </div>
          </div>
          {summary.total === 0 ? (
            <div className="empty-state">
              No complaints yet. Numbers appear here after the first complaint is registered.
            </div>
          ) : (
            <BarRows rows={STATUS_ORDER.map((s) => [s, summary.by_status[s] ?? 0])} />
          )}
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Pending complaints by age</h3>
              <p>Overdue after {summary.sla_days} days</p>
            </div>
          </div>
          {summary.pending === 0 ? (
            <div className="empty-state">No pending complaints.</div>
          ) : (
            <BarRows
              rows={[
                ["0–2 days", summary.ageing.days_0_2],
                ["3–7 days", summary.ageing.days_3_7],
                ["8–15 days", summary.ageing.days_8_15],
                ["16+ days", summary.ageing.days_16_plus],
              ]}
            />
          )}
        </section>
      </div>

      {isAdmin && (
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Service centre performance</h3>
              <p>Completion = completed complaints out of all complaints</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Service centre</th>
                  <th>Complaints</th>
                  <th>Pending</th>
                  <th>Completed</th>
                  <th>Rejected</th>
                  <th>Overdue</th>
                  <th>Completion</th>
                </tr>
              </thead>
              <tbody>
                {centres.length === 0 && (
                  <tr>
                    <td colSpan={7}>No service centres yet.</td>
                  </tr>
                )}
                {centres.map((c) => {
                  const pct = c.total ? Math.round((c.completed / c.total) * 100) : 0
                  return (
                    <tr key={c.centre_id}>
                      <td>
                        <strong>{c.name}</strong>
                        <small>
                          {c.code} · {c.city}
                        </small>
                      </td>
                      <td>{c.total}</td>
                      <td>{c.pending}</td>
                      <td>{c.completed}</td>
                      <td>{c.rejected}</td>
                      <td>
                        <Badge tone={c.sla_breached > 0 ? "rose" : "green"}>
                          {c.sla_breached}
                        </Badge>
                      </td>
                      <td>
                        <div className="mini-progress">
                          <i style={{ width: `${pct}%` }} />
                        </div>
                        <small>{pct}%</small>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}  