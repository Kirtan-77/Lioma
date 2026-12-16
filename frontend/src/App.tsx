import { useEffect, useState, type ReactNode } from "react"
import Header from "./components/Header"
import ModalView from "./components/ModalView"
import Notifications from "./components/Notifications"
import Sidebar from "./components/Sidebar"
import { Icon } from "./components/ui"
import ComplaintsPage from "./pages/ComplaintsPage"
import CustomersPage from "./pages/CustomersPage"
import Dashboard from "./pages/Dashboard"
import GenericPage from "./pages/GenericPage"
import Login from "./pages/Login"
import type { Modal, Page } from "./types"
import { clearSession, getToken } from "./api"

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => !!getToken())
  const [page, setPage] = useState<Page>("dashboard")
  const [modal, setModal] = useState<Modal>(null)
  const [notifications, setNotifications] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [status, setStatus] = useState("IN PROGRESS")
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

  const content: Record<Page, ReactNode> = {
    dashboard: <Dashboard go={setPage} />,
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
    parts: <GenericPage page="parts" />,
    sales: <GenericPage page="sales" />,
    reports: <GenericPage page="reports" />,
    users: <GenericPage page="users" />,
    audit: <GenericPage page="audit" />,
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
        <Header
          toggleNotifications={() => setNotifications(!notifications)}
          openMenu={() => setMobileNav(true)}
          onLogout={logout}
        />
        {content[page]}
      </main>
      {notifications && (
        <>
          <div
            className="drawer-overlay"
            onClick={() => setNotifications(false)}
          />
          <Notifications close={() => setNotifications(false)} />
        </>
      )}
      <ModalView
        type={modal}
        close={() => setModal(null)}
        next={setModal}
        setStatus={setStatus}
        toast={showToast}
      />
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
    