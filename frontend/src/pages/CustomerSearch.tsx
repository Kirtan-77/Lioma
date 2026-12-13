import { useState, type FormEvent } from "react"
import { apiGet, getRole } from "../api"
import { AddCustomerModal } from "../components/CustomerModals"
import { initials } from "../components/Modal"
import { Avatar, Icon, PageHeading } from "../components/ui"
import type { Customer } from "../types"

const SEARCH_BY = [
  { key: "mobile", label: "Mobile number", placeholder: "Enter the customer's mobile number" },
  { key: "name", label: "Name", placeholder: "Enter the customer's name" },
  { key: "serial", label: "Serial number", placeholder: "Enter the product serial number" },
]

export default function CustomerSearch({ openCustomer }: { openCustomer: (id: number) => void }) {
  const canAdd = getRole() !== "Technician"
  const [by, setBy] = useState("mobile")
  const [text, setText] = useState("")
  const [results, setResults] = useState<Customer[] | null>(null)
  const [searched, setSearched] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showAdd, setShowAdd] = useState(false)

  async function search(e: FormEvent) {
    e.preventDefault()
    const q = text.trim()
    if (!q) return
    setLoading(true)
    setError("")
    try {
      const data = await apiGet<Customer[] | Customer | null>(
        `/customers/search?${by}=${encodeURIComponent(q)}`,
      )
      setResults(Array.isArray(data) ? data : data ? [data] : [])
      setSearched(q)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong"
      if (/not found|no customer/i.test(message)) {
        setResults([])
        setSearched(q)
      } else {
        setError(message)
      }
    }
    setLoading(false)
  }

  const current = SEARCH_BY.find((s) => s.key === by) ?? SEARCH_BY[0]

  return (
    <div className="page">
      <PageHeading
        title="Customers"
        subtitle="Find a customer, then see their products and complaints"
        action={
          canAdd ? (
            <button className="primary" onClick={() => setShowAdd(true)}>
              <Icon name="plus" /> Add customer
            </button>
          ) : undefined
        }
      />
      <section className="panel data-panel">
        <form className="filters wrap" onSubmit={search}>
          <select
            value={by}
            onChange={(e) => {
              setBy(e.target.value)
              setText("")
            }}
          >
            {SEARCH_BY.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
          <div className="search-input">
            <Icon name="search" />
            <input
              placeholder={current.placeholder}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <button className="primary" type="submit" disabled={loading || !text.trim()}>
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
        {error && <div className="empty-state">{error}</div>}
        {!error && results === null && (
          <div className="empty-state">
            Search by mobile number, name or serial number to find a customer.
          </div>
        )}
        {!error && results !== null && results.length === 0 && (
          <div className="empty-state">
            No customer found for "{searched}".
            {canAdd && (
              <>
                <br />
                <button className="secondary" onClick={() => setShowAdd(true)}>
                  Add as new customer
                </button>
              </>
            )}
          </div>
        )}
        {!error && results !== null && results.length > 0 && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>City</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {results.map((c) => (
                  <tr key={c.id} onClick={() => openCustomer(c.id)}>
                    <td>
                      <div className="person">
                        <Avatar text={initials(c.full_name)} small />
                        <div>
                          <strong>{c.full_name}</strong>
                          <small>{c.email ?? "No email"}</small>
                        </div>
                      </div>
                    </td>
                    <td>{c.mobile}</td>
                    <td>
                      {c.city}, {c.state}
                    </td>
                    <td>
                      <Icon name="arrow" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {showAdd && (
        <AddCustomerModal
          close={() => setShowAdd(false)}
          created={(id) => {
            setShowAdd(false)
            openCustomer(id)
          }}
        />
      )}
    </div>
  )
}