from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date, datetime, timedelta, timezone
from database import get_db
from deps import get_current_user, require_roles
from security import hash_password, verify_password, create_access_token, SECRET_KEY
from dateutil.relativedelta import relativedelta
from audit import add_audit
from sms import send_sms
from fastapi.middleware.cors import CORSMiddleware

import os
import models
import schemas
import hashlib
import hmac
import secrets

FRONTEND_ORIGINS = [
    o.strip()
    for o in os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",")
    if o.strip()
]
DEMO_MODE = os.getenv("DEMO_MODE", "").lower() == "true"
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message":"Hello Kirtan"}


@app.post("/register", response_model=schemas.UserOut)
def register(
    user: schemas.UserCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin", "System Admin")),
):
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    if db.query(models.User).filter(models.User.mobile == user.mobile).first():
        raise HTTPException(status_code=400, detail="Mobile already registered")
    current_role = db.query(models.Role).filter(models.Role.id == current_user.role_id).first()
    new_role = db.query(models.Role).filter(models.Role.id == user.role_id).first()
    if not new_role:
        raise HTTPException(status_code=400, detail="Invalid role")
    if current_role.name == "System Admin" and new_role.name in ("Super Admin", "System Admin"):
        raise HTTPException(status_code=403, detail="System Admin cannot create this role")

    needs_centre = new_role.name in ("Service Centre Admin", "Technician")
    if needs_centre and not user.service_centre_id:
        raise HTTPException(status_code=400, detail="service_centre_id is required for this role")
    if not needs_centre and user.service_centre_id:
        raise HTTPException(status_code=400, detail="This role cannot belong to a service centre")
    if user.service_centre_id:
        centre = db.query(models.ServiceCentre).filter(
            models.ServiceCentre.id == user.service_centre_id,
            models.ServiceCentre.is_active == True,
        ).first()
        if not centre:
            raise HTTPException(status_code=400, detail="Service centre not found or inactive")

    new_user = models.User(
        full_name=user.full_name,
        email=user.email,
        mobile=user.mobile,
        password_hash=hash_password(user.password),
        role_id=user.role_id,
        service_centre_id=user.service_centre_id,
    )
    db.add(new_user)
    db.flush()
    add_audit(db, current_user, "USER_CREATED", "user", new_user.id, f"Role: {new_role.name}")
    db.commit()
    db.refresh(new_user)
    return new_user


@app.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form.username).first()
    if not user or not verify_password(form.password, user.password_hash):
        add_audit(db, user, "LOGIN_FAILED", "user", user.id if user else None, f"Email: {form.username}")
        db.commit()
        raise HTTPException(status_code=401, detail="Wrong email or password")
    if not user.is_active:
        add_audit(db, user, "LOGIN_FAILED", "user", user.id if user else None, f"Email: {form.username}")
        db.commit()
        raise HTTPException(status_code=403, detail="User is disabled")

    role = db.query(models.Role).filter(models.Role.id == user.role_id).first()
    token = create_access_token(user.id, role.name)
    return {"access_token": token, "token_type": "bearer", "role": role.name}

@app.get("/me", response_model=schemas.UserOut)
def me(current_user: models.User = Depends(get_current_user)):
    return current_user

@app.post("/service-centres", response_model=schemas.ServiceCentreOut)
def create_service_centre(
    data: schemas.ServiceCentreCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin", "System Admin")),
):
    if db.query(models.ServiceCentre).filter(models.ServiceCentre.code == data.code).first():
        raise HTTPException(status_code=400, detail="Centre code already exists")
    centre = models.ServiceCentre(**data.model_dump())
    db.add(centre)
    db.flush()
    add_audit(db, current_user, "CENTRE_CREATED", "service_centre", centre.id, centre.code)
    db.commit()
    db.refresh(centre)
    return centre


@app.get("/service-centres", response_model=list[schemas.ServiceCentreOut])
def list_service_centres(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin", "System Admin")),
):
    return db.query(models.ServiceCentre).order_by(models.ServiceCentre.id).all()


@app.get("/service-centres/{centre_id}", response_model=schemas.ServiceCentreOut)
def get_service_centre(
    centre_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin", "System Admin")),
):
    centre = db.query(models.ServiceCentre).filter(models.ServiceCentre.id == centre_id).first()
    if not centre:
        raise HTTPException(status_code=404, detail="Service centre not found")
    return centre


@app.put("/service-centres/{centre_id}", response_model=schemas.ServiceCentreOut)
def update_service_centre(
    centre_id: int,
    data: schemas.ServiceCentreUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin", "System Admin")),
):
    centre = db.query(models.ServiceCentre).filter(models.ServiceCentre.id == centre_id).first()
    if not centre:
        raise HTTPException(status_code=404, detail="Service centre not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(centre, field, value)
    add_audit(db, current_user, "CENTRE_UPDATED", "service_centre", centre.id, str(data.model_dump(exclude_unset=True)))
    db.commit()
    db.refresh(centre)
    return centre

def apply_purchase(serial, purchase_date):
    serial.purchase_date = purchase_date
    serial.warranty_start = purchase_date
    serial.warranty_end = purchase_date + relativedelta(months=serial.product.warranty_months)


def check_dealer(db, dealer_id):
    if dealer_id is None:
        return
    dealer = (
        db.query(models.User)
        .join(models.Role, models.Role.id == models.User.role_id)
        .filter(models.User.id == dealer_id, models.Role.name == "Dealer/Distributor")
        .first()
    )
    if not dealer:
        raise HTTPException(status_code=400, detail="Dealer not found")

@app.post("/products", response_model=schemas.ProductOut)
def create_product(
    data: schemas.ProductCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin", "System Admin")),
):
    if db.query(models.Product).filter(models.Product.model_number == data.model_number).first():
        raise HTTPException(status_code=400, detail="Model number already exists")
    product = models.Product(**data.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@app.get("/products", response_model=list[schemas.ProductOut])
def list_products(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return db.query(models.Product).order_by(models.Product.id).all()


@app.post("/serials", response_model=schemas.SerialOut)
def create_serial(
    data: schemas.SerialCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin", "System Admin")),
):
    serial_no = data.serial_number.strip().upper()
    if db.query(models.ProductSerial).filter(models.ProductSerial.serial_number == serial_no).first():
        raise HTTPException(status_code=400, detail="Serial number already registered")
    product = db.query(models.Product).filter(models.Product.id == data.product_id).first()
    if not product:
        raise HTTPException(status_code=400, detail="Product not found")
    check_dealer(db, data.dealer_id)

    serial = models.ProductSerial(
        serial_number=serial_no,
        product_id=data.product_id,
        dealer_id=data.dealer_id,
    )
    db.add(serial)
    db.flush()
    if data.purchase_date:
        apply_purchase(serial, data.purchase_date)
    db.commit()
    db.refresh(serial)
    return serial


@app.get("/serials/{serial_number}", response_model=schemas.SerialOut)
def get_serial(
    serial_number: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(
        require_roles("Super Admin", "System Admin", "Service Centre Admin", "Technician")
    ),
):
    serial = (
        db.query(models.ProductSerial)
        .filter(models.ProductSerial.serial_number == serial_number.strip().upper())
        .first()
    )
    if not serial:
        raise HTTPException(status_code=404, detail="Serial number not found")
    return serial


@app.put("/serials/{serial_number}/purchase", response_model=schemas.SerialOut)
def set_purchase(
    serial_number: str,
    data: schemas.SerialPurchase,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin", "System Admin")),
):
    serial = (
        db.query(models.ProductSerial)
        .filter(models.ProductSerial.serial_number == serial_number.strip().upper())
        .first()
    )
    if not serial:
        raise HTTPException(status_code=404, detail="Serial number not found")
    check_dealer(db, data.dealer_id)
    if data.dealer_id is not None:
        serial.dealer_id = data.dealer_id
    apply_purchase(serial, data.purchase_date)
    db.commit()
    db.refresh(serial)
    return serial

CUSTOMER_ROLES = ("Super Admin", "System Admin", "Service Centre Admin", "Technician")


@app.post("/customers", response_model=schemas.CustomerOut)
def create_customer(
    data: schemas.CustomerCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*CUSTOMER_ROLES)),
):
    if db.query(models.Customer).filter(models.Customer.mobile == data.mobile).first():
        raise HTTPException(status_code=400, detail="Customer with this mobile already exists")
    customer = models.Customer(**data.model_dump(), created_by=current_user.id)
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


@app.get("/customers/search", response_model=list[schemas.CustomerOut])
def search_customers(
    mobile: str | None = None,
    serial: str | None = None,
    name: str | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*CUSTOMER_ROLES)),
):
    if not (mobile or serial or name):
        raise HTTPException(status_code=400, detail="Give at least one of mobile, serial or name")

    query = db.query(models.Customer)
    if mobile:
        query = query.filter(models.Customer.mobile.contains(mobile.strip(), autoescape=True))
    if name:
        query = query.filter(models.Customer.full_name.icontains(name.strip(), autoescape=True))
    if serial:
        query = query.join(
            models.ProductSerial, models.ProductSerial.customer_id == models.Customer.id
        ).filter(models.ProductSerial.serial_number == serial.strip().upper())
    return query.order_by(models.Customer.id).limit(50).all()


@app.get("/customers/{customer_id}", response_model=schemas.CustomerDetailOut)
def get_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*CUSTOMER_ROLES)),
):
    customer = db.query(models.Customer).filter(models.Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer


@app.put("/customers/{customer_id}", response_model=schemas.CustomerOut)
def update_customer(
    customer_id: int,
    data: schemas.CustomerUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*CUSTOMER_ROLES)),
):
    customer = db.query(models.Customer).filter(models.Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(customer, field, value)
    db.commit()
    db.refresh(customer)
    return customer


@app.put("/serials/{serial_number}/customer", response_model=schemas.SerialOut)
def link_serial_to_customer(
    serial_number: str,
    data: schemas.SerialCustomerLink,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(
        require_roles("Super Admin", "System Admin", "Service Centre Admin")
    ),
):
    serial = (
        db.query(models.ProductSerial)
        .filter(models.ProductSerial.serial_number == serial_number.strip().upper())
        .first()
    )
    if not serial:
        raise HTTPException(status_code=404, detail="Serial number not found")
    customer = db.query(models.Customer).filter(models.Customer.id == data.customer_id).first()
    if not customer:
        raise HTTPException(status_code=400, detail="Customer not found")
    if serial.customer_id and serial.customer_id != customer.id:
        raise HTTPException(status_code=400, detail="Serial already linked to another customer")
    serial.customer_id = customer.id
    db.commit()
    db.refresh(serial)
    return serial

ADMIN_ROLES = ("Super Admin", "System Admin")
COMPLAINT_ROLES = ("Super Admin", "System Admin", "Service Centre Admin", "Technician")

TECHNICIAN_MOVES = {("Assigned", "In Progress"), ("In Progress", "Completed")}
ALL_MOVES = TECHNICIAN_MOVES | {("Completed", "Closed"), ("Completed", "In Progress")}


def scoped_complaints(db: Session, user: models.User):
    query = db.query(models.Complaint)
    role = user.role.name
    if role in ADMIN_ROLES:
        return query
    if role == "Service Centre Admin":
        return query.filter(models.Complaint.service_centre_id == user.service_centre_id)
    return query.filter(models.Complaint.technician_id == user.id)


def get_complaint_or_404(db: Session, user: models.User, complaint_id: int):
    complaint = scoped_complaints(db, user).filter(models.Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint


def add_history(db: Session, complaint, from_status, to_status, user, note=None):
    db.add(models.ComplaintHistory(
        complaint_id=complaint.id,
        from_status=from_status,
        to_status=to_status,
        changed_by=user.id,
        note=note,
    ))

@app.post("/complaints", response_model=schemas.ComplaintOut)
def create_complaint(
    data: schemas.ComplaintCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(
        require_roles("Super Admin", "System Admin", "Service Centre Admin")
    ),
):
    if current_user.role.name == "Service Centre Admin":
        centre_id = current_user.service_centre_id
    else:
        centre_id = data.service_centre_id
        if not centre_id:
            raise HTTPException(status_code=400, detail="service_centre_id is required")

    centre = db.query(models.ServiceCentre).filter(
        models.ServiceCentre.id == centre_id,
        models.ServiceCentre.is_active == True,
    ).first()
    if not centre:
        raise HTTPException(status_code=400, detail="Service centre not found or inactive")

    customer = db.query(models.Customer).filter(models.Customer.id == data.customer_id).first()
    if not customer:
        raise HTTPException(status_code=400, detail="Customer not found")

    serial = db.query(models.ProductSerial).filter(
        models.ProductSerial.serial_number == data.serial_number.strip().upper()
    ).first()
    if not serial:
        raise HTTPException(status_code=400, detail="Serial number not found")
    if serial.customer_id != customer.id:
        raise HTTPException(status_code=400, detail="Serial is not linked to this customer. Link it first.")

    complaint = models.Complaint(
        customer_id=customer.id,
        serial_id=serial.id,
        service_centre_id=centre.id,
        issue_description=data.issue_description,
        warranty_status=serial.warranty_status,
        created_by=current_user.id,
    )
    db.add(complaint)
    db.flush()
    complaint.complaint_number = f"LCR-{date.today().year}-{complaint.id:06d}"
    add_history(db, complaint, None, "New", current_user, "Complaint registered")
    add_audit(db, current_user, "COMPLAINT_CREATED", "complaint", complaint.id, complaint.complaint_number)
    db.commit()
    db.refresh(complaint)
    return complaint


@app.get("/complaints", response_model=list[schemas.ComplaintOut])
def list_complaints(
    status: str | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*COMPLAINT_ROLES)),
):
    query = scoped_complaints(db, current_user)
    if status:
        query = query.filter(models.Complaint.status == status)
    return query.order_by(models.Complaint.id.desc()).limit(100).all()


@app.get("/complaints/{complaint_id}", response_model=schemas.ComplaintOut)
def get_complaint(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*COMPLAINT_ROLES)),
):
    return get_complaint_or_404(db, current_user, complaint_id)


@app.get("/complaints/{complaint_id}/history", response_model=list[schemas.ComplaintHistoryOut])
def complaint_history(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*COMPLAINT_ROLES)),
):
    complaint = get_complaint_or_404(db, current_user, complaint_id)
    return (
        db.query(models.ComplaintHistory)
        .filter(models.ComplaintHistory.complaint_id == complaint.id)
        .order_by(models.ComplaintHistory.id)
        .all()
    )


@app.put("/complaints/{complaint_id}/assign", response_model=schemas.ComplaintOut)
def assign_technician(
    complaint_id: int,
    data: schemas.ComplaintAssign,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(
        require_roles("Super Admin", "System Admin", "Service Centre Admin")
    ),
):
    complaint = get_complaint_or_404(db, current_user, complaint_id)
    if complaint.status not in ("New", "Assigned"):
        raise HTTPException(status_code=400, detail="Technician can be assigned only while complaint is New or Assigned")

    technician = (
        db.query(models.User)
        .join(models.Role, models.Role.id == models.User.role_id)
        .filter(
            models.User.id == data.technician_id,
            models.Role.name == "Technician",
            models.User.is_active == True,
            models.User.service_centre_id == complaint.service_centre_id,
        )
        .first()
    )
    if not technician:
        raise HTTPException(status_code=400, detail="Technician not found in this service centre")

    old_status = complaint.status
    complaint.technician_id = technician.id
    complaint.status = "Assigned"
    add_history(db, complaint, old_status, "Assigned", current_user, f"Assigned to {technician.full_name}")
    add_audit(db, current_user, "COMPLAINT_ASSIGNED", "complaint", complaint.id, f"Technician {technician.id}")
    db.commit()
    db.refresh(complaint)
    return complaint


@app.put("/complaints/{complaint_id}/progress", response_model=schemas.ComplaintOut)
def update_progress(
    complaint_id: int,
    data: schemas.ComplaintProgress,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*COMPLAINT_ROLES)),
):
    complaint = get_complaint_or_404(db, current_user, complaint_id)
    if complaint.status in ("Closed", "Rejected"):
        raise HTTPException(status_code=400, detail="Closed or rejected complaints cannot be edited")

    if data.service_notes is not None:
        complaint.service_notes = data.service_notes
    if data.visit_date is not None:
        complaint.visit_date = data.visit_date
    if data.customer_remarks is not None:
        complaint.customer_remarks = data.customer_remarks

    if data.status:
        moves = TECHNICIAN_MOVES if current_user.role.name == "Technician" else ALL_MOVES
        if (complaint.status, data.status) not in moves:
            raise HTTPException(status_code=400, detail=f"Cannot move from {complaint.status} to {data.status}")
        if data.status == "Completed" and not complaint.service_notes:
            raise HTTPException(status_code=400, detail="Service notes are required before completing")
        old_status = complaint.status
        complaint.status = data.status
        add_history(db, complaint, old_status, data.status, current_user, data.note)
        add_audit(db, current_user, "STATUS_CHANGED", "complaint", complaint.id, f"{old_status} -> {data.status}")

    db.commit()
    db.refresh(complaint)
    return complaint
OTP_VALID_MINUTES = 10
OTP_RESEND_SECONDS = 60
OTP_MAX_ATTEMPTS = 5
REJECTABLE = ("New", "Assigned", "In Progress")
REJECT_ROLES = ("Service Centre Admin", "Technician")


def make_otp_hash(complaint_id: int, otp: str) -> str:
    return hmac.new(
        SECRET_KEY.encode(), f"{complaint_id}:{otp}".encode(), hashlib.sha256
    ).hexdigest()

@app.post("/complaints/{complaint_id}/reject/request-otp")
def request_rejection_otp(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*REJECT_ROLES)),
):
    complaint = get_complaint_or_404(db, current_user, complaint_id)
    if complaint.status not in REJECTABLE:
        raise HTTPException(status_code=400, detail=f"A {complaint.status} complaint cannot be rejected")

    now = datetime.now(timezone.utc)
    last = (
        db.query(models.OtpRecord)
        .filter(
            models.OtpRecord.complaint_id == complaint.id,
            models.OtpRecord.purpose == "REJECTION",
            models.OtpRecord.requested_by == current_user.id,
        )
        .order_by(models.OtpRecord.id.desc())
        .first()
    )
    if last and (now - last.created_at).total_seconds() < OTP_RESEND_SECONDS:
        raise HTTPException(status_code=429, detail="Please wait a minute before requesting another OTP")

    otp = f"{secrets.randbelow(1_000_000):06d}"
    db.add(models.OtpRecord(
        complaint_id=complaint.id,
        purpose="REJECTION",
        mobile=complaint.customer.mobile,
        otp_hash=make_otp_hash(complaint.id, otp),
        requested_by=current_user.id,
        expires_at=now + timedelta(minutes=OTP_VALID_MINUTES),
    ))
    send_sms(
        complaint.customer.mobile,
        f"Lioma: OTP {otp} to reject complaint {complaint.complaint_number}. "
        f"Valid {OTP_VALID_MINUTES} min. Share it only if you agree.",
    )
    add_audit(db, current_user, "OTP_REQUESTED", "complaint", complaint.id, "Rejection OTP sent to customer")
    db.commit()
    response = {"message": "OTP sent to the customer's registered mobile", "expires_in_minutes": OTP_VALID_MINUTES}
    if DEMO_MODE:
        response["demo_otp"] = otp
    return response


@app.post("/complaints/{complaint_id}/reject", response_model=schemas.ComplaintOut)
def reject_complaint(
    complaint_id: int,
    data: schemas.RejectRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*REJECT_ROLES)),
):
    complaint = get_complaint_or_404(db, current_user, complaint_id)
    if complaint.status not in REJECTABLE:
        raise HTTPException(status_code=400, detail=f"A {complaint.status} complaint cannot be rejected")

    now = datetime.now(timezone.utc)
    record = (
        db.query(models.OtpRecord)
        .filter(
            models.OtpRecord.complaint_id == complaint.id,
            models.OtpRecord.purpose == "REJECTION",
            models.OtpRecord.requested_by == current_user.id,
            models.OtpRecord.verified_at.is_(None),
        )
        .order_by(models.OtpRecord.id.desc())
        .first()
    )
    if not record:
        raise HTTPException(status_code=400, detail="Request an OTP first")
    if record.expires_at < now:
        raise HTTPException(status_code=400, detail="OTP expired. Request a new one")
    if record.attempts >= OTP_MAX_ATTEMPTS:
        raise HTTPException(status_code=400, detail="Too many wrong attempts. Request a new OTP")

    if not hmac.compare_digest(record.otp_hash, make_otp_hash(complaint.id, data.otp)):
        record.attempts += 1
        add_audit(db, current_user, "OTP_FAILED", "complaint", complaint.id, f"Wrong OTP, attempt {record.attempts}")
        db.commit()
        raise HTTPException(status_code=400, detail="Wrong OTP")

    record.verified_at = now
    old_status = complaint.status
    complaint.status = "Rejected"
    add_history(db, complaint, old_status, "Rejected", current_user, data.reason)
    add_audit(db, current_user, "COMPLAINT_REJECTED", "complaint", complaint.id, f"OTP verified. Reason: {data.reason}")

    message = (
        f"Lioma: Your complaint {complaint.complaint_number} has been rejected by the "
        f"service centre. Contact Lioma support if this is a mistake."
    )
    delivery = send_sms(complaint.customer.mobile, message)
    db.add(models.Notification(
        complaint_id=complaint.id,
        mobile=complaint.customer.mobile,
        event="COMPLAINT_REJECTED",
        message=message,
        delivery_status=delivery,
    ))
    db.commit()
    db.refresh(complaint)
    return complaint


@app.post("/complaints/{complaint_id}/reopen", response_model=schemas.ComplaintOut)
def reopen_complaint(
    complaint_id: int,
    data: schemas.ReopenRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*ADMIN_ROLES)),
):
    complaint = get_complaint_or_404(db, current_user, complaint_id)
    if complaint.status != "Rejected":
        raise HTTPException(status_code=400, detail="Only rejected complaints can be reopened")

    if data.service_centre_id and data.service_centre_id != complaint.service_centre_id:
        centre = db.query(models.ServiceCentre).filter(
            models.ServiceCentre.id == data.service_centre_id,
            models.ServiceCentre.is_active == True,
        ).first()
        if not centre:
            raise HTTPException(status_code=400, detail="Service centre not found or inactive")
        complaint.service_centre_id = centre.id

    complaint.technician_id = None
    complaint.status = "New"
    add_history(db, complaint, "Rejected", "New", current_user, data.note)
    add_audit(
        db, current_user, "COMPLAINT_REOPENED", "complaint", complaint.id,
        f"{data.note} (centre {complaint.service_centre_id})",
    )
    db.commit()
    db.refresh(complaint)
    return complaint


@app.get("/audit-logs", response_model=list[schemas.AuditLogOut])
def list_audit_logs(
    user_id: int | None = None,
    action: str | None = None,
    entity_type: str | None = None,
    entity_id: int | None = None,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin")),
):
    query = db.query(models.AuditLog)
    if user_id:
        query = query.filter(models.AuditLog.user_id == user_id)
    if action:
        query = query.filter(models.AuditLog.action == action)
    if entity_type:
        query = query.filter(models.AuditLog.entity_type == entity_type)
    if entity_id:
        query = query.filter(models.AuditLog.entity_id == entity_id)
    return query.order_by(models.AuditLog.id.desc()).limit(min(limit, 500)).all()

SLA_DAYS = 3
OPEN_STATUSES = ("New", "Assigned", "In Progress")
DONE_STATUSES = ("Completed", "Closed")
ALL_STATUSES = ("New", "Assigned", "In Progress", "Completed", "Closed", "Rejected")


def completion_times(db: Session):
    return (
        db.query(
            models.ComplaintHistory.complaint_id.label("complaint_id"),
            func.min(models.ComplaintHistory.created_at).label("completed_at"),
        )
        .filter(models.ComplaintHistory.to_status == "Completed")
        .group_by(models.ComplaintHistory.complaint_id)
        .subquery()
    )


def hours_or_none(value):
    return round(float(value), 1) if value is not None else None

@app.get("/dashboard/summary", response_model=schemas.DashboardSummary)
def dashboard_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*COMPLAINT_ROLES)),
):
    c = models.Complaint
    now = datetime.now(timezone.utc)

    rows = (
        scoped_complaints(db, current_user)
        .with_entities(c.status, func.count(c.id))
        .group_by(c.status)
        .all()
    )
    by_status = {name: 0 for name in ALL_STATUSES}
    by_status.update(dict(rows))

    open_q = scoped_complaints(db, current_user).filter(c.status.in_(OPEN_STATUSES))
    cut3 = now - timedelta(days=3)
    cut8 = now - timedelta(days=8)
    cut16 = now - timedelta(days=16)
    buckets = open_q.with_entities(
        func.count(c.id).filter(c.created_at > cut3),
        func.count(c.id).filter(c.created_at <= cut3, c.created_at > cut8),
        func.count(c.id).filter(c.created_at <= cut8, c.created_at > cut16),
        func.count(c.id).filter(c.created_at <= cut16),
    ).one()
    sla_breached = open_q.filter(c.created_at <= now - timedelta(days=SLA_DAYS)).count()

    done_at = completion_times(db)
    done_q = scoped_complaints(db, current_user).join(done_at, done_at.c.complaint_id == c.id)
    avg_hours = done_q.with_entities(
        func.avg(func.extract("epoch", done_at.c.completed_at - c.created_at)) / 3600
    ).scalar()
    done_total = done_q.with_entities(func.count(c.id)).scalar()
    within_sla = (
        done_q.filter(done_at.c.completed_at <= c.created_at + timedelta(days=SLA_DAYS))
        .with_entities(func.count(c.id))
        .scalar()
    )

    return schemas.DashboardSummary(
        total=sum(by_status.values()),
        pending=sum(by_status[s] for s in OPEN_STATUSES),
        completed=sum(by_status[s] for s in DONE_STATUSES),
        rejected=by_status["Rejected"],
        by_status=by_status,
        ageing=schemas.AgeingBuckets(
            days_0_2=buckets[0],
            days_3_7=buckets[1],
            days_8_15=buckets[2],
            days_16_plus=buckets[3],
        ),
        sla_days=SLA_DAYS,
        sla_breached=sla_breached,
        avg_turnaround_hours=hours_or_none(avg_hours),
        completed_within_sla_pct=round(100 * within_sla / done_total, 1) if done_total else None,
    )


@app.get("/dashboard/centres", response_model=list[schemas.CentreStats])
def dashboard_centres(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles(*ADMIN_ROLES)),
):
    c = models.Complaint
    sc = models.ServiceCentre
    sla_cutoff = datetime.now(timezone.utc) - timedelta(days=SLA_DAYS)
    rows = (
        db.query(
            sc.id, sc.name, sc.code, sc.city,
            func.count(c.id),
            func.count(c.id).filter(c.status.in_(OPEN_STATUSES)),
            func.count(c.id).filter(c.status.in_(DONE_STATUSES)),
            func.count(c.id).filter(c.status == "Rejected"),
            func.count(c.id).filter(c.status.in_(OPEN_STATUSES), c.created_at <= sla_cutoff),
        )
        .outerjoin(c, c.service_centre_id == sc.id)
        .group_by(sc.id)
        .order_by(sc.id)
        .all()
    )
    return [
        schemas.CentreStats(
            centre_id=r[0], name=r[1], code=r[2], city=r[3],
            total=r[4], pending=r[5], completed=r[6], rejected=r[7], sla_breached=r[8],
        )
        for r in rows
    ]


@app.get("/dashboard/technicians", response_model=list[schemas.TechnicianStats])
def dashboard_technicians(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(
        require_roles("Super Admin", "System Admin", "Service Centre Admin")
    ),
):
    c = models.Complaint
    query = (
        db.query(models.User)
        .join(models.Role, models.Role.id == models.User.role_id)
        .filter(models.Role.name == "Technician", models.User.is_active == True)
    )
    if current_user.role.name == "Service Centre Admin":
        query = query.filter(models.User.service_centre_id == current_user.service_centre_id)
    technicians = query.order_by(models.User.id).all()
    ids = [t.id for t in technicians]
    if not ids:
        return []

    counts = {
        r[0]: (r[1], r[2])
        for r in db.query(
            c.technician_id,
            func.count(c.id).filter(c.status.in_(OPEN_STATUSES)),
            func.count(c.id).filter(c.status.in_(DONE_STATUSES)),
        )
        .filter(c.technician_id.in_(ids))
        .group_by(c.technician_id)
        .all()
    }
    done_at = completion_times(db)
    averages = {
        r[0]: r[1]
        for r in db.query(
            c.technician_id,
            func.avg(func.extract("epoch", done_at.c.completed_at - c.created_at)) / 3600,
        )
        .join(done_at, done_at.c.complaint_id == c.id)
        .filter(c.technician_id.in_(ids))
        .group_by(c.technician_id)
        .all()
    }
    return [
        schemas.TechnicianStats(
            technician_id=t.id,
            full_name=t.full_name,
            service_centre_id=t.service_centre_id,
            open_count=counts.get(t.id, (0, 0))[0],
            completed_count=counts.get(t.id, (0, 0))[1],
            avg_turnaround_hours=hours_or_none(averages.get(t.id)),
        )
        for t in technicians
    ]

@app.get("/roles")
def list_roles(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin", "System Admin")),
):
    return [{"id": r.id, "name": r.name} for r in db.query(models.Role).order_by(models.Role.id).all()]


@app.get("/users", response_model=list[schemas.UserListOut])
def list_users(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin", "System Admin")),
):
    roles = {r.id: r.name for r in db.query(models.Role).all()}
    centres = {c.id: c.name for c in db.query(models.ServiceCentre).all()}
    users = db.query(models.User).order_by(models.User.id).all()
    return [
        schemas.UserListOut(
            id=u.id,
            full_name=u.full_name,
            email=u.email,
            mobile=u.mobile,
            role_id=u.role_id,
            role_name=roles.get(u.role_id, ""),
            is_active=u.is_active,
            service_centre_id=u.service_centre_id,
            service_centre_name=centres.get(u.service_centre_id),
        )
        for u in users
    ]


@app.put("/users/{user_id}", response_model=schemas.UserOut)
def update_user(
    user_id: int,
    data: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("Super Admin", "System Admin")),
):
    target = db.query(models.User).filter(models.User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")

    current_role = db.query(models.Role).filter(models.Role.id == current_user.role_id).first()
    target_role = db.query(models.Role).filter(models.Role.id == target.role_id).first()
    if (
        current_role.name == "System Admin"
        and target_role.name in ("Super Admin", "System Admin")
        and target.id != current_user.id
    ):
        raise HTTPException(status_code=403, detail="System Admin cannot change this user")

    fields = data.model_fields_set
    changes = []

    if "full_name" in fields and data.full_name and data.full_name.strip():
        target.full_name = data.full_name.strip()
        changes.append("name")

    if "mobile" in fields and data.mobile and data.mobile != target.mobile:
        clash = db.query(models.User).filter(
            models.User.mobile == data.mobile, models.User.id != target.id
        ).first()
        if clash:
            raise HTTPException(status_code=400, detail="Mobile already registered")
        target.mobile = data.mobile
        changes.append("mobile")

    if "service_centre_id" in fields:
        needs_centre = target_role.name in ("Service Centre Admin", "Technician")
        if not needs_centre:
            raise HTTPException(status_code=400, detail="This role cannot belong to a service centre")
        centre = db.query(models.ServiceCentre).filter(
            models.ServiceCentre.id == data.service_centre_id,
            models.ServiceCentre.is_active == True,
        ).first()
        if not centre:
            raise HTTPException(status_code=400, detail="Service centre not found or inactive")
        target.service_centre_id = data.service_centre_id
        changes.append("service centre")

    if "password" in fields and data.password:
        target.password_hash = hash_password(data.password)
        changes.append("password reset")

    if "is_active" in fields and data.is_active is not None and data.is_active != target.is_active:
        if target.id == current_user.id and data.is_active is False:
            raise HTTPException(status_code=400, detail="You cannot deactivate your own account")
        target.is_active = data.is_active
        add_audit(
            db, current_user,
            "USER_ACTIVATED" if data.is_active else "USER_DEACTIVATED",
            "user", target.id, f"Role: {target_role.name}",
        )

    if changes:
        add_audit(db, current_user, "USER_UPDATED", "user", target.id, ", ".join(changes))
    db.commit()
    db.refresh(target)
    return target