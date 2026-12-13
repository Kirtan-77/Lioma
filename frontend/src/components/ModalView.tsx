import type { ReactNode } from "react"
import type { Modal } from "../types"
import { Avatar, Badge, Icon } from "./ui"

export default function ModalView({
  type,
  close,
  next,
  setStatus,
  toast,
}: {
  type: Modal
  close: () => void
  next: (m: Modal) => void
  setStatus: (s: string) => void
  toast: (s: string) => void
}) {
  if (!type) return null
  if (type === "otp")
    return (
      <ModalShell title="OTP verification" close={close}>
        <div className="otp-icon">
          <Icon name="shield" size={28} />
        </div>
        <div className="center-copy">
          <h3>Verify customer identity</h3>
          <p>
            Enter the 6-digit OTP sent to the customer’s registered mobile
            number ending in <strong>3210</strong>.
          </p>
        </div>
        <div className="otp-boxes">
          {["1", "2", "3", "4", "5", "6"].map((n, i) => (
            <input key={i} defaultValue={n} maxLength={1} />
          ))}
        </div>
        <div className="otp-hint">
          Prototype OTP: <strong>123456</strong>
        </div>
        <button
          className="primary full"
          onClick={() => {
            setStatus("REJECTED")
            close()
            toast("OTP verified. Complaint rejected successfully.")
          }}
        >
          Verify OTP
        </button>
        <button className="link full-link">Resend OTP in 00:28</button>
      </ModalShell>
    )
  if (type === "reject")
    return (
      <ModalShell title="Reject complaint" close={close}>
        <div className="warning">
          <Icon name="shield" />
          <div>
            <strong>Customer verification required</strong>
            <p>
              An OTP will be sent to the customer's registered mobile before
              this complaint can be rejected.
            </p>
          </div>
        </div>
        <Field label="Reason for rejection">
          <select defaultValue="">
            <option value="" disabled>
              Select a reason
            </option>
            <option>Physical damage not covered</option>
            <option>Invalid warranty claim</option>
          </select>
        </Field>
        <Field label="Additional comments">
          <textarea
            placeholder="Add details for the customer and audit record..."
            rows={3}
          />
        </Field>
        <ModalActions
          close={close}
          label="Send OTP"
          action={() => next("otp")}
        />
      </ModalShell>
    )
  if (type === "status")
    return (
      <ModalShell title="Update complaint status" close={close}>
        <Field label="Current status">
          <div>
            <Badge tone="orange">IN PROGRESS</Badge>
          </div>
        </Field>
        <Field label="New status">
          <select>
            <option>Completed</option>
            <option>In Progress</option>
            <option>Closed</option>
            <option>Assigned</option>
          </select>
        </Field>
        <Field label="Comment">
          <textarea placeholder="Add an update note..." rows={4} />
        </Field>
        <ModalActions
          close={close}
          label="Update status"
          action={() => {
            setStatus("COMPLETED")
            close()
            toast("Complaint status updated successfully")
          }}
        />
      </ModalShell>
    )
  if (type === "assign")
    return (
      <ModalShell title="Assign technician" close={close}>
        <div className="assignment-note">
          Mumbai Central Service Centre · 8 technicians available
        </div>
        <Field label="Search technician">
          <div className="search-input">
            <Icon name="search" />
            <input placeholder="Search by technician name" />
          </div>
        </Field>
        {[
          ["AP", "Amit Patil", "8 assigned · 94% completion"],
          ["NK", "Nitin Kulkarni", "5 assigned · 91% completion"],
          ["SM", "Suresh More", "10 assigned · 89% completion"],
        ].map((x, i) => (
          <label
            className={`tech-option ${i === 0 ? "selected" : ""}`}
            key={x[1]}
          >
            <input type="radio" name="tech" defaultChecked={i === 0} />
            <Avatar text={x[0]} small />
            <div>
              <strong>{x[1]}</strong>
              <small>{x[2]}</small>
            </div>
            <Badge tone={i === 2 ? "amber" : "green"}>
              {i === 2 ? "BUSY" : "AVAILABLE"}
            </Badge>
          </label>
        ))}
        <ModalActions
          close={close}
          label="Assign technician"
          action={() => {
            close()
            toast("Complaint assigned to Amit Patil")
          }}
        />
      </ModalShell>
    )
  if (type === "visit")
    return (
      <ModalShell title="Add service visit" close={close} wide>
        <div className="form-grid">
          <Field label="Visit date">
            <input type="date" defaultValue="2026-09-24" />
          </Field>
          <Field label="Technician">
            <select>
              <option>Amit Patil</option>
            </select>
          </Field>
          <Field label="Diagnosis" wide>
            <textarea rows={2} placeholder="Enter technician diagnosis..." />
          </Field>
          <Field label="Work performed" wide>
            <textarea rows={2} placeholder="Describe work completed..." />
          </Field>
          <Field label="Parts used">
            <select>
              <option>No parts used</option>
              <option>Compressor Relay CR-08</option>
            </select>
          </Field>
          <Field label="Customer remarks">
            <input placeholder="Optional remarks" />
          </Field>
        </div>
        <ModalActions
          close={close}
          label="Save visit"
          action={() => {
            close()
            toast("Service visit added to timeline")
          }}
        />
      </ModalShell>
    )
  if (type === "addCustomer")
    return (
      <ModalShell title="Register new customer" close={close} wide>
        <FormSection title="Customer information">
          <div className="form-grid">
            <Field label="Full name">
              <input placeholder="Enter customer name" />
            </Field>
            <Field label="Mobile number">
              <input placeholder="+91 00000 00000" />
            </Field>
            <Field label="Email address">
              <input placeholder="name@email.com" />
            </Field>
            <Field label="City">
              <input placeholder="Enter city" />
            </Field>
            <Field label="Address" wide>
              <input placeholder="Street address" />
            </Field>
          </div>
        </FormSection>
        <FormSection title="Product information">
          <div className="form-grid">
            <Field label="Product">
              <select>
                <option>Select product</option>
                <option>Lioma AirCool Pro 24</option>
              </select>
            </Field>
            <Field label="Serial number">
              <input placeholder="Enter serial number" />
            </Field>
            <Field label="Purchase date">
              <input type="date" />
            </Field>
            <Field label="Dealer">
              <select>
                <option>Select dealer</option>
              </select>
            </Field>
          </div>
        </FormSection>
        <ModalActions
          close={close}
          label="Save customer"
          action={() => {
            close()
            toast("Customer registered successfully")
          }}
        />
      </ModalShell>
    )
  return (
    <ModalShell title="Create complaint" close={close} wide>
      <div className="customer-chip">
        <Avatar text="RS" small />
        <div>
          <small>Customer</small>
          <strong>Rahul Sharma · +91 98765 43210</strong>
        </div>
        <button className="link">Change</button>
      </div>
      <FormSection title="Product & issue">
        <div className="form-grid">
          <Field label="Product">
            <select>
              <option>Lioma AirCool Pro 24</option>
            </select>
          </Field>
          <Field label="Serial number">
            <input value="LAC-24-09218" readOnly />
          </Field>
          <Field label="Warranty status">
            <div>
              <Badge tone="green">ACTIVE UNTIL 11 JUN 2028</Badge>
            </div>
          </Field>
          <Field label="Priority">
            <select>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </Field>
          <Field label="Complaint description" wide>
            <textarea
              defaultValue="Cooling performance is low and there is an unusual sound from the indoor unit."
              rows={3}
            />
          </Field>
        </div>
      </FormSection>
      <FormSection title="Assignment">
        <div className="form-grid">
          <Field label="Service centre">
            <select>
              <option>Mumbai Central</option>
            </select>
          </Field>
          <Field label="Technician">
            <select>
              <option>Amit Patil</option>
              <option>Assign later</option>
            </select>
          </Field>
        </div>
      </FormSection>
      <ModalActions
        close={close}
        label="Create complaint"
        action={() => {
          close()
          toast("Complaint registered successfully · LIO-CMP-2026-00125")
        }}
      />
    </ModalShell>
  )
}

function ModalShell({
  title,
  close,
  wide = false,
  children,
}: {
  title: string
  close: () => void
  wide?: boolean
  children: ReactNode
}) {
  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <div
        className={`modal ${wide ? "wide" : ""}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}
function ModalActions({
  close,
  label,
  action,
}: {
  close: () => void
  label: string
  action: () => void
}) {
  return (
    <div className="modal-actions">
      <button className="secondary" onClick={close}>
        Cancel
      </button>
      <button className="primary" onClick={action}>
        {label}
      </button>
    </div>
  )
}
function Field({
  label,
  children,
  wide = false,
}: {
  label: string
  children: ReactNode
  wide?: boolean
}) {
  return (
    <label className={`field ${wide ? "wide" : ""}`}>
      <span>{label}</span>
      {children}
    </label>
  )
}
function FormSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div className="form-section">
      <h3>{title}</h3>
      {children}
    </div>
  )
}
