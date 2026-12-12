from pydantic import BaseModel, ConfigDict, EmailStr


class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    mobile: str
    password: str
    role_id: int


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    mobile: str
    role_id: int
    is_active: bool

    model_config = ConfigDict(from_attributes=True)