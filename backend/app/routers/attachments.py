from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/attachments", tags=["attachments"])


@router.post("/", response_model=schemas.AttachmentWithDetails, status_code=status.HTTP_201_CREATED)
async def attach_to_doctor(
    attachment_data: schemas.AttachmentCreate,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Прикрепиться к врачу (только для пациентов)"""
    if current_user.role != models.UserRole.PATIENT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только пациенты могут прикрепляться к врачам"
        )
    
    # Проверяем что врач существует
    doctor = db.query(models.User).filter(
        models.User.id == attachment_data.doctor_id,
        models.User.role == models.UserRole.DOCTOR
    ).first()
    
    if not doctor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Врач не найден"
        )
    
    # Проверяем нет ли активного прикрепления
    existing_attachment = db.query(models.PatientAttachment).filter(
        models.PatientAttachment.patient_id == current_user.id,
        models.PatientAttachment.status == models.AttachmentStatus.ACTIVE
    ).first()
    
    if existing_attachment:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Вы уже прикреплены к врачу. Сначала открепитесь."
        )
    
    # Создаем прикрепление
    new_attachment = models.PatientAttachment(
        patient_id=current_user.id,
        doctor_id=attachment_data.doctor_id,
        notes=attachment_data.notes,
        status=models.AttachmentStatus.ACTIVE
    )
    db.add(new_attachment)
    db.flush()
    
    # Записываем в историю
    history_entry = models.AttachmentHistory(
        attachment_id=new_attachment.id,
        action="attached",
        new_doctor_id=attachment_data.doctor_id,
        reason="Первичное прикрепление"
    )
    db.add(history_entry)
    db.commit()
    db.refresh(new_attachment)
    
    return new_attachment


@router.get("/my-attachment", response_model=schemas.AttachmentWithDetails)
async def get_my_attachment(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Получить свое текущее прикрепление (для пациента)"""
    if current_user.role != models.UserRole.PATIENT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только пациенты могут просматривать свое прикрепление"
        )
    
    attachment = db.query(models.PatientAttachment).filter(
        models.PatientAttachment.patient_id == current_user.id,
        models.PatientAttachment.status == models.AttachmentStatus.ACTIVE
    ).first()
    
    if not attachment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Активное прикрепление не найдено"
        )
    
    return attachment


@router.get("/my-patients", response_model=List[schemas.AttachmentWithDetails])
async def get_my_attached_patients(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db),
    include_detached: bool = False
):
    """Получить всех прикрепленных пациентов (для врача)"""
    if current_user.role != models.UserRole.DOCTOR:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только врачи могут просматривать прикрепленных пациентов"
        )
    
    query = db.query(models.PatientAttachment).filter(
        models.PatientAttachment.doctor_id == current_user.id
    )
    
    if not include_detached:
        query = query.filter(models.PatientAttachment.status == models.AttachmentStatus.ACTIVE)
    
    attachments = query.all()
    return attachments


@router.put("/{attachment_id}/transfer", response_model=schemas.AttachmentWithDetails)
async def transfer_to_another_doctor(
    attachment_id: int,
    new_doctor_data: schemas.AttachmentUpdate,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Перевестись к другому врачу (миссклик)"""
    if current_user.role != models.UserRole.PATIENT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только пациенты могут переводиться к другому врачу"
        )
    
    if not new_doctor_data.doctor_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Необходимо указать ID нового врача"
        )
    
    # Получаем прикрепление
    attachment = db.query(models.PatientAttachment).filter(
        models.PatientAttachment.id == attachment_id,
        models.PatientAttachment.patient_id == current_user.id,
        models.PatientAttachment.status == models.AttachmentStatus.ACTIVE
    ).first()
    
    if not attachment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Прикрепление не найдено или уже неактивно"
        )
    
    # Проверяем что новый врач существует
    new_doctor = db.query(models.User).filter(
        models.User.id == new_doctor_data.doctor_id,
        models.User.role == models.UserRole.DOCTOR
    ).first()
    
    if not new_doctor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Новый врач не найден"
        )
    
    # Сохраняем старого врача для истории
    old_doctor_id = attachment.doctor_id
    
    # Обновляем прикрепление
    attachment.doctor_id = new_doctor_data.doctor_id
    attachment.status = models.AttachmentStatus.TRANSFERRED
    if new_doctor_data.notes:
        attachment.notes = new_doctor_data.notes
    
    # Записываем в историю
    history_entry = models.AttachmentHistory(
        attachment_id=attachment.id,
        action="transferred",
        old_doctor_id=old_doctor_id,
        new_doctor_id=new_doctor_data.doctor_id,
        reason=new_doctor_data.reason or "Пациент запросил перевод"
    )
    db.add(history_entry)
    
    # Создаем новое активное прикрепление
    new_attachment = models.PatientAttachment(
        patient_id=current_user.id,
        doctor_id=new_doctor_data.doctor_id,
        notes=new_doctor_data.notes,
        status=models.AttachmentStatus.ACTIVE
    )
    db.add(new_attachment)
    db.flush()
    
    # История для нового прикрепления
    new_history_entry = models.AttachmentHistory(
        attachment_id=new_attachment.id,
        action="attached",
        old_doctor_id=old_doctor_id,
        new_doctor_id=new_doctor_data.doctor_id,
        reason=new_doctor_data.reason or "Переведен от другого врача"
    )
    db.add(new_history_entry)
    
    db.commit()
    db.refresh(new_attachment)
    
    return new_attachment


@router.delete("/{attachment_id}", status_code=status.HTTP_200_OK)
async def detach_from_doctor(
    attachment_id: int,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db),
    reason: str = None
):
    """Открепиться от врача"""
    if current_user.role != models.UserRole.PATIENT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только пациенты могут открепляться от врачей"
        )
    
    attachment = db.query(models.PatientAttachment).filter(
        models.PatientAttachment.id == attachment_id,
        models.PatientAttachment.patient_id == current_user.id,
        models.PatientAttachment.status == models.AttachmentStatus.ACTIVE
    ).first()
    
    if not attachment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Прикрепление не найдено или уже неактивно"
        )
    
    # Обновляем статус
    attachment.status = models.AttachmentStatus.DETACHED
    attachment.detached_at = datetime.now()
    
    # Записываем в историю
    history_entry = models.AttachmentHistory(
        attachment_id=attachment.id,
        action="detached",
        old_doctor_id=attachment.doctor_id,
        reason=reason or "Пациент запросил открепление"
    )
    db.add(history_entry)
    db.commit()
    
    return {"message": "Успешно откреплен от врача"}


@router.get("/{attachment_id}/history", response_model=List[schemas.AttachmentHistoryResponse])
async def get_attachment_history(
    attachment_id: int,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Получить историю изменений прикрепления"""
    attachment = db.query(models.PatientAttachment).filter(
        models.PatientAttachment.id == attachment_id
    ).first()
    
    if not attachment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Прикрепление не найдено"
        )
    
    # Проверяем доступ
    if current_user.role == models.UserRole.PATIENT:
        if attachment.patient_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Вы можете просматривать только историю своего прикрепления"
            )
    elif current_user.role == models.UserRole.DOCTOR:
        if attachment.doctor_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Вы можете просматривать историю только для ваших прикрепленных пациентов"
            )
    
    history = db.query(models.AttachmentHistory).filter(
        models.AttachmentHistory.attachment_id == attachment_id
    ).order_by(models.AttachmentHistory.created_at.desc()).all()
    
    return history

