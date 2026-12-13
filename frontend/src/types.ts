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

export type Product = {
  id: number
  name: string
  model_number: string
  category: string
  warranty_months: number
  is_active: boolean
}

export type Serial = {
  id: number
  serial_number: string
  product: Product
  dealer_id: number | null
  customer_id: number | null
  purchase_date: string | null
  warranty_start: string | null
  warranty_end: string | null
  warranty_status: string
}

export type Customer = {
  id: number
  full_name: string
  mobile: string
  alt_mobile: string | null
  email: string | null
  address: string
  city: string
  state: string
  pincode: string
}

export type Complaint = {
  id: number
  complaint_number: string
  status: string
  warranty_status: string
  issue_description: string
  service_centre_id: number
  technician_id: number | null
  service_notes: string | null
  visit_date: string | null
  customer_remarks: string | null
  created_at: string
  customer: Customer
  serial: Serial
}

export type ComplaintHistoryItem = {
  id: number
  from_status: string | null
  to_status: string
  changed_by: number
  note: string | null
  created_at: string
}

export type CustomerDetail = Customer & {
  serials: Serial[]
}