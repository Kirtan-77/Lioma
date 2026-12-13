import { Avatar, Icon } from "./ui"
import { getName, getRole } from "../api"

export default function Header({
  toggleNotifications,
  openMenu,
  onLogout,
}: {
  toggleNotifications: () => void
  openMenu: () => void
  onLogout: () => void
}) {
  const name = getName()
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
  return (
    <header className="topbar" >
      <button className="menu-btn" onClick={openMenu}>
        <Icon name="menu" />
      </button>
      <div className="global-search">
        <Icon name="search" />
        <input placeholder="Search customers, complaints, orders..." />
        <kbd>⌘ K</kbd>
      </div>
      <div className="top-actions">
        <button className="help">?</button>
        <button className="bell" onClick={toggleNotifications}>
          <Icon name="bell" />
          <i />
        </button>
        <div className="top-profile">
          <Avatar text={initials} />
          <div>
            <strong>{name}</strong>
            <small>{getRole()}</small>
          </div>
          <button className="secondary" onClick={onLogout}>Logout</button>
        </div>
      </div>
    </header>
  )
}
