import faiss
import numpy as np
import pickle
from typing import List, Tuple, Dict, Optional
import logging
import os
from pathlib import Path

logger = logging.getLogger(__name__)

class FAISSService:
    def __init__(self, index_path: str, metadata_path: str, embedding_dim: int = 128):
        self.index_path = index_path
        self.metadata_path = metadata_path
        self.embedding_dim = embedding_dim
        self.index = None
        self.metadata = {}
        
        Path(index_path).parent.mkdir(parents=True, exist_ok=True)
        
        if os.path.exists(index_path) and os.path.exists(metadata_path):
            self.load_index()
        else:
            self.create_index()
    
    def create_index(self):
        self.index = faiss.IndexFlatL2(self.embedding_dim)
        logger.info(f"Created new FAISS index with dimension {self.embedding_dim}")
    
    def add_vectors(self, vectors: np.ndarray, face_ids: List[str], metadata: List[dict]):
        if vectors.dtype != np.float32:
            vectors = vectors.astype(np.float32)
        
        start_idx = self.index.ntotal
        self.index.add(vectors)
        
        for i, (face_id, meta) in enumerate(zip(face_ids, metadata)):
            self.metadata[start_idx + i] = {
                "face_id": face_id,
                "metadata": meta,
                "index_position": start_idx + i
            }
        
        logger.info(f"Added {len(vectors)} vectors to FAISS index")
        self.save_index()
    
    def search(self, query_vector: np.ndarray, k: int = 10) -> Tuple[List[Dict], List[float]]:
        if self.index.ntotal == 0:
            return [], []
        
        if query_vector.dtype != np.float32:
            query_vector = query_vector.astype(np.float32)
        
        if query_vector.ndim == 1:
            query_vector = query_vector.reshape(1, -1)
        
        k = min(k, self.index.ntotal)
        distances, indices = self.index.search(query_vector, k)
        
        results = []
        scores = []
        
        for idx, distance in zip(indices[0], distances[0]):
            if idx == -1 or idx not in self.metadata:
                continue
            
            meta = self.metadata[idx]
            results.append(meta)
            similarity = 1.0 / (1.0 + float(distance))
            scores.append(similarity)
        
        return results, scores
    
    def save_index(self):
        try:
            faiss.write_index(self.index, self.index_path)
            with open(self.metadata_path, 'wb') as f:
                pickle.dump(self.metadata, f)
            logger.info(f"Saved FAISS index with {self.index.ntotal} vectors")
        except Exception as e:
            logger.error(f"Failed to save index: {e}")
    
    def load_index(self):
        try:
            self.index = faiss.read_index(self.index_path)
            with open(self.metadata_path, 'rb') as f:
                self.metadata = pickle.load(f)
            logger.info(f"Loaded FAISS index with {self.index.ntotal} vectors")
        except Exception as e:
            logger.error(f"Failed to load index: {e}")
            self.create_index()