import { useEffect, useState, type FormEvent } from "react"
import { apiGet, apiSend, getRole } from "../api"
import type { Complaint, Customer, CustomerDetail } from "../types"
import { AddCustomerModal } from "./CustomerModals"
import { Field, Footer, initials, messageOf, Shell } from "./Modal"
import { Avatar } from "./ui"

type CentreOption = { id: number; name: string; code: string; is_active: boolean }

export default function NewComplaintModal({
  close,
  created,
}: {
  close: () => void
  created: (id: number, number: string) => void
}) {
  const isCentreAdmin = getRole() === "Service Centre Admin"
  const [mobile, setMobile] = useState("")
  const [finding, setFinding] = useState(false)
  const [customer, setCustomer] = useState<CustomerDetail | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [serialNo, setSerialNo] = useState("")
  const [issue, setIssue] = useState("")
  const [centres, setCentres] = useState<CentreOption[]>([])
  const [centreId, setCentreId] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (isCentreAdmin) return
    apiGet<CentreOption[]>("/service-centres")
      .then((list) => setCentres(list.filter((c) => c.is_active)))
      .catch((e) => setError(messageOf(e)))
  }, [isCentreAdmin])

  async function openCustomer(id: number) {
    const detail = await apiGet<CustomerDetail>(`/customers/${id}`)
    setCustomer(detail)
    setNotFound(false)
    setSerialNo(detail.serials.length === 1 ? detail.serials[0].serial_number : "")
  }

  async function find(e: FormEvent) {
    e.preventDefault()
    if (!/^[6-9]\d{9}$/.test(mobile)) return setError("Enter the customer's 10 digit mobile number")
    setFinding(true)
    setError("")
    setCustomer(null)
    setNotFound(false)
    try {
      const data = await apiGet<Customer[] | Customer | null>(`/customers/search?mobile=${mobile}`)
      const first = Array.isArray(data) ? data[0] : data
      if (first) await openCustomer(first.id)
      else setNotFound(true)
    } catch (err) {
      const message = messageOf(err)
      if (/not found|no customer/i.test(message)) setNotFound(true)
      else setError(message)
    }
    setFinding(false)
  }

  async function save() {
    if (!customer) return setError("Find the customer first")
    if (!serialNo) return setError("Choose the product serial number")
    if (issue.trim().length < 5) return setError("Describe the issue in at least 5 characters")
    if (!isCentreAdmin && !centreId) return setError("Choose the service centre")
    setBusy(true)
    setError("")
    try {
      const c = await apiSend<Complaint>("POST", "/complaints", {
        customer_id: customer.id,
        serial_number: serialNo,
        issue_description: issue.trim(),
        service_centre_id: isCentreAdmin ? null : Number(centreId),
      })
      created(c.id, c.complaint_number)
    } catch (err) {
      setError(messageOf(err))
      setBusy(false)
    }
  }

  return (
    <>
      <Shell title="New complaint" close={close} wide>
        <form className="filters wrap" onSubmit={find} style={{ border: 0, padding: "0 0 14px" }}>
          <div className="search-input">
            <input
              placeholder="Customer mobile number"
              inputMode="numeric"
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                setCustomer(null)
                setNotFound(false)
              }}
            />
          </div>
          <button className="secondary" type="submit" disabled={finding || mobile.length !== 10}>
            {finding ? "Finding..." : "Find customer"}
          </button>
        </form>

        {notFound && (
          <div className="assignment-note">
            No customer with this number.{" "}
            <button className="link" onClick={() => setShowAdd(true)}>
              Add as new customer
            </button>
          </div>
        )}

        {customer && (
          <>
            <div className="customer-chip">
              <Avatar text={initials(customer.full_name)} small />
              <div>
                <small>
                  {customer.mobile} · {customer.city}
                </small>
                <strong>{customer.full_name}</strong>
              </div>
            </div>
            {customer.serials.length === 0 ? (
              <div className="assignment-note">
                This customer has no registered product. Open the customer from the Customers page and register the
                product first.
              </div>
            ) : (
              <div className="form-grid">
                <Field label="Product serial number">
                  <select value={serialNo} onChange={(e) => setSerialNo(e.target.value)}>
                    <option value="">Choose a product</option>
                    {customer.serials.map((s) => (
                      <option key={s.id} value={s.serial_number}>
                        {s.serial_number} · {s.product.name} · {s.warranty_status}
                      </option>
                    ))}
                  </select>
                </Field>
                {!isCentreAdmin && (
                  <Field label="Service centre">
                    <select value={centreId} onChange={(e) => setCentreId(e.target.value)}>
                      <option value="">Choose a centre</option>
                      {centres.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.code})
                        </option>
                      ))}
                    </select>
                  </Field>
                )}
                <Field label="Issue description" wide>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    placeholder="What is the problem the customer is facing?"
                    value={issue}
                    onChange={(e) => setIssue(e.target.value)}
                  />
                </Field>
              </div>
            )}
          </>
        )}

        {error && <div className="form-error">{error}</div>}
        <Footer
          close={close}
          label="Create complaint"
          busy={busy}
          disabled={!customer || customer.serials.length === 0}
          onClick={save}
        />
      </Shell>
      {showAdd && (
        <AddCustomerModal
          close={() => setShowAdd(false)}
          created={async (id) => {
            setShowAdd(false)
            try {
              await openCustomer(id)
            } catch (err) {
              setError(messageOf(err))
            }
          }}
        />
      )}
    </>
  )
}
