import { useEffect, useState } from "react"
import { apiGet, getRole } from "../api"
import { initials, messageOf } from "../components/Modal"
import { Avatar, Icon, PageHeading } from "../components/ui"
import type { Page } from "../types"

type Tech = {
  technician_id: number
  full_name: string
  service_centre_id: number | null
  open_count: number
  completed_count: number
  avg_turnaround_hours: number | null
}
type CentreName = { id: number; name: string }

const ADMIN_ROLES = ["Super Admin", "System Admin"]

function turnaround(hours: number | null) {
  if (hours === null) return "-"
  return hours < 48 ? `${hours} h` : `${(hours / 24).toFixed(1)} days`
}

export default function TechniciansPage({ go }: { go: (p: Page) => void }) {
  const role = getRole()
  const isAdmin = ADMIN_ROLES.includes(role)
  const [techs, setTechs] = useState<Tech[]>([])
  const [centreNames, setCentreNames] = useState<Record<number, string>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  async function load() {
    try {
      setTechs(await apiGet<Tech[]>("/dashboard/technicians"))
      if (isAdmin) {
        const centres = await apiGet<CentreName[]>("/service-centres")
        setCentreNames(Object.fromEntries(centres.map((c) => [c.id, c.name])))
      }
      setError("")
    } catch (e) {
      setError(messageOf(e))
    }
    setLoading(false)
  }

  useEffect(() => {
    if (role === "Technician") setLoading(false)
    else load()
  }, [])

  if (role === "Technician") {
    return (
      <div className="page">
        <div className="empty-state">This page is for admins and service centre admins.</div>
      </div>
    )
  }
  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">Loading technicians...</div>
      </div>
    )
  }
  if (error) {
    return (
      <div className="page">
        <div className="empty-state">
          {error}
          <br />
          <button
            className="secondary"
            onClick={() => {
              setLoading(true)
              load()
            }}
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  const maxOpen = Math.max(1, ...techs.map((t) => t.open_count))

  return (
    <div className="page">
      <PageHeading
        title="Technicians"
        subtitle="Workload and performance of active technicians"
        action={
          isAdmin ? (
            <button className="primary" onClick={() => go("users")}>
              <Icon name="plus" /> Add technician
            </button>
          ) : undefined
        }
      />
      <section className="panel data-panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Technician</th>
                {isAdmin && <th>Service centre</th>}
                <th>Open jobs</th>
                <th>Workload</th>
                <th>Completed</th>
                <th>Avg. turnaround</th>
              </tr>
            </thead>
            <tbody>
              {techs.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5}>
                    <div className="empty-state">
                      No active technicians yet.
                      {isAdmin && (
                        <>
                          <br />
                          <button className="secondary" onClick={() => go("users")}>
                            Add a technician from Users
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )}
              {techs.map((t) => (
                <tr key={t.technician_id} style={{ cursor: "default" }}>
                  <td>
                    <div className="person">
                      <Avatar text={initials(t.full_name)} small />
                      <strong>{t.full_name}</strong>
                    </div>
                  </td>
                  {isAdmin && (
                    <td>{t.service_centre_id ? (centreNames[t.service_centre_id] ?? "-") : "-"}</td>
                  )}
                  <td>{t.open_count}</td>
                  <td>
                    <div className="mini-progress">
                      <i style={{ width: `${(t.open_count / maxOpen) * 100}%` }} />
                    </div>
                  </td>
                  <td>{t.completed_count}</td>
                  <td>{turnaround(t.avg_turnaround_hours)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>Showing {techs.length} technicians</span>
        </div>
      </section>
    </div>
  )
}
