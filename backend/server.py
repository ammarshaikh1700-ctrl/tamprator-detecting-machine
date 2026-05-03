from fastapi import FastAPI, APIRouter, File, UploadFile, HTTPException, Depends, Form, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from starlette.middleware.cors import CORSMiddleware
from sqlalchemy import select, func, update
from sqlalchemy.orm import selectinload
from database import get_db, AsyncSessionLocal, engine, Base
from models import Person, Face, Image, FaceImage
import os
import logging
from pathlib import Path
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from face_service import FaceRecognitionService
from faiss_service import FAISSService
from clustering_service import ClusteringService
from websocket_manager import ws_manager
import numpy as np
import json
import shutil

ROOT_DIR = Path(__file__).parent
UPLOAD_DIR = Path(os.getenv('UPLOAD_DIR', './uploads'))
UPLOAD_DIR.mkdir(exist_ok=True, parents=True)

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

face_service = FaceRecognitionService(detection_model="hog", tolerance=0.6)
faiss_service = FAISSService(
    index_path=os.getenv('FAISS_INDEX_PATH', './faiss_index/face_embeddings.index'),
    metadata_path=os.getenv('FAISS_METADATA_PATH', './faiss_index/face_metadata.pkl'),
    embedding_dim=128
)
clustering_service = ClusteringService(eps=0.5, min_samples=2)

class ImageUploadResponse(BaseModel):
    success: bool
    image_id: str
    faces_detected: int
    message: str

class FaceSearchRequest(BaseModel):
    k: int = 10
    threshold: float = 0.6

class FaceMatchResult(BaseModel):
    face_id: str
    person_id: Optional[str]
    person_name: Optional[str]
    image_id: str
    image_path: str
    event_name: Optional[str]
    similarity_score: float
    location: dict

class SearchResponse(BaseModel):
    success: bool
    total_matches: int
    matches: List[FaceMatchResult]
    search_time_ms: float

@api_router.get("/")
async def root():
    return {"message": "Face Recognition API", "status": "running"}

@api_router.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "faiss_index_size": faiss_service.index.ntotal if faiss_service.index else 0
    }

@api_router.post("/upload-image", response_model=ImageUploadResponse)
async def upload_image(
    file: UploadFile = File(...),
    event_name: Optional[str] = Form(None),
    db = Depends(get_db)
):
    try:
        file_bytes = await file.read()
        
        file_ext = Path(file.filename).suffix.lower()
        if file_ext not in ['.jpg', '.jpeg', '.png', '.bmp']:
            raise HTTPException(status_code=400, detail="Invalid file format")
        
        unique_filename = f"{datetime.now().timestamp()}_{file.filename}"
        file_path = UPLOAD_DIR / unique_filename
        
        with open(file_path, 'wb') as f:
            f.write(file_bytes)
        
        image_array = face_service.load_image_from_bytes(file_bytes)
        face_locations = face_service.detect_faces(image_array)
        
        if not face_locations:
            return ImageUploadResponse(
                success=True,
                image_id="",
                faces_detected=0,
                message="No faces detected in image"
            )
        
        face_encodings = face_service.encode_faces(image_array, face_locations)
        
        new_image = Image(
            file_path=str(file_path),
            event_name=event_name,
            created_date=datetime.utcnow()
        )
        db.add(new_image)
        await db.flush()
        
        face_ids = []
        metadata_list = []
        embeddings_list = []
        
        for idx, (location, encoding) in enumerate(zip(face_locations, face_encodings)):
            top, right, bottom, left = location
            
            new_face = Face(
                person_id=None,
                embedding=encoding.tolist()
            )
            db.add(new_face)
            await db.flush()
            
            location_json = json.dumps({
                "top": int(top),
                "right": int(right),
                "bottom": int(bottom),
                "left": int(left)
            })
            
            face_image = FaceImage(
                face_id=new_face.id,
                image_id=new_image.id,
                location=location_json
            )
            db.add(face_image)
            
            face_ids.append(new_face.id)
            metadata_list.append({
                "face_id": new_face.id,
                "image_id": new_image.id,
                "image_path": str(file_path),
                "event_name": event_name
            })
            embeddings_list.append(encoding)
        
        await db.commit()
        
        if embeddings_list:
            embeddings_array = np.array(embeddings_list, dtype=np.float32)
            faiss_service.add_vectors(embeddings_array, face_ids, metadata_list)
        
        # Broadcast real-time event
        await ws_manager.broadcast("image:uploaded", {
            "image_id": new_image.id,
            "faces_detected": len(face_locations),
            "event_name": event_name,
            "filename": file.filename
        })
        
        return ImageUploadResponse(
            success=True,
            image_id=new_image.id,
            faces_detected=len(face_locations),
            message=f"Successfully uploaded image with {len(face_locations)} face(s)"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/search-face", response_model=SearchResponse)
async def search_face(
    file: UploadFile = File(...),
    k: int = Form(10),
    threshold: float = Form(0.6),
    db = Depends(get_db)
):
    try:
        import time
        start_time = time.time()
        
        file_bytes = await file.read()
        image_array = face_service.load_image_from_bytes(file_bytes)
        
        face_locations = face_service.detect_faces(image_array)
        if not face_locations:
            raise HTTPException(status_code=400, detail="No face detected in uploaded image")
        
        face_encodings = face_service.encode_faces(image_array, face_locations)
        query_encoding = face_encodings[0]
        
        results, scores = faiss_service.search(query_encoding, k=k)
        
        matches = []
        for result, score in zip(results, scores):
            if score < threshold:
                continue
            
            face_id = result["face_id"]
            
            stmt = select(FaceImage).options(
                selectinload(FaceImage.face).selectinload(Face.person),
                selectinload(FaceImage.image)
            ).where(FaceImage.face_id == face_id)
            
            result_obj = await db.execute(stmt)
            face_image = result_obj.scalar_one_or_none()
            
            if face_image:
                location_dict = json.loads(face_image.location)
                
                match = FaceMatchResult(
                    face_id=face_id,
                    person_id=face_image.face.person_id if face_image.face.person else None,
                    person_name=face_image.face.person.name if face_image.face.person else None,
                    image_id=face_image.image.id,
                    image_path=face_image.image.file_path,
                    event_name=face_image.image.event_name,
                    similarity_score=score,
                    location=location_dict
                )
                matches.append(match)
        
        search_time_ms = (time.time() - start_time) * 1000
        
        return SearchResponse(
            success=True,
            total_matches=len(matches),
            matches=matches,
            search_time_ms=search_time_ms
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Search error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/images/{image_id}")
async def get_image(image_id: str, db = Depends(get_db)):
    stmt = select(Image).where(Image.id == image_id)
    result = await db.execute(stmt)
    image = result.scalar_one_or_none()
    
    if not image or not os.path.exists(image.file_path):
        raise HTTPException(status_code=404, detail="Image not found")
    
    return FileResponse(image.file_path)

@api_router.get("/images")
async def list_images(
    event_name: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    db = Depends(get_db)
):
    stmt = select(Image).order_by(Image.created_date.desc()).limit(limit).offset(offset)
    
    if event_name:
        stmt = stmt.where(Image.event_name == event_name)
    
    result = await db.execute(stmt)
    images = result.scalars().all()
    
    return {
        "images": [
            {
                "id": img.id,
                "file_path": img.file_path,
                "event_name": img.event_name,
                "created_date": img.created_date.isoformat()
            }
            for img in images
        ]
    }

@api_router.get("/stats")
async def get_stats(db = Depends(get_db)):
    from sqlalchemy import func
    
    total_images = await db.scalar(select(func.count()).select_from(Image))
    total_faces = await db.scalar(select(func.count()).select_from(Face))
    total_persons = await db.scalar(select(func.count()).select_from(Person))
    
    return {
        "total_images": total_images or 0,
        "total_faces": total_faces or 0,
        "total_persons": total_persons or 0,
        "faiss_index_size": faiss_service.index.ntotal if faiss_service.index else 0
    }

@api_router.get("/indexed-paths")
async def get_indexed_paths(db = Depends(get_db)):
    """Get list of file paths already indexed. Desktop app uses this to skip re-uploading."""
    result = await db.execute(select(Image.file_path))
    paths = [row[0] for row in result.all()]
    return {"paths": paths, "count": len(paths)}

@api_router.get("/desktop-version")
async def get_desktop_version():
    """Latest desktop app version info for update checks."""
    return {
        "version": "1.0.0",
        "min_supported": "1.0.0",
        "download_url": "https://github.com/facevault/desktop/releases/latest",
        "build_instructions": "https://face-match-hub-1.preview.emergentagent.com/folders"
    }


# ==================== PERSON CLUSTERING ====================

@api_router.post("/cluster-faces")
async def cluster_faces(db = Depends(get_db)):
    """Run DBSCAN clustering on all unclustered face embeddings to auto-group persons."""
    try:
        await ws_manager.broadcast("clustering:started", {"message": "Starting face clustering..."})

        stmt = select(Face).where(Face.person_id.is_(None))
        result = await db.execute(stmt)
        unclustered_faces = result.scalars().all()

        if len(unclustered_faces) < 2:
            await ws_manager.broadcast("clustering:complete", {
                "clusters_created": 0,
                "faces_clustered": 0,
                "message": "Not enough faces to cluster (need at least 2)"
            })
            return {
                "success": True,
                "clusters_created": 0,
                "faces_clustered": 0,
                "unclustered_faces": len(unclustered_faces),
                "message": "Not enough faces to cluster"
            }

        embeddings = [np.array(f.embedding, dtype=np.float32) for f in unclustered_faces]
        face_ids = [f.id for f in unclustered_faces]

        clusters = clustering_service.cluster_faces(embeddings, face_ids)

        persons_created = 0
        faces_clustered = 0

        for label, cluster_face_ids in clusters.items():
            if label == "-1":
                continue

            persons_created += 1
            faces_clustered += len(cluster_face_ids)

            new_person = Person(name=f"Person {persons_created}")
            db.add(new_person)
            await db.flush()

            await db.execute(
                update(Face)
                .where(Face.id.in_(cluster_face_ids))
                .values(person_id=new_person.id)
            )

        await db.commit()

        noise_count = len(clusters.get("-1", []))

        await ws_manager.broadcast("clustering:complete", {
            "clusters_created": persons_created,
            "faces_clustered": faces_clustered,
            "unclustered": noise_count
        })

        return {
            "success": True,
            "clusters_created": persons_created,
            "faces_clustered": faces_clustered,
            "unclustered_faces": noise_count,
            "message": f"Created {persons_created} persons from {faces_clustered} faces"
        }

    except Exception as e:
        logger.error(f"Clustering error: {e}")
        await ws_manager.broadcast("clustering:error", {"error": str(e)})
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/persons")
async def list_persons(db = Depends(get_db)):
    """List all auto-detected persons with face counts and sample images."""
    stmt = select(Person).options(
        selectinload(Person.faces).selectinload(Face.face_images).selectinload(FaceImage.image)
    )
    result = await db.execute(stmt)
    persons = result.scalars().all()

    person_list = []
    for person in persons:
        sample_image_id = None
        sample_location = None

        if person.faces and person.faces[0].face_images:
            first_fi = person.faces[0].face_images[0]
            sample_image_id = first_fi.image.id
            sample_location = json.loads(first_fi.location)

        person_list.append({
            "id": person.id,
            "name": person.name,
            "face_count": len(person.faces),
            "sample_image_id": sample_image_id,
            "sample_location": sample_location,
            "created_at": person.created_at.isoformat() if person.created_at else None
        })

    person_list.sort(key=lambda p: p["face_count"], reverse=True)

    return {"persons": person_list, "total": len(person_list)}


@api_router.get("/persons/{person_id}/photos")
async def get_person_photos(person_id: str, db = Depends(get_db)):
    """Get all photos containing a specific person."""
    stmt = select(Person).options(
        selectinload(Person.faces).selectinload(Face.face_images).selectinload(FaceImage.image)
    ).where(Person.id == person_id)

    result = await db.execute(stmt)
    person = result.scalar_one_or_none()

    if not person:
        raise HTTPException(status_code=404, detail="Person not found")

    photos = []
    seen_image_ids = set()

    for face in person.faces:
        for face_image in face.face_images:
            img = face_image.image
            if img.id in seen_image_ids:
                continue
            seen_image_ids.add(img.id)
            photos.append({
                "image_id": img.id,
                "file_path": img.file_path,
                "event_name": img.event_name,
                "created_date": img.created_date.isoformat(),
                "face_location": json.loads(face_image.location)
            })

    return {
        "person": {"id": person.id, "name": person.name, "face_count": len(person.faces)},
        "photos": photos,
        "total_photos": len(photos)
    }


@api_router.patch("/persons/{person_id}")
async def rename_person(person_id: str, name: str = Form(...), db = Depends(get_db)):
    """Rename an auto-generated person label to something meaningful."""
    stmt = select(Person).where(Person.id == person_id)
    result = await db.execute(stmt)
    person = result.scalar_one_or_none()

    if not person:
        raise HTTPException(status_code=404, detail="Person not found")

    person.name = name
    await db.commit()

    await ws_manager.broadcast("person:renamed", {"person_id": person_id, "name": name})

    return {"success": True, "id": person.id, "name": person.name}


# ==================== WEBSOCKET ====================

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket for real-time sync status between desktop app and web."""
    await ws_manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_json()
            event_type = data.get("type", "unknown")
            event_data = data.get("data", {})

            # Broadcast desktop sync events to all connected clients
            if event_type.startswith("desktop:"):
                await ws_manager.broadcast(event_type, event_data)
            elif event_type == "ping":
                await ws_manager.send_personal(websocket, "pong", {"ok": True})

    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        ws_manager.disconnect(websocket)


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=False,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
