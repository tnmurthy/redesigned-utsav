import os
from pathlib import Path

# NOTE: This script requires a valid GOOGLE_APPLICATION_CREDENTIALS 
# environment variable pointing to a service account JSON file
# that has the Cloud Vision API enabled.

def test_google_vision(image_filename):
    print(f"\n--- Testing Google Cloud Vision API on {image_filename} ---")
    
    if not os.environ.get("GOOGLE_APPLICATION_CREDENTIALS"):
        print("❌ Error: GOOGLE_APPLICATION_CREDENTIALS is not set.")
        print("This is required to authenticate with the Cloud Vision API.")
        print("Since we cannot run the live API right now, I will explain the hybrid architecture.")
        return

    try:
        from google.cloud import vision
        client = vision.ImageAnnotatorClient()
        
        image_dir = Path("user pictures for ocr and to be updated in temple events list")
        image_path = image_dir / image_filename
        
        with open(image_path, "rb") as image_file:
            content = image_file.read()

        image = vision.Image(content=content)
        
        # TEXT_DETECTION is for sparse text (like signs), DOCUMENT_TEXT_DETECTION is for dense text (like posters)
        response = client.document_text_detection(image=image)
        
        if response.error.message:
            raise Exception(f"{response.error.message}")

        print("✅ Google Vision successfully extracted text.")
        print("\n--- Extraction Results ---\n")
        print(response.full_text_annotation.text)
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_google_vision("PXL_20251116_071211437.jpg")
