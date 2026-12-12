import models


def add_audit(db, user, action, entity_type, entity_id=None, details=None):
    db.add(models.AuditLog(
        user_id=user.id if user else None,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        details=details,
    ))