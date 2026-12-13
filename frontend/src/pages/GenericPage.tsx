import type { Page } from "../types"
import { Badge, Icon, PageHeading, Pagination } from "../components/ui"

function Parts() {
  return (
    <GenericTable
      title="Spare Parts"
      subtitle="Manage parts inventory across service centres"
      stats={[
        ["Total parts", "1,842"],
        ["Low stock", "24"],
        ["Out of stock", "8"],
        ["Pending requests", "16"],
      ]}
      headers={[
        "Part code",
        "Part name",
        "Category",
        "Service centre",
        "Available",
        "Minimum",
        "Status",
      ]}
      rows={[
        [
          "CR-08",
          "Compressor Relay",
          "Electrical",
          "Mumbai Central",
          "3",
          "12",
          "LOW STOCK",
        ],
        [
          "MT-24",
          "Motor Assembly",
          "Mechanical",
          "Ahmedabad West",
          "2",
          "8",
          "LOW STOCK",
        ],
        [
          "PCB-11",
          "Control Board",
          "Electrical",
          "Pune North",
          "0",
          "6",
          "OUT OF STOCK",
        ],
        [
          "FL-20",
          "Air Filter 20”",
          "Consumable",
          "Mumbai Central",
          "48",
          "20",
          "IN STOCK",
        ],
      ]}
    />
  )
}
function Sales() {
  return (
    <GenericTable
      title="Sales Orders"
      subtitle="Track dealer orders and sales performance"
      stats={[
        ["Total orders", "982"],
        ["This month", "84"],
        ["Pending", "18"],
        ["Revenue", "₹82.4L"],
      ]}
      headers={[
        "Order ID",
        "Date",
        "Dealer",
        "Salesman",
        "Products",
        "Amount",
        "Status",
      ]}
      rows={[
        [
          "LIO-ORD-00982",
          "22 Sep 2026",
          "Metro Appliances",
          "Rahul Verma",
          "4 items",
          "₹2,48,000",
          "PROCESSING",
        ],
        [
          "LIO-ORD-00981",
          "21 Sep 2026",
          "Shree Electronics",
          "Neha Kapoor",
          "2 items",
          "₹96,500",
          "APPROVED",
        ],
        [
          "LIO-ORD-00980",
          "21 Sep 2026",
          "City Home Store",
          "Rahul Verma",
          "6 items",
          "₹4,12,000",
          "DELIVERED",
        ],
      ]}
    />
  )
}
function Users() {
  return (
    <GenericTable
      title="User Management"
      subtitle="Manage system users, roles and access"
      stats={[
        ["Total users", "382"],
        ["Active", "356"],
        ["Pending invite", "12"],
        ["Disabled", "14"],
      ]}
      headers={[
        "User",
        "Email",
        "Role",
        "Service centre",
        "Last active",
        "Status",
      ]}
      rows={[
        [
          "Arjun Kumar",
          "arjun@lioma.in",
          "Super Admin",
          "All centres",
          "Now",
          "ACTIVE",
        ],
        [
          "Priya Shah",
          "priya@lioma.in",
          "Centre Admin",
          "Mumbai Central",
          "8 min ago",
          "ACTIVE",
        ],
        [
          "Amit Patil",
          "amit@lioma.in",
          "Technician",
          "Mumbai Central",
          "22 min ago",
          "ACTIVE",
        ],
      ]}
    />
  )
}
function Audit() {
  return (
    <GenericTable
      title="Audit Logs"
      subtitle="Monitor all system activity and changes"
      stats={[]}
      headers={[
        "Date & time",
        "User",
        "Role",
        "Module",
        "Action",
        "Entity",
        "Status",
      ]}
      rows={[
        [
          "22 Sep · 10:30 AM",
          "Amit Patil",
          "Technician",
          "Complaint",
          "Status updated",
          "LIO-CMP-00125",
          "SUCCESS",
        ],
        [
          "22 Sep · 10:06 AM",
          "Priya Shah",
          "Centre Admin",
          "Complaint",
          "Assigned centre",
          "LIO-CMP-00125",
          "SUCCESS",
        ],
        [
          "22 Sep · 09:42 AM",
          "Kiran Joshi",
          "Support",
          "Customer",
          "Created complaint",
          "LIO-CMP-00125",
          "SUCCESS",
        ],
      ]}
    />
  )
}

function Reports() {
  const reports = [
    [
      "Complaint reports",
      "Volume, status and ageing insights",
      "complaint",
      "blue",
    ],
    [
      "Service centre reports",
      "SLA and centre-level performance",
      "building",
      "purple",
    ],
    [
      "Technician reports",
      "Productivity and completion rates",
      "tech",
      "orange",
    ],
    ["Warranty reports", "Coverage and claim analysis", "shield", "green"],
    ["Sales reports", "Revenue, products and trends", "chart", "teal"],
    ["Dealer reports", "Orders and dealer performance", "store", "indigo"],
    ["Inventory reports", "Stock levels and consumption", "box", "rose"],
    ["Audit reports", "System activity and compliance", "clock", "gray"],
  ]
  return (
    <div className="page">
      <PageHeading
        title="Reports & Analytics"
        subtitle="Business intelligence across service, sales and inventory"
        action={
          <button className="primary">
            <Icon name="report" /> Export report
          </button>
        }
      />
      <div className="report-grid">
        {reports.map((r) => (
          <button className="report-card" key={r[0]}>
            <span className={`kpi-icon ${r[3]}`}>
              <Icon name={r[2]} />
            </span>
            <div>
              <strong>{r[0]}</strong>
              <p>{r[1]}</p>
            </div>
            <Icon name="arrow" />
          </button>
        ))}
      </div>
      <section className="panel report-preview">
        <div className="panel-head">
          <div>
            <h3>Complaint ageing report</h3>
            <p>Open complaints grouped by age</p>
          </div>
          <div className="actions">
            <button className="filter">Last 30 days⌄</button>
            <button className="filter">All centres⌄</button>
          </div>
        </div>
        <div className="age-chart">
          {[
            ["0–2 days", 78, "146"],
            ["3–5 days", 54, "102"],
            ["6–10 days", 32, "61"],
            ["11–15 days", 16, "30"],
            ["15+ days", 8, "15"],
          ].map((x) => (
            <div key={x[0]}>
              <span>{x[0]}</span>
              <i>
                <b style={{ width: x[1] + "%" }} />
              </i>
              <strong>{x[2]}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function GenericTable({
  title,
  subtitle,
  stats,
  headers,
  rows,
}: {
  title: string
  subtitle: string
  stats: string[][]
  headers: string[]
  rows: string[][]
}) {
  return (
    <div className="page">
      <PageHeading
        title={title}
        subtitle={subtitle}
        action={
          <button className="primary">
            <Icon name="plus" /> Add new
          </button>
        }
      />
      {stats.length > 0 && (
        <div className="four-stats">
          {stats.map((s, i) => (
            <div className="panel" key={s[0]}>
              <span>{s[0]}</span>
              <strong>{s[1]}</strong>
              <small>{i % 2 ? "Needs attention" : "+8.2% this month"}</small>
            </div>
          ))}
        </div>
      )}
      <section className="panel data-panel">
        <div className="filters">
          <div className="search-input">
            <Icon name="search" />
            <input placeholder={`Search ${title.toLowerCase()}...`} />
          </div>
          <button className="filter">Status⌄</button>
          <button className="filter">Location⌄</button>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j}>
                      {j === r.length - 1 ? (
                        <Badge
                          tone={
                            c.includes("OUT")
                              ? "rose"
                              : c.includes("LOW") || c.includes("PROCESS")
                                ? "amber"
                                : "green"
                          }
                        >
                          {c}
                        </Badge>
                      ) : j === 0 ? (
                        <strong className="blue-text">{c}</strong>
                      ) : (
                        c
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination count={`1–${rows.length} of ${rows.length}`} />
      </section>
    </div>
  )
}

type GenericPageName = Extract<Page, "parts" | "sales" | "reports" | "users" | "audit">

export default function GenericPage({ page }: { page: GenericPageName }) {
  const pages: Record<GenericPageName, React.ReactNode> = {
    parts: <Parts />,
    sales: <Sales />,
    reports: <Reports />,
    users: <Users />,
    audit: <Audit />,
  }

  return pages[page]
}
