import type { Modal, Page } from "../types"
import ComplaintDetail from "./ComplaintDetail"
import ComplaintList from "./ComplaintList"

type ComplaintsPageProps = {
  detail: boolean
  go: (page: Page) => void
  modal: (modal: Modal) => void
  status: string
  complaintId: number | null
  openComplaint: (id: number) => void
}

export default function ComplaintsPage({
  detail,
  go,
  modal,
  complaintId,
  openComplaint,
}: ComplaintsPageProps) {
  return detail ? (
    <ComplaintDetail go={go} complaintId={complaintId} />
  ) : (
    <ComplaintList go={go} modal={modal} openComplaint={openComplaint} />
  )
}