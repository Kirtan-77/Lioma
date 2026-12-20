from pydantic import BaseModel, ConfigDict, EmailStr
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from datetime import date
from datetime import date, datetime
from typing import Literal


class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    mobile: str = Field(pattern=r"^[6-9]\d{9}$")
    password: str = Field(min_length=8)
    role_id: int
    service_centre_id: int | None = None


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    mobile: str
    role_id: int
    is_active: bool
    service_centre_id: int | None = None

    model_config = ConfigDict(from_attributes=True)

class ServiceCentreCreate(BaseModel):
    name: str
    code: str
    city: str
    state: str
    address: str | None = None
    pincode: str | None = None
    phone: str | None = None


class ServiceCentreUpdate(BaseModel):
    name: str | None = None
    city: str | None = None
    state: str | None = None
    address: str | None = None
    pincode: str | None = None
    phone: str | None = None
    is_active: bool | None = None


class ServiceCentreOut(BaseModel):
    id: int
    name: str
    code: str
    city: str
    state: str
    address: str | None = None
    pincode: str | None = None
    phone: str | None = None
    is_active: bool

    model_config = ConfigDict(from_attributes=True)

class ProductCreate(BaseModel):
    name: str
    model_number: str
    category: str
    warranty_months: int = Field(default=12, ge=0, le=120)


class ProductOut(BaseModel):
    id: int
    name: str
    model_number: str
    category: str
    warranty_months: int
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class SerialCreate(BaseModel):
    serial_number: str = Field(min_length=5, max_length=50)
    product_id: int
    dealer_id: int | None = None
    purchase_date: date | None = None


class SerialPurchase(BaseModel):
    purchase_date: date
    dealer_id: int | None = None


class SerialOut(BaseModel):
    id: int
    serial_number: str
    product: ProductOut
    dealer_id: int | None = None
    customer_id: int | None = None
    purchase_date: date | None = None
    warranty_start: date | None = None
    warranty_end: date | None = None
    warranty_status: str

    model_config = ConfigDict(from_attributes=True) 

class CustomerCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    mobile: str = Field(pattern=r"^[6-9]\d{9}$")
    alt_mobile: str | None = Field(default=None, pattern=r"^[6-9]\d{9}$")
    email: EmailStr | None = None
    address: str
    city: str
    state: str
    pincode: str = Field(pattern=r"^\d{6}$")


class CustomerUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=100)
    alt_mobile: str | None = Field(default=None, pattern=r"^[6-9]\d{9}$")
    email: EmailStr | None = None
    address: str | None = None
    city: str | None = None
    state: str | None = None
    pincode: str | None = Field(default=None, pattern=r"^\d{6}$")


class CustomerOut(BaseModel):
    id: int
    full_name: str
    mobile: str
    alt_mobile: str | None = None
    email: str | None = None
    address: str
    city: str
    state: str
    pincode: str

    model_config = ConfigDict(from_attributes=True)


class CustomerDetailOut(CustomerOut):
    serials: list[SerialOut] = []


class SerialCustomerLink(BaseModel):
    customer_id: int

class ComplaintCreate(BaseModel):
    customer_id: int
    serial_number: str
    issue_description: str = Field(min_length=5, max_length=1000)
    service_centre_id: int | None = None


class ComplaintAssign(BaseModel):
    technician_id: int


class ComplaintProgress(BaseModel):
    status: Literal["In Progress", "Completed", "Closed"] | None = None
    service_notes: str | None = Field(default=None, max_length=2000)
    visit_date: date | None = None
    customer_remarks: str | None = Field(default=None, max_length=1000)
    note: str | None = Field(default=None, max_length=500)


class ComplaintOut(BaseModel):
    id: int
    complaint_number: str
    status: str
    warranty_status: str
    issue_description: str
    service_centre_id: int
    technician_id: int | None = None
    service_notes: str | None = None
    visit_date: date | None = None
    customer_remarks: str | None = None
    created_at: datetime
    customer: CustomerOut
    serial: SerialOut

    model_config = ConfigDict(from_attributes=True)


class ComplaintHistoryOut(BaseModel):
    id: int
    from_status: str | None = None
    to_status: str
    changed_by: int
    note: str | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class RejectRequest(BaseModel):
    otp: str = Field(pattern=r"^\d{6}$")
    reason: str = Field(min_length=10, max_length=500)


class ReopenRequest(BaseModel):
    note: str = Field(min_length=5, max_length=500)
    service_centre_id: int | None = None


class AuditLogOut(BaseModel):
    id: int
    user_id: int | None = None
    action: str
    entity_type: str
    entity_id: int | None = None
    details: str | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class AgeingBuckets(BaseModel):
    days_0_2: int
    days_3_7: int
    days_8_15: int
    days_16_plus: int


class DashboardSummary(BaseModel):
    total: int
    pending: int
    completed: int
    rejected: int
    by_status: dict[str, int]
    ageing: AgeingBuckets
    sla_days: int
    sla_breached: int
    avg_turnaround_hours: float | None = None
    completed_within_sla_pct: float | None = None


class CentreStats(BaseModel):
    centre_id: int
    name: str
    code: str
    city: str
    total: int
    pending: int
    completed: int
    rejected: int
    sla_breached: int


class TechnicianStats(BaseModel):
    technician_id: int
    full_name: str
    service_centre_id: int | None = None
    open_count: int
    completed_count: int
    avg_turnaround_hours: float | None = None

class UserListOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    mobile: str
    role_id: int
    role_name: str
    is_active: bool
    service_centre_id: int | None = None
    service_centre_name: str | None = None


class UserUpdate(BaseModel):
    full_name: str | None = None
    mobile: str | None = Field(default=None, pattern=r"^[6-9]\d{9}$")
    is_active: bool | None = None
    service_centre_id: int | None = None
    password: str | None = Field(default=None, min_length=8)