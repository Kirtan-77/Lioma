import { getName, getRole } from "../api"

export default function WorkspacePage() {
  return (
    <div className="page">
      <div className="page-title">
        <div>
          <h1>Welcome, {getName() || getRole()}</h1>
          <p>{getRole()}</p>
        </div>
      </div>
      <div className="panel">
        <div className="empty-state">
          The {getRole()} workspace (sales orders, targets and reports) is being built and will appear here soon.
        </div>
      </div>
    </div>
  )
}
