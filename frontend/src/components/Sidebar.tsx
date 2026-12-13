import type { Page } from "../types"
import { Avatar, Icon } from "./ui"
import { getName, getRole } from "../api"

const nav = [
  { label: "Dashboard", icon: "dashboard", page: "dashboard" },
  { section: "SERVICE" },
  { label: "Customers", icon: "users", page: "customers" },
  { label: "Complaints", icon: "complaint", page: "complaints", count: 12 },
  { label: "Service Centres", icon: "building" },
  { label: "Technicians", icon: "tech" },
  { label: "Warranty", icon: "shield" },
  { section: "INVENTORY" },
  { label: "Spare Parts", icon: "box", page: "parts" },
  { label: "Stock", icon: "stock" },
  { section: "SALES" },
  { label: "Dealers", icon: "store" },
  { label: "Sales Orders", icon: "cart", page: "sales" },
  { label: "Sales Targets", icon: "target" },
  { section: "INSIGHTS" },
  { label: "Reports", icon: "report", page: "reports" },
  { label: "Users", icon: "users", page: "users" },
  { label: "Audit Logs", icon: "clock", page: "audit" },
]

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
        {nav.map((item, i) =>
          item.section ? (
            <div className="nav-section" key={i}>
              {item.section}
            </div>
          ) : (
            <button
              key={item.label}
              className={item.page === page ? "active" : ""}
              onClick={() => {
                if (item.page) setPage(item.page as Page)
                close()
              }}
            >
              <Icon name={item.icon!} />
              <span>{item.label}</span>
              {item.count && <em>{item.count}</em>}
            </button>
          ),
        )}
      </nav>
      <div className="side-user">
        <Avatar />
        <div>
          <strong>{getName()}</strong>
          <small>{getRole()}</small>
        </div>
        <Icon name="more" />
      </div>
    </aside>
  )
}
