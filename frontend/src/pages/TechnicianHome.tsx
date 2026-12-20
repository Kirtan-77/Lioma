import { useEffect, useState } from "react"
import { apiGet, getName } from "../api"
import { messageOf } from "../components/Modal"
import { Badge } from "../components/ui"
import type { Complaint } from "../types"

const TONES: Record<string, string> = {
  Assigned: "blue",
  "In Progress": "orange",
  Completed: "green",
  Closed: "gray",
}

function ageText(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  if (days <= 0) return "Today"
  return days === 1 ? "1 day old" : `${days} days old`
}

function JobCard({ c, open }: { c: Complaint; open: (id: number) => void }) {
  return (
    <button className="job-card" onClick={() => open(c.id)}>
      <div className="job-top">
        <strong>{c.complaint_number}</strong>
        <Badge tone={TONES[c.status] ?? "gray"}>{c.status.toUpperCase()}</Badge>
      </div>
      <div className="job-customer">
        {c.customer.full_name} · {c.customer.city}
      </div>
      <div className="job-product">
        {c.serial.product.name} · {c.serial.serial_number}
      </div>
      <p>{c.issue_description}</p>
      <div className="job-foot">
        <span>{ageText(c.created_at)}</span>
        <span>{c.status === "Assigned" ? "Tap to start work" : "Tap to open"}</span>
      </div>
    </button>
  )
}

export default function TechnicianHome({ openComplaint }: { openComplaint: (id: number) => void }) {
  const [jobs, setJobs] = useState<Complaint[] | null>(null)
  const [error, setError] = useState("")

  async function load() {
    try {
      setJobs(await apiGet<Complaint[]>("/complaints"))
      setError("")
    } catch (e) {
      setError(messageOf(e))
    }
  }

  useEffect(() => {
    load()
  }, [])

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
  if (!jobs) {
    return (
      <div className="page">
        <div className="empty-state">Loading your jobs...</div>
      </div>
    )
  }

  const todo = jobs.filter((c) => c.status === "Assigned" || c.status === "In Progress")
  const done = jobs.filter((c) => c.status === "Completed" || c.status === "Closed").slice(0, 5)

  return (
    <div className="page">
      <div className="page-title">
        <div>
          <h1>My jobs</h1>
          <p>Hello {getName() || "there"}. Jobs assigned to you.</p>
        </div>
        <button className="secondary" onClick={load}>
          Refresh
        </button>
      </div>
      <div className="job-stats">
        <div>
          <strong>{jobs.filter((c) => c.status === "Assigned").length}</strong>
          <span>To start</span>
        </div>
        <div>
          <strong>{jobs.filter((c) => c.status === "In Progress").length}</strong>
          <span>In progress</span>
        </div>
        <div>
          <strong>{jobs.filter((c) => c.status === "Completed" || c.status === "Closed").length}</strong>
          <span>Done</span>
        </div>
      </div>
      <h3 className="job-heading">To do</h3>
      {todo.length === 0 ? (
        <div className="panel">
          <div className="empty-state">No pending jobs. New jobs appear here once your admin assigns them.</div>
        </div>
      ) : (
        <div className="job-list">
          {todo.map((c) => (
            <JobCard key={c.id} c={c} open={openComplaint} />
          ))}
        </div>
      )}
      {done.length > 0 && (
        <>
          <h3 className="job-heading">Recently completed</h3>
          <div className="job-list">
            {done.map((c) => (
              <JobCard key={c.id} c={c} open={openComplaint} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
