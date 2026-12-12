from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

import models
import schemas
from database import get_db
from deps import get_current_user, require_roles
from security import hash_password, verify_password, create_access_token
from dateutil.relativedelta import relativedelta

app = FastAPI()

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
    db.commit()
    db.refresh(new_user)
    return new_user


@app.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form.username).first()
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Wrong email or password")
    if not user.is_active:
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

