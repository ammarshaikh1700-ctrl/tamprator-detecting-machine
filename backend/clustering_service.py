from sklearn.cluster import DBSCAN
import numpy as np
from typing import List, Dict, Tuple
import logging
import uuid

logger = logging.getLogger(__name__)


class ClusteringService:
    """Auto-groups face embeddings into persons using DBSCAN."""

    def __init__(self, eps: float = 0.5, min_samples: int = 2):
        self.eps = eps
        self.min_samples = min_samples

    def cluster_faces(
        self,
        embeddings: List[np.ndarray],
        face_ids: List[str]
    ) -> Dict[str, List[str]]:
        """
        Cluster face embeddings using DBSCAN.

        Returns:
            Dict mapping cluster_label -> list of face_ids
            Label "-1" indicates noise (unclustered faces)
        """
        if len(embeddings) < 2:
            return {}

        embeddings_array = np.array(embeddings, dtype=np.float32)

        clustering = DBSCAN(
            eps=self.eps,
            min_samples=self.min_samples,
            metric="euclidean",
            n_jobs=-1
        ).fit(embeddings_array)

        labels = clustering.labels_
        num_clusters = len(set(labels)) - (1 if -1 in labels else 0)
        num_noise = list(labels).count(-1)

        logger.info(
            f"DBSCAN found {num_clusters} clusters, {num_noise} unclustered faces "
            f"from {len(embeddings)} total"
        )

        clusters: Dict[str, List[str]] = {}
        for face_id, label in zip(face_ids, labels):
            key = str(label)
            clusters.setdefault(key, []).append(face_id)

        return clusters

    def get_cluster_center(self, embeddings: List[np.ndarray]) -> np.ndarray:
        """Calculate centroid of cluster embeddings (representative face)."""
        arr = np.array(embeddings, dtype=np.float32)
        return arr.mean(axis=0)
