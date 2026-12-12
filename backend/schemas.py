from pydantic import BaseModel, ConfigDict, EmailStr
from pydantic import BaseModel, ConfigDict, EmailStr, Field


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