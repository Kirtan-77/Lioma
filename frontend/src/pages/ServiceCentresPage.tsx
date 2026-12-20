import { useEffect, useMemo, useState } from "react"
import { apiGet, apiSend, getRole } from "../api"
import { Field, Footer, messageOf, Shell } from "../components/Modal"
import { Badge, Icon, PageHeading } from "../components/ui"
import type { CentreStats } from "../types"

type Centre = {
  id: number
  name: string
  code: string
  city: string
  state: string
  address: string | null
  pincode: string | null
  phone: string | null
  is_active: boolean
}

const PIN_RE = /^\d{6}$/
const PHONE_RE = /^[0-9+\-\s]{7,15}$/
const ADMIN_ROLES = ["Super Admin", "System Admin"]

type Form = {
  name: string
  code: string
  city: string
  state: string
  address: string
  pincode: string
  phone: string
}

function check(f: Form, isNew: boolean) {
  if (f.name.trim().length < 3) return "Enter the centre name"
  if (isNew && !/^[A-Z0-9]{3,10}$/.test(f.code)) return "Code must be 3 to 10 letters or digits, for example MUM01"
  if (!f.city.trim() || !f.state.trim()) return "Enter the city and state"
  if (f.pincode && !PIN_RE.test(f.pincode)) return "Pincode must be 6 digits"
  if (f.phone && !PHONE_RE.test(f.phone)) return "Enter a valid phone number"
  return ""
}

function CentreModal({
  centre,
  close,
  done,
}: {
  centre: Centre | null
  close: () => void
  done: (message: string) => void
}) {
  const isNew = centre === null
  const [form, setForm] = useState<Form>({
    name: centre?.name ?? "",
    code: centre?.code ?? "",
    city: centre?.city ?? "",
    state: centre?.state ?? "",
    address: centre?.address ?? "",
    pincode: centre?.pincode ?? "",
    phone: centre?.phone ?? "",
  })
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const set = (key: keyof Form, value: string) => setForm({ ...form, [key]: value })

  async function send(body: Record<string, unknown>, message: string) {
    setBusy(true)
    setError("")
    try {
      if (isNew) await apiSend("POST", "/service-centres", body)
      else await apiSend("PUT", `/service-centres/${centre!.id}`, body)
      done(message)
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  function save() {
    const problem = check(form, isNew)
    if (problem) return setError(problem)
    if (isNew) {
      send(
        {
          name: form.name.trim(),
          code: form.code,
          city: form.city.trim(),
          state: form.state.trim(),
          address: form.address.trim() || null,
          pincode: form.pincode || null,
          phone: form.phone.trim() || null,
        },
        "Service centre created",
      )
      return
    }
    const body: Record<string, unknown> = {}
    if (form.name.trim() !== centre!.name) body.name = form.name.trim()
    if (form.city.trim() !== centre!.city) body.city = form.city.trim()
    if (form.state.trim() !== centre!.state) body.state = form.state.trim()
    if (form.address.trim() !== (centre!.address ?? "")) body.address = form.address.trim() || null
    if (form.pincode !== (centre!.pincode ?? "")) body.pincode = form.pincode || null
    if (form.phone.trim() !== (centre!.phone ?? "")) body.phone = form.phone.trim() || null
    if (Object.keys(body).length === 0) return setError("Nothing to save: no changes made")
    send(body, "Service centre updated")
  }

  return (
    <Shell title={isNew ? "Add service centre" : "Edit service centre"} close={close} wide>
      <div className="form-grid">
        <Field label="Centre name">
          <input value={form.name} maxLength={100} onChange={(e) => set("name", e.target.value)} />
        </Field>
        <Field label="Centre code">
          <input
            value={form.code}
            disabled={!isNew}
            placeholder="MUM01"
            onChange={(e) => set("code", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))}
          />
        </Field>
        <Field label="City">
          <input value={form.city} maxLength={80} onChange={(e) => set("city", e.target.value)} />
        </Field>
        <Field label="State">
          <input value={form.state} maxLength={80} onChange={(e) => set("state", e.target.value)} />
        </Field>
        <Field label="Address (optional)" wide>
          <input value={form.address} maxLength={255} onChange={(e) => set("address", e.target.value)} />
        </Field>
        <Field label="Pincode (optional)">
          <input
            value={form.pincode}
            inputMode="numeric"
            onChange={(e) => set("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
          />
        </Field>
        <Field label="Phone (optional)">
          <input value={form.phone} maxLength={15} onChange={(e) => set("phone", e.target.value)} />
        </Field>
      </div>
      {error && <div className="form-error">{error}</div>}
      {isNew ? (
        <Footer close={close} label="Create centre" busy={busy} onClick={save} />
      ) : (
        <div className="modal-actions">
          <button
            className={centre!.is_active ? "danger-outline" : "secondary"}
            disabled={busy}
            onClick={() =>
              send(
                { is_active: !centre!.is_active },
                centre!.is_active ? "Service centre deactivated" : "Service centre activated",
              )
            }
          >
            {centre!.is_active ? "Deactivate" : "Activate"}
          </button>
          <button className="secondary" onClick={close} disabled={busy}>
            Cancel
          </button>
          <button className="primary" onClick={save} disabled={busy}>
            {busy ? "Please wait..." : "Save changes"}
          </button>
        </div>
      )}
    </Shell>
  )
}

export default function ServiceCentresPage({ toast }: { toast: (message: string) => void }) {
  const canManage = ADMIN_ROLES.includes(getRole())
  const [centres, setCentres] = useState<Centre[]>([])
  const [stats, setStats] = useState<Record<number, CentreStats>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [modal, setModal] = useState<"add" | Centre | null>(null)

  async function load() {
    try {
      const [c, s] = await Promise.all([
        apiGet<Centre[]>("/service-centres"),
        apiGet<CentreStats[]>("/dashboard/centres"),
      ])
      setCentres(c)
      setStats(Object.fromEntries(s.map((x) => [x.centre_id, x])))
      setError("")
    } catch (e) {
      setError(messageOf(e))
    }
    setLoading(false)
  }

  useEffect(() => {
    if (canManage) load()
    else setLoading(false)
  }, [canManage])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return centres.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q),
    )
  }, [centres, search])

  function saved(message: string) {
    setModal(null)
    toast(message)
    load()
  }

  if (!canManage) {
    return (
      <div className="page">
        <div className="empty-state">Only Super Admin and System Admin can manage service centres.</div>
      </div>
    )
  }
  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">Loading service centres...</div>
      </div>
    )
  }
  if (error && centres.length === 0) {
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

  return (
    <div className="page">
      <PageHeading
        title="Service centres"
        subtitle="Authorized service locations that handle complaints"
        action={
          <button className="primary" onClick={() => setModal("add")}>
            <Icon name="plus" /> Add centre
          </button>
        }
      />
      <section className="panel data-panel">
        <div className="filters wrap">
          <div className="search-input">
            <Icon name="search" />
            <input
              placeholder="Search name, code or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Centre</th>
                <th>Location</th>
                <th>Phone</th>
                <th>Pending</th>
                <th>Total</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      {centres.length === 0
                        ? "No service centres yet. Add the first one."
                        : "No centres match your search."}
                    </div>
                  </td>
                </tr>
              )}
              {filtered.map((c) => (
                <tr key={c.id} style={{ cursor: "default" }}>
                  <td>
                    <strong>{c.name}</strong>
                    <small>{c.code}</small>
                  </td>
                  <td>
                    {c.city}, {c.state}
                  </td>
                  <td>{c.phone ?? "-"}</td>
                  <td>{stats[c.id]?.pending ?? 0}</td>
                  <td>{stats[c.id]?.total ?? 0}</td>
                  <td>
                    <Badge tone={c.is_active ? "green" : "gray"}>{c.is_active ? "ACTIVE" : "INACTIVE"}</Badge>
                  </td>
                  <td>
                    <button className="link" onClick={() => setModal(c)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>
            Showing {filtered.length} of {centres.length} centres
          </span>
        </div>
      </section>
      {modal && (
        <CentreModal
          centre={modal === "add" ? null : modal}
          close={() => setModal(null)}
          done={saved}
        />
      )}
    </div>
  )
}
