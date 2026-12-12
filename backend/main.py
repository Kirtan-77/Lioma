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

    new_user = models.User(
        full_name=user.full_name,
        email=user.email,
        mobile=user.mobile,
        password_hash=hash_password(user.password),
        role_id=user.role_id,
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