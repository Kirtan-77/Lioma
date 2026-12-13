import { useEffect, useState } from "react"
import { apiGet, getName, getRole } from "../api"
import ComplaintActions from "../components/ComplaintActions"
import { Avatar, Badge, Icon, Info } from "../components/ui"
import type { Complaint, ComplaintHistoryItem, Page } from "../types"

const PENDING = ["New", "Assigned", "In Progress"]
const SLA_HOURS = 72
const STATUS_TONES: Record<string, string> = {
  New: "purple",
  Assigned: "blue",
  "In Progress": "orange",
  Completed: "green",
  Closed: "gray",
  Rejected: "rose",
}
const WARRANTY_TONES: Record<string, string> = {
  "In warranty": "green",
  Expired: "rose",
  "Not activated": "gray",
}
const EVENTS: Record<string, { title: string; tone: string; icon: string }> = {
  New: { title: "Complaint created", tone: "green", icon: "plus" },
  Assigned: { title: "Technician assigned", tone: "blue", icon: "check" },
  "In Progress": { title: "Technician started work", tone: "orange", icon: "tech" },
  Completed: { title: "Work completed", tone: "green", icon: "check" },
  Closed: { title: "Complaint closed", tone: "gray", icon: "check" },
  Rejected: { title: "Complaint rejected", tone: "rose", icon: "shield" },
}

type CentreRow = { id: number; name: string; code: string }
type TechRow = { technician_id: number; full_name: string }

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

function formatDate(date: string | null) {
  if (!date) return "—"
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function duration(hours: number) {
  if (hours < 1) return "less than 1h"
  if (hours < 48) return `${Math.floor(hours)}h`
  const days = Math.floor(hours / 24)
  return `${days}d ${Math.floor(hours - days * 24)}h`
}

function hoursSince(iso: string) {
  return (Date.now() - new Date(iso).getTime()) / 3600000
}

function initials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?"
  )
}

function warrantyText(c: Complaint) {
  const s = c.serial
  if (s.warranty_status === "In warranty") return `Active until ${formatDate(s.warranty_end)}`
  if (s.warranty_status === "Expired") return `Expired on ${formatDate(s.warranty_end)}`
  return "Not activated"
}


export default function ComplaintDetail({
  go,
  complaintId,
}: {
  go: (p: Page) => void
  complaintId: number | null
}) {
  const role = getRole()
  const [complaint, setComplaint] = useState<Complaint | null>(null)
  const [history, setHistory] = useState<ComplaintHistoryItem[]>([])
  const [centreNames, setCentreNames] = useState<Record<number, string>>({})
  const [techNames, setTechNames] = useState<Record<number, string>>({})
  const [meId, setMeId] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
    const [notice, setNotice] = useState("")

  useEffect(() => {
    if (complaintId === null) return
    let cancelled = false
    async function load() {
      setError("")
      const [c, h, centres, techs, me] = await Promise.allSettled([
        apiGet<Complaint>(`/complaints/${complaintId}`),
        apiGet<ComplaintHistoryItem[]>(`/complaints/${complaintId}/history`),
        apiGet<CentreRow[]>("/service-centres"),
        role === "Technician"
          ? Promise.resolve([] as TechRow[])
          : apiGet<TechRow[]>("/dashboard/technicians"),
        apiGet<{ id: number }>("/me"),
      ])
      if (cancelled) return
      if (c.status === "rejected") {
        setError(c.reason instanceof Error ? c.reason.message : "Something went wrong")
        return
      }
      setComplaint(c.value)
      setHistory(
        h.status === "fulfilled" && Array.isArray(h.value)
          ? [...h.value].sort((a, b) => b.created_at.localeCompare(a.created_at))
          : [],
      )
      if (centres.status === "fulfilled" && Array.isArray(centres.value)) {
        setCentreNames(Object.fromEntries(centres.value.map((x) => [x.id, x.name])))
      }
      if (techs.status === "fulfilled" && Array.isArray(techs.value)) {
        setTechNames(Object.fromEntries(techs.value.map((x) => [x.technician_id, x.full_name])))
      }
      if (me.status === "fulfilled") setMeId(me.value.id)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [complaintId, role, reloadKey])

  const actor = (id: number) =>
    id === meId ? "You" : (techNames[id] ?? "Staff member")

  if (complaintId === null || error) {
    return (
      <div className="page">
        <div className="empty-state">
          {complaintId === null ? "No complaint selected." : error}
          <br />
          <button className="secondary" onClick={() => go("complaints")}>
            Back to complaints
          </button>
        </div>
      </div>
    )
  }
  if (!complaint || complaint.id !== complaintId) {
    return (
      <div className="page">
        <div className="empty-state">Loading complaint...</div>
      </div>
    )
  }

  const c = complaint
  const pending = PENDING.includes(c.status)
  const age = hoursSince(c.created_at)
  const techName =
    c.technician_id === null
      ? null
      : (techNames[c.technician_id] ?? (role === "Technician" ? getName() : `Technician #${c.technician_id}`))
  const rejection = history.find((h) => h.to_status === "Rejected")
  const left = SLA_HOURS - age

  
  return (
    <div className="page">
      <div className="breadcrumbs">
        <button onClick={() => go("complaints")}>Complaints</button>
        <span>/</span>
        {c.complaint_number}
      </div>
      <div className="complaint-head">
        <div>
          <div className="title-inline">
            <h1>Complaint #{c.complaint_number}</h1>
            <Badge tone={STATUS_TONES[c.status] ?? "gray"}>{c.status.toUpperCase()}</Badge>
          </div>
          <p>
            Created {formatDateTime(c.created_at)} · {duration(age)} ago
          </p>
        </div>
                <div className="actions">
          <button className="secondary" onClick={() => setReloadKey((k) => k + 1)}>
            Refresh
          </button>
          <ComplaintActions
            complaint={c}
            onDone={(message) => {
              setNotice(message)
              setReloadKey((k) => k + 1)
              window.setTimeout(() => setNotice(""), 6000)
            }}
          />
        </div>
        
      </div>
      <div className="complaint-grid">
        <div>
          <section className="panel complaint-summary">
            <div className="panel-head">
              <h3>Complaint details</h3>
              <Badge tone={WARRANTY_TONES[c.warranty_status] ?? "gray"}>
                {c.warranty_status.toUpperCase()}
              </Badge>
            </div>
            <Info label="Visit date" value={formatDate(c.visit_date)} />
            <Info label="Purchase date" value={formatDate(c.serial.purchase_date)} />
            <div className="description">
              <span>Complaint description</span>
              <p>{c.issue_description}</p>
            </div>
            {c.service_notes && (
              <div className="description">
                <span>Service notes</span>
                <p>{c.service_notes}</p>
              </div>
            )}
            {c.customer_remarks && (
              <div className="description">
                <span>Customer remarks</span>
                <p>{c.customer_remarks}</p>
              </div>
            )}
          </section>
          <section className="panel timeline-panel">
            <div className="panel-head">
              <div>
                <h3>Service timeline</h3>
                <p>Complete activity history, latest first</p>
              </div>
            </div>
            <div className="timeline">
              {history.length === 0 && <p className="empty-state">No activity recorded yet.</p>}
              {history.map((h) => {
                const reopened = h.to_status === "New" && h.from_status !== null
                const ev = reopened
                  ? { title: "Complaint reopened", tone: "purple", icon: "plus" }
                  : (EVENTS[h.to_status] ?? { title: h.to_status, tone: "gray", icon: "check" })
                return (
                  <div className="timeline-item" key={h.id}>
                    <span className={`timeline-dot ${ev.tone}`}>
                      <Icon name={ev.icon} />
                    </span>
                    <div>
                      <strong>{ev.title}</strong>
                      <p>{h.note ?? `Status changed from ${h.from_status ?? "—"} to ${h.to_status}.`}</p>
                      <small>
                        {formatDateTime(h.created_at)} · by {actor(h.changed_by)}
                      </small>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
        <div>
          <section className="panel side-info">
            <div className="panel-head">
              <h3>Customer</h3>
            </div>
            <div className="person big">
              <Avatar text={initials(c.customer.full_name)} />
              <div>
                <strong>{c.customer.full_name}</strong>
                <small>{c.customer.mobile}</small>
              </div>
            </div>
            <Info label="Mobile" value={`+91 ${c.customer.mobile}`} />
            {c.customer.alt_mobile && (
              <Info label="Alternate mobile" value={`+91 ${c.customer.alt_mobile}`} />
            )}
            <Info label="Location" value={`${c.customer.city}, ${c.customer.state}`} />
            <Info label="Address" value={`${c.customer.address} - ${c.customer.pincode}`} />
          </section>
          <section className="panel side-info">
            <div className="panel-head">
              <h3>Product & warranty</h3>
            </div>
            <div className="person big">
              <span className="product-mini">
                <Icon name="box" />
              </span>
              <div>
                <strong>{c.serial.product.name}</strong>
                <small>
                  {c.serial.product.model_number} · {c.serial.product.category}
                </small>
              </div>
            </div>
            <Info label="Serial number" value={c.serial.serial_number} />
            <Info label="Warranty" value={warrantyText(c)} />
          </section>
          <section className="panel side-info">
            <div className="panel-head">
              <h3>Assignment</h3>
            </div>
            <Info
              label="Service centre"
              value={centreNames[c.service_centre_id] ?? `Centre #${c.service_centre_id}`}
            />
            {techName ? (
              <div className="person compact">
                <Avatar text={initials(techName)} small />
                <div>
                  <small>Technician</small>
                  <strong>{techName}</strong>
                </div>
              </div>
            ) : (
              <Info label="Technician" value="Not assigned yet" />
            )}
            {pending && (
              <div className={`sla ${left > 0 ? "ok" : "late"}`}>
                <span>
                  <Icon name="clock" /> SLA ({SLA_HOURS / 24} days)
                </span>
                <strong>{left > 0 ? `${duration(left)} remaining` : `Overdue by ${duration(-left)}`}</strong>
              </div>
            )}
          </section>
          {c.status === "Rejected" && (
            <section className="panel rejected side-info">
              <div className="panel-head">
                <h3>Rejection information</h3>
                <Badge tone="green">OTP VERIFIED</Badge>
              </div>
              <Info label="Reason" value={rejection?.note ?? "Not recorded"} />
              {rejection && (
                <Info
                  label="Rejected by"
                  value={`${actor(rejection.changed_by)} · ${formatDateTime(rejection.created_at)}`}
                />
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  )
}