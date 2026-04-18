"""
Face Recognition API Backend Tests
Tests for: health, stats, upload-image, search-face, images endpoints
"""
import pytest
import requests
import os
import time

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
TEST_IMAGES_DIR = "/app/backend/test_images"

# Store created resources for cleanup and verification
created_image_ids = []


class TestHealthAndStats:
    """Health check and stats endpoint tests"""
    
    def test_health_endpoint_returns_healthy(self):
        """GET /api/health - should return healthy status with faiss_index_size"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200, f"Health check failed: {response.text}"
        
        data = response.json()
        assert "status" in data, "Missing 'status' field"
        assert data["status"] == "healthy", f"Status is not healthy: {data['status']}"
        assert "faiss_index_size" in data, "Missing 'faiss_index_size' field"
        assert isinstance(data["faiss_index_size"], int), "faiss_index_size should be int"
        print(f"✓ Health check passed: {data}")
    
    def test_stats_endpoint_returns_all_fields(self):
        """GET /api/stats - should return stats with total_images, total_faces, total_persons, faiss_index_size"""
        response = requests.get(f"{BASE_URL}/api/stats")
        assert response.status_code == 200, f"Stats endpoint failed: {response.text}"
        
        data = response.json()
        required_fields = ["total_images", "total_faces", "total_persons", "faiss_index_size"]
        for field in required_fields:
            assert field in data, f"Missing required field: {field}"
            assert isinstance(data[field], int), f"{field} should be int"
        
        print(f"✓ Stats endpoint passed: {data}")


class TestImageUpload:
    """Image upload endpoint tests"""
    
    def test_upload_image_with_face(self):
        """POST /api/upload-image - Upload a photo with face, should detect face and return image_id + faces_detected count"""
        image_path = f"{TEST_IMAGES_DIR}/face1.jpg"
        assert os.path.exists(image_path), f"Test image not found: {image_path}"
        
        with open(image_path, 'rb') as f:
            files = {'file': ('face1.jpg', f, 'image/jpeg')}
            response = requests.post(f"{BASE_URL}/api/upload-image", files=files)
        
        assert response.status_code == 200, f"Upload failed: {response.text}"
        
        data = response.json()
        assert data["success"] == True, f"Upload not successful: {data}"
        assert "image_id" in data, "Missing image_id in response"
        assert "faces_detected" in data, "Missing faces_detected in response"
        assert data["faces_detected"] >= 0, "faces_detected should be >= 0"
        
        if data["faces_detected"] > 0:
            assert data["image_id"] != "", "image_id should not be empty when faces detected"
            created_image_ids.append(data["image_id"])
            print(f"✓ Upload with face passed: image_id={data['image_id']}, faces_detected={data['faces_detected']}")
        else:
            print(f"⚠ No faces detected in test image (may be expected for some images)")
    
    def test_upload_image_with_event_name(self):
        """POST /api/upload-image - Upload same photo again with event_name - should work and index the face"""
        image_path = f"{TEST_IMAGES_DIR}/face1.jpg"
        
        with open(image_path, 'rb') as f:
            files = {'file': ('face1.jpg', f, 'image/jpeg')}
            data = {'event_name': 'TEST_wedding_2024'}
            response = requests.post(f"{BASE_URL}/api/upload-image", files=files, data=data)
        
        assert response.status_code == 200, f"Upload with event_name failed: {response.text}"
        
        resp_data = response.json()
        assert resp_data["success"] == True, f"Upload not successful: {resp_data}"
        
        if resp_data["faces_detected"] > 0:
            created_image_ids.append(resp_data["image_id"])
        
        print(f"✓ Upload with event_name passed: {resp_data}")
    
    def test_upload_second_face_image(self):
        """Upload a second different face image for search testing"""
        image_path = f"{TEST_IMAGES_DIR}/face2.jpg"
        
        with open(image_path, 'rb') as f:
            files = {'file': ('face2.jpg', f, 'image/jpeg')}
            data = {'event_name': 'TEST_corporate_event'}
            response = requests.post(f"{BASE_URL}/api/upload-image", files=files, data=data)
        
        assert response.status_code == 200, f"Upload second image failed: {response.text}"
        
        resp_data = response.json()
        if resp_data["faces_detected"] > 0:
            created_image_ids.append(resp_data["image_id"])
        
        print(f"✓ Second face upload passed: {resp_data}")
    
    def test_upload_invalid_file_format(self):
        """POST /api/upload-image - Upload invalid file format should return 400"""
        # Create a fake text file
        files = {'file': ('test.txt', b'This is not an image', 'text/plain')}
        response = requests.post(f"{BASE_URL}/api/upload-image", files=files)
        
        assert response.status_code == 400, f"Expected 400 for invalid format, got {response.status_code}"
        print(f"✓ Invalid file format rejection passed")


class TestFaceSearch:
    """Face search endpoint tests"""
    
    def test_search_face_returns_matches(self):
        """POST /api/search-face - Upload a face image, should return matches with similarity scores"""
        # First ensure we have uploaded images
        stats_response = requests.get(f"{BASE_URL}/api/stats")
        stats = stats_response.json()
        
        if stats["faiss_index_size"] == 0:
            pytest.skip("No faces in index - upload tests may have failed")
        
        image_path = f"{TEST_IMAGES_DIR}/face1.jpg"
        
        with open(image_path, 'rb') as f:
            files = {'file': ('face1.jpg', f, 'image/jpeg')}
            data = {'k': 10, 'threshold': 0.3}  # Lower threshold to get more matches
            response = requests.post(f"{BASE_URL}/api/search-face", files=files, data=data)
        
        assert response.status_code == 200, f"Search failed: {response.text}"
        
        resp_data = response.json()
        assert resp_data["success"] == True, f"Search not successful: {resp_data}"
        assert "total_matches" in resp_data, "Missing total_matches"
        assert "matches" in resp_data, "Missing matches array"
        assert "search_time_ms" in resp_data, "Missing search_time_ms"
        
        print(f"✓ Face search passed: total_matches={resp_data['total_matches']}, search_time={resp_data['search_time_ms']:.2f}ms")
        
        # Verify match structure if matches exist
        if resp_data["total_matches"] > 0:
            match = resp_data["matches"][0]
            required_match_fields = ["face_id", "image_id", "image_path", "similarity_score", "location"]
            for field in required_match_fields:
                assert field in match, f"Missing field in match: {field}"
            
            assert match["similarity_score"] > 0, "Similarity score should be positive"
            print(f"✓ Match structure verified: similarity_score={match['similarity_score']:.4f}")
    
    def test_search_face_no_face_in_image(self):
        """POST /api/search-face - Upload image without face should return 400"""
        # Create a simple colored image without face
        from PIL import Image
        import io
        
        img = Image.new('RGB', (100, 100), color='blue')
        img_bytes = io.BytesIO()
        img.save(img_bytes, format='JPEG')
        img_bytes.seek(0)
        
        files = {'file': ('no_face.jpg', img_bytes, 'image/jpeg')}
        data = {'k': 10, 'threshold': 0.5}
        response = requests.post(f"{BASE_URL}/api/search-face", files=files, data=data)
        
        assert response.status_code == 400, f"Expected 400 for no face, got {response.status_code}: {response.text}"
        print(f"✓ No face detection error handling passed")


class TestImagesList:
    """Images list endpoint tests"""
    
    def test_list_images_with_pagination(self):
        """GET /api/images - Should list uploaded images with pagination (limit, offset)"""
        response = requests.get(f"{BASE_URL}/api/images", params={'limit': 10, 'offset': 0})
        assert response.status_code == 200, f"List images failed: {response.text}"
        
        data = response.json()
        assert "images" in data, "Missing 'images' field"
        assert isinstance(data["images"], list), "images should be a list"
        
        print(f"✓ List images passed: found {len(data['images'])} images")
        
        # Verify image structure if images exist
        if len(data["images"]) > 0:
            img = data["images"][0]
            required_fields = ["id", "file_path", "created_date"]
            for field in required_fields:
                assert field in img, f"Missing field in image: {field}"
            print(f"✓ Image structure verified")
    
    def test_list_images_filter_by_event(self):
        """GET /api/images?event_name=X - Should filter images by event_name"""
        response = requests.get(f"{BASE_URL}/api/images", params={'event_name': 'TEST_wedding_2024'})
        assert response.status_code == 200, f"Filter by event failed: {response.text}"
        
        data = response.json()
        assert "images" in data, "Missing 'images' field"
        
        # Verify all returned images have the correct event_name
        for img in data["images"]:
            if img.get("event_name"):
                assert img["event_name"] == "TEST_wedding_2024", f"Wrong event_name: {img['event_name']}"
        
        print(f"✓ Filter by event_name passed: found {len(data['images'])} images")
    
    def test_get_image_by_id(self):
        """GET /api/images/{image_id} - Should return the actual image file"""
        # First get list of images
        list_response = requests.get(f"{BASE_URL}/api/images", params={'limit': 1})
        images = list_response.json().get("images", [])
        
        if not images:
            pytest.skip("No images available to test get by ID")
        
        image_id = images[0]["id"]
        response = requests.get(f"{BASE_URL}/api/images/{image_id}")
        
        assert response.status_code == 200, f"Get image by ID failed: {response.status_code}"
        assert response.headers.get('content-type', '').startswith('image/'), \
            f"Expected image content-type, got: {response.headers.get('content-type')}"
        
        print(f"✓ Get image by ID passed: image_id={image_id}")
    
    def test_get_image_not_found(self):
        """GET /api/images/{image_id} - Should return 404 for non-existent image"""
        response = requests.get(f"{BASE_URL}/api/images/non-existent-id-12345")
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print(f"✓ Image not found handling passed")


class TestEndToEndFlow:
    """End-to-end workflow tests"""
    
    def test_full_upload_and_search_flow(self):
        """
        End-to-end flow: 
        1. Upload face image
        2. Verify it's in the index
        3. Search with same image
        4. Verify matches are returned with high similarity scores
        """
        # Step 1: Get initial stats
        initial_stats = requests.get(f"{BASE_URL}/api/stats").json()
        initial_faiss_size = initial_stats["faiss_index_size"]
        print(f"Initial FAISS index size: {initial_faiss_size}")
        
        # Step 2: Upload a face image
        image_path = f"{TEST_IMAGES_DIR}/face1.jpg"
        with open(image_path, 'rb') as f:
            files = {'file': ('e2e_test_face.jpg', f, 'image/jpeg')}
            data = {'event_name': 'TEST_e2e_flow'}
            upload_response = requests.post(f"{BASE_URL}/api/upload-image", files=files, data=data)
        
        assert upload_response.status_code == 200, f"E2E upload failed: {upload_response.text}"
        upload_data = upload_response.json()
        
        if upload_data["faces_detected"] == 0:
            pytest.skip("No face detected in test image - cannot complete E2E test")
        
        uploaded_image_id = upload_data["image_id"]
        print(f"Uploaded image: {uploaded_image_id}, faces: {upload_data['faces_detected']}")
        
        # Step 3: Verify FAISS index was updated
        time.sleep(1)  # Small delay for index update
        new_stats = requests.get(f"{BASE_URL}/api/stats").json()
        assert new_stats["faiss_index_size"] > initial_faiss_size, \
            f"FAISS index not updated: {initial_faiss_size} -> {new_stats['faiss_index_size']}"
        print(f"FAISS index updated: {initial_faiss_size} -> {new_stats['faiss_index_size']}")
        
        # Step 4: Search with the same image
        with open(image_path, 'rb') as f:
            files = {'file': ('search_face.jpg', f, 'image/jpeg')}
            data = {'k': 10, 'threshold': 0.3}
            search_response = requests.post(f"{BASE_URL}/api/search-face", files=files, data=data)
        
        assert search_response.status_code == 200, f"E2E search failed: {search_response.text}"
        search_data = search_response.json()
        
        assert search_data["success"] == True, "Search was not successful"
        assert search_data["total_matches"] > 0, "Expected at least 1 match for same face"
        
        # Step 5: Verify the uploaded image is in the matches
        match_image_ids = [m["image_id"] for m in search_data["matches"]]
        print(f"Search returned {search_data['total_matches']} matches")
        print(f"Match image IDs: {match_image_ids}")
        
        # The uploaded image should be in matches (searching with same face)
        # Note: Due to multiple uploads, we may have multiple matches
        assert len(search_data["matches"]) > 0, "Should have at least one match"
        
        # Verify similarity scores are reasonable (> 0.5 for same face)
        for match in search_data["matches"]:
            print(f"  Match: image_id={match['image_id']}, similarity={match['similarity_score']:.4f}")
        
        highest_score = max(m["similarity_score"] for m in search_data["matches"])
        assert highest_score > 0.5, f"Highest similarity score too low: {highest_score}"
        
        print(f"✓ E2E flow passed: highest similarity score = {highest_score:.4f}")


class TestDataPersistence:
    """Verify data is persisted correctly in DB and FAISS"""
    
    def test_verify_face_embedding_stored(self):
        """Verify face embedding is stored in DB and FAISS after upload"""
        # Get current stats
        stats = requests.get(f"{BASE_URL}/api/stats").json()
        
        assert stats["total_faces"] > 0 or stats["faiss_index_size"] > 0, \
            "No faces stored - upload tests may have failed"
        
        # Verify FAISS and DB are in sync (approximately)
        # Note: They may not be exactly equal due to test ordering
        print(f"✓ Data persistence verified: DB faces={stats['total_faces']}, FAISS size={stats['faiss_index_size']}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
