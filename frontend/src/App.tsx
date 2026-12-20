import { useEffect, useState, type ReactNode } from "react"
import Header from "./components/Header"
import NewComplaintModal from "./components/NewComplaintModal"
import Sidebar from "./components/Sidebar"
import { Icon } from "./components/ui"
import ComplaintsPage from "./pages/ComplaintsPage"
import CustomersPage from "./pages/CustomersPage"
import Dashboard from "./pages/Dashboard"
import Login from "./pages/Login"
import ServiceCentresPage from "./pages/ServiceCentresPage"
import TechnicianHome from "./pages/TechnicianHome"
import TechniciansPage from "./pages/TechniciansPage"
import UsersPage from "./pages/UsersPage"
import AuditLogsPage from "./pages/AuditLogsPage"
import ProductsPage from "./pages/ProductsPage"
import WorkspacePage from "./pages/WorkspacePage"
import type { Modal, Page } from "./types"
import { clearSession, getRole, getToken } from "./api"

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => !!getToken())
  const [page, setPage] = useState<Page>("dashboard")
  const [modal, setModal] = useState<Modal>(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [status] = useState("IN PROGRESS")
  const [complaintId, setComplaintId] = useState<number | null>(null)
  const openComplaint = (id: number) => {
    setComplaintId(id)
    setPage("complaint")
  }
  const [customerId, setCustomerId] = useState<number | null>(null)
  const openCustomer = (id: number) => {
    setCustomerId(id)
    setPage("customer")
  }
  const [toast, setToast] = useState("")
  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(""), 3200)
  }

  useEffect(() => {
    const onExpired = () => setLoggedIn(false)
    window.addEventListener("lioma-logout", onExpired)
    return () => window.removeEventListener("lioma-logout", onExpired)
  }, [])

  const logout = () => {
    clearSession()
    setLoggedIn(false)
    setPage("dashboard")
  }

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />

  const homeFor = (role: string): ReactNode => {
    if (role === "Technician") return <TechnicianHome openComplaint={openComplaint} />
    if (role === "Dealer/Distributor" || role === "Salesman") return <WorkspacePage />
    return <Dashboard go={setPage} />
  }

  const content: Record<Page, ReactNode> = {
    dashboard: homeFor(getRole()),
        customers: (
      <CustomersPage
        detail={false}
        go={setPage}
        modal={setModal}
        customerId={customerId}
        openCustomer={openCustomer}
        openComplaint={openComplaint}
      />
    ),
    customer: (
      <CustomersPage
        detail
        go={setPage}
        modal={setModal}
        customerId={customerId}
        openCustomer={openCustomer}
        openComplaint={openComplaint}
      />
    ),
    complaints: (
      <ComplaintsPage
        detail={false}
        go={setPage}
        modal={setModal}
        status={status}
        complaintId={complaintId}
        openComplaint={openComplaint}
      />
    ),
    complaint: (
      <ComplaintsPage
        detail
        go={setPage}
        modal={setModal}
        status={status}
        complaintId={complaintId}
        openComplaint={openComplaint}
      />
    ),
    centres: <ServiceCentresPage toast={showToast} />,
    technicians: <TechniciansPage go={setPage} />,
    products: <ProductsPage openCustomer={openCustomer} toast={showToast} />,
    users: <UsersPage toast={showToast} />,
    audit: <AuditLogsPage />,
  }

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        setPage={setPage}
        mobileOpen={mobileNav}
        close={() => setMobileNav(false)}
      />
      {mobileNav && (
        <div className="mobile-overlay" onClick={() => setMobileNav(false)} />
      )}
      <main>
        <Header openMenu={() => setMobileNav(true)} onLogout={logout} />
        {content[page]}
      </main>
      {modal === "createComplaint" && (
        <NewComplaintModal
          close={() => setModal(null)}
          created={(id, number) => {
            setModal(null)
            showToast(`Complaint ${number} created`)
            openComplaint(id)
          }}
        />
      )}
      {toast && (
        <div className="toast">
          <span>
            <Icon name="check" />
          </span>
          {toast}
          <button onClick={() => setToast("")}>
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
    