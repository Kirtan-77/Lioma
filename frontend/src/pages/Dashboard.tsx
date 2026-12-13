import type { Page } from "../types"
import { Badge, Icon } from "../components/ui"

const kpis = [
  ["Total Customers", "12,847", "+8.2%", "users", "indigo"],
  ["Active Complaints", "486", "+12.4%", "complaint", "orange"],
  ["Pending Complaints", "142", "-4.1%", "clock", "amber"],
  ["Completed", "2,841", "+18.6%", "check", "green"],
  ["Service Centres", "48", "+3", "building", "blue"],
  ["Technicians", "216", "+12", "tech", "purple"],
  ["Warranty Claims", "89", "-2.8%", "shield", "rose"],
  ["Sales Achievement", "₹82.4L", "91.6%", "chart", "teal"],
]

export default function Dashboard({ go }: { go: (p: Page) => void }) {
  return (
    <div className="page">
      <div className="page-title">
        <div>
          <span className="eyebrow dark">MONDAY, 22 SEPTEMBER</span>
          <h1>Good morning, Arjun</h1>
          <p>Here’s what’s happening across Lioma today.</p>
        </div>
        <div className="actions">
          <button className="secondary">Last 30 days⌄</button>
          <button className="primary" onClick={() => go("reports")}>
            <Icon name="report" /> Export report
          </button>
        </div>
      </div>
      <div className="kpi-grid">
        {kpis.map((k) => (
          <div
            className="kpi-card"
            key={k[0]}
            onClick={() => k[0].includes("Complaint") && go("complaints")}
          >
            <div>
              <span className="kpi-label">{k[0]}</span>
              <strong>{k[1]}</strong>
              <small className={k[2].startsWith("-") ? "negative" : ""}>
                {k[2]} <i>vs last month</i>
              </small>
            </div>
            <span className={`kpi-icon ${k[4]}`}>
              <Icon name={k[3]} />
            </span>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel chart-panel">
          <div className="panel-head">
            <div>
              <h3>Complaint overview</h3>
              <p>Monthly complaint volume by status</p>
            </div>
            <button className="icon-btn">
              <Icon name="more" />
            </button>
          </div>
          <div className="chart-legend">
            <span>
              <i className="new" />
              New
            </span>
            <span>
              <i className="progress" />
              In progress
            </span>
            <span>
              <i className="completed" />
              Completed
            </span>
          </div>
          <div className="chart">
            <div className="y-axis">
              <span>600</span>
              <span>450</span>
              <span>300</span>
              <span>150</span>
              <span>0</span>
            </div>
            <div className="bars">
              {[55, 68, 62, 75, 70, 86, 79, 91, 83, 89, 80, 94].map((h, i) => (
                <div className="bar-group" key={i}>
                  <div className="bar-stack">
                    <i style={{ height: `${h * 0.52}%` }} />
                    <i style={{ height: `${h * 0.26}%` }} />
                    <i style={{ height: `${h * 0.22}%` }} />
                  </div>
                  <span>
                    {
                      [
                        "Oct",
                        "Nov",
                        "Dec",
                        "Jan",
                        "Feb",
                        "Mar",
                        "Apr",
                        "May",
                        "Jun",
                        "Jul",
                        "Aug",
                        "Sep",
                      ][i]
                    }
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="panel activity-panel">
          <div className="panel-head">
            <div>
              <h3>Recent activity</h3>
              <p>Latest updates across teams</p>
            </div>
            <button className="link">View all</button>
          </div>
          <div className="activity-list">
            {[
              [
                "AP",
                "Complaint assigned",
                "LIO-CMP-2026-00125 assigned to Amit Patil",
                "8 min ago",
                "orange",
              ],
              [
                "NS",
                "Service completed",
                "Neha Singh completed service for CMP-00119",
                "24 min ago",
                "green",
              ],
              [
                "SYS",
                "Low stock alert",
                "Compressor Relay CR-08 is below minimum stock",
                "1 hr ago",
                "rose",
              ],
              [
                "RV",
                "Sales order created",
                "Rahul Verma created order LIO-ORD-00982",
                "2 hrs ago",
                "blue",
              ],
              [
                "PK",
                "Customer registered",
                "Priya Kapoor added customer CUS-12847",
                "3 hrs ago",
                "purple",
              ],
            ].map((a) => (
              <div className="activity" key={a[1]}>
                <span className={`activity-avatar ${a[4]}`}>{a[0]}</span>
                <div>
                  <strong>{a[1]}</strong>
                  <p>{a[2]}</p>
                  <small>{a[3]}</small>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="bottom-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Service centre performance</h3>
              <p>Top centres by SLA compliance</p>
            </div>
            <button className="link">View report →</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Service centre</th>
                  <th>Complaints</th>
                  <th>Pending</th>
                  <th>Completed</th>
                  <th>SLA</th>
                  <th>Performance</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [
                    "Mumbai Central",
                    "Mumbai, MH",
                    "248",
                    "18",
                    "230",
                    "96.4%",
                    "96",
                  ],
                  [
                    "Ahmedabad West",
                    "Ahmedabad, GJ",
                    "196",
                    "24",
                    "172",
                    "91.8%",
                    "91",
                  ],
                  ["Pune North", "Pune, MH", "183", "28", "155", "88.2%", "88"],
                ].map((r) => (
                  <tr key={r[0]}>
                    <td>
                      <strong>{r[0]}</strong>
                      <small>{r[1]}</small>
                    </td>
                    <td>{r[2]}</td>
                    <td>{r[3]}</td>
                    <td>{r[4]}</td>
                    <td>
                      <Badge tone="green">{r[5]}</Badge>
                    </td>
                    <td>
                      <div className="mini-progress">
                        <i style={{ width: r[6] + "%" }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel stock-panel">
          <div className="panel-head">
            <div>
              <h3>Low stock alerts</h3>
              <p>Parts requiring attention</p>
            </div>
            <Badge tone="rose">8 items</Badge>
          </div>
          {[
            ["CR-08", "Compressor Relay", "3", "12"],
            ["MT-24", "Motor Assembly", "2", "8"],
            ["PCB-11", "Control Board", "0", "6"],
            ["TH-05", "Thermostat", "4", "10"],
          ].map((r) => (
            <div className="stock-row" key={r[0]}>
              <span className="part-icon">
                <Icon name="box" />
              </span>
              <div>
                <strong>{r[1]}</strong>
                <small>
                  {r[0]} · Min. {r[3]}
                </small>
              </div>
              <div className="qty">
                <strong>{r[2]}</strong>
                <small>left</small>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
