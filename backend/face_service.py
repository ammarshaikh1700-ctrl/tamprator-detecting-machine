import face_recognition
import numpy as np
from typing import List, Tuple, Optional
import logging
from PIL import Image
import io

logger = logging.getLogger(__name__)

class FaceRecognitionService:
    def __init__(
        self,
        detection_model: str = "hog",
        upsample_num_times: int = 1,
        num_jitters: int = 1,
        tolerance: float = 0.6
    ):
        self.detection_model = detection_model
        self.upsample_num_times = upsample_num_times
        self.num_jitters = num_jitters
        self.tolerance = tolerance
        
    def detect_faces(self, image: np.ndarray) -> List[Tuple[int, int, int, int]]:
        try:
            face_locations = face_recognition.face_locations(
                image,
                number_of_times_to_upsample=self.upsample_num_times,
                model=self.detection_model
            )
            logger.info(f"Detected {len(face_locations)} faces in image")
            return face_locations
        except Exception as e:
            logger.error(f"Face detection failed: {str(e)}")
            raise
    
    def encode_faces(
        self,
        image: np.ndarray,
        face_locations: Optional[List[Tuple[int, int, int, int]]] = None
    ) -> List[np.ndarray]:
        try:
            if face_locations is None:
                face_locations = self.detect_faces(image)
            
            face_encodings = face_recognition.face_encodings(
                image,
                face_locations,
                num_jitters=self.num_jitters
            )
            logger.info(f"Generated {len(face_encodings)} face encodings")
            return face_encodings
        except Exception as e:
            logger.error(f"Face encoding failed: {str(e)}")
            raise
    
    def compare_faces(
        self,
        known_encoding: np.ndarray,
        unknown_encoding: np.ndarray
    ) -> Tuple[bool, float]:
        distance = face_recognition.face_distance(
            [known_encoding],
            unknown_encoding
        )[0]
        is_match = distance <= self.tolerance
        return is_match, float(distance)
    
    def load_image_from_bytes(self, file_bytes: bytes) -> np.ndarray:
        try:
            pil_image = Image.open(io.BytesIO(file_bytes))
            if pil_image.mode != 'RGB':
                pil_image = pil_image.convert('RGB')
            image_array = np.array(pil_image)
            return image_array
        except Exception as e:
            logger.error(f"Image loading failed: {str(e)}")
            raise