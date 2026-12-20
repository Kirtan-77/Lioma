import { Avatar, Icon } from "./ui"
import { getName, getRole } from "../api"
import { initials } from "./Modal"

export default function Header({ openMenu, onLogout }: { openMenu: () => void; onLogout: () => void }) {
  const name = getName()
  return (
    <header className="topbar">
      <button className="menu-btn" onClick={openMenu}>
        <Icon name="menu" />
      </button>
      <div className="top-actions">
        <div className="top-profile">
          <Avatar text={initials(name)} />
          <div>
            <strong>{name}</strong>
            <small>{getRole()}</small>
          </div>
          <button className="secondary" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}
