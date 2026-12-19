from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.db import SessionLocal
from app.models.scan import FindingRecord, Scan


def create_scan(owner: str, repository: str, user_id: str | None = None) -> str:
    with SessionLocal() as db:
        scan = Scan(owner=owner, repository=repository, status="QUEUED", user_id=user_id)
        db.add(scan)
        db.commit()
        return scan.id


def update_scan(scan_id: str, **fields) -> None:
    with SessionLocal() as db:
        scan = db.get(Scan, scan_id)
        if scan is None:
            return
        for key, value in fields.items():
            setattr(scan, key, value)
        db.commit()


def save_result(scan_id: str, result: dict) -> None:
    with SessionLocal() as db:
        scan = db.get(Scan, scan_id)
        if scan is None:
            return

        scan.status = "COMPLETED"
        scan.summary = result.get("summary")
        scan.errors = result.get("errors")
        scan.ai_analysis = result.get("ai_analysis")
        scan.ai_error = result.get("ai_error")
        scan.finished_at = datetime.now(timezone.utc)

        for item in result.get("findings", []):
            scan.findings.append(FindingRecord(**item))

        db.commit()


def fail_scan(scan_id: str, error: str) -> None:
    update_scan(
        scan_id,
        status="FAILED",
        error=error,
        finished_at=datetime.now(timezone.utc),
    )


def recover_stale_scans() -> None:
    """Mark scans that were running when the server stopped as failed."""
    with SessionLocal() as db:
        scans = db.scalars(
            select(Scan).where(Scan.status.in_(["QUEUED", "RUNNING"]))
        ).all()

        for scan in scans:
            scan.status = "FAILED"
            scan.error = "Scan was interrupted by a server restart."
            scan.finished_at = datetime.now(timezone.utc)

        db.commit()


def get_scan(scan_id: str, user_id: str | None = None) -> dict | None:
    with SessionLocal() as db:
        scan = db.get(Scan, scan_id, options=[selectinload(Scan.findings)])
        if scan is None:
            return None
        if user_id is not None and scan.user_id != user_id:
            return None
        return _scan_to_dict(scan)


def list_scans(user_id: str | None = None, limit: int = 20) -> list[dict]:
    with SessionLocal() as db:
        query = select(Scan)
        if user_id is not None:
            query = query.where(Scan.user_id == user_id)

        scans = db.scalars(
            query.order_by(Scan.created_at.desc()).limit(limit)
        ).all()

        return [_scan_summary(scan) for scan in scans]


def _scan_to_dict(scan: Scan) -> dict:
    result = None
    if scan.status == "COMPLETED":
        result = {
            "summary": scan.summary or {"total": 0, "severity": {}, "tools": {}},
            "findings": [
                {
                    "tool": finding.tool,
                    "severity": finding.severity,
                    "title": finding.title,
                    "message": finding.message,
                    "file": finding.file,
                    "line": finding.line,
                    "category": finding.category,
                    "recommendation": finding.recommendation,
                    "package": finding.package,
                    "fingerprint": finding.fingerprint,
                }
                for finding in scan.findings
            ],
            "errors": scan.errors or {},
            "ai_analysis": scan.ai_analysis,
            "ai_error": scan.ai_error,
        }

    return {
        "owner": scan.owner,
        "repository": scan.repository,
        "status": scan.status,
        "result": result,
        "error": scan.error,
    }


def _scan_summary(scan: Scan) -> dict:
    return {
        "job_id": scan.id,
        "owner": scan.owner,
        "repository": scan.repository,
        "status": scan.status,
        "created_at": scan.created_at.isoformat() if scan.created_at else None,
        "summary": scan.summary,
    }
