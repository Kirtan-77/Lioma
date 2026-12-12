from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

import models
import schemas
from database import get_db
from deps import get_current_user, require_roles
from security import hash_password, verify_password, create_access_token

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

