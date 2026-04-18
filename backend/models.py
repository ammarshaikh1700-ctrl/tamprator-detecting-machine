from sqlalchemy import Column, String, DateTime, ForeignKey, Text, Integer, Float
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime, timezone
import uuid
from pgvector.sqlalchemy import Vector

def generate_uuid():
    return str(uuid.uuid4())

class Person(Base):
    __tablename__ = 'persons'
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(255), nullable=False, index=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    faces = relationship('Face', back_populates='person', cascade='all, delete-orphan')

class Face(Base):
    __tablename__ = 'faces'
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    person_id = Column(String(36), ForeignKey('persons.id', ondelete='CASCADE'), index=True, nullable=True)
    embedding = Column(Vector(128), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    person = relationship('Person', back_populates='faces')
    face_images = relationship('FaceImage', back_populates='face', cascade='all, delete-orphan')

class Image(Base):
    __tablename__ = 'images'
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    file_path = Column(String(500), nullable=False)
    event_name = Column(String(255), index=True)
    created_date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    uploaded_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    face_images = relationship('FaceImage', back_populates='image', cascade='all, delete-orphan')

class FaceImage(Base):
    __tablename__ = 'face_images'
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    face_id = Column(String(36), ForeignKey('faces.id', ondelete='CASCADE'), index=True)
    image_id = Column(String(36), ForeignKey('images.id', ondelete='CASCADE'), index=True)
    location = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    face = relationship('Face', back_populates='face_images')
    image = relationship('Image', back_populates='face_images')

class Folder(Base):
    __tablename__ = 'folders'
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    path = Column(String(500), nullable=False, unique=True)
    last_scanned = Column(DateTime)
    status = Column(String(50), default='pending')
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))