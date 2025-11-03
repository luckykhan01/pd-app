from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


# Enums
class UserRole(str, Enum):
    PATIENT = "patient"
    DOCTOR = "doctor"
    ADMIN = "admin"


class AppointmentStatus(str, Enum):
    SCHEDULED = "scheduled"
    CANCELLED = "cancelled"
    RESCHEDULED = "rescheduled"
    COMPLETED = "completed"


class AttachmentStatus(str, Enum):
    ACTIVE = "active"
    DETACHED = "detached"
    TRANSFERRED = "transferred"


# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50)
    full_name: Optional[str] = None


class UserCreate(UserBase):
    password: str = Field(..., min_length=6)
    role: UserRole = UserRole.PATIENT
    specialization: Optional[str] = None


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = Field(None, min_length=3, max_length=50)
    full_name: Optional[str] = None
    specialization: Optional[str] = None


class UserInDB(UserBase):
    id: int
    role: UserRole
    specialization: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class User(UserInDB):
    pass


# Item Schemas
class ItemBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None


class ItemCreate(ItemBase):
    pass


class ItemUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None


class ItemInDB(ItemBase):
    id: int
    owner_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class Item(ItemInDB):
    pass


# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


# Appointment Schemas
class AppointmentBase(BaseModel):
    doctor_id: int
    appointment_date: datetime
    notes: Optional[str] = None


class AppointmentCreate(AppointmentBase):
    pass


class AppointmentUpdate(BaseModel):
    appointment_date: Optional[datetime] = None
    notes: Optional[str] = None
    status: Optional[AppointmentStatus] = None


class AppointmentInDB(AppointmentBase):
    id: int
    patient_id: int
    status: AppointmentStatus
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class Appointment(AppointmentInDB):
    pass


# Appointment History Schemas
class AppointmentHistoryBase(BaseModel):
    action: str
    old_status: Optional[str] = None
    new_status: Optional[str] = None
    old_date: Optional[datetime] = None
    new_date: Optional[datetime] = None
    reason: Optional[str] = None


class AppointmentHistory(AppointmentHistoryBase):
    id: int
    appointment_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


# Response Schemas
class DoctorInfo(BaseModel):
    id: int
    username: str
    full_name: Optional[str] = None
    specialization: Optional[str] = None
    
    class Config:
        from_attributes = True


class PatientInfo(BaseModel):
    id: int
    username: str
    full_name: Optional[str] = None
    email: str
    
    class Config:
        from_attributes = True


class AppointmentWithDetails(AppointmentInDB):
    doctor: DoctorInfo
    patient: PatientInfo
    history: List[AppointmentHistory] = []


class UserResponse(UserInDB):
    items: List[Item] = []


class ItemResponse(ItemInDB):
    owner: User


# Attachment Schemas (прикрепление к врачу)
class AttachmentBase(BaseModel):
    doctor_id: int
    notes: Optional[str] = None


class AttachmentCreate(AttachmentBase):
    pass


class AttachmentUpdate(BaseModel):
    doctor_id: Optional[int] = None
    notes: Optional[str] = None
    reason: Optional[str] = None


class AttachmentInDB(BaseModel):
    id: int
    patient_id: int
    doctor_id: int
    status: AttachmentStatus
    attached_at: datetime
    detached_at: Optional[datetime] = None
    notes: Optional[str] = None
    
    class Config:
        from_attributes = True


class AttachmentHistoryBase(BaseModel):
    action: str
    old_doctor_id: Optional[int] = None
    new_doctor_id: Optional[int] = None
    reason: Optional[str] = None


class AttachmentHistoryResponse(AttachmentHistoryBase):
    id: int
    attachment_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class AttachmentWithDetails(AttachmentInDB):
    doctor: DoctorInfo
    patient: PatientInfo
    history: List[AttachmentHistoryResponse] = []


class Attachment(AttachmentInDB):
    pass

