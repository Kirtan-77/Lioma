import { useEffect, useState, type FormEvent } from "react"
import { apiGet, apiSend, getRole } from "../api"
import { Field, Footer, messageOf, Shell } from "../components/Modal"
import { Badge, Icon, Info, PageHeading } from "../components/ui"
import type { Product, Serial } from "../types"

const ADMIN_ROLES = ["Super Admin", "System Admin"]
const LOOKUP_ROLES = [...ADMIN_ROLES, "Service Centre Admin", "Technician"]
const WARRANTY_TONES: Record<string, string> = {
  "In warranty": "green",
  Expired: "rose",
  "Not activated": "gray",
}

function formatDate(iso: string | null) {
  if (!iso) return "-"
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

function AddProductModal({ close, done }: { close: () => void; done: (m: string) => void }) {
  const [name, setName] = useState("")
  const [model, setModel] = useState("")
  const [category, setCategory] = useState("")
  const [months, setMonths] = useState("12")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function save() {
    if (name.trim().length < 2) return setError("Enter the product name")
    if (model.trim().length < 2) return setError("Enter the model number")
    if (!category.trim()) return setError("Enter the category")
    const m = Number(months)
    if (!Number.isInteger(m) || m < 0 || m > 120) return setError("Warranty must be between 0 and 120 months")
    setBusy(true)
    setError("")
    try {
      await apiSend("POST", "/products", {
        name: name.trim(),
        model_number: model.trim(),
        category: category.trim(),
        warranty_months: m,
      })
      done("Product added")
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <Shell title="Add product" close={close} wide>
      <div className="form-grid">
        <Field label="Product name">
          <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Model number">
          <input value={model} maxLength={50} onChange={(e) => setModel(e.target.value)} />
        </Field>
        <Field label="Category">
          <input value={category} maxLength={50} onChange={(e) => setCategory(e.target.value)} />
        </Field>
        <Field label="Warranty (months)">
          <input value={months} inputMode="numeric" onChange={(e) => setMonths(e.target.value.replace(/\D/g, "").slice(0, 3))} />
        </Field>
      </div>
      {error && <div className="form-error">{error}</div>}
      <Footer close={close} label="Add product" busy={busy} onClick={save} />
    </Shell>
  )
}

function AddSerialModal({
  products,
  close,
  done,
}: {
  products: Product[]
  close: () => void
  done: (m: string) => void
}) {
  const [productId, setProductId] = useState("")
  const [serial, setSerial] = useState("")
  const [purchase, setPurchase] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function save() {
    if (!productId) return setError("Choose a product")
    if (serial.trim().length < 5) return setError("Serial number must be at least 5 characters")
    setBusy(true)
    setError("")
    try {
      await apiSend("POST", "/serials", {
        serial_number: serial.trim().toUpperCase(),
        product_id: Number(productId),
        purchase_date: purchase || null,
      })
      done(`Serial ${serial.trim().toUpperCase()} registered`)
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <Shell title="Register serial number" close={close} wide>
      <div className="form-grid">
        <Field label="Product">
          <select value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">Choose a product</option>
            {products
              .filter((p) => p.is_active)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.model_number})
                </option>
              ))}
          </select>
        </Field>
        <Field label="Serial number">
          <input value={serial} maxLength={50} onChange={(e) => setSerial(e.target.value.toUpperCase())} />
        </Field>
        <Field label="Purchase date (optional)">
          <input type="date" value={purchase} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setPurchase(e.target.value)} />
        </Field>
      </div>
      <div className="assignment-note">
        If you add the purchase date now, the warranty starts from that date. You can also set it later.
      </div>
      {error && <div className="form-error">{error}</div>}
      <Footer close={close} label="Register serial" busy={busy} onClick={save} />
    </Shell>
  )
}

export default function ProductsPage({
  openCustomer,
  toast,
}: {
  openCustomer: (id: number) => void
  toast: (message: string) => void
}) {
  const role = getRole()
  const isAdmin = ADMIN_ROLES.includes(role)
  const canLookup = LOOKUP_ROLES.includes(role)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [serialText, setSerialText] = useState("")
  const [found, setFound] = useState<Serial | null>(null)
  const [lookupError, setLookupError] = useState("")
  const [looking, setLooking] = useState(false)
  const [purchaseDate, setPurchaseDate] = useState("")
  const [savingDate, setSavingDate] = useState(false)
  const [modal, setModal] = useState<"product" | "serial" | null>(null)

  async function load() {
    try {
      setProducts(await apiGet<Product[]>("/products"))
      setError("")
    } catch (e) {
      setError(messageOf(e))
    }
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function lookup(e: FormEvent) {
    e.preventDefault()
    const sn = serialText.trim().toUpperCase()
    if (!sn) return
    setLooking(true)
    setLookupError("")
    setFound(null)
    try {
      setFound(await apiGet<Serial>(`/serials/${encodeURIComponent(sn)}`))
      setPurchaseDate("")
    } catch (err) {
      setLookupError(messageOf(err))
    }
    setLooking(false)
  }

  async function savePurchase() {
    if (!found || !purchaseDate) return
    setSavingDate(true)
    setLookupError("")
    try {
      const updated = await apiSend<Serial>("PUT", `/serials/${encodeURIComponent(found.serial_number)}/purchase`, {
        purchase_date: purchaseDate,
      })
      setFound(updated)
      setPurchaseDate("")
      toast("Purchase date saved. Warranty updated.")
    } catch (err) {
      setLookupError(messageOf(err))
    }
    setSavingDate(false)
  }

  function saved(message: string) {
    setModal(null)
    toast(message)
    load()
  }

  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">Loading products...</div>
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

  return (
    <div className="page">
      <PageHeading
        title="Products & warranty"
        subtitle="Product catalogue and serial number warranty check"
        action={
          isAdmin ? (
            <div className="actions">
              <button className="secondary" onClick={() => setModal("serial")}>
                Register serial
              </button>
              <button className="primary" onClick={() => setModal("product")}>
                <Icon name="plus" /> Add product
              </button>
            </div>
          ) : undefined
        }
      />
      {canLookup && (
        <section className="panel data-panel" style={{ marginBottom: 15 }}>
          <div className="panel-head">
            <div>
              <h3>Check warranty</h3>
              <p>Enter a serial number to see its product and warranty status</p>
            </div>
          </div>
          <form className="filters wrap" onSubmit={lookup}>
            <div className="search-input">
              <Icon name="search" />
              <input
                placeholder="Serial number"
                value={serialText}
                onChange={(e) => setSerialText(e.target.value.toUpperCase())}
              />
            </div>
            <button className="primary" type="submit" disabled={looking || !serialText.trim()}>
              {looking ? "Checking..." : "Check"}
            </button>
          </form>
          {lookupError && <div className="empty-state">{lookupError}</div>}
          {found && (
            <div className="info-grid" style={{ padding: 15, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <Info label="Serial number" value={found.serial_number} />
              <Info label="Product" value={`${found.product.name} (${found.product.model_number})`} />
              <div className="info">
                <span>Warranty status</span>
                <strong>
                  <Badge tone={WARRANTY_TONES[found.warranty_status] ?? "gray"}>
                    {found.warranty_status.toUpperCase()}
                  </Badge>
                </strong>
              </div>
              <Info label="Warranty period" value={`${found.product.warranty_months} months`} />
              <Info label="Purchase date" value={formatDate(found.purchase_date)} />
              <Info label="Warranty ends" value={formatDate(found.warranty_end)} />
              <div className="info wide">
                {found.customer_id ? (
                  <button className="secondary" onClick={() => openCustomer(found.customer_id!)}>
                    Open linked customer
                  </button>
                ) : (
                  <span>No customer linked to this serial yet.</span>
                )}
              </div>
              {isAdmin && !found.purchase_date && (
                <div className="info wide">
                  <span>Set purchase date to start the warranty</span>
                  <div className="actions">
                    <input
                      type="date"
                      value={purchaseDate}
                      max={new Date().toISOString().slice(0, 10)}
                      onChange={(e) => setPurchaseDate(e.target.value)}
                      style={{ height: 36, border: "1px solid #d9e0e8", borderRadius: 6, padding: "0 10px" }}
                    />
                    <button className="primary" disabled={!purchaseDate || savingDate} onClick={savePurchase}>
                      {savingDate ? "Saving..." : "Save"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}
      <section className="panel data-panel">
        <div className="panel-head">
          <div>
            <h3>Products</h3>
            <p>Models that Lioma sells and services</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Model number</th>
                <th>Category</th>
                <th>Warranty</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">No products yet.{isAdmin ? " Add the first product." : ""}</div>
                  </td>
                </tr>
              )}
              {products.map((p) => (
                <tr key={p.id} style={{ cursor: "default" }}>
                  <td>
                    <strong>{p.name}</strong>
                  </td>
                  <td>{p.model_number}</td>
                  <td>{p.category}</td>
                  <td>{p.warranty_months} months</td>
                  <td>
                    <Badge tone={p.is_active ? "green" : "gray"}>{p.is_active ? "ACTIVE" : "INACTIVE"}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {modal === "product" && <AddProductModal close={() => setModal(null)} done={saved} />}
      {modal === "serial" && <AddSerialModal products={products} close={() => setModal(null)} done={saved} />}
    </div>
  )
}
