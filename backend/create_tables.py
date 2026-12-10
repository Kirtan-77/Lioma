from database import Base, engine, SessionLocal
import models

Base.metadata.create_all(bind=engine)

ROLES = [
    "Super Admin",
    "System Admin",
    "Service Centre Admin",
    "Technician",
    "Dealer/Distributor",
    "Salesman",
]

db = SessionLocal()
for name in ROLES:
    if not db.query(models.Role).filter_by(name=name).first():
        db.add(models.Role(name=name))
db.commit()
db.close()

print("Tables ready, roles added")