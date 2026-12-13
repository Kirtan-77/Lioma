export type Page = "dashboard" | "customers" | "customer" | "complaints" | "complaint" | "parts" | "sales" | "reports" | "users" | "audit"

export type Modal = "createComplaint" | "assign" | "status" | "reject" | "otp" | "visit" | "addCustomer" | null
export type DashboardSummary = {
  total: number
  pending: number
  completed: number
  rejected: number
  by_status: Record<string, number>
  ageing: {
    days_0_2: number
    days_3_7: number
    days_8_15: number
    days_16_plus: number
  }
  sla_days: number
  sla_breached: number
  avg_turnaround_hours: number | null
  completed_within_sla_pct: number | null
}

export type CentreStats = {
  centre_id: number
  name: string
  code: string
  city: string
  total: number
  pending: number
  completed: number
  rejected: number
  sla_breached: number
}