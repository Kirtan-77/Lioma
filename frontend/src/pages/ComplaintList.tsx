import { useEffect, useMemo, useState } from "react"
import { apiGet, getName, getRole } from "../api"
import { Badge, Icon, PageHeading } from "../components/ui"
import type { Complaint, Modal, Page } from "../types"


const ADMIN_ROLES = ["Super Admin", "System Admin"]
const PAGE_SIZE = 10
const SLA_DAYS = 3
const PENDING = ["New", "Assigned", "In Progress"]
const STATUSES = ["New", "Assigned", "In Progress", "Completed", "Closed", "Rejected"]
const TONES: Record<string, string> = {
  New: "purple",
  Assigned: "blue",
  "In Progress": "orange",
  Completed: "green",
  Closed: "gray",
  Rejected: "rose",
}
const STRIP = ["All", "New", "Assigned", "In Progress", "Completed", "Overdue"]

type CentreRow = { id: number; name: string; code: string }
type TechRow = { technician_id: number; full_name: string }

function ageInDays(iso: string) {
  return (Date.now() - new Date(iso).getTime()) / 86400000
}

function isOverdue(c: Complaint) {
  return PENDING.includes(c.status) && ageInDays(c.created_at) > SLA_DAYS
}

function ageText(c: Complaint) {
  if (!PENDING.includes(c.status)) return "—"
  const days = ageInDays(c.created_at)
  return days < 1 ? `${Math.max(1, Math.floor(days * 24))}h` : `${Math.floor(days)}d`
}

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
}

export default function ComplaintList({
  modal,
  openComplaint,
}: {
  go: (p: Page) => void
  modal: (m: Modal) => void
  openComplaint: (id: number) => void
}) {
  const role = getRole()
  const isAdmin = ADMIN_ROLES.includes(role)
  const [all, setAll] = useState<Complaint[] | null>(null)
  const [centreNames, setCentreNames] = useState<Record<number, string>>({})
  const [techNames, setTechNames] = useState<Record<number, string>>({})
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [centreFilter, setCentreFilter] = useState("")
  const [warrantyFilter, setWarrantyFilter] = useState("")
  const [pageNo, setPageNo] = useState(1)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setError("")
      const [c, centres, techs] = await Promise.allSettled([
        apiGet<Complaint[]>("/complaints"),
        apiGet<CentreRow[]>("/service-centres"),
        role === "Technician"
          ? Promise.resolve([] as TechRow[])
          : apiGet<TechRow[]>("/dashboard/technicians"),
      ])
      if (cancelled) return
      if (c.status === "rejected") {
        setError(c.reason instanceof Error ? c.reason.message : "Something went wrong")
        return
      }
      if (!Array.isArray(c.value)) {
        setError("Unexpected response from /complaints")
        return
      }
      setAll([...c.value].sort((a, b) => b.created_at.localeCompare(a.created_at)))
      if (centres.status === "fulfilled" && Array.isArray(centres.value)) {
        setCentreNames(Object.fromEntries(centres.value.map((x) => [x.id, x.name])))
      }
      if (techs.status === "fulfilled" && Array.isArray(techs.value)) {
        setTechNames(Object.fromEntries(techs.value.map((x) => [x.technician_id, x.full_name])))
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [role, reloadKey])

  const centreLabel = (id: number) => centreNames[id] ?? `Centre #${id}`
  const techLabel = (id: number | null) => {
    if (id === null) return "Unassigned"
    if (techNames[id]) return techNames[id]
    return role === "Technician" ? getName() : `Technician #${id}`
  }

  const counts = useMemo(() => {
    const list = all ?? []
    const out: Record<string, number> = { All: list.length, Overdue: list.filter(isOverdue).length }
    STATUSES.forEach((s) => (out[s] = list.filter((c) => c.status === s).length))
    return out
  }, [all])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (all ?? []).filter((c) => {
      if (statusFilter === "Overdue") {
        if (!isOverdue(c)) return false
      } else if (statusFilter !== "All" && c.status !== statusFilter) return false
      if (centreFilter && String(c.service_centre_id) !== centreFilter) return false
      if (warrantyFilter && c.warranty_status !== warrantyFilter) return false
      if (!q) return true
      return [c.complaint_number, c.customer.full_name, c.customer.mobile, c.serial.serial_number].some(
        (v) => v.toLowerCase().includes(q),
      )
    })
  }, [all, search, statusFilter, centreFilter, warrantyFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(pageNo, totalPages)
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const hasFilters = !!(search || statusFilter !== "All" || centreFilter || warrantyFilter)

  function clearFilters() {
    setSearch("")
    setStatusFilter("All")
    setCentreFilter("")
    setWarrantyFilter("")
    setPageNo(1)
  }
  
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
  if (!all) {
    return (
      <div className="page">
        <div className="empty-state">Loading complaints...</div>
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeading
        title="Complaints"
        subtitle="Track and manage customer service requests"
        action={
          role !== "Technician" ? (
            <button className="primary" onClick={() => modal("createComplaint")}>
              <Icon name="plus" /> New complaint
            </button>
          ) : undefined
        }
      />
      <div className="stat-strip">
        {STRIP.map((label) => (
          <button
            className={statusFilter === label ? "active" : ""}
            key={label}
            onClick={() => {
              setStatusFilter(label)
              setPageNo(1)
            }}
          >
            <span>{label === "All" ? "All complaints" : label}</span>
            <strong>{counts[label] ?? 0}</strong>
          </button>
        ))}
      </div>
      <section className="panel data-panel">
        <div className="filters">
          <div className="search-input">
            <Icon name="search" />
            <input
              placeholder="Search complaint, customer, mobile or serial..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPageNo(1)
              }}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPageNo(1)
            }}
          >
            <option value="All">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
            <option value="Overdue">Overdue</option>
          </select>
          {isAdmin && (
            <select
              value={centreFilter}
              onChange={(e) => {
                setCentreFilter(e.target.value)
                setPageNo(1)
              }}
            >
              <option value="">All service centres</option>
              {Object.entries(centreNames).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
          <select
            value={warrantyFilter}
            onChange={(e) => {
              setWarrantyFilter(e.target.value)
              setPageNo(1)
            }}
          >
            <option value="">All warranty</option>
            <option>In warranty</option>
            <option>Expired</option>
            <option>Not activated</option>
          </select>
          {hasFilters && (
            <button className="clear-link" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Complaint</th>
                <th>Customer</th>
                <th>Product / Serial no.</th>
                <th>Service centre</th>
                <th>Technician</th>
                <th>Status</th>
                <th>Created</th>
                <th>Ageing</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={9}>
                    {all.length === 0
                      ? "No complaints yet. Use New complaint to register the first one."
                      : "No complaints match your filters."}
                  </td>
                </tr>
              )}
              {rows.map((c) => (
                <tr key={c.id} onClick={() => openComplaint(c.id)}>
                  <td>
                    <strong className="blue-text">{c.complaint_number}</strong>
                    <small>
                      {c.issue_description.length > 38
                        ? `${c.issue_description.slice(0, 38)}...`
                        : c.issue_description}
                    </small>
                  </td>
                  <td>
                    {c.customer.full_name}
                    <small>{c.customer.mobile}</small>
                  </td>
                  <td>
                    <strong>{c.serial.product.name}</strong>
                    <small>{c.serial.serial_number}</small>
                  </td>
                  <td>{centreLabel(c.service_centre_id)}</td>
                  <td>{techLabel(c.technician_id)}</td>
                  <td>
                    <Badge tone={TONES[c.status] ?? "gray"}>{c.status.toUpperCase()}</Badge>
                    {isOverdue(c) && <small className="negative">Overdue</small>}
                  </td>
                  <td>{shortDate(c.created_at)}</td>
                  <td>{ageText(c)}</td>
                  <td>
                    <Icon name="arrow" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>
            {filtered.length === 0
              ? "No results"
              : `Showing ${(current - 1) * PAGE_SIZE + 1}–${Math.min(
                  current * PAGE_SIZE,
                  filtered.length,
                )} of ${filtered.length}`}
          </span>
          <div>
            <button disabled={current === 1} onClick={() => setPageNo(current - 1)}>
              ‹
            </button>
            <span className="gap">
              Page {current} of {totalPages}
            </span>
            <button disabled={current === totalPages} onClick={() => setPageNo(current + 1)}>
              ›
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}