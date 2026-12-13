import { Avatar, Icon } from "./ui"

export default function Header({
  toggleNotifications,
  openMenu,
}: {
  toggleNotifications: () => void
  openMenu: () => void
}) {
  return (
    <header className="topbar">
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
          <Avatar />
          <div>
            <strong>Arjun Kumar</strong>
            <small>Super Admin</small>
          </div>
          <span>⌄</span>
        </div>
      </div>
    </header>
  )
}
