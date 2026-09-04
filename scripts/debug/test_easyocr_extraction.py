import os
import sys
from pathlib import Path
import easyocr

def test_easyocr(image_filename):
    print(f"\n--- Testing Local EasyOCR on {image_filename} ---")
    
    image_dir = Path("user pictures for ocr and to be updated in temple events list")
    image_path = image_dir / image_filename
    
    if not image_path.exists():
        print(f"❌ Error: Could not find image at {image_path}")
        return

    print("1. Initializing EasyOCR Reader (English, Telugu)...")
    # Note: Downloading models might take a moment on the first run.
    # EasyOCR requires language pairs, usually with English. We'll use Telugu + English.
    reader = easyocr.Reader(['te', 'en'], gpu=False) # set gpu=True if you have CUDA
    
    print(f"2. Extracting text from {image_filename}...")
    # Read text from image. detail=0 returns just the text, not the bounding boxes.
    results = reader.readtext(str(image_path), detail=0)
    
    print("\n--- Extraction Results (Raw Text) ---\n")
    if not results:
        print("*No text detected.*")
    else:
        for line in results:
            print(line)
            
    print("\n-------------------------------------\n")
    print("Next Steps in Production:")
    print("This raw text would be passed to a local LLM (like Llama 3 via Ollama) ")
    print("to structure it into the final Event/Seva JSON format.")

if __name__ == "__main__":
    # Test with the first image that Gemini processed successfully
    test_image = "IMG_7636.HEIC"
    
    # EasyOCR doesn't natively read HEIC well without extra libraries, 
    # so we'll pick a standard JPG for the test.
    test_image_jpg = "PXL_20251116_071211437.jpg"
    
    test_easyocr(test_image_jpg)
