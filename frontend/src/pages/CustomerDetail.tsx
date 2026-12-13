import { useEffect, useState } from "react"
import { apiGet, getRole } from "../api"
import { EditCustomerModal, RegisterProductModal } from "../components/CustomerModals"
import { initials } from "../components/Modal"
import { Avatar, Badge, Icon, Info } from "../components/ui"
import type { Complaint, CustomerDetail as CustomerDetailT, Page } from "../types"

const PENDING = ["New", "Assigned", "In Progress"]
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

function formatDate(date: string | null) {
  if (!date) return "—"
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export default function CustomerDetail({
  go,
  customerId,
  openComplaint,
}: {
  go: (p: Page) => void
  customerId: number | null
  openComplaint: (id: number) => void
}) {
  const canEdit = getRole() !== "Technician"
  const [customer, setCustomer] = useState<CustomerDetailT | null>(null)
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState("")
  const [modal, setModal] = useState<"edit" | "product" | null>(null)

  useEffect(() => {
    if (customerId === null) return
    let cancelled = false
    async function load() {
      setError("")
      const [c, list] = await Promise.allSettled([
        apiGet<CustomerDetailT>(`/customers/${customerId}`),
        apiGet<Complaint[]>("/complaints"),
      ])
      if (cancelled) return
      if (c.status === "rejected") {
        setError(c.reason instanceof Error ? c.reason.message : "Something went wrong")
        return
      }
      setCustomer(c.value)
      setComplaints(
        list.status === "fulfilled" && Array.isArray(list.value)
          ? list.value
              .filter((x) => x.customer.id === customerId)
              .sort((a, b) => b.created_at.localeCompare(a.created_at))
          : [],
      )
    }
    load()
    return () => {
      cancelled = true
    }
  }, [customerId, reloadKey])

  const finished = (message: string) => {
    setModal(null)
    setNotice(message)
    setReloadKey((k) => k + 1)
    window.setTimeout(() => setNotice(""), 6000)
  }

  if (customerId === null || error) {
    return (
      <div className="page">
        <div className="empty-state">
          {customerId === null ? "No customer selected." : error}
          <br />
          <button className="secondary" onClick={() => go("customers")}>
            Back to customers
          </button>
        </div>
      </div>
    )
  }
  if (!customer || customer.id !== customerId) {
    return (
      <div className="page">
        <div className="empty-state">Loading customer...</div>
      </div>
    )
  }

  const c = customer
  const open = complaints.filter((x) => PENDING.includes(x.status)).length

  
  return (
    <div className="page">
      <div className="breadcrumbs">
        <button onClick={() => go("customers")}>Customers</button>
        <span>/</span>
        {c.full_name}
      </div>
      <div className="profile-head">
        <div className="profile-person">
          <Avatar text={initials(c.full_name)} />
          <div>
            <div className="title-inline">
              <h1>{c.full_name}</h1>
            </div>
            <p>
              Customer #{c.id} · +91 {c.mobile}
            </p>
          </div>
        </div>
        <div className="actions">
          <button className="secondary" onClick={() => setReloadKey((k) => k + 1)}>
            Refresh
          </button>
          {canEdit && (
            <button className="secondary" onClick={() => setModal("edit")}>
              Edit profile
            </button>
          )}
        </div>
      </div>
      {notice && <div className="notice-bar">{notice}</div>}
      <div className="detail-grid">
        <div>
          <section className="panel info-panel">
            <div className="panel-head">
              <h3>Customer information</h3>
            </div>
            <div className="info-grid">
              <Info label="Mobile number" value={`+91 ${c.mobile}`} />
              <Info label="Alternate mobile" value={c.alt_mobile ? `+91 ${c.alt_mobile}` : "—"} />
              <Info label="Email address" value={c.email ?? "—"} />
              <Info label="City & state" value={`${c.city}, ${c.state}`} />
              <Info label="Pincode" value={c.pincode} />
              <Info label="Address" value={c.address} wide />
            </div>
          </section>
          <section className="panel product-card">
            <div className="panel-head">
              <div>
                <h3>Registered products</h3>
                <p>
                  {c.serials.length} {c.serials.length === 1 ? "product" : "products"} linked to
                  this customer
                </p>
              </div>
              {canEdit && (
                <button className="link" onClick={() => setModal("product")}>
                  + Add product
                </button>
              )}
            </div>
            {c.serials.length === 0 && (
              <div className="empty-state">No products registered for this customer yet.</div>
            )}
            {c.serials.map((s) => (
              <div className="product-row" key={s.id}>
                <div className="product-art">
                  <Icon name="box" size={28} />
                </div>
                <div className="product-main">
                  <span className="title-inline">
                    <strong>{s.product.name}</strong>
                    <Badge tone={WARRANTY_TONES[s.warranty_status] ?? "gray"}>
                      {s.warranty_status.toUpperCase()}
                    </Badge>
                  </span>
                  <p>
                    {s.product.model_number} · {s.product.category}
                  </p>
                  <div className="serials">
                    <span>
                      Serial number<strong>{s.serial_number}</strong>
                    </span>
                    <span>
                      Purchase date<strong>{formatDate(s.purchase_date)}</strong>
                    </span>
                    <span>
                      Warranty until<strong>{formatDate(s.warranty_end)}</strong>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </section>
          <section className="panel">
            <div className="panel-head">
              <div>
                <h3>Complaints</h3>
                <p>
                  {complaints.length} in total · {open} open
                </p>
              </div>
            </div>
            {complaints.length === 0 && (
              <div className="empty-state">No complaints for this customer.</div>
            )}
            <div className="simple-list">
              {complaints.slice(0, 8).map((x) => (
                <button key={x.id} onClick={() => openComplaint(x.id)}>
                  <div>
                    <strong>{x.complaint_number}</strong>
                    <p>{x.issue_description.slice(0, 60)}</p>
                  </div>
                  <Badge tone={STATUS_TONES[x.status] ?? "gray"}>{x.status.toUpperCase()}</Badge>
                  <span>
                    {new Date(x.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <Icon name="arrow" />
                </button>
              ))}
            </div>
          </section>
        </div>
        <div>
          <section className="panel side-info">
            <div className="panel-head">
              <h3>Summary</h3>
            </div>
            <Info label="Products" value={String(c.serials.length)} />
            <Info label="Total complaints" value={String(complaints.length)} />
            <Info label="Open complaints" value={String(open)} />
          </section>
        </div>
      </div>
      {modal === "edit" && (
        <EditCustomerModal customer={c} close={() => setModal(null)} done={finished} />
      )}
      {modal === "product" && (
        <RegisterProductModal customer={c} close={() => setModal(null)} done={finished} />
      )}
    </div>
  )
}