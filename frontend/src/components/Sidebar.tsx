import type { Page } from "../types"
import { Avatar, Icon } from "./ui"
import { getName, getRole } from "../api"
import { initials } from "./Modal"

type Item = { label: string; icon: string; page: Page; roles: string[] }

const ADMINS = ["Super Admin", "System Admin"]
const STAFF = [...ADMINS, "Service Centre Admin"]

const SECTIONS: { title: string | null; items: Item[] }[] = [
  {
    title: null,
    items: [
      { label: "Dashboard", icon: "dashboard", page: "dashboard", roles: [...STAFF, "Dealer/Distributor", "Salesman"] },
      { label: "My jobs", icon: "tech", page: "dashboard", roles: ["Technician"] },
    ],
  },
  {
    title: "SERVICE",
    items: [
      { label: "Customers", icon: "users", page: "customers", roles: [...STAFF, "Technician"] },
      { label: "Complaints", icon: "complaint", page: "complaints", roles: [...STAFF, "Technician"] },
      { label: "Service Centres", icon: "building", page: "centres", roles: ADMINS },
      { label: "Technicians", icon: "tech", page: "technicians", roles: STAFF },
      { label: "Products & Warranty", icon: "box", page: "products", roles: [...STAFF, "Technician"] },
    ],
  },
  {
    title: "ADMIN",
    items: [
      { label: "Users", icon: "users", page: "users", roles: ADMINS },
      { label: "Audit Logs", icon: "clock", page: "audit", roles: ["Super Admin"] },
    ],
  },
]

const ACTIVE_FOR: Partial<Record<Page, Page>> = {
  customer: "customers",
  complaint: "complaints",
}

export default function Sidebar({
  page,
  setPage,
  mobileOpen,
  close,
}: {
  page: Page
  setPage: (p: Page) => void
  mobileOpen: boolean
  close: () => void
}) {
  const role = getRole()
  const current = ACTIVE_FOR[page] ?? page
  return (
    <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="side-brand brand">
        <span className="logo-mark">L</span>
        <div>
          <strong>LIOMA</strong>
          <small>CRM + SALES</small>
        </div>
        <button className="side-close" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <nav>
        {SECTIONS.map((section) => {
          const items = section.items.filter((i) => i.roles.includes(role))
          if (items.length === 0) return null
          return (
            <div key={section.title ?? "main"}>
              {section.title && <div className="nav-section">{section.title}</div>}
              {items.map((item) => (
                <button
                  key={item.label}
                  className={item.page === current ? "active" : ""}
                  onClick={() => {
                    setPage(item.page)
                    close()
                  }}
                >
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          )
        })}
      </nav>
      <div className="side-user">
        <Avatar text={initials(getName())} />
        <div>
          <strong>{getName()}</strong>
          <small>{role}</small>
        </div>
      </div>
    </aside>
  )
}
