from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy.orm import Session
from datetime import datetime
import json

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/appointments", tags=["appointments"])


@router.get("/doctors", response_model=List[schemas.DoctorInfo])
def get_doctors(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Получить список всех врачей"""
    doctors = db.query(models.User).filter(
        models.User.role == models.UserRole.DOCTOR,
        models.User.is_active == True
    ).all()
    return doctors


@router.post("/", response_model=schemas.Appointment, status_code=status.HTTP_201_CREATED)
def create_appointment(
    appointment_data: schemas.AppointmentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Создать запись к врачу (только для пациентов)"""
    if current_user.role != models.UserRole.PATIENT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только пациенты могут создавать записи"
        )
    
    # Проверяем, что врач существует
    doctor = db.query(models.User).filter(
        models.User.id == appointment_data.doctor_id,
        models.User.role == models.UserRole.DOCTOR
    ).first()
    
    if not doctor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Врач не найден"
        )
    
    # Создаем запись
    db_appointment = models.Appointment(
        patient_id=current_user.id,
        **appointment_data.dict()
    )
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    
    # Добавляем в историю
    history_entry = models.AppointmentHistory(
        appointment_id=db_appointment.id,
        action="created",
        new_status=db_appointment.status.value,
        new_date=db_appointment.appointment_date
    )
    db.add(history_entry)
    db.commit()
    
    return db_appointment


@router.get("/my", response_model=List[schemas.AppointmentWithDetails])
def get_my_appointments(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Получить мои записи (для пациента)"""
    if current_user.role != models.UserRole.PATIENT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только пациенты могут просматривать свои записи"
        )
    
    appointments = db.query(models.Appointment).filter(
        models.Appointment.patient_id == current_user.id
    ).all()
    
    return appointments


@router.get("/doctor/appointments", response_model=List[schemas.AppointmentWithDetails])
def get_doctor_appointments(
    include_cancelled: bool = True,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Получить все записи к врачу (для врача) - включая отмененные"""
    if current_user.role != models.UserRole.DOCTOR:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только врачи могут просматривать записи"
        )
    
    query = db.query(models.Appointment).filter(
        models.Appointment.doctor_id == current_user.id
    )
    
    if not include_cancelled:
        query = query.filter(
            models.Appointment.status != models.AppointmentStatus.CANCELLED
        )
    
    appointments = query.all()
    return appointments


@router.get("/doctor/appointments/export")
def export_doctor_appointments(
    include_cancelled: bool = True,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Экспортировать все записи к врачу в JSON (для врача)"""
    if current_user.role != models.UserRole.DOCTOR:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только врачи могут экспортировать записи"
        )
    
    query = db.query(models.Appointment).filter(
        models.Appointment.doctor_id == current_user.id
    )
    
    if not include_cancelled:
        query = query.filter(
            models.Appointment.status != models.AppointmentStatus.CANCELLED
        )
    
    appointments = query.all()
    
    # Формируем данные для экспорта
    export_data = {
        "doctor": {
            "id": current_user.id,
            "username": current_user.username,
            "full_name": current_user.full_name,
            "specialization": current_user.specialization
        },
        "export_date": datetime.now().isoformat(),
        "include_cancelled": include_cancelled,
        "total_appointments": len(appointments),
        "appointments": []
    }
    
    for apt in appointments:
        # Получаем пациента
        patient = db.query(models.User).filter(models.User.id == apt.patient_id).first()
        # Получаем историю
        history = db.query(models.AppointmentHistory).filter(
            models.AppointmentHistory.appointment_id == apt.id
        ).order_by(models.AppointmentHistory.created_at.asc()).all()
        
        appointment_data = {
            "id": apt.id,
            "patient": {
                "id": patient.id if patient else None,
                "username": patient.username if patient else None,
                "full_name": patient.full_name if patient else None,
                "email": patient.email if patient else None
            },
            "appointment_date": apt.appointment_date.isoformat() if apt.appointment_date else None,
            "status": apt.status.value if apt.status else None,
            "notes": apt.notes,
            "created_at": apt.created_at.isoformat() if apt.created_at else None,
            "updated_at": apt.updated_at.isoformat() if apt.updated_at else None,
            "history": [
                {
                    "id": h.id,
                    "action": h.action,
                    "old_status": h.old_status,
                    "new_status": h.new_status,
                    "old_date": h.old_date.isoformat() if h.old_date else None,
                    "new_date": h.new_date.isoformat() if h.new_date else None,
                    "reason": h.reason,
                    "created_at": h.created_at.isoformat() if h.created_at else None
                }
                for h in history
            ]
        }
        export_data["appointments"].append(appointment_data)
    
    # Конвертируем в JSON
    json_content = json.dumps(export_data, ensure_ascii=False, indent=2)
    
    # Возвращаем как файл для скачивания
    filename = f"appointments_dr_{current_user.username}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    
    return Response(
        content=json_content,
        media_type="application/json",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )


@router.put("/{appointment_id}/cancel", response_model=schemas.Appointment)
def cancel_appointment(
    appointment_id: int,
    reason: str = "Patient cancelled",
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Отменить запись (для пациента) - миссклик"""
    appointment = db.query(models.Appointment).filter(
        models.Appointment.id == appointment_id,
        models.Appointment.patient_id == current_user.id
    ).first()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Запись не найдена"
        )
    
    old_status = appointment.status
    appointment.status = models.AppointmentStatus.CANCELLED
    
    # Добавляем в историю
    history_entry = models.AppointmentHistory(
        appointment_id=appointment.id,
        action="cancelled",
        old_status=old_status.value,
        new_status=appointment.status.value,
        reason=reason
    )
    db.add(history_entry)
    db.commit()
    db.refresh(appointment)
    
    return appointment


@router.put("/{appointment_id}/reschedule", response_model=schemas.Appointment)
def reschedule_appointment(
    appointment_id: int,
    new_date: datetime,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Перезаписаться к врачу (для пациента)"""
    appointment = db.query(models.Appointment).filter(
        models.Appointment.id == appointment_id,
        models.Appointment.patient_id == current_user.id
    ).first()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Запись не найдена"
        )
    
    old_date = appointment.appointment_date
    old_status = appointment.status
    
    appointment.appointment_date = new_date
    appointment.status = models.AppointmentStatus.SCHEDULED
    
    # Добавляем в историю
    history_entry = models.AppointmentHistory(
        appointment_id=appointment.id,
        action="rescheduled",
        old_status=old_status.value,
        new_status=appointment.status.value,
        old_date=old_date,
        new_date=new_date,
        reason="Patient rescheduled"
    )
    db.add(history_entry)
    db.commit()
    db.refresh(appointment)
    
    return appointment


@router.get("/{appointment_id}/history", response_model=List[schemas.AppointmentHistory])
def get_appointment_history(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Получить историю изменений записи"""
    appointment = db.query(models.Appointment).filter(
        models.Appointment.id == appointment_id
    ).first()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Запись не найдена"
        )
    
    # Проверяем права доступа
    if current_user.role == models.UserRole.PATIENT and appointment.patient_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Доступ запрещен"
        )
    
    if current_user.role == models.UserRole.DOCTOR and appointment.doctor_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Доступ запрещен"
        )
    
    history = db.query(models.AppointmentHistory).filter(
        models.AppointmentHistory.appointment_id == appointment_id
    ).order_by(models.AppointmentHistory.created_at.desc()).all()
    
    return history


@router.put("/{appointment_id}/complete", response_model=schemas.Appointment)
def complete_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Принять пациента (для врача) - меняет статус на COMPLETED"""
    if current_user.role != models.UserRole.DOCTOR:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только врачи могут принимать пациентов"
        )
    
    appointment = db.query(models.Appointment).filter(
        models.Appointment.id == appointment_id,
        models.Appointment.doctor_id == current_user.id,
        models.Appointment.status == models.AppointmentStatus.SCHEDULED
    ).first()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Запись не найдена или уже обработана"
        )
    
    # Проверяем, что время записи уже наступило
    if appointment.appointment_date > datetime.now():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Время записи еще не наступило"
        )
    
    old_status = appointment.status
    appointment.status = models.AppointmentStatus.COMPLETED
    
    # Добавляем в историю
    history_entry = models.AppointmentHistory(
        appointment_id=appointment.id,
        action="completed",
        old_status=old_status.value,
        new_status=appointment.status.value,
        reason="Врач принял пациента"
    )
    db.add(history_entry)
    db.commit()
    db.refresh(appointment)
    
    return appointment


@router.put("/{appointment_id}/no-show", response_model=schemas.Appointment)
def mark_no_show(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Отметить пациента как не явившегося (для врача) - меняет статус на NO_SHOW"""
    if current_user.role != models.UserRole.DOCTOR:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только врачи могут отмечать неявку"
        )
    
    appointment = db.query(models.Appointment).filter(
        models.Appointment.id == appointment_id,
        models.Appointment.doctor_id == current_user.id,
        models.Appointment.status == models.AppointmentStatus.SCHEDULED
    ).first()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Запись не найдена или уже обработана"
        )
    
    # Проверяем, что время записи уже наступило
    if appointment.appointment_date > datetime.now():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Время записи еще не наступило"
        )
    
    old_status = appointment.status
    appointment.status = models.AppointmentStatus.NO_SHOW
    
    # Добавляем в историю
    history_entry = models.AppointmentHistory(
        appointment_id=appointment.id,
        action="no_show",
        old_status=old_status.value,
        new_status=appointment.status.value,
        reason="Пациент не явился"
    )
    db.add(history_entry)
    db.commit()
    db.refresh(appointment)
    
    return appointment



