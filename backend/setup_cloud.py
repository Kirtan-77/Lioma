"""
One-time setup for a fresh (cloud) database: demo accounts, centres, product, demo data.

Needs these environment variables (set them in the terminal, do not write them in code):
    DATABASE_URL     the cloud database address
    ADMIN_EMAIL      login email of the Super Admin
    ADMIN_PASSWORD   password of the Super Admin (make it strong, at least 12 characters)
    DEMO_PASSWORD    one shared password for the demo accounts (share it only with testers)

Run from the backend folder after create_tables.py:
    python setup_cloud.py
"""
import os
import sys

from database import SessionLocal
from models import Product, Role, ServiceCentre, User
from security import hash_password
from seed_demo import seed

CENTRES = [
    ("MUM01", "Lioma Service Centre Mumbai", "Mumbai", "Maharashtra", "400001"),
    ("PUN01", "Lioma Service Centre Pune", "Pune", "Maharashtra", "411001"),
]

# (email, full name, mobile, role id, centre code or None)
DEMO_USERS = [
    ("sysadmin@example.com", "Demo System Admin", "9000000101", 2, None),
    ("cadmin.mumbai@example.com", "Demo Centre Admin Mumbai", "9000000102", 3, "MUM01"),
    ("cadmin.pune@example.com", "Demo Centre Admin Pune", "9000000103", 3, "PUN01"),
    ("tech.mumbai1@example.com", "Demo Technician Mumbai 1", "9000000104", 4, "MUM01"),
    ("tech.mumbai2@example.com", "Demo Technician Mumbai 2", "9000000105", 4, "MUM01"),
    ("tech.pune1@example.com", "Demo Technician Pune 1", "9000000106", 4, "PUN01"),
    ("tech.pune2@example.com", "Demo Technician Pune 2", "9000000107", 4, "PUN01"),
]


def need(name: str, min_length: int = 1) -> str:
    value = os.getenv(name, "")
    if len(value) < min_length:
        print(f"Set the {name} environment variable first (at least {min_length} characters).")
        sys.exit(1)
    return value


def main():
    admin_email = need("ADMIN_EMAIL")
    admin_password = need("ADMIN_PASSWORD", 12)
    demo_password = need("DEMO_PASSWORD", 8)

    db = SessionLocal()
    try:
        if db.query(Role).count() < 6:
            print("Roles are missing. Run 'python create_tables.py' first.")
            return

        centres = {}
        for code, name, city, state, pincode in CENTRES:
            centre = db.query(ServiceCentre).filter(ServiceCentre.code == code).first()
            if not centre:
                centre = ServiceCentre(code=code, name=name, city=city, state=state, pincode=pincode)
                db.add(centre)
                db.flush()
            centres[code] = centre

        if not db.query(Product).filter(Product.model_number == "LWP-X1").first():
            db.add(Product(name="Lioma Demo Product X1", model_number="LWP-X1", category="Demo", warranty_months=12))

        if not db.query(User).filter(User.email == admin_email).first():
            db.add(
                User(
                    full_name="Super Admin",
                    email=admin_email,
                    mobile="9000000100",
                    password_hash=hash_password(admin_password),
                    role_id=1,
                )
            )

        demo_hash = hash_password(demo_password)
        for email, name, mobile, role_id, code in DEMO_USERS:
            if not db.query(User).filter(User.email == email).first():
                db.add(
                    User(
                        full_name=name,
                        email=email,
                        mobile=mobile,
                        password_hash=demo_hash,
                        role_id=role_id,
                        service_centre_id=centres[code].id if code else None,
                    )
                )
        db.commit()
        print("Accounts, centres and product are ready.")

        seed(db)
    finally:
        db.close()


if __name__ == "__main__":
    main()