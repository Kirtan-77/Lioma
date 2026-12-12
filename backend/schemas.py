from pydantic import BaseModel, ConfigDict, EmailStr
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from datetime import date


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
    purchase_date: date | None = None
    warranty_start: date | None = None
    warranty_end: date | None = None
    warranty_status: str

    model_config = ConfigDict(from_attributes=True) 