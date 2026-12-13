import { useState } from "react"
import { apiGet, apiSend } from "../api"
import type { CustomerDetail, Serial } from "../types"
import { Field, Footer, messageOf, Shell } from "./Modal"

const MOBILE_RE = /^[6-9]\d{9}$/
const PIN_RE = /^\d{6}$/
const EMAIL_RE = /^\S+@\S+\.\S+$/
const digits = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max)

type Form = {
  full_name: string
  mobile: string
  alt_mobile: string
  email: string
  address: string
  city: string
  state: string
  pincode: string
}

function validate(f: Form, checkMobile: boolean) {
  if (f.full_name.trim().length < 2) return "Enter the customer's full name"
  if (checkMobile && !MOBILE_RE.test(f.mobile)) return "Mobile must be 10 digits and start with 6, 7, 8 or 9"
  if (f.alt_mobile && !MOBILE_RE.test(f.alt_mobile)) return "Alternate mobile must be 10 digits and start with 6, 7, 8 or 9"
  if (f.email && !EMAIL_RE.test(f.email)) return "Enter a valid email address"
  if (!f.address.trim()) return "Enter the address"
  if (!f.city.trim() || !f.state.trim()) return "Enter the city and state"
  if (!PIN_RE.test(f.pincode)) return "Pincode must be 6 digits"
  return ""
}

function CustomerForm({
  form,
  setForm,
  mobileLocked,
}: {
  form: Form
  setForm: (f: Form) => void
  mobileLocked: boolean
}) {
  const set = (key: keyof Form, value: string) => setForm({ ...form, [key]: value })
  return (
    <div className="form-grid">
      <Field label="Full name">
        <input value={form.full_name} maxLength={100} onChange={(e) => set("full_name", e.target.value)} />
      </Field>
      <Field label="Mobile number">
        <input
          value={form.mobile}
          inputMode="numeric"
          disabled={mobileLocked}
          onChange={(e) => set("mobile", digits(e.target.value, 10))}
        />
      </Field>
      <Field label="Alternate mobile (optional)">
        <input
          value={form.alt_mobile}
          inputMode="numeric"
          onChange={(e) => set("alt_mobile", digits(e.target.value, 10))}
        />
      </Field>
      <Field label="Email (optional)">
        <input value={form.email} onChange={(e) => set("email", e.target.value)} />
      </Field>
      <Field label="Address" wide>
        <input value={form.address} maxLength={255} onChange={(e) => set("address", e.target.value)} />
      </Field>
      <Field label="City">
        <input value={form.city} maxLength={80} onChange={(e) => set("city", e.target.value)} />
      </Field>
      <Field label="State">
        <input value={form.state} maxLength={80} onChange={(e) => set("state", e.target.value)} />
      </Field>
      <Field label="Pincode">
        <input
          value={form.pincode}
          inputMode="numeric"
          onChange={(e) => set("pincode", digits(e.target.value, 6))}
        />
      </Field>
    </div>
  )
}

const EMPTY: Form = {
  full_name: "",
  mobile: "",
  alt_mobile: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
}

export function AddCustomerModal({
  close,
  created,
}: {
  close: () => void
  created: (id: number) => void
}) {
  const [form, setForm] = useState<Form>(EMPTY)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit() {
    const problem = validate(form, true)
    if (problem) {
      setError(problem)
      return
    }
    setBusy(true)
    setError("")
    try {
      const body: Record<string, string> = {
        full_name: form.full_name.trim(),
        mobile: form.mobile,
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode,
      }
      if (form.alt_mobile) body.alt_mobile = form.alt_mobile
      if (form.email) body.email = form.email.trim()
      const res = await apiSend<{ id: number }>("POST", "/customers", body)
      created(res.id)
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <Shell title="Add customer" close={close} wide>
      <CustomerForm form={form} setForm={setForm} mobileLocked={false} />
      {error && <div className="form-error">{error}</div>}
      <Footer close={close} label="Save customer" busy={busy} onClick={submit} />
    </Shell>
  )
}

export function EditCustomerModal({
  customer,
  close,
  done,
}: {
  customer: CustomerDetail
  close: () => void
  done: (message: string) => void
}) {
  const [form, setForm] = useState<Form>({
    full_name: customer.full_name,
    mobile: customer.mobile,
    alt_mobile: customer.alt_mobile ?? "",
    email: customer.email ?? "",
    address: customer.address,
    city: customer.city,
    state: customer.state,
    pincode: customer.pincode,
  })
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit() {
    const problem = validate(form, false)
    if (problem) {
      setError(problem)
      return
    }
    setBusy(true)
    setError("")
    try {
      const body: Record<string, string> = {
        full_name: form.full_name.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode,
      }
      if (form.alt_mobile) body.alt_mobile = form.alt_mobile
      if (form.email) body.email = form.email.trim()
      await apiSend("PUT", `/customers/${customer.id}`, body)
      done("Customer details updated")
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <Shell title="Edit customer" close={close} wide>
      <CustomerForm form={form} setForm={setForm} mobileLocked />
      {error && <div className="form-error">{error}</div>}
      <Footer close={close} label="Save changes" busy={busy} onClick={submit} />
    </Shell>
  )
}


export function RegisterProductModal({
  customer,
  close,
  done,
}: {
  customer: CustomerDetail
  close: () => void
  done: (message: string) => void
}) {
  const [serialNo, setSerialNo] = useState("")
  const [found, setFound] = useState<Serial | null>(null)
  const [purchaseDate, setPurchaseDate] = useState("")
  const [linked, setLinked] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const today = new Date().toISOString().slice(0, 10)

  const takenByOther = !!found && found.customer_id !== null && found.customer_id !== customer.id
  const needLink = !!found && found.customer_id !== customer.id && !linked
  const needPurchase = !!found && !found.purchase_date

  async function lookup() {
    if (!serialNo.trim()) return
    setBusy(true)
    setError("")
    setFound(null)
    setLinked(false)
    try {
      setFound(await apiGet<Serial>(`/serials/${encodeURIComponent(serialNo.trim())}`))
    } catch (e) {
      setError(messageOf(e))
    }
    setBusy(false)
  }

  async function submit() {
    if (!found) return
    if (needPurchase && !purchaseDate) {
      setError("Enter the purchase date")
      return
    }
    setBusy(true)
    setError("")
    try {
      if (needLink) {
        await apiSend("PUT", `/serials/${encodeURIComponent(found.serial_number)}/customer`, {
          customer_id: customer.id,
        })
        setLinked(true)
      }
      if (needPurchase) {
        await apiSend("PUT", `/serials/${encodeURIComponent(found.serial_number)}/purchase`, {
          purchase_date: purchaseDate,
        })
      }
      done("Product registered for this customer")
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <Shell title="Add product" close={close}>
      <Field label="Serial number">
        <input
          value={serialNo}
          onChange={(e) => {
            setSerialNo(e.target.value)
            setFound(null)
          }}
          onKeyDown={(e) => e.key === "Enter" && lookup()}
          placeholder="Enter the serial number printed on the product"
        />
      </Field>
      {!found && (
        <button className="secondary" onClick={lookup} disabled={busy || !serialNo.trim()}>
          {busy ? "Looking up..." : "Look up serial number"}
        </button>
      )}
      {found && (
        <>
          <div className="assignment-note">
            <strong>{found.product.name}</strong> · {found.product.model_number} ·{" "}
            {found.product.category}
            <br />
            Serial {found.serial_number} ·{" "}
            {takenByOther
              ? "already registered to another customer"
              : found.purchase_date
                ? `purchased on ${found.purchase_date}`
                : "purchase date not recorded yet"}
          </div>
          {!takenByOther && needPurchase && (
            <Field label="Purchase date">
              <input
                type="date"
                max={today}
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
              />
            </Field>
          )}
        </>
      )}
      {error && <div className="form-error">{error}</div>}
      <Footer
        close={close}
        label="Add product"
        busy={busy}
        disabled={!found || takenByOther}
        onClick={submit}
      />
    </Shell>
  )
}