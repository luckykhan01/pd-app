from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Boolean, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base
import enum


class UserRole(str, enum.Enum):
    PATIENT = "patient"
    DOCTOR = "doctor"
    ADMIN = "admin"


class AppointmentStatus(str, enum.Enum):
    SCHEDULED = "scheduled"      # Запланировано
    CANCELLED = "cancelled"      # Отменено
    RESCHEDULED = "rescheduled"  # Перезаписано
    COMPLETED = "completed"      # Завершено


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.PATIENT, nullable=False)
    full_name = Column(String, nullable=True)
    specialization = Column(String, nullable=True)  # Для врачей
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    items = relationship("Item", back_populates="owner", cascade="all, delete-orphan")
    
    # Appointments relationships
    patient_appointments = relationship(
        "Appointment", 
        foreign_keys="Appointment.patient_id",
        back_populates="patient",
        cascade="all, delete-orphan"
    )
    doctor_appointments = relationship(
        "Appointment", 
        foreign_keys="Appointment.doctor_id",
        back_populates="doctor",
        cascade="all, delete-orphan"
    )


class Item(Base):
    __tablename__ = "items"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    description = Column(Text, nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    owner = relationship("User", back_populates="items")


class Appointment(Base):
    __tablename__ = "appointments"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    appointment_date = Column(DateTime(timezone=True), nullable=False)
    status = Column(Enum(AppointmentStatus), default=AppointmentStatus.SCHEDULED, nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    patient = relationship("User", foreign_keys=[patient_id], back_populates="patient_appointments")
    doctor = relationship("User", foreign_keys=[doctor_id], back_populates="doctor_appointments")
    history = relationship("AppointmentHistory", back_populates="appointment", cascade="all, delete-orphan")


class AppointmentHistory(Base):
    """История изменений записи - чтобы врач видел кто был убран"""
    __tablename__ = "appointment_history"
    
    id = Column(Integer, primary_key=True, index=True)
    appointment_id = Column(Integer, ForeignKey("appointments.id"), nullable=False)
    action = Column(String, nullable=False)  # "created", "cancelled", "rescheduled", "completed"
    old_status = Column(String, nullable=True)
    new_status = Column(String, nullable=True)
    old_date = Column(DateTime(timezone=True), nullable=True)
    new_date = Column(DateTime(timezone=True), nullable=True)
    reason = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    appointment = relationship("Appointment", back_populates="history")


class AttachmentStatus(str, enum.Enum):
    ACTIVE = "active"           # Активно прикреплен
    DETACHED = "detached"       # Откреплен
    TRANSFERRED = "transferred" # Переведен к другому врачу


class PatientAttachment(Base):
    """Прикрепление пациента к врачу (не бронь, а постоянная привязка)"""
    __tablename__ = "patient_attachments"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(Enum(AttachmentStatus), default=AttachmentStatus.ACTIVE, nullable=False)
    attached_at = Column(DateTime(timezone=True), server_default=func.now())
    detached_at = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)
    
    # Relationships
    patient = relationship("User", foreign_keys=[patient_id])
    doctor = relationship("User", foreign_keys=[doctor_id])
    history = relationship("AttachmentHistory", back_populates="attachment", cascade="all, delete-orphan")


class AttachmentHistory(Base):
    """История изменений прикрепления"""
    __tablename__ = "attachment_history"
    
    id = Column(Integer, primary_key=True, index=True)
    attachment_id = Column(Integer, ForeignKey("patient_attachments.id"), nullable=False)
    action = Column(String, nullable=False)  # "attached", "detached", "transferred"
    old_doctor_id = Column(Integer, nullable=True)
    new_doctor_id = Column(Integer, nullable=True)
    reason = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    attachment = relationship("PatientAttachment", back_populates="history")

