import type { Modal, Page } from "../types"
import {
  Avatar,
  Badge,
  Icon,
  Info,
  PageHeading,
  Pagination,
} from "../components/ui"

const complaints = [
  [
    "LIO-CMP-2026-00125",
    "Rahul Sharma",
    "Lioma AirCool Pro",
    "LAC-24-09218",
    "Mumbai Central",
    "Amit Patil",
    "IN PROGRESS",
    "orange",
    "22 Sep",
    "2d",
  ],
  [
    "LIO-CMP-2026-00124",
    "Ananya Mehta",
    "Lioma PureFlow",
    "LPF-11-44892",
    "Ahmedabad West",
    "Neha Singh",
    "ASSIGNED",
    "blue",
    "22 Sep",
    "5h",
  ],
  [
    "LIO-CMP-2026-00123",
    "Vikram Desai",
    "Lioma AirCool Max",
    "LAM-18-22810",
    "Pune North",
    "Unassigned",
    "NEW",
    "purple",
    "21 Sep",
    "1d",
  ],
  [
    "LIO-CMP-2026-00122",
    "Sneha Iyer",
    "Lioma FreshAir",
    "LFA-09-74211",
    "Bengaluru East",
    "Ravi Kumar",
    "COMPLETED",
    "green",
    "21 Sep",
    "1d",
  ],
  [
    "LIO-CMP-2026-00121",
    "Mohit Bansal",
    "Lioma PureFlow+",
    "LPF-22-88901",
    "Delhi Central",
    "—",
    "REJECTED",
    "rose",
    "20 Sep",
    "2d",
  ],
]

function Complaints({
  go,
  modal,
}: {
  go: (p: Page) => void
  modal: (m: Modal) => void
}) {
  return (
    <div className="page">
      <PageHeading
        title="Complaints"
        subtitle="Track and manage customer service requests"
        action={
          <button className="primary" onClick={() => modal("createComplaint")}>
            <Icon name="plus" /> New complaint
          </button>
        }
      />
      <div className="stat-strip">
        {[
          ["All complaints", "486"],
          ["New", "38"],
          ["Assigned", "62"],
          ["In progress", "142"],
          ["Completed", "231"],
          ["Overdue", "13"],
        ].map((x, i) => (
          <button className={i === 0 ? "active" : ""} key={x[0]}>
            <span>{x[0]}</span>
            <strong>{x[1]}</strong>
          </button>
        ))}
      </div>
      <section className="panel data-panel">
        <div className="filters">
          <div className="search-input">
            <Icon name="search" />
            <input placeholder="Search complaint, customer, mobile or serial..." />
          </div>
          {["Status", "Service Centre", "Technician", "Warranty", "Date"].map(
            (f) => (
              <button className="filter" key={f}>
                {f}⌄
              </button>
            ),
          )}
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Complaint</th>
                <th>Customer</th>
                <th>Product / Serial no.</th>
                <th>Service centre</th>
                <th>Technician</th>
                <th>Status</th>
                <th>Created</th>
                <th>Ageing</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((r, i) => (
                <tr key={r[0]} onClick={() => i === 0 && go("complaint")}>
                  <td>
                    <strong className="blue-text">{r[0]}</strong>
                    <small>
                      {i === 0 ? "Low cooling performance" : "Service request"}
                    </small>
                  </td>
                  <td>{r[1]}</td>
                  <td>
                    <strong>{r[2]}</strong>
                    <small>{r[3]}</small>
                  </td>
                  <td>{r[4]}</td>
                  <td>{r[5]}</td>
                  <td>
                    <Badge tone={r[7]}>{r[6]}</Badge>
                  </td>
                  <td>{r[8]}</td>
                  <td>{r[9]}</td>
                  <td>
                    <Icon name="arrow" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination count="1–5 of 486" />
      </section>
    </div>
  )
}

function ComplaintDetail({
  go,
  modal,
  status,
}: {
  go: (p: Page) => void
  modal: (m: Modal) => void
  status: string
}) {
  return (
    <div className="page">
      <div className="breadcrumbs">
        <button onClick={() => go("complaints")}>Complaints</button>
        <span>/</span>LIO-CMP-2026-00125
      </div>
      <div className="complaint-head">
        <div>
          <div className="title-inline">
            <h1>Complaint #LIO-CMP-2026-00125</h1>
            <Badge tone={status === "REJECTED" ? "rose" : "orange"}>
              {status}
            </Badge>
          </div>
          <p>Created 22 Sep 2026 at 09:42 AM · 2 days ago</p>
        </div>
        <div className="actions">
          <button className="secondary" onClick={() => modal("assign")}>
            Assign technician
          </button>
          <button className="secondary" onClick={() => modal("visit")}>
            Add service visit
          </button>
          <button className="danger-outline" onClick={() => modal("reject")}>
            Reject
          </button>
          <button className="primary" onClick={() => modal("status")}>
            Update status
          </button>
        </div>
      </div>
      <div className="complaint-grid">
        <div>
          <section className="panel complaint-summary">
            <div className="panel-head">
              <h3>Complaint details</h3>
              <Badge tone="green">UNDER WARRANTY</Badge>
            </div>
            <Info label="Issue category" value="Cooling performance" />
            <Info label="Priority" value="High" />
            <div className="description">
              <span>Complaint description</span>
              <p>
                Air conditioner is running but cooling performance has reduced
                significantly over the last week. Unusual sound from the indoor
                unit.
              </p>
            </div>
          </section>
          <section className="panel timeline-panel">
            <div className="panel-head">
              <div>
                <h3>Service timeline</h3>
                <p>Complete activity history</p>
              </div>
              <button className="filter">All activity⌄</button>
            </div>
            <div className="timeline">
              {[
                [
                  "Technician started work",
                  "Amit Patil marked the complaint as In Progress.",
                  "Today, 10:30 AM",
                  "orange",
                ],
                [
                  "Technician assigned",
                  "Complaint assigned to Amit Patil by Priya Shah.",
                  "22 Sep, 02:18 PM",
                  "blue",
                ],
                [
                  "Assigned to service centre",
                  "Mumbai Central Service Centre accepted the request.",
                  "22 Sep, 10:06 AM",
                  "purple",
                ],
                [
                  "Complaint created",
                  "Complaint registered by Kiran Joshi via customer support.",
                  "22 Sep, 09:42 AM",
                  "green",
                ],
              ].map((e, i) => (
                <div className="timeline-item" key={e[0]}>
                  <span className={`timeline-dot ${e[3]}`}>
                    <Icon
                      name={i === 3 ? "plus" : i === 0 ? "tech" : "check"}
                    />
                  </span>
                  <div>
                    <strong>{e[0]}</strong>
                    <p>{e[1]}</p>
                    <small>{e[2]}</small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div>
          <section className="panel side-info">
            <div className="panel-head">
              <h3>Customer</h3>
              <button className="link" onClick={() => go("customer")}>
                View profile
              </button>
            </div>
            <div className="person big">
              <Avatar text="RS" />
              <div>
                <strong>Rahul Sharma</strong>
                <small>CUS-00125</small>
              </div>
            </div>
            <Info label="Mobile" value="+91 98765 43210" />
            <Info label="Location" value="Andheri West, Mumbai" />
          </section>
          <section className="panel side-info">
            <div className="panel-head">
              <h3>Product & warranty</h3>
            </div>
            <div className="person big">
              <span className="product-mini">
                <Icon name="box" />
              </span>
              <div>
                <strong>Lioma AirCool Pro 24</strong>
                <small>Split AC · 2 Ton · 5 Star</small>
              </div>
            </div>
            <Info label="Serial number" value="LAC-24-09218" />
            <Info label="Warranty" value="Active until 11 Jun 2028" />
          </section>
          <section className="panel side-info">
            <div className="panel-head">
              <h3>Assignment</h3>
              <button className="link" onClick={() => modal("assign")}>
                Change
              </button>
            </div>
            <Info label="Service centre" value="Mumbai Central" />
            <div className="person compact">
              <Avatar text="AP" small />
              <div>
                <small>Technician</small>
                <strong>Amit Patil</strong>
              </div>
            </div>
            <div className="sla">
              <span>
                <Icon name="clock" /> SLA response
              </span>
              <strong>2h 18m remaining</strong>
            </div>
          </section>
          {status === "REJECTED" && (
            <section className="panel rejected">
              <div className="panel-head">
                <h3>Rejection information</h3>
                <Badge tone="green">OTP VERIFIED</Badge>
              </div>
              <Info
                label="Reason"
                value="Physical damage not covered under warranty"
              />
              <Info label="Rejected by" value="Arjun Kumar · Today, 11:24 AM" />
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

type ComplaintsPageProps = {
  detail: boolean
  go: (page: Page) => void
  modal: (modal: Modal) => void
  status: string
}

export default function ComplaintsPage({
  detail,
  go,
  modal,
  status,
}: ComplaintsPageProps) {
  return detail ? (
    <ComplaintDetail go={go} modal={modal} status={status} />
  ) : (
    <Complaints go={go} modal={modal} />
  )
}
