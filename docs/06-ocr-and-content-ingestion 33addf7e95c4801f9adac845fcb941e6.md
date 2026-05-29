# 06-ocr-and-content-ingestion

# OCR and Content Ingestion Module

## Problem

Temples publish monthly schedules, special eclipse homas, and seva rate charts on physical boards and posters. We need a fast way to digitize these into structured events and sevas.

## Flow

1. Temple admin opens Admin Console and uploads a photo of a board/poster.
2. Backend stores the image in Supabase Storage and creates an IngestedAsset record.
3. A background worker picks up the asset, runs OCR + language detection, and calls an LLM prompt to extract candidate events and sevas.
4. The extracted items are saved as IngestedEvents/IngestedSevas with confidence scores.
5. Admin reviews suggestions, adjusts fields (dates, prices, types), and clicks Approve.
6. On approval, the system creates or updates Events, Sevas, and associated Slots.

## Tech stack

- Storage: Supabase object storage.
- OCR: Tesseract or a cloud OCR API; tuned for Indian scripts (Kannada/Telugu/Hindi/English).
- LLM: local or hosted model to clean up text and map to schema.
- Worker: Celery/RQ worker subscribed to an `asset_uploaded` queue.

## Data model

- ingested_assets(id, temple_id, uploaded_by, image_path, source_type, status, created_at, processed_at)
- ingested_events(id, ingested_asset_id, raw_text, suggested_title, suggested_type, suggested_dates, suggested_price, confidence_score)

## Agent responsibilities

- **OCR Agent** – runs OCR and basic cleanup.
- **Extraction Agent** – maps raw text into structured fields.
- **Validation Agent** – checks for inconsistencies, duplicates, and missing data.
- **Admin Agent** – assists human admin with suggestions while editing in the UI.