import type { ReactNode } from "react"
import { createPortal } from "react-dom"
import { Icon } from "./ui"

export function messageOf(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong"
}

export function initials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?"
  )
}

export function Shell({
  title,
  close,
  wide = false,
  children,
}: {
  title: string
  close: () => void
  wide?: boolean
  children: ReactNode
}) {
  return createPortal(
    <div className="modal-backdrop" onMouseDown={close}>
      <div className={`modal ${wide ? "wide" : ""}`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

export function Footer({
  close,
  label,
  busy,
  disabled = false,
  danger = false,
  onClick,
}: {
  close: () => void
  label: string
  busy: boolean
  disabled?: boolean
  danger?: boolean
  onClick: () => void
}) {
  return (
    <div className="modal-actions">
      <button className="secondary" onClick={close} disabled={busy}>
        Cancel
      </button>
      <button
        className={danger ? "danger-outline" : "primary"}
        onClick={onClick}
        disabled={busy || disabled}
      >
        {busy ? "Please wait..." : label}
      </button>
    </div>
  )
}

export function Field({
  label,
  wide = false,
  children,
}: {
  label: string
  wide?: boolean
  children: ReactNode
}) {
  return (
    <label className={`field ${wide ? "wide" : ""}`}>
      <span>{label}</span>
      {children}
    </label>
  )
}