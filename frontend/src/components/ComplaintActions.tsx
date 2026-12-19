import { useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { apiGet, apiSend, getRole } from "../api"
import { Avatar, Icon } from "./ui"
import type { Complaint } from "../types"

const MANAGERS = ["Super Admin", "System Admin", "Service Centre Admin"]

type ModalName = "assign" | "status" | "visit" | "reject" | "reopen" | null
type TechStat = {
  technician_id: number
  full_name: string
  service_centre_id: number | null
  open_count: number
  completed_count: number
}
type ModalProps = {
  complaint: Complaint
  close: () => void
  done: (message: string) => void
}

function nextStatuses(status: string, isManager: boolean) {
  if (status === "Assigned") return ["In Progress"]
  if (status === "In Progress") return ["Completed"]
  if (status === "Completed" && isManager) return ["Closed", "In Progress"]
  return []
}

function messageOf(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong"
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

function Shell({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  return createPortal(
    <div className="modal-backdrop" onMouseDown={close}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

function Footer({
  close,
  label,
  busy,
  disabled = false,
  danger = false,
  onClick,
}: {
  close: () => void
  label: string
  busy: boolean
  disabled?: boolean
  danger?: boolean
  onClick: () => void
}) {
  return (
    <div className="modal-actions">
      <button className="secondary" onClick={close} disabled={busy}>
        Cancel
      </button>
      <button
        className={danger ? "danger-outline" : "primary"}
        onClick={onClick}
        disabled={busy || disabled}
      >
        {busy ? "Please wait..." : label}
      </button>
    </div>
  )
}


function AssignModal({ complaint, close, done }: ModalProps) {
  const [techs, setTechs] = useState<TechStat[] | null>(null)
  const [pick, setPick] = useState<number | null>(complaint.technician_id)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    apiGet<TechStat[]>("/dashboard/technicians")
      .then((rows) => {
        if (!cancelled) {
          setTechs(rows.filter((t) => t.service_centre_id === complaint.service_centre_id))
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setTechs([])
          setError(messageOf(e))
        }
      })
    return () => {
      cancelled = true
    }
  }, [complaint.service_centre_id])

  async function submit() {
    if (pick === null) return
    setBusy(true)
    setError("")
    try {
      await apiSend("PUT", `/complaints/${complaint.id}/assign`, { technician_id: pick })
      const name = techs?.find((t) => t.technician_id === pick)?.full_name ?? "technician"
      done(`Complaint assigned to ${name}`)
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <Shell title="Assign technician" close={close}>
      <div className="assignment-note">Only technicians of this complaint's service centre are listed.</div>
      {techs === null && <div className="info-text">Loading technicians...</div>}
      {techs !== null && techs.length === 0 && !error && (
        <div className="info-text">No technicians found for this service centre.</div>
      )}
      {(techs ?? []).map((t) => (
        <label
          className={`tech-option ${pick === t.technician_id ? "selected" : ""}`}
          key={t.technician_id}
        >
          <input
            type="radio"
            name="tech"
            checked={pick === t.technician_id}
            onChange={() => setPick(t.technician_id)}
          />
          <Avatar text={initials(t.full_name)} small />
          <div>
            <strong>{t.full_name}</strong>
            <small>
              {t.open_count} open · {t.completed_count} completed
            </small>
          </div>
        </label>
      ))}
      {error && <div className="form-error">{error}</div>}
      <Footer
        close={close}
        label="Assign technician"
        busy={busy}
        disabled={pick === null || pick === complaint.technician_id}
        onClick={submit}
      />
    </Shell>
  )
}

function ProgressModal({
  complaint,
  close,
  done,
  mode,
}: ModalProps & { mode: "status" | "visit" }) {
  const isManager = MANAGERS.includes(getRole())
  const options = nextStatuses(complaint.status, isManager)
  const [status, setStatus] = useState(options[0] ?? "")
  const [note, setNote] = useState("")
  const [serviceNotes, setServiceNotes] = useState(complaint.service_notes ?? "")
  const [visitDate, setVisitDate] = useState(complaint.visit_date ?? "")
  const [remarks, setRemarks] = useState(complaint.customer_remarks ?? "")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const showService = mode === "visit" || status === "Completed"

  async function submit() {
    const body: Record<string, string> = {}
    if (mode === "status") body.status = status
    if (note.trim()) body.note = note.trim()
    if (showService) {
      if (serviceNotes.trim()) body.service_notes = serviceNotes.trim()
      if (visitDate) body.visit_date = visitDate
      if (remarks.trim()) body.customer_remarks = remarks.trim()
    }
    if (Object.keys(body).length === 0) {
      setError("Fill in at least one field")
      return
    }
    setBusy(true)
    setError("")
    try {
      await apiSend("PUT", `/complaints/${complaint.id}/progress`, body)
      done(mode === "status" ? `Status updated to ${status}` : "Service visit saved")
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <Shell title={mode === "status" ? "Update complaint status" : "Add service visit"} close={close}>
      {mode === "status" && (
        <>
          <label className="field">
            <span>Current status</span>
            <input value={complaint.status} disabled />
          </label>
          <label className="field">
            <span>New status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
        </>
      )}
      {showService && (
        <>
          <label className="field">
            <span>Visit date</span>
            <input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} />
          </label>
          <label className="field">
            <span>Service notes (work done)</span>
            <textarea
              rows={3}
              maxLength={2000}
              value={serviceNotes}
              onChange={(e) => setServiceNotes(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Customer remarks</span>
            <textarea
              rows={2}
              maxLength={1000}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </label>
        </>
      )}
      <label className="field">
        <span>Note for the timeline (optional)</span>
        <textarea rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      {error && <div className="form-error">{error}</div>}
      <Footer
        close={close}
        label={mode === "status" ? "Update status" : "Save visit"}
        busy={busy}
        onClick={submit}
      />
    </Shell>
  )
}


function RejectModal({ complaint, close, done }: ModalProps) {
  const [step, setStep] = useState<"reason" | "otp">("reason")
  const [reason, setReason] = useState("")
  const [otp, setOtp] = useState("")
  const [info, setInfo] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const lastFour = complaint.customer.mobile.slice(-4)
  const [demoOtp, setDemoOtp] = useState("")

  async function requestOtp(resend: boolean) {
    if (reason.trim().length < 10) {
      setError("Please write the reason in at least 10 characters")
      return
    }
    setBusy(true)
    setError("")
    setInfo("")
    try {
      const res = await apiSend<{ demo_otp?: string }>("POST", `/complaints/${complaint.id}/reject/request-otp`)
setDemoOtp(res.demo_otp ?? "")
      setStep("otp")
      if (resend) setInfo("A new OTP has been sent")
    } catch (e) {
      setError(messageOf(e))
    }
    setBusy(false)
  }

  async function verify() {
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the 6-digit OTP")
      return
    }
    setBusy(true)
    setError("")
    try {
      await apiSend("POST", `/complaints/${complaint.id}/reject`, {
        otp,
        reason: reason.trim(),
      })
      done("Complaint rejected after OTP verification")
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  if (step === "reason") {
    return (
      <Shell title="Reject complaint" close={close}>
        <div className="warning">
          <Icon name="shield" />
          <div>
            <strong>Customer verification required</strong>
            <p>
              An OTP will be sent to the customer's mobile number ending in {lastFour}. The
              complaint is rejected only after the customer shares the OTP.
            </p>
          </div>
        </div>
        <label className="field">
          <span>Reason for rejection (at least 10 characters)</span>
          <textarea
            rows={4}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this complaint is being rejected..."
          />
        </label>
        {error && <div className="form-error">{error}</div>}
        <Footer
          close={close}
          label="Send OTP"
          busy={busy}
          danger
          onClick={() => requestOtp(false)}
        />
      </Shell>
    )
  }

  return (
    <Shell title="OTP verification" close={close}>
      <div className="otp-icon">
        <Icon name="shield" size={28} />
      </div>
      <div className="center-copy">
        <h3>Verify customer identity</h3>
        <p>
          Enter the 6-digit OTP sent to the customer's mobile number ending in{" "}
          <strong>{lastFour}</strong>. It is valid for 10 minutes.
        </p>
      </div>
      <label className="field">
        <input
          className="otp-input"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={otp}
          autoFocus
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          placeholder="000000"
        />
      </label>
      <div className="otp-hint">
  {demoOtp ? <>Demo mode: your OTP is <strong>{demoOtp}</strong></> : "The OTP has been sent to the customer's mobile."}
</div>
      {info && <div className="info-text">{info}</div>}
      {error && <div className="form-error">{error}</div>}
      <Footer close={close} label="Verify and reject" busy={busy} danger onClick={verify} />
      <button className="link full-link" disabled={busy} onClick={() => requestOtp(true)}>
        Resend OTP
      </button>
    </Shell>
  )
}

function ReopenModal({ complaint, close, done }: ModalProps) {
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit() {
    if (note.trim().length < 5) {
      setError("Please write a note of at least 5 characters")
      return
    }
    setBusy(true)
    setError("")
    try {
      await apiSend("POST", `/complaints/${complaint.id}/reopen`, { note: note.trim() })
      done("Complaint reopened. It is back in the New status")
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <Shell title="Reopen complaint" close={close}>
      <label className="field">
        <span>Why is it being reopened? (at least 5 characters)</span>
        <textarea rows={4} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      {error && <div className="form-error">{error}</div>}
      <Footer close={close} label="Reopen complaint" busy={busy} onClick={submit} />
    </Shell>
  )
}


export default function ComplaintActions({
  complaint,
  onDone,
}: {
  complaint: Complaint
  onDone: (message: string) => void
}) {
  const role = getRole()
  const isManager = MANAGERS.includes(role)
  const [open, setOpen] = useState<ModalName>(null)
  const s = complaint.status
  const options = nextStatuses(s, isManager)
  const canAssign = isManager && (s === "New" || s === "Assigned")
  const canVisit = (isManager || role === "Technician") && (s === "In Progress" || s === "Completed")
  const canReject = s === "Assigned" || s === "In Progress"
  const canReopen = isManager && (s === "Rejected" || s === "Closed")
  const close = () => setOpen(null)
  const done = (message: string) => {
    setOpen(null)
    onDone(message)
  }
  const props = { complaint, close, done }

  return (
    <>
      {canAssign && (
        <button className="secondary" onClick={() => setOpen("assign")}>
          {s === "Assigned" ? "Change technician" : "Assign technician"}
        </button>
      )}
      {canVisit && (
        <button className="secondary" onClick={() => setOpen("visit")}>
          Add service visit
        </button>
      )}
      {canReject && (
        <button className="danger-outline" onClick={() => setOpen("reject")}>
          Reject
        </button>
      )}
      {canReopen && (
        <button className="secondary" onClick={() => setOpen("reopen")}>
          Reopen
        </button>
      )}
      {options.length > 0 && (
        <button className="primary" onClick={() => setOpen("status")}>
          {s === "Assigned" ? "Start work" : "Update status"}
        </button>
      )}
      {open === "assign" && <AssignModal {...props} />}
      {open === "status" && <ProgressModal {...props} mode="status" />}
      {open === "visit" && <ProgressModal {...props} mode="visit" />}
      {open === "reject" && <RejectModal {...props} />}
      {open === "reopen" && <ReopenModal {...props} />}
    </>
  )
}