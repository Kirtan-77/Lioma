import type { Modal, Page } from "../types"
import {
  Avatar,
  Badge,
  Icon,
  Info,
  PageHeading,
  Pagination,
} from "../components/ui"

const customers = [
  [
    "CUS-00125",
    "Rahul Sharma",
    "RS",
    "98765 43210",
    "Lioma AirCool Pro",
    "LAC-24-09218",
    "Mumbai Central",
    "ACTIVE",
    "14 Sep 2026",
  ],
  [
    "CUS-00124",
    "Ananya Mehta",
    "AM",
    "98211 68042",
    "Lioma PureFlow",
    "LPF-11-44892",
    "Ahmedabad West",
    "ACTIVE",
    "10 Sep 2026",
  ],
  [
    "CUS-00123",
    "Vikram Desai",
    "VD",
    "99873 10234",
    "Lioma AirCool Max",
    "LAM-18-22810",
    "Pune North",
    "EXPIRING",
    "28 Aug 2026",
  ],
  [
    "CUS-00122",
    "Sneha Iyer",
    "SI",
    "97684 22190",
    "Lioma FreshAir",
    "LFA-09-74211",
    "Bengaluru East",
    "ACTIVE",
    "18 Aug 2026",
  ],
  [
    "CUS-00121",
    "Mohit Bansal",
    "MB",
    "98190 35771",
    "Lioma PureFlow+",
    "LPF-22-88901",
    "Delhi Central",
    "EXPIRED",
    "02 Aug 2026",
  ],
]

function Customers({
  go,
  modal,
}: {
  go: (p: Page) => void
  modal: (m: Modal) => void
}) {
  return (
    <div className="page">
      <PageHeading
        title="Customers"
        subtitle="Manage customer profiles, products and service history"
        action={
          <button className="primary" onClick={() => modal("addCustomer")}>
            <Icon name="plus" /> Add customer
          </button>
        }
      />
      <section className="panel data-panel">
        <div className="filters">
          <div className="search-input">
            <Icon name="search" />
            <input placeholder="Search by name, mobile or serial number" />
          </div>
          {["Service Centre", "Product", "Warranty", "Status"].map((f) => (
            <button className="filter" key={f}>
              {f}⌄
            </button>
          ))}
          <button className="link">Clear all</button>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Mobile</th>
                <th>Product / Serial no.</th>
                <th>Service centre</th>
                <th>Warranty</th>
                <th>Last service</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {customers.map((r, i) => (
                <tr key={r[0]} onClick={() => i === 0 && go("customer")}>
                  <td>
                    <div className="person">
                      <Avatar text={r[2]} small />
                      <div>
                        <strong>{r[1]}</strong>
                        <small>{r[0]}</small>
                      </div>
                    </div>
                  </td>
                  <td>{r[3]}</td>
                  <td>
                    <strong>{r[4]}</strong>
                    <small>{r[5]}</small>
                  </td>
                  <td>{r[6]}</td>
                  <td>
                    <Badge
                      tone={
                        r[7] === "ACTIVE"
                          ? "green"
                          : r[7] === "EXPIRING"
                            ? "amber"
                            : "gray"
                      }
                    >
                      {r[7]}
                    </Badge>
                  </td>
                  <td>{r[8]}</td>
                  <td>
                    <Badge tone="green">ACTIVE</Badge>
                  </td>
                  <td>
                    <button className="row-arrow">
                      <Icon name="arrow" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination count="1–5 of 12,847" />
      </section>
    </div>
  )
}

function CustomerDetail({
  go,
  modal,
}: {
  go: (p: Page) => void
  modal: (m: Modal) => void
}) {
  return (
    <div className="page">
      <div className="breadcrumbs">
        <button onClick={() => go("customers")}>Customers</button>
        <span>/</span>Rahul Sharma
      </div>
      <div className="profile-head">
        <div className="profile-person">
          <Avatar text="RS" />
          <div>
            <div className="title-inline">
              <h1>Rahul Sharma</h1>
              <Badge tone="green">ACTIVE</Badge>
            </div>
            <p>CUS-00125 · Customer since 18 March 2024</p>
          </div>
        </div>
        <div className="actions">
          <button className="secondary">Edit profile</button>
          <button className="primary" onClick={() => modal("createComplaint")}>
            <Icon name="plus" /> Create complaint
          </button>
        </div>
      </div>
      <div className="tabs">
        {[
          "Overview",
          "Products",
          "Complaints",
          "Service History",
          "Warranty",
          "Purchase History",
        ].map((t, i) => (
          <button className={i === 0 ? "active" : ""} key={t}>
            {t}
            {t === "Complaints" && <em>3</em>}
          </button>
        ))}
      </div>
      <div className="detail-grid">
        <div>
          <section className="panel info-panel">
            <div className="panel-head">
              <h3>Customer information</h3>
              <button className="link">Edit</button>
            </div>
            <div className="info-grid">
              <Info label="Mobile number" value="+91 98765 43210" />
              <Info label="Email address" value="rahul.sharma@email.com" />
              <Info label="City & state" value="Mumbai, Maharashtra" />
              <Info label="Pincode" value="400053" />
              <Info
                label="Address"
                value="204, Green Park Apartments, Andheri West"
                wide
              />
            </div>
          </section>
          <section className="panel product-card">
            <div className="panel-head">
              <div>
                <h3>Registered products</h3>
                <p>2 products linked to this customer</p>
              </div>
              <button className="link">+ Add product</button>
            </div>
            <div className="product-row">
              <div className="product-art">
                <Icon name="box" size={28} />
              </div>
              <div className="product-main">
                <span className="title-inline">
                  <strong>Lioma AirCool Pro 24</strong>
                  <Badge tone="green">IN WARRANTY</Badge>
                </span>
                <p>Split Air Conditioner · 2 Ton · 5 Star</p>
                <div className="serials">
                  <span>
                    Serial number<strong>LAC-24-09218</strong>
                  </span>
                  <span>
                    Purchase date<strong>12 Jun 2025</strong>
                  </span>
                  <span>
                    Warranty until<strong>11 Jun 2028</strong>
                  </span>
                </div>
              </div>
              <Icon name="arrow" />
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <div>
                <h3>Recent complaints</h3>
                <p>Service requests for registered products</p>
              </div>
              <button className="link" onClick={() => go("complaints")}>
                View all →
              </button>
            </div>
            <div className="simple-list">
              <button onClick={() => go("complaint")}>
                <div>
                  <strong>LIO-CMP-2026-00125</strong>
                  <p>Cooling performance is low</p>
                </div>
                <Badge tone="orange">IN PROGRESS</Badge>
                <span>22 Sep 2026</span>
                <Icon name="arrow" />
              </button>
              <button>
                <div>
                  <strong>LIO-CMP-2026-00084</strong>
                  <p>Annual maintenance service</p>
                </div>
                <Badge tone="green">COMPLETED</Badge>
                <span>14 Sep 2026</span>
                <Icon name="arrow" />
              </button>
            </div>
          </section>
        </div>
        <div>
          <section className="panel contact-card">
            <div className="panel-head">
              <h3>Quick contact</h3>
            </div>
            <button>
              Call customer <span>→</span>
            </button>
            <button>
              Send message <span>→</span>
            </button>
            <button>
              Email customer <span>→</span>
            </button>
          </section>
          <section className="panel warranty-card">
            <div className="panel-head">
              <h3>Warranty summary</h3>
            </div>
            <div className="warranty-ring">
              <div>
                <strong>992</strong>
                <small>days left</small>
              </div>
            </div>
            <p>
              Coverage active until <strong>11 June 2028</strong>
            </p>
            <div className="coverage">
              <span>
                <Icon name="check" /> Parts & labour
              </span>
              <span>
                <Icon name="check" /> Compressor
              </span>
              <span>
                <Icon name="check" /> On-site service
              </span>
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <h3>Last service</h3>
            </div>
            <div className="last-service">
              <span>
                <Icon name="tech" />
              </span>
              <div>
                <strong>14 September 2026</strong>
                <p>Completed by Amit Patil</p>
                <small>General service & filter cleaning</small>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

type CustomersPageProps = {
  detail: boolean
  go: (page: Page) => void
  modal: (modal: Modal) => void
}

export default function CustomersPage({
  detail,
  go,
  modal,
}: CustomersPageProps) {
  return detail ? (
    <CustomerDetail go={go} modal={modal} />
  ) : (
    <Customers go={go} modal={modal} />
  )
}
