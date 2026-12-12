from getpass import getpass

import models
from database import SessionLocal
from security import hash_password

db = SessionLocal()
role = db.query(models.Role).filter_by(name="Super Admin").first()

full_name = input("Full name: ")
email = input("Email: ")
mobile = input("Mobile: ")
password = getpass("Password: ")

db.add(models.User(
    full_name=full_name,
    email=email,
    mobile=mobile,
    password_hash=hash_password(password),
    role_id=role.id,
))
db.commit()
db.close()
print("Super Admin created")