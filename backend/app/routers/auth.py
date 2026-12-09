from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.student import StudentRegister, StudentLogin, TokenResponse, StudentProfileResponse
from app.services.auth_service import register_student, login_student

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(data: StudentRegister, db: Session = Depends(get_db)):
    """Register a new student account."""
    student, token = register_student(db, data)
    profile = StudentProfileResponse(
        id=student.id,
        name=student.name,
        email=student.email,
        topic=student.topic,
        goal=student.goal,
        daily_minutes=student.daily_minutes,
        level=student.level,
        role=student.role,
        streak_days=student.streak_days,
        last_active_date=str(student.last_active_date),
        created_at=student.created_at.isoformat()
    )
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        student=profile
    )


@router.post("/login", response_model=TokenResponse)
def login(data: StudentLogin, db: Session = Depends(get_db)):
    """Authenticate an existing account and return JWT token."""
    student, token = login_student(db, data.email, data.password)
    profile = StudentProfileResponse(
        id=student.id,
        name=student.name,
        email=student.email,
        topic=student.topic,
        goal=student.goal,
        daily_minutes=student.daily_minutes,
        level=student.level,
        role=student.role,
        streak_days=student.streak_days,
        last_active_date=str(student.last_active_date),
        created_at=student.created_at.isoformat()
    )
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        student=profile
    )


@router.post("/admin/login", response_model=TokenResponse)
def admin_login(data: StudentLogin, db: Session = Depends(get_db)):
    """Dedicated Administrator authentication endpoint. Strictly validates admin privileges."""
    from app.database.init_db import ensure_single_admin
    ensure_single_admin(db)
    student, token = login_student(db, data.email, data.password)
    if student.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. This account does not possess administrator privileges. Please log in at the Student Portal."
        )

    profile = StudentProfileResponse(
        id=student.id,
        name=student.name,
        email=student.email,
        topic=student.topic,
        goal=student.goal,
        daily_minutes=student.daily_minutes,
        level=student.level,
        role=student.role,
        streak_days=student.streak_days,
        last_active_date=str(student.last_active_date),
        created_at=student.created_at.isoformat()
    )
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        student=profile
    )


@router.post("/student/login", response_model=TokenResponse)
def student_login(data: StudentLogin, db: Session = Depends(get_db)):
    """Dedicated Student authentication endpoint. Strictly validates student accounts."""
    student, token = login_student(db, data.email, data.password)
    if student.role != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has administrative privileges. Please log in at the Administrator Portal (/admin/login)."
        )

    profile = StudentProfileResponse(
        id=student.id,
        name=student.name,
        email=student.email,
        topic=student.topic,
        goal=student.goal,
        daily_minutes=student.daily_minutes,
        level=student.level,
        role=student.role,
        streak_days=student.streak_days,
        last_active_date=str(student.last_active_date),
        created_at=student.created_at.isoformat()
    )
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        student=profile
    )

