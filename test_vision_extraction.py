import os
import sys
import json
import time
from pathlib import Path
import google.generativeai as genai

# Setup Gemini API Key
api_key = os.environ.get("GEMINI_API_KEY")
if not api_key:
    print("❌ Error: GEMINI_API_KEY environment variable is not set.")
    print("Please set it before running this script.")
    sys.exit(1)

genai.configure(api_key=api_key)

# We want structured JSON output from Gemini
generation_config = {
    "temperature": 0.1,
    "top_p": 0.95,
    "top_k": 40,
    "max_output_tokens": 1024,
    "response_mime_type": "application/json",
}

system_instruction = """
You are a highly accurate OCR and data extraction system for Indian Temple posters, boards, and digital notices.
Your task is to analyze the provided image and extract the events and sevas mentioned.
You must return the extracted data strictly in the following JSON format:

{
  "events": [
    {
      "title": "Name of the event or festival",
      "type": "FESTIVAL, DAILY_SEVA, HOMAM, ANNADANAM, LECTURE, or OTHER",
      "dates": ["YYYY-MM-DD or text description if exact date is unclear"]
    }
  ],
  "sevas": [
    {
      "name": "Name of the specific seva or ticket",
      "price": 100.00,
      "description": "Any details or rules mentioned about the seva"
    }
  ],
  "raw_text_summary": "A brief 2-3 sentence summary of the main text found on the board."
}

If no events or sevas are found, return an empty array for those fields.
If a price is missing, use null.
"""

model = genai.GenerativeModel(
    model_name="gemini-2.5-flash", # Fast and efficient for vision tasks
    generation_config=generation_config,
    system_instruction=system_instruction,
)

def process_directory(directory_path):
    print(f"Processing images in: {directory_path}\n")
    
    # Markdown table header
    print("| Image File | Detected Events | Detected Sevas | Confidence/Summary |")
    print("| :--- | :--- | :--- | :--- |")
    
    image_dir = Path(directory_path)
    if not image_dir.exists():
        print(f"❌ Error: Directory '{directory_path}' not found.")
        return
        
    for image_file in image_dir.glob('*'):
        if image_file.suffix.lower() not in ['.jpg', '.jpeg', '.png', '.heic', '.webp']:
            continue
            
        try:
            # Upload the file to Gemini's temporary storage for processing
            # This is required for Gemini 1.5/2.5 vision tasks
            # We'll use a try/finally to ensure it's deleted after
            gemini_file = None
            try:
                gemini_file = genai.upload_file(image_file, mime_type="image/jpeg" if image_file.suffix.lower() in ['.jpg', '.jpeg'] else None)
                
                # Wait briefly for processing if needed
                while gemini_file.state.name == "PROCESSING":
                    time.sleep(1)
                    gemini_file = genai.get_file(gemini_file.name)
                
                response = model.generate_content(
                    ["Extract the temple events and sevas from this image.", gemini_file]
                )
                
                data = json.loads(response.text)
                
                events_str = "<br>".join([f"**{e.get('title', 'Unknown')}** ({e.get('type', 'OTHER')})" for e in data.get('events', [])])
                if not events_str: events_str = "*None*"
                
                sevas_str = "<br>".join([f"**{s.get('name', 'Unknown')}** (₹{s.get('price', 'N/A')})" for s in data.get('sevas', [])])
                if not sevas_str: sevas_str = "*None*"
                
                # Truncate summary for the table
                summary = data.get('raw_text_summary', '')
                if len(summary) > 50:
                    summary = summary[:47] + "..."
                    
                print(f"| `{image_file.name}` | {events_str} | {sevas_str} | {summary} |")
                
            finally:
                if gemini_file:
                    genai.delete_file(gemini_file.name)
                    
        except Exception as e:
            print(f"| `{image_file.name}` | *Error* | *Error* | {str(e)} |")
            
        # Slight pause to avoid rate limits
        time.sleep(2)

if __name__ == "__main__":
    target_dir = "user pictures for ocr and to be updated in temple events list"
    process_directory(target_dir)
