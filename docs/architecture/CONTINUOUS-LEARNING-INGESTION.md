# Continuous Learning Ingestion Pipeline

## Architecture Pivot: From Generative to Retrieval-Augmented Ingestion

Initially, the ingestion pipeline relied on high-end Vision APIs (like Gemini or Google Vision) to perfectly extract and generate JSON structures from complex, multi-lingual temple posters. Due to rate limits, cost, and the inherently noisy nature of Indian temple posters, this approach proved brittle.

**New Strategy: Canonical Database + Fuzzy Matching + Active Feedback Loop**

Instead of generating data, the system will *retrieve and match* messy OCR text against a clean, pre-defined database of temple events and sevas, continuously improving its matching accuracy through human feedback.

### The 4-Stage Pipeline

#### 1. The Zero-Cost OCR Layer
*   Posters are processed using local, open-source tools (like EasyOCR) running on background workers.
*   The output is a raw, often garbled wall of text, but crucially, it requires zero API costs and is immune to rate limits.

#### 2. The Canonical Matching Engine
*   The system maintains a `CanonicalSeva` and `CanonicalEvent` database (the "Gold Standard").
*   We utilize **Fuzzy String Matching** (e.g., PostgreSQL Trigram search) or lightweight **Vector Similarity** (via Supabase `pgvector`) to compare the garbled OCR text against the Canonical database.
*   *Example*: EasyOCR outputs `K@ly@n0tsavm`. The engine scores this as a 94% match to the canonical `Kalyanotsavam`.

#### 3. The Admin Validation Dashboard
*   Temple Admins use a dedicated UI to review the ingestion pipeline's guesses.
*   The UI highlights the suggested Canonical Match, the extracted dates (via Regex), and extracted prices.
*   The Admin either clicks **Approve** or **Corrects** the match.

#### 4. The Agentic Feedback Loop (Continuous Learning)
*   Every correction made by an Admin in the dashboard is logged as an `IngestionCorrection` event.
*   An asynchronous Agent (or cron job) monitors this feedback queue.
*   When a pattern of corrections emerges (e.g., the engine keeps guessing "Archana" when the poster says "Sahasranama Archana"), the Agent automatically updates the matching model.
*   **Implementation**: This can involve updating synonym tables, adjusting fuzzy matching thresholds, or fine-tuning the vector embeddings based on the new ground-truth data provided by the Admins.

### Advantages
*   **Cost**: $0 per image processing.
*   **Consistency**: Absolute data purity in the catalog because entries are strictly mapped to the canonical database.
*   **Self-Improving**: The system gets smarter and more accurate with every poster a human reviews, eventually reaching near-perfect autonomous matching for that specific temple's dialect and font styles.
