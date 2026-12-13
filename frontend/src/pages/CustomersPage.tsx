import type { Modal, Page } from "../types"
import CustomerDetail from "./CustomerDetail"
import CustomerSearch from "./CustomerSearch"

type CustomersPageProps = {
  detail: boolean
  go: (page: Page) => void
  modal: (modal: Modal) => void
  customerId: number | null
  openCustomer: (id: number) => void
  openComplaint: (id: number) => void
}

export default function CustomersPage({
  detail,
  go,
  customerId,
  openCustomer,
  openComplaint,
}: CustomersPageProps) {
  return detail ? (
    <CustomerDetail go={go} customerId={customerId} openComplaint={openComplaint} />
  ) : (
    <CustomerSearch openCustomer={openCustomer} />
  )
}