import { useEffect, useMemo, useState } from "react"
import { apiGet, getRole } from "../api"
import { messageOf } from "../components/Modal"
import { Badge, Icon, PageHeading } from "../components/ui"

type Log = {
  id: number
  user_id: number | null
  action: string
  entity_type: string
  entity_id: number | null
  details: string | null
  created_at: string
}
type UserName = { id: number; full_name: string; role_name: string }

function tone(action: string) {
  if (action.includes("FAILED") || action.includes("REJECT") || action.includes("DEACTIVATED")) return "rose"
  if (action.includes("CREATED") || action.includes("ACTIVATED")) return "green"
  if (action.includes("OTP")) return "purple"
  return "blue"
}

function when(iso: string) {
  const d = new Date(iso)
  return `${d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}, ${d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
}

export default function AuditLogsPage() {
  const allowed = getRole() === "Super Admin"
  const [logs, setLogs] = useState<Log[]>([])
  const [names, setNames] = useState<Record<number, UserName>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [actionFilter, setActionFilter] = useState("")
  const [pageNo, setPageNo] = useState(1)
  const PAGE = 20

  async function load() {
    setLoading(true)
    try {
      const [l, u] = await Promise.all([
        apiGet<Log[]>("/audit-logs?limit=300"),
        apiGet<UserName[]>("/users"),
      ])
      setLogs(l)
      setNames(Object.fromEntries(u.map((x) => [x.id, x])))
      setError("")
    } catch (e) {
      setError(messageOf(e))
    }
    setLoading(false)
  }

  useEffect(() => {
    if (allowed) load()
    else setLoading(false)
  }, [allowed])

  const actions = useMemo(() => Array.from(new Set(logs.map((l) => l.action))).sort(), [logs])
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return logs.filter((l) => {
      const who = l.user_id ? (names[l.user_id]?.full_name ?? "") : "system"
      return (
        (!actionFilter || l.action === actionFilter) &&
        (!q ||
          who.toLowerCase().includes(q) ||
          l.action.toLowerCase().includes(q) ||
          (l.details ?? "").toLowerCase().includes(q) ||
          l.entity_type.toLowerCase().includes(q))
      )
    })
  }, [logs, names, search, actionFilter])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE))
  const rows = filtered.slice((pageNo - 1) * PAGE, pageNo * PAGE)

  if (!allowed) {
    return (
      <div className="page">
        <div className="empty-state">Only the Super Admin can view audit logs.</div>
      </div>
    )
  }
  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">Loading audit logs...</div>
      </div>
    )
  }
  if (error) {
    return (
      <div className="page">
        <div className="empty-state">
          {error}
          <br />
          <button className="secondary" onClick={load}>
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeading
        title="Audit logs"
        subtitle="Who did what, and when. Latest 300 actions."
        action={
          <button className="secondary" onClick={load}>
            Refresh
          </button>
        }
      />
      <section className="panel data-panel">
        <div className="filters wrap">
          <div className="search-input">
            <Icon name="search" />
            <input
              placeholder="Search user, action or details..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPageNo(1)
              }}
            />
          </div>
          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value)
              setPageNo(1)
            }}
          >
            <option value="">All actions</option>
            {actions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>When</th>
                <th>User</th>
                <th>Action</th>
                <th>Record</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">No log entries match.</div>
                  </td>
                </tr>
              )}
              {rows.map((l) => (
                <tr key={l.id} style={{ cursor: "default" }}>
                  <td>{when(l.created_at)}</td>
                  <td>
                    <strong>{l.user_id ? (names[l.user_id]?.full_name ?? `User #${l.user_id}`) : "System"}</strong>
                    <small>{l.user_id ? (names[l.user_id]?.role_name ?? "") : ""}</small>
                  </td>
                  <td>
                    <Badge tone={tone(l.action)}>{l.action}</Badge>
                  </td>
                  <td>
                    {l.entity_type}
                    {l.entity_id ? ` #${l.entity_id}` : ""}
                  </td>
                  <td style={{ whiteSpace: "normal", maxWidth: 340 }}>{l.details ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>
            Showing {filtered.length === 0 ? 0 : (pageNo - 1) * PAGE + 1}-{Math.min(pageNo * PAGE, filtered.length)} of{" "}
            {filtered.length}
          </span>
          <div>
            <button disabled={pageNo === 1} onClick={() => setPageNo(pageNo - 1)}>
              ‹
            </button>
            <button className="active">{pageNo}</button>
            <button disabled={pageNo >= pages} onClick={() => setPageNo(pageNo + 1)}>
              ›
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
