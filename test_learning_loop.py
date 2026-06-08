import difflib

# 1. The Predefined Canonical Database (The "Gold Standard")
canonical_db = [
    "Sri Venkateswara Swamy Kalyanotsavam",
    "Sahasra Deepalankarana Seva",
    "Nithya Annadanam",
    "Special Kumkuma Archana",
    "Dhanurmasa Suprabhatham",
    "Ekantha Seva",
    "Vahana Seva"
]

# 2. The Agent's Learned Memory (Starts empty, updated by Admin feedback)
learned_aliases = {}

def raw_fuzzy_match(ocr_text):
    """Stage 2: Standard fuzzy matching without learned memory."""
    matches = difflib.get_close_matches(ocr_text, canonical_db, n=1, cutoff=0.3)
    if matches:
        ratio = difflib.SequenceMatcher(None, ocr_text.lower(), matches[0].lower()).ratio()
        return matches[0], f"{int(ratio * 100)}%"
    return "❌ No Match", "0%"

def smart_fuzzy_match(ocr_text):
    """Stage 4: Matching augmented with the Agent's learned memory."""
    # 1. Check if the Agent has learned this specific messy string before
    if ocr_text in learned_aliases:
        return learned_aliases[ocr_text], "100% (Learned Alias)"
    
    # 2. Fallback to standard fuzzy matching
    return raw_fuzzy_match(ocr_text)

def run_simulation():
    print("### 1. The Predefined Canonical Database (Gold Standard)")
    for item in canonical_db:
        print(f"- {item}")
    print("\n")

    # Messy outputs we might get from EasyOCR reading a dirty poster
    raw_ocr_inputs = [
        "Kalyanotsavam",        # Clean, partial string
        "Anna Prasadam",        # Conceptually similar, but words differ from "Annadanam"
        "Spcl Archana",         # Misspelled / Abbreviated
        "Ekanth seva tkt",      # Extra noise ("tkt")
        "Dhanurmasam"           # Partial string
    ]

    print("### Stage-Wise Data Improvement Table\n")
    print("| Raw OCR Output | Stage 2: Initial AI Guess | Stage 3: Admin Correction | Stage 4: AI Guess Next Time | Improvement Status |")
    print("| :--- | :--- | :--- | :--- | :--- |")

    # Define the mock feedback from the Admin dashboard
    admin_feedback = {
        "Anna Prasadam": "Nithya Annadanam",
        "Spcl Archana": "Special Kumkuma Archana",
        "Ekanth seva tkt": "Ekantha Seva"
    }

    for text in raw_ocr_inputs:
        # Stage 2: Initial Guess
        initial_guess, initial_conf = raw_fuzzy_match(text)
        
        # Stage 3: Admin Review
        correction = admin_feedback.get(text)
        if correction:
            admin_action = f"👨‍💻 Corrected to: **{correction}**"
            # TRIGGER AGENT FEEDBACK LOOP: The agent learns this alias behind the scenes
            learned_aliases[text] = correction
        else:
            admin_action = "✅ Approved"

        # Stage 4: Next Time the same/similar poster is uploaded
        new_guess, new_conf = smart_fuzzy_match(text)
        
        # Determine status
        if initial_guess == new_guess and correction is None:
            status = "⚡ Stable"
        else:
            status = "🧠 Learned & Fixed"

        print(f"| `{text}` | {initial_guess} ({initial_conf}) | {admin_action} | **{new_guess}** ({new_conf}) | {status} |")

if __name__ == "__main__":
    run_simulation()
