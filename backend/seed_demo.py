"""
Demo data for Lioma CRM.

All names, phone numbers and serials below are FAKE (dummy) data.
Run from the backend folder:

    python seed_demo.py            # add demo data
    python seed_demo.py --clear    # remove only the demo data again
"""
import random
import sys
from datetime import datetime, timedelta, timezone

from database import SessionLocal
from models import (
    Complaint,
    ComplaintHistory,
    Customer,
    Notification,
    OtpRecord,
    Product,
    ProductSerial,
    ServiceCentre,
    User,
)

SUPER_ADMIN_ROLE = 1
CENTRE_ADMIN_ROLE = 3
TECHNICIAN_ROLE = 4

DEMO_MOBILE_PREFIX = "90000002"  # demo customers: 9000000201, 9000000202, ...
DEMO_SERIAL_PREFIX = "DEMO-"

NAMES = [
    "Amit Verma", "Neha Kulkarni", "Rohan Desai", "Sneha Iyer", "Vikram Joshi",
    "Pooja Nair", "Arjun Mehta", "Kavita Rao", "Sanjay Patil", "Anita Shah",
    "Deepak Singh", "Meera Pillai", "Rahul Gupta", "Isha Kapoor", "Nitin More",
    "Sunita Bhat",
]

ISSUES = [
    "Device does not switch on",
    "Water leakage from the bottom of the unit",
    "Display shows an error code and stops working",
    "Unusual noise while the unit is running",
    "Unit stops after a few minutes of use",
    "Remote control is not responding",
    "Power cable and adapter are overheating",
    "Output is weak even after cleaning the filter",
    "Unit trips the power supply when switched on",
    "Buttons on the front panel are not working",
]

# (status, age in days, hours the technician took to complete)
PLAN = [
    ("New", 0, 0), ("New", 1, 0), ("New", 5, 0), ("New", 9, 0),
    ("Assigned", 1, 0), ("Assigned", 3, 0), ("Assigned", 7, 0), ("Assigned", 12, 0),
    ("In Progress", 2, 0), ("In Progress", 4, 0), ("In Progress", 8, 0), ("In Progress", 17, 0),
    ("Completed", 2, 30), ("Completed", 3, 20), ("Completed", 5, 30),
    ("Completed", 9, 60), ("Completed", 11, 45), ("Completed", 14, 96),
    ("Completed", 20, 50),
    ("Closed", 15, 24), ("Closed", 22, 36), ("Closed", 25, 48),
    ("Closed", 30, 70), ("Closed", 40, 40), ("Closed", 60, 100),
    ("Rejected", 6, 0), ("Rejected", 20, 0),
]


def clear_demo(db):
    customers = db.query(Customer).filter(Customer.mobile.like(DEMO_MOBILE_PREFIX + "%")).all()
    customer_ids = [c.id for c in customers]
    complaint_ids = []
    if customer_ids:
        complaint_ids = [
            row[0]
            for row in db.query(Complaint.id).filter(Complaint.customer_id.in_(customer_ids)).all()
        ]
    if complaint_ids:
        db.query(Notification).filter(Notification.complaint_id.in_(complaint_ids)).delete(synchronize_session=False)
        db.query(OtpRecord).filter(OtpRecord.complaint_id.in_(complaint_ids)).delete(synchronize_session=False)
        db.query(ComplaintHistory).filter(ComplaintHistory.complaint_id.in_(complaint_ids)).delete(synchronize_session=False)
        db.query(Complaint).filter(Complaint.id.in_(complaint_ids)).delete(synchronize_session=False)
    db.query(ProductSerial).filter(ProductSerial.serial_number.like(DEMO_SERIAL_PREFIX + "%")).delete(synchronize_session=False)
    if customer_ids:
        db.query(Customer).filter(Customer.id.in_(customer_ids)).delete(synchronize_session=False)
    db.commit()
    print(f"Removed {len(complaint_ids)} demo complaints and {len(customer_ids)} demo customers.")


def add_history(db, complaint, from_status, to_status, when, by, note=None):
    db.add(
        ComplaintHistory(
            complaint_id=complaint.id,
            from_status=from_status,
            to_status=to_status,
            changed_by=by,
            note=note,
            created_at=when,
        )
    )


def seed(db):
    if db.query(Customer).filter(Customer.mobile.like(DEMO_MOBILE_PREFIX + "%")).first():
        print("Demo data already exists. Run 'python seed_demo.py --clear' first to remove it.")
        return

    rng = random.Random(42)
    now = datetime.now(timezone.utc)

    super_admin = db.query(User).filter(User.role_id == SUPER_ADMIN_ROLE).order_by(User.id).first()
    product = db.query(Product).filter(Product.is_active == True).order_by(Product.id).first()  # noqa: E712
    if not super_admin or not product:
        print("Need at least one Super Admin user and one product in the database first.")
        return

    # Only centres that have at least one active technician can get assigned complaints.
    centres = []
    for centre in db.query(ServiceCentre).filter(ServiceCentre.is_active == True).order_by(ServiceCentre.id).all():  # noqa: E712
        techs = (
            db.query(User)
            .filter(User.role_id == TECHNICIAN_ROLE, User.service_centre_id == centre.id, User.is_active == True)  # noqa: E712
            .all()
        )
        admin = (
            db.query(User)
            .filter(User.role_id == CENTRE_ADMIN_ROLE, User.service_centre_id == centre.id)
            .first()
        )
        if techs:
            centres.append({"centre": centre, "techs": techs, "admin": admin or super_admin})
    if not centres:
        print("No service centre has a technician yet. Create technicians first.")
        return

    # Customers, split between the centres.
    customers = []
    for i, name in enumerate(NAMES, start=1):
        c = centres[(i - 1) % len(centres)]["centre"]
        customer = Customer(
            full_name=name,
            mobile=f"{DEMO_MOBILE_PREFIX}{i:02d}",
            address=f"Demo Address {i}, Sample Road",
            city=c.city,
            state=c.state,
            pincode="400001",
            created_by=super_admin.id,
        )
        db.add(customer)
        customers.append((customer, c.id))
    db.flush()

    created = 0
    for n, (status, age_days, took_hours) in enumerate(PLAN):
        customer, centre_id = customers[n % len(customers)]
        info = next(x for x in centres if x["centre"].id == centre_id)
        tech = rng.choice(info["techs"])
        admin = info["admin"]

        purchase = (now - timedelta(days=age_days + rng.randint(20, 600))).date()
        serial = ProductSerial(
            serial_number=f"{DEMO_SERIAL_PREFIX}{n + 1:04d}",
            product_id=product.id,
            customer_id=customer.id,
            purchase_date=purchase,
            warranty_start=purchase,
            warranty_end=purchase + timedelta(days=30 * product.warranty_months),
        )
        db.add(serial)
        db.flush()

        t0 = now - timedelta(days=age_days, hours=rng.randint(0, 5))
        complaint = Complaint(
            customer_id=customer.id,
            serial_id=serial.id,
            service_centre_id=centre_id,
            issue_description=rng.choice(ISSUES),
            warranty_status=serial.warranty_status,
            status="New",
            created_by=super_admin.id,
            created_at=t0,
            updated_at=t0,
            complaint_number=f"TMP-{n}",
        )
        db.add(complaint)
        db.flush()
        complaint.complaint_number = f"LCR-{t0.year}-{complaint.id:06d}"

        def at(hours):
            return min(t0 + timedelta(hours=hours), now)

        add_history(db, complaint, None, "New", t0, super_admin.id, "Complaint registered")
        last = t0

        if status != "New":
            complaint.technician_id = tech.id
            last = at(3)
            add_history(db, complaint, "New", "Assigned", last, admin.id, f"Assigned to {tech.full_name}")

        if status == "Rejected":
            last = at(20)
            add_history(
                db, complaint, "Assigned", "Rejected", last, tech.id,
                "Rejected after customer OTP check: customer says the problem was already fixed (demo data)",
            )

        if status in ("In Progress", "Completed", "Closed"):
            last = at(5)
            add_history(db, complaint, "Assigned", "In Progress", last, tech.id, "Visited the customer")

        if status in ("Completed", "Closed"):
            last = at(max(took_hours, 6))
            complaint.service_notes = "Checked the unit and replaced the faulty part. Tested for 15 minutes (demo data)."
            complaint.visit_date = last.date()
            complaint.customer_remarks = "Customer is satisfied (demo data)"
            add_history(db, complaint, "In Progress", "Completed", last, tech.id, "Work completed")

        if status == "Closed":
            last = at(max(took_hours, 6) + 20)
            add_history(db, complaint, "Completed", "Closed", last, admin.id, "Verified and closed")

        complaint.status = status
        complaint.updated_at = last
        created += 1

    db.commit()
    print(f"Added {created} demo complaints, {len(customers)} demo customers across {len(centres)} centres.")
    print("Remove them anytime with: python seed_demo.py --clear")


if __name__ == "__main__":
    db = SessionLocal()
    try:
        if "--clear" in sys.argv:
            clear_demo(db)
        else:
            seed(db)
    finally:
        db.close()