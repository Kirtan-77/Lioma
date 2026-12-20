import { useEffect, useMemo, useState } from "react"
import { apiGet, apiSend, getRole } from "../api"
import { Field, Footer, initials, messageOf, Shell } from "../components/Modal"
import { Avatar, Badge, Icon, PageHeading } from "../components/ui"

type UserRow = {
  id: number
  full_name: string
  email: string
  mobile: string
  role_id: number
  role_name: string
  is_active: boolean
  service_centre_id: number | null
  service_centre_name: string | null
}
type RoleRow = { id: number; name: string }
type CentreRow = { id: number; name: string; code: string; is_active: boolean }

const MOBILE_RE = /^[6-9]\d{9}$/
const EMAIL_RE = /^\S+@\S+\.\S+$/
const CENTRE_ROLES = ["Service Centre Admin", "Technician"]
const ADMIN_ROLES = ["Super Admin", "System Admin"]
const TONES: Record<string, string> = {
  "Super Admin": "purple",
  "System Admin": "blue",
  "Service Centre Admin": "amber",
  Technician: "green",
}
const digits = (v: string) => v.replace(/\D/g, "").slice(0, 10)

function AddUserModal({
  roles,
  centres,
  close,
  done,
}: {
  roles: RoleRow[]
  centres: CentreRow[]
  close: () => void
  done: (message: string) => void
}) {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    mobile: "",
    password: "",
    role_id: "",
    service_centre_id: "",
  })
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const set = (key: keyof typeof form, value: string) => setForm({ ...form, [key]: value })
  const role = roles.find((r) => String(r.id) === form.role_id)
  const needsCentre = !!role && CENTRE_ROLES.includes(role.name)

  async function save() {
    if (form.full_name.trim().length < 2) return setError("Enter the full name")
    if (!EMAIL_RE.test(form.email)) return setError("Enter a valid email address")
    if (!MOBILE_RE.test(form.mobile)) return setError("Mobile must be 10 digits and start with 6, 7, 8 or 9")
    if (form.password.length < 8) return setError("Password must be at least 8 characters")
    if (!role) return setError("Choose a role")
    if (needsCentre && !form.service_centre_id) return setError("Choose a service centre for this role")
    setBusy(true)
    setError("")
    try {
      await apiSend("POST", "/register", {
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        mobile: form.mobile,
        password: form.password,
        role_id: Number(form.role_id),
        service_centre_id: needsCentre ? Number(form.service_centre_id) : null,
      })
      done(`User ${form.full_name.trim()} created`)
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <Shell title="Add user" close={close} wide>
      <div className="form-grid">
        <Field label="Full name">
          <input value={form.full_name} maxLength={100} onChange={(e) => set("full_name", e.target.value)} />
        </Field>
        <Field label="Email">
          <input value={form.email} onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field label="Mobile number">
          <input value={form.mobile} inputMode="numeric" onChange={(e) => set("mobile", digits(e.target.value))} />
        </Field>
        <Field label="Temporary password (min 8 characters)">
          <input type="text" value={form.password} onChange={(e) => set("password", e.target.value)} />
        </Field>
        <Field label="Role">
          <select value={form.role_id} onChange={(e) => set("role_id", e.target.value)}>
            <option value="">Choose a role</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </Field>
        {needsCentre && (
          <Field label="Service centre">
            <select value={form.service_centre_id} onChange={(e) => set("service_centre_id", e.target.value)}>
              <option value="">Choose a centre</option>
              {centres
                .filter((c) => c.is_active)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
            </select>
          </Field>
        )}
      </div>
      {error && <div className="form-error">{error}</div>}
      <Footer close={close} label="Create user" busy={busy} onClick={save} />
    </Shell>
  )
}

function EditUserModal({
  user,
  centres,
  close,
  done,
}: {
  user: UserRow
  centres: CentreRow[]
  close: () => void
  done: (message: string) => void
}) {
  const [name, setName] = useState(user.full_name)
  const [mobile, setMobile] = useState(user.mobile)
  const [centreId, setCentreId] = useState(user.service_centre_id ? String(user.service_centre_id) : "")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const needsCentre = CENTRE_ROLES.includes(user.role_name)

  async function send(body: Record<string, unknown>, message: string) {
    setBusy(true)
    setError("")
    try {
      await apiSend("PUT", `/users/${user.id}`, body)
      done(message)
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  function save() {
    const body: Record<string, unknown> = {}
    if (name.trim().length < 2) return setError("Enter the full name")
    if (!MOBILE_RE.test(mobile)) return setError("Mobile must be 10 digits and start with 6, 7, 8 or 9")
    if (password && password.length < 8) return setError("New password must be at least 8 characters")
    if (name.trim() !== user.full_name) body.full_name = name.trim()
    if (mobile !== user.mobile) body.mobile = mobile
    if (needsCentre && centreId && Number(centreId) !== user.service_centre_id) {
      body.service_centre_id = Number(centreId)
    }
    if (password) body.password = password
    if (Object.keys(body).length === 0) return setError("Nothing to save: no changes made")
    send(body, "User updated")
  }

  return (
    <Shell title="Edit user" close={close} wide>
      <div className="customer-chip">
        <Avatar text={initials(user.full_name)} small />
        <div>
          <small>{user.role_name}</small>
          <strong>{user.email}</strong>
        </div>
      </div>
      <div className="form-grid">
        <Field label="Full name">
          <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Mobile number">
          <input value={mobile} inputMode="numeric" onChange={(e) => setMobile(digits(e.target.value))} />
        </Field>
        {needsCentre && (
          <Field label="Service centre">
            <select value={centreId} onChange={(e) => setCentreId(e.target.value)}>
              {centres
                .filter((c) => c.is_active || String(c.id) === centreId)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
            </select>
          </Field>
        )}
        <Field label="Reset password (leave empty to keep)">
          <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="modal-actions">
        <button
          className={user.is_active ? "danger-outline" : "secondary"}
          disabled={busy}
          onClick={() =>
            send(
              { is_active: !user.is_active },
              user.is_active ? "User deactivated" : "User activated",
            )
          }
        >
          {user.is_active ? "Deactivate" : "Activate"}
        </button>
        <button className="secondary" onClick={close} disabled={busy}>
          Cancel
        </button>
        <button className="primary" onClick={save} disabled={busy}>
          {busy ? "Please wait..." : "Save changes"}
        </button>
      </div>
    </Shell>
  )
}

export default function UsersPage({ toast }: { toast: (message: string) => void }) {
  const me = getRole()
  const canManage = ADMIN_ROLES.includes(me)
  const [users, setUsers] = useState<UserRow[]>([])
  const [roles, setRoles] = useState<RoleRow[]>([])
  const [centres, setCentres] = useState<CentreRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<UserRow | null>(null)

  async function load() {
    try {
      const [u, r, c] = await Promise.all([
        apiGet<UserRow[]>("/users"),
        apiGet<RoleRow[]>("/roles"),
        apiGet<CentreRow[]>("/service-centres"),
      ])
      setUsers(u)
      setRoles(r)
      setCentres(c)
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
    return users.filter(
      (u) =>
        (!q ||
          u.full_name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.mobile.includes(q)) &&
        (!roleFilter || u.role_name === roleFilter) &&
        (!statusFilter || (statusFilter === "active") === u.is_active),
    )
  }, [users, search, roleFilter, statusFilter])

  // System Admin can only create / edit non-admin roles (the backend enforces this too)
  const assignableRoles =
    me === "System Admin" ? roles.filter((r) => !ADMIN_ROLES.includes(r.name)) : roles
  const canEdit = (u: UserRow) => me === "Super Admin" || !ADMIN_ROLES.includes(u.role_name)

  function saved(message: string) {
    setAdding(false)
    setEditing(null)
    toast(message)
    load()
  }

  if (!canManage) {
    return (
      <div className="page">
        <div className="empty-state">Only Super Admin and System Admin can manage users.</div>
      </div>
    )
  }
  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">Loading users...</div>
      </div>
    )
  }
  if (error && users.length === 0) {
    return (
      <div className="page">
        <div className="empty-state">
          {error}
          <br />
          <button className="secondary" onClick={() => { setLoading(true); load() }}>
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeading
        title="Users"
        subtitle="Create and manage staff accounts and their roles"
        action={
          <button className="primary" onClick={() => setAdding(true)}>
            <Icon name="plus" /> Add user
          </button>
        }
      />
      <section className="panel data-panel">
        <div className="filters wrap">
          <div className="search-input">
            <Icon name="search" />
            <input
              placeholder="Search name, email or mobile..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All roles</option>
            {roles.map((r) => (
              <option key={r.id} value={r.name}>
                {r.name}
              </option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Service centre</th>
                <th>Mobile</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">No users match your filters.</div>
                  </td>
                </tr>
              )}
              {filtered.map((u) => (
                <tr key={u.id} style={{ cursor: "default" }}>
                  <td>
                    <div className="person">
                      <Avatar text={initials(u.full_name)} small />
                      <div>
                        <strong>{u.full_name}</strong>
                        <small>{u.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Badge tone={TONES[u.role_name] ?? "gray"}>{u.role_name.toUpperCase()}</Badge>
                  </td>
                  <td>{u.service_centre_name ?? "-"}</td>
                  <td>{u.mobile}</td>
                  <td>
                    <Badge tone={u.is_active ? "green" : "gray"}>{u.is_active ? "ACTIVE" : "INACTIVE"}</Badge>
                  </td>
                  <td>
                    {canEdit(u) && (
                      <button className="link" onClick={() => setEditing(u)}>
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>
            Showing {filtered.length} of {users.length} users
          </span>
        </div>
      </section>
      {adding && <AddUserModal roles={assignableRoles} centres={centres} close={() => setAdding(false)} done={saved} />}
      {editing && <EditUserModal user={editing} centres={centres} close={() => setEditing(null)} done={saved} />}
    </div>
  )
}
