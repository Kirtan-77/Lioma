import { Icon } from "./ui"

export default function Notifications({ close }: { close: () => void }) {
  return (
    <div className="drawer">
      <div className="drawer-head">
        <div>
          <h3>Notifications</h3>
          <p>You have 5 unread updates</p>
        </div>
        <button onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="drawer-actions">
        <button>Mark all as read</button>
        <button>Settings</button>
      </div>
      {[
        [
          "New complaint assigned",
          "LIO-CMP-2026-00124 was assigned to Ahmedabad West.",
          "Just now",
          "complaint",
          "orange",
        ],
        [
          "Complaint completed",
          "Neha Singh completed service for Ananya Mehta.",
          "24 min ago",
          "check",
          "green",
        ],
        [
          "Low stock alert",
          "Compressor Relay CR-08 has only 3 units left.",
          "1 hour ago",
          "box",
          "rose",
        ],
        [
          "Parts request approved",
          "Request PRT-00912 was approved by Arjun Kumar.",
          "2 hours ago",
          "check",
          "blue",
        ],
        [
          "New sales order",
          "Order LIO-ORD-00982 worth ₹2,48,000 created.",
          "3 hours ago",
          "cart",
          "purple",
        ],
      ].map((n) => (
        <div className="notification" key={n[0]}>
          <span className={`kpi-icon ${n[4]}`}>
            <Icon name={n[3]} />
          </span>
          <div>
            <strong>{n[0]}</strong>
            <p>{n[1]}</p>
            <small>{n[2]}</small>
          </div>
          <i />
        </div>
      ))}
      <button className="view-notifications">View all notifications →</button>
    </div>
  )
}
