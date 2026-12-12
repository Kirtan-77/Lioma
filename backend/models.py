from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func
from database import Base
from datetime import date
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Date, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Date, Text, ForeignKey

class Role(Base):
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True)
    name = Column(String(50), unique=True, nullable=False)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, nullable=False)
    mobile = Column(String(15), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    service_centre_id = Column(Integer, ForeignKey("service_centres.id"), nullable=True)
    role = relationship("Role")

class ServiceCentre(Base):
    __tablename__ = "service_centres"

    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    code = Column(String(20), unique=True, nullable=False)
    city = Column(String(80), nullable=False)
    state = Column(String(80), nullable=False)
    address = Column(String(255))
    pincode = Column(String(6))
    phone = Column(String(15))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    model_number = Column(String(60), unique=True, nullable=False)
    category = Column(String(60), nullable=False)
    warranty_months = Column(Integer, nullable=False, default=12)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class ProductSerial(Base):
    __tablename__ = "product_serials"

    id = Column(Integer, primary_key=True)
    serial_number = Column(String(50), unique=True, nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    dealer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    purchase_date = Column(Date, nullable=True)
    warranty_start = Column(Date, nullable=True)
    warranty_end = Column(Date, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    product = relationship("Product")
    customer = relationship("Customer", back_populates="serials")

    @property
    def warranty_status(self):
        if not self.warranty_end:
            return "Not activated"
        return "In warranty" if date.today() <= self.warranty_end else "Expired"

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True)
    full_name = Column(String(100), nullable=False)
    mobile = Column(String(10), unique=True, nullable=False)
    alt_mobile = Column(String(10))
    email = Column(String(120))
    address = Column(String(255), nullable=False)
    city = Column(String(80), nullable=False)
    state = Column(String(80), nullable=False)
    pincode = Column(String(6), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    serials = relationship("ProductSerial", back_populates="customer")

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True)
    complaint_number = Column(String(30), unique=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    serial_id = Column(Integer, ForeignKey("product_serials.id"), nullable=False)
    service_centre_id = Column(Integer, ForeignKey("service_centres.id"), nullable=False)
    technician_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    issue_description = Column(Text, nullable=False)
    warranty_status = Column(String(20), nullable=False)
    status = Column(String(20), nullable=False, default="New")
    service_notes = Column(Text)
    visit_date = Column(Date)
    customer_remarks = Column(Text)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    customer = relationship("Customer")
    serial = relationship("ProductSerial")


class ComplaintHistory(Base):
    __tablename__ = "complaint_history"

    id = Column(Integer, primary_key=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False)
    from_status = Column(String(20))
    to_status = Column(String(20), nullable=False)
    changed_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    note = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class OtpRecord(Base):
    __tablename__ = "otp_records"

    id = Column(Integer, primary_key=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False)
    purpose = Column(String(30), nullable=False)
    mobile = Column(String(10), nullable=False)
    otp_hash = Column(String(64), nullable=False)
    requested_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    attempts = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime(timezone=True), nullable=False)
    verified_at = Column(DateTime(timezone=True))


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(50), nullable=False)
    entity_type = Column(String(30), nullable=False)
    entity_id = Column(Integer, nullable=True)
    details = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=True)
    mobile = Column(String(10), nullable=False)
    event = Column(String(40), nullable=False)
    message = Column(Text, nullable=False)
    delivery_status = Column(String(20), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())