from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_optional_current_user
from app.models.user import User
from app.models.report import Report, ReportStatus
from app.schemas.report import ReportCreate, ReportOut

router = APIRouter(prefix="/reports", tags=["Reports & Complaints"])

@router.post("", response_model=ReportOut, status_code=status.HTTP_201_CREATED)
def submit_report(
    report_in: ReportCreate,
    current_user: User = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """Public customer/visitor endpoint to report food safety issues, inaccurate details, or suspicious sellers."""
    report = Report(
        report_type=report_in.report_type,
        target_id=report_in.target_id,
        target_name=report_in.target_name,
        reason=report_in.reason,
        description=report_in.description,
        reporter_email=report_in.reporter_email.strip(),
        reporter_user_id=current_user.id if current_user else None,
        status=ReportStatus.OPEN.value
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report
