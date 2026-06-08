# OCR & Extraction Alternatives for Temple Posters

Because temple posters often feature complex layouts, varying fonts, and a mix of English and regional Indian languages (Hindi, Telugu, Kannada, Tamil, etc.), the OCR strategy needs to balance **accuracy**, **language support**, and **cost/rate limits**.

Here is an analysis of the best alternatives to the Gemini API for Task `IG-02`.

---

## 1. Open Source / Self-Hosted (Free, No Rate Limits)

If you want to completely avoid rate limits and per-API-call costs, you can host the OCR engine yourself.

### A. EasyOCR
*   **Description**: A popular deep-learning based OCR package for Python.
*   **Pros**: 
    *   Excellent out-of-the-box support for 80+ languages, including **Hindi, Telugu, Kannada, Tamil, and English**.
    *   100% Free and runs locally.
    *   Performs much better on "wild" images (posters, boards) than older tools like Tesseract.
*   **Cons**: Requires a server with decent CPU/RAM (or ideally a GPU) to run fast. It outputs raw text, so you still need a local LLM (like Llama 3 via Ollama) or a cheap cloud LLM to parse that text into JSON.
*   **Best for**: Avoiding cloud vendor lock-in and eliminating per-image costs.

### B. PaddleOCR
*   **Description**: Built by Baidu, highly optimized for speed and accuracy.
*   **Pros**: Often faster and sometimes more accurate than EasyOCR for mixed-language text. Excellent multi-language support.
*   **Cons**: Documentation is heavily Chinese-centric, making it slightly harder to debug.

### C. Tesseract OCR (`pytesseract`)
*   **Description**: The classic open-source OCR engine maintained by Google.
*   **Pros**: Fast, very lightweight, runs on almost any cheap server.
*   **Cons**: Struggles significantly with complex poster backgrounds, stylized fonts, and mixed-language blocks without heavy preprocessing (OpenCV). Not recommended for modern posters.

---

## 2. Dedicated Cloud Vision APIs (High Volume, Pure OCR)

If you want to keep the server lightweight but avoid LLM-style rate limits, use dedicated OCR APIs. These return raw text and bounding boxes, which you then pass to a cheaper LLM for structuring.

### A. Google Cloud Vision API (Not Gemini)
*   **Description**: Google's dedicated OCR service.
*   **Pros**: Arguably the best in the world at reading complex, messy text in Indian languages. Much higher rate limits than the free-tier Gemini API.
*   **Cons**: Paid service (though the first 1,000 units/month are free).
*   **Flow**: Send Image -> Google Vision -> Get Raw Text -> Send Text to cheap LLM (e.g., Claude 3 Haiku) -> Get JSON.

### B. AWS Textract / Azure AI Vision
*   **Description**: Enterprise OCR solutions from Amazon and Microsoft.
*   **Pros**: Highly scalable. Azure in particular has excellent multi-language support.
*   **Cons**: AWS Textract is heavily optimized for *documents and forms*, not necessarily wild posters. Azure is excellent but requires Azure ecosystem setup.

---

## 3. Alternative Vision LLMs (All-in-One: OCR + Structuring)

If you like the Gemini approach (send image -> get JSON directly) but want to avoid Google's rate limits.

### A. Anthropic Claude 3.5 Sonnet / Claude 3 Haiku
*   **Description**: Anthropic's vision-capable models.
*   **Pros**: Unbelievably good at following JSON schema instructions. `Haiku` is extremely fast and cheap.
*   **Cons**: Paid APIs. No free tier comparable to Google's.

### B. OpenAI GPT-4o / GPT-4o-mini
*   **Description**: OpenAI's flagship multimodal models.
*   **Pros**: Top-tier accuracy for Indian languages and complex image reasoning.
*   **Cons**: Paid APIs.

---

## Recommended Architecture Decision

For `redesigned-utsav`, the best path forward depends on your budget and infrastructure:

1.  **The "Zero-Cost" Local Path**: Install **EasyOCR** on your background worker (Celery/Redis). Have EasyOCR extract the raw text, then use a small, free local LLM (like `llama3:8b` via Ollama) to parse the text into JSON.
2.  **The "High-Reliability, Low-Code" Path (Recommended)**: Use **Google Cloud Vision API** (the pure OCR endpoint, not Gemini) to reliably rip the text from the poster in any language. Then, send that raw text to a cheap, fast LLM API (like **Claude 3 Haiku** or **Gemini Flash**) to structure it into JSON. This splits the visual workload from the reasoning workload, dodging the strict multimodal rate limits.