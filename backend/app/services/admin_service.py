"""Administrative business logic and database analytics service for LearnMate AI.

Encapsulates platform overview metrics, weekly engagement trends, velocity tracking,
student management, topic/lesson content operations, and student study plan administration.
"""

from typing import List, Optional, Dict, Any
from datetime import date, timedelta
import uuid
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.student import Student
from app.models.quiz import Topic, Lesson, Quiz, QuizAttempt, PlacementResult
from app.models.study_plan import StudyPlan, StudyModule
from app.models.progress import ActivityLog, PlatformDailyMetric


def get_overview_metrics(db: Session) -> Dict[str, Any]:
    """Retrieve top-level platform metrics for the administrator."""
    total_students = (
        db.query(func.count(Student.id)).filter(Student.role == "student").scalar() or 0
    )
    total_topics = db.query(func.count(Topic.id)).scalar() or 0
    total_lessons = db.query(func.count(Lesson.id)).scalar() or 0
    total_quizzes = db.query(func.count(Quiz.id)).scalar() or 0
    total_attempts = db.query(func.count(QuizAttempt.id)).scalar() or 0
    avg_score = db.query(func.avg(QuizAttempt.percentage)).scalar() or 0.0

    return {
        "totalStudents": total_students,
        "totalTopics": total_topics,
        "totalLessons": total_lessons,
        "totalQuizzes": total_quizzes,
        "totalAttempts": total_attempts,
        "averageScore": round(float(avg_score), 1),
    }


def calculate_analytics_data(db: Session) -> Dict[str, Any]:
    """Retrieve dynamic platform analytics, 7-day activity trends, and learning velocity."""
    today = date.today()

    # 1. Weekly 7-Day Activity Trends from database
    weekly_trends = []
    for i in range(6, -1, -1):
        day_date = today - timedelta(days=i)
        day_iso = day_date.strftime("%Y-%m-%d")
        day_name = day_date.strftime("%a")

        mins = (
            db.query(func.coalesce(func.sum(ActivityLog.minutes), 0))
            .filter(ActivityLog.date_iso == day_iso)
            .scalar()
            or 0
        )

        quizzes = (
            db.query(func.count(QuizAttempt.id))
            .filter(func.date(QuizAttempt.completed_at) == day_date)
            .scalar()
            or 0
        )

        # Sync PlatformDailyMetric table
        pdm = db.query(PlatformDailyMetric).filter(PlatformDailyMetric.date_iso == day_iso).first()
        if pdm:
            if mins > 0 and pdm.total_minutes != mins:
                pdm.total_minutes = mins
            if quizzes > 0 and pdm.quiz_attempts_count != quizzes:
                pdm.quiz_attempts_count = quizzes
        elif mins > 0 or quizzes > 0:
            pdm = PlatformDailyMetric(
                date_iso=day_iso,
                day_name=day_name,
                total_minutes=int(mins),
                quiz_attempts_count=int(quizzes),
                active_students=1,
            )
            db.add(pdm)

        weekly_trends.append(
            {"day": day_name, "date": day_iso, "minutes": int(mins), "quizzes": int(quizzes)}
        )

    db.commit()

    # 2. Topic Performance & Mastery vs 80% Benchmark
    topics = db.query(Topic).all()
    topic_performance = []
    for t in topics:
        avg_score = (
            db.query(func.avg(QuizAttempt.percentage))
            .filter(
                (QuizAttempt.topic.ilike(f"%{t.title}%"))
                | (QuizAttempt.quiz_title.ilike(f"%{t.title}%"))
                | (QuizAttempt.topic.ilike(f"%{t.id}%"))
            )
            .scalar()
        )

        attempts_count = (
            db.query(func.count(QuizAttempt.id))
            .filter(
                (QuizAttempt.topic.ilike(f"%{t.title}%"))
                | (QuizAttempt.quiz_title.ilike(f"%{t.title}%"))
                | (QuizAttempt.topic.ilike(f"%{t.id}%"))
            )
            .scalar()
            or 0
        )

        score_val = round(float(avg_score), 1) if avg_score is not None else 0.0

        topic_performance.append(
            {
                "topic": t.title,
                "score": score_val,
                "target": 80,
                "attempts": attempts_count,
                "lessons": t.total_lessons,
                "category": t.category,
            }
        )

    if not topic_performance:
        distinct_topics = (
            db.query(QuizAttempt.topic, func.avg(QuizAttempt.percentage), func.count(QuizAttempt.id))
            .group_by(QuizAttempt.topic)
            .all()
        )
        for top, avg_s, att_cnt in distinct_topics:
            topic_performance.append(
                {
                    "topic": top,
                    "score": round(float(avg_s), 1) if avg_s else 0.0,
                    "target": 80,
                    "attempts": att_cnt,
                    "lessons": 5,
                    "category": "Computer Science",
                }
            )

    # 3. Overall Platform Metrics & Learning Velocity
    total_minutes = db.query(func.coalesce(func.sum(ActivityLog.minutes), 0)).scalar() or 0
    total_quizzes = db.query(func.count(QuizAttempt.id)).scalar() or 0
    total_completed_modules = (
        db.query(func.count(StudyModule.id)).filter(StudyModule.completed == True).scalar() or 0
    )

    students = db.query(Student).filter(Student.role == "student").all()
    avg_streak = round(sum(s.streak_days for s in students) / len(students)) if students else 0
    avg_daily_minutes = (
        round(sum(s.daily_minutes for s in students) / len(students)) if students else 30
    )

    return {
        "weeklyTrends": weekly_trends,
        "topicPerformance": topic_performance,
        "velocity": {
            "totalStudyMinutes": int(total_minutes),
            "totalQuizAttempts": int(total_quizzes),
            "totalCompletedModules": int(total_completed_modules),
            "avgStreak": avg_streak,
            "avgDailyCommitment": avg_daily_minutes,
        },
    }


def list_students_with_stats(db: Session) -> List[Dict[str, Any]]:
    """List all students registered on the platform with their learning statistics."""
    students = db.query(Student).order_by(Student.created_at.desc()).all()
    results = []
    for s in students:
        attempts_count = (
            db.query(func.count(QuizAttempt.id)).filter(QuizAttempt.student_id == s.id).scalar()
            or 0
        )
        completed_modules = (
            db.query(func.count(StudyModule.id))
            .join(StudyPlan, StudyModule.plan_id == StudyPlan.id)
            .filter(StudyPlan.student_id == s.id, StudyModule.completed == True)
            .scalar()
            or 0
        )
        results.append(
            {
                "id": s.id,
                "name": s.name,
                "email": s.email,
                "topic": s.topic,
                "goal": s.goal,
                "dailyMinutes": s.daily_minutes,
                "level": s.level,
                "role": s.role,
                "streakDays": s.streak_days,
                "lastActiveDate": str(s.last_active_date),
                "createdAt": s.created_at.isoformat(),
                "quizzesCount": attempts_count,
                "completedModules": completed_modules,
            }
        )
    return results


def delete_student_account(student_id: str, admin_id: str, db: Session) -> Dict[str, str]:
    """Delete a student and associated learning data with safety checks."""
    if admin_id == student_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot delete their own active account.",
        )

    target = db.query(Student).filter(Student.id == student_id).first()
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")

    name = target.name
    email = target.email
    db.delete(target)
    db.commit()
    return {"message": f"Student {name} ({email}) deleted successfully."}


def create_topic_record(data: dict, db: Session) -> Dict[str, Any]:
    """Create a new learning curriculum topic."""
    topic_id = data.get("id") or f"topic-{uuid.uuid4().hex[:6]}"
    existing = db.query(Topic).filter(Topic.id == topic_id).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Topic ID already exists"
        )

    total_days = int(data.get("totalDays", data.get("total_days", 7)))
    total_days = max(1, min(60, total_days))

    topic = Topic(
        id=topic_id,
        title=data.get("title", "New Topic"),
        description=data.get("description", ""),
        category=data.get("category", "General Computing"),
        difficulty=data.get("difficulty", "All Levels"),
        total_lessons=int(data.get("totalLessons", data.get("total_lessons", 0))),
        total_days=total_days,
    )
    db.add(topic)
    db.commit()
    db.refresh(topic)
    return {
        "id": topic.id,
        "title": topic.title,
        "description": topic.description,
        "category": topic.category,
        "difficulty": topic.difficulty,
        "totalLessons": topic.total_lessons,
        "totalDays": topic.total_days,
    }


def update_topic_record(topic_id: str, data: dict, db: Session) -> Dict[str, Any]:
    """Update an existing curriculum topic and its duration."""
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=f"Topic '{topic_id}' not found"
        )

    if "title" in data and data["title"]:
        topic.title = data["title"].strip()
    if "description" in data and data["description"] is not None:
        topic.description = data["description"].strip()
    if "category" in data and data["category"]:
        topic.category = data["category"].strip()
    if "difficulty" in data and data["difficulty"]:
        topic.difficulty = data["difficulty"].strip()
    if "totalLessons" in data or "total_lessons" in data:
        topic.total_lessons = int(data.get("totalLessons", data.get("total_lessons", topic.total_lessons)))
    if "totalDays" in data or "total_days" in data:
        days_val = int(data.get("totalDays", data.get("total_days", getattr(topic, "total_days", 7) or 7)))
        topic.total_days = max(1, min(60, days_val))

    db.commit()
    db.refresh(topic)
    return {
        "id": topic.id,
        "title": topic.title,
        "description": topic.description,
        "category": topic.category,
        "difficulty": topic.difficulty,
        "totalLessons": topic.total_lessons,
        "totalDays": topic.total_days,
    }


def delete_topic_record(topic_id: str, db: Session) -> Dict[str, str]:
    """Delete a topic and its associated lessons."""
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")

    title = topic.title
    db.delete(topic)
    db.commit()
    return {"message": f"Topic '{title}' deleted successfully."}


def create_lesson_record(data: dict, db: Session) -> Dict[str, Any]:
    """Add a new lesson to an existing topic."""
    topic_id = data.get("topicId") or data.get("topic_id")
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target topic not found")

    lesson_id = data.get("id") or f"lesson-{uuid.uuid4().hex[:6]}"
    lesson = Lesson(
        id=lesson_id,
        topic_id=topic.id,
        title=data.get("title", "New Lesson"),
        difficulty=data.get("difficulty", "Beginner"),
        summary=data.get("summary", ""),
        content=data.get("content", "# New Lesson Content"),
        key_takeaways=data.get("keyTakeaways", data.get("key_takeaways", [])),
        order_index=int(data.get("orderIndex", data.get("order_index", 1))),
    )
    db.add(lesson)
    topic.total_lessons += 1
    db.commit()
    db.refresh(lesson)
    return {
        "id": lesson.id,
        "topicId": lesson.topic_id,
        "title": lesson.title,
        "difficulty": lesson.difficulty,
        "summary": lesson.summary,
        "content": lesson.content,
        "keyTakeaways": lesson.key_takeaways or [],
        "orderIndex": lesson.order_index,
    }


def list_lessons_records(topic_id: Optional[str], db: Session) -> List[Dict[str, Any]]:
    """Retrieve all lessons, optionally filtered by topic."""
    query = db.query(Lesson)
    if topic_id:
        query = query.filter(Lesson.topic_id == topic_id)
    lessons = query.order_by(Lesson.order_index).all()
    return [
        {
            "id": l.id,
            "topicId": l.topic_id,
            "title": l.title,
            "difficulty": l.difficulty,
            "summary": l.summary,
            "content": l.content,
            "keyTakeaways": l.key_takeaways or [],
            "orderIndex": l.order_index,
        }
        for l in lessons
    ]


def update_lesson_record(lesson_id: str, data: dict, db: Session) -> Dict[str, Any]:
    """Edit an existing lesson."""
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")

    if "title" in data and data["title"]:
        lesson.title = data["title"].strip()
    if "difficulty" in data and data["difficulty"]:
        lesson.difficulty = data["difficulty"].strip()
    if "summary" in data:
        lesson.summary = data["summary"].strip()
    if "content" in data:
        lesson.content = data["content"]
    if "keyTakeaways" in data or "key_takeaways" in data:
        lesson.key_takeaways = data.get("keyTakeaways", data.get("key_takeaways", []))
    if "topicId" in data or "topic_id" in data:
        new_topic_id = data.get("topicId") or data.get("topic_id")
        if new_topic_id and new_topic_id != lesson.topic_id:
            lesson.topic_id = new_topic_id

    db.commit()
    db.refresh(lesson)
    return {
        "id": lesson.id,
        "topicId": lesson.topic_id,
        "title": lesson.title,
        "difficulty": lesson.difficulty,
        "summary": lesson.summary,
        "content": lesson.content,
        "keyTakeaways": lesson.key_takeaways or [],
        "orderIndex": lesson.order_index,
    }


def delete_lesson_record(lesson_id: str, db: Session) -> Dict[str, str]:
    """Delete a specific lesson."""
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")

    topic = db.query(Topic).filter(Topic.id == lesson.topic_id).first()
    if topic and topic.total_lessons > 0:
        topic.total_lessons -= 1

    title = lesson.title
    db.delete(lesson)
    db.commit()
    return {"message": f"Lesson '{title}' deleted successfully."}


def list_all_study_plans(db: Session) -> List[Dict[str, Any]]:
    """Retrieve all student study plans with module milestones and student owner details."""
    plans = db.query(StudyPlan).order_by(StudyPlan.generated_at.desc()).all()
    result = []
    for p in plans:
        student = db.query(Student).filter(Student.id == p.student_id).first()
        result.append(
            {
                "id": p.id,
                "studentId": p.student_id,
                "studentName": student.name if student else "Unknown Student",
                "studentEmail": student.email if student else "N/A",
                "planTitle": p.plan_title,
                "topic": p.topic,
                "summary": p.summary,
                "totalDays": p.total_days,
                "isActive": p.is_active,
                "generatedAt": p.generated_at.isoformat() if p.generated_at else None,
                "modules": [
                    {
                        "id": m.id,
                        "day": m.day,
                        "title": m.title,
                        "description": m.description,
                        "estimatedMinutes": m.estimated_minutes,
                        "difficulty": m.difficulty,
                        "keyConcepts": m.key_concepts or [],
                        "practiceGoal": m.practice_goal,
                        "completed": m.completed,
                    }
                    for m in p.modules
                ],
            }
        )
    return result


def update_study_plan_record(plan_id: str, data: dict, db: Session) -> Dict[str, Any]:
    """Edit an existing study plan and its modules."""
    plan = db.query(StudyPlan).filter(StudyPlan.id == plan_id).first()
    if not plan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Study plan not found")

    if "planTitle" in data and data["planTitle"]:
        plan.plan_title = data["planTitle"].strip()
    if "topic" in data and data["topic"]:
        plan.topic = data["topic"].strip()
    if "summary" in data:
        plan.summary = data["summary"].strip()
    if "totalDays" in data:
        plan.total_days = int(data["totalDays"])

    if "modules" in data and isinstance(data["modules"], list):
        for mod_data in data["modules"]:
            mod_id = mod_data.get("id")
            if mod_id:
                m = (
                    db.query(StudyModule)
                    .filter(StudyModule.id == mod_id, StudyModule.plan_id == plan.id)
                    .first()
                )
                if m:
                    if "title" in mod_data:
                        m.title = mod_data["title"]
                    if "description" in mod_data:
                        m.description = mod_data["description"]
                    if "estimatedMinutes" in mod_data:
                        m.estimated_minutes = int(mod_data["estimatedMinutes"])
                    if "difficulty" in mod_data:
                        m.difficulty = mod_data["difficulty"]
                    if "practiceGoal" in mod_data:
                        m.practice_goal = mod_data["practiceGoal"]
                    if "completed" in mod_data:
                        m.completed = bool(mod_data["completed"])

    db.commit()
    db.refresh(plan)
    return {
        "id": plan.id,
        "planTitle": plan.plan_title,
        "topic": plan.topic,
        "summary": plan.summary,
        "totalDays": plan.total_days,
        "modules": [
            {
                "id": m.id,
                "day": m.day,
                "title": m.title,
                "description": m.description,
                "estimatedMinutes": m.estimated_minutes,
                "difficulty": m.difficulty,
                "keyConcepts": m.key_concepts or [],
                "practiceGoal": m.practice_goal,
                "completed": m.completed,
            }
            for m in plan.modules
        ],
    }


def delete_study_plan_record(plan_id: str, db: Session) -> Dict[str, str]:
    """Delete a student study plan."""
    plan = db.query(StudyPlan).filter(StudyPlan.id == plan_id).first()
    if not plan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Study plan not found")

    title = plan.plan_title
    db.delete(plan)
    db.commit()
    return {"message": f"Study plan '{title}' deleted successfully."}


def get_all_assessments_audit(db: Session) -> List[Dict[str, Any]]:
    """Retrieve all student assessments (both diagnostic placement and practice quizzes) for admin review."""
    items = []

    # 1. Placement assessments
    placements = db.query(PlacementResult).order_by(PlacementResult.completed_at.desc()).all()
    for p in placements:
        student = db.query(Student).filter(Student.id == p.student_id).first()
        items.append({
            "id": p.id,
            "type": "placement",
            "studentId": p.student_id,
            "studentName": student.name if student else "Unknown Student",
            "studentEmail": student.email if student else "Unknown Email",
            "title": p.quiz_title or f"{p.topic} Placement Assessment",
            "topic": p.topic,
            "difficulty": p.assigned_level or "All Levels",
            "score": p.score,
            "total": p.total,
            "percentage": p.percentage,
            "assignedLevel": p.assigned_level,
            "completedAt": p.completed_at.isoformat() if p.completed_at else "",
            "questionsCount": len(p.questions_data) if p.questions_data else p.total,
        })

    # 2. Practice quiz attempts
    attempts = db.query(QuizAttempt).order_by(QuizAttempt.completed_at.desc()).all()
    for a in attempts:
        student = db.query(Student).filter(Student.id == a.student_id).first()
        items.append({
            "id": a.id,
            "type": getattr(a, "quiz_type", "practice") or "practice",
            "studentId": a.student_id,
            "studentName": student.name if student else "Unknown Student",
            "studentEmail": student.email if student else "Unknown Email",
            "title": a.quiz_title or f"{a.topic} Practice Quiz",
            "topic": a.topic,
            "difficulty": a.difficulty or "Beginner",
            "score": a.score,
            "total": a.total,
            "percentage": a.percentage,
            "assignedLevel": a.difficulty,
            "completedAt": a.completed_at.isoformat() if a.completed_at else "",
            "questionsCount": len(a.questions_data) if a.questions_data else a.total,
        })

    # Sort combined list by completedAt descending
    items.sort(key=lambda x: x.get("completedAt", ""), reverse=True)
    return items


def get_assessment_audit_detail(assessment_type: str, assessment_id: str, db: Session) -> Dict[str, Any]:
    """Retrieve full question-by-question audit review for a specific student assessment.
    Searches both PlacementResult (diagnostic onboarding) and QuizAttempt (practice quizzes & milestone placement assessments).
    """
    # 1. Try finding in PlacementResult
    p = db.query(PlacementResult).filter(PlacementResult.id == assessment_id).first()
    if p:
        student = db.query(Student).filter(Student.id == p.student_id).first()

        breakdown = p.review_breakdown or []
        if not breakdown and p.questions_data:
            breakdown = []
            submitted = p.submitted_answers or []
            for i, q in enumerate(p.questions_data):
                opts = q.get("options") or q.get("options_list") or []
                if isinstance(opts, dict):
                    opts = list(opts.values())
                user_choice = submitted[i] if i < len(submitted) else -1
                corr_idx = q.get("correct_index", 0)
                is_corr = (user_choice == corr_idx)
                breakdown.append({
                    "question_id": q.get("id", f"q-{i+1}"),
                    "question": q.get("question", ""),
                    "options": opts,
                    "student_answer_index": user_choice,
                    "student_answer_text": opts[user_choice] if 0 <= user_choice < len(opts) else "No answer",
                    "correct_answer_index": corr_idx,
                    "correct_answer_text": opts[corr_idx] if 0 <= corr_idx < len(opts) else "Unknown",
                    "is_correct": is_corr,
                    "explanation": q.get("explanation", ""),
                    "concept_tag": q.get("concept_tag", ""),
                })

        return {
            "id": p.id,
            "type": "placement",
            "studentId": p.student_id,
            "studentName": student.name if student else "Unknown Student",
            "studentEmail": student.email if student else "Unknown Email",
            "title": p.quiz_title or f"{p.topic} Diagnostic Placement",
            "topic": p.topic,
            "difficulty": p.assigned_level or "All Levels",
            "score": p.score,
            "total": p.total,
            "percentage": p.percentage,
            "assignedLevel": p.assigned_level,
            "summary": p.summary or f"Diagnostic placement assessment in {p.topic}. Assigned level: {p.assigned_level}.",
            "weakAreas": p.weak_areas or [],
            "strongAreas": p.strong_areas or [],
            "completedAt": p.completed_at.isoformat() if p.completed_at else "",
            "reviewBreakdown": breakdown,
        }

    # 2. Try finding in QuizAttempt (covers Practice Quizzes AND Milestone Placement Exams)
    a = db.query(QuizAttempt).filter(QuizAttempt.id == assessment_id).first()
    if a:
        student = db.query(Student).filter(Student.id == a.student_id).first()

        breakdown = a.review_breakdown or []
        if not breakdown and a.questions_data:
            breakdown = []
            submitted = a.selected_answers or []
            for i, q in enumerate(a.questions_data):
                opts = q.get("options") or q.get("options_list") or []
                if isinstance(opts, dict):
                    opts = list(opts.values())
                user_choice = submitted[i] if i < len(submitted) else -1
                corr_idx = q.get("correct_index", 0)
                is_corr = (user_choice == corr_idx)
                breakdown.append({
                    "question_id": q.get("id", f"q-{i+1}"),
                    "question": q.get("question", ""),
                    "options": opts,
                    "student_answer_index": user_choice,
                    "student_answer_text": opts[user_choice] if 0 <= user_choice < len(opts) else "No answer",
                    "correct_answer_index": corr_idx,
                    "correct_answer_text": opts[corr_idx] if 0 <= corr_idx < len(opts) else "Unknown",
                    "is_correct": is_corr,
                    "explanation": q.get("explanation", ""),
                    "concept_tag": q.get("concept_tag", ""),
                })

        q_type = getattr(a, "quiz_type", "practice") or "practice"
        title_prefix = "Milestone Assessment" if q_type == "placement" else "Practice Quiz"

        return {
            "id": a.id,
            "type": q_type,
            "studentId": a.student_id,
            "studentName": student.name if student else "Unknown Student",
            "studentEmail": student.email if student else "Unknown Email",
            "title": a.quiz_title or f"{a.topic} {title_prefix}",
            "topic": a.topic,
            "difficulty": a.difficulty or "Beginner",
            "score": a.score,
            "total": a.total,
            "percentage": a.percentage,
            "assignedLevel": a.difficulty,
            "summary": f"{title_prefix} in {a.topic}. Scored {a.score}/{a.total} ({a.percentage}%).",
            "weakAreas": a.weak_areas or [],
            "strongAreas": a.strong_areas or [],
            "completedAt": a.completed_at.isoformat() if a.completed_at else "",
            "reviewBreakdown": breakdown,
        }

    # 3. Not found in either table
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Assessment '{assessment_id}' not found in placement or quiz records."
    )
