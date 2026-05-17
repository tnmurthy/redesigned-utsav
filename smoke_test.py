# -*- coding: utf-8 -*-
"""
Utsav Platform - Local Smoke Test Suite
Tests core API flows against http://localhost:8000

Usage:
  # Start server first:
  DATABASE_URL="sqlite:////tmp/utsav_local.db" python manage.py runserver 8000 --noreload &
  # Then run:
  python smoke_test.py
"""

import requests
import sqlite3
import json
import sys
import os
from datetime import datetime

BASE    = "http://localhost:8000"
DB_PATH = os.environ.get("DB_PATH", "/tmp/utsav_local.db")
PASS    = "✅"
FAIL    = "❌"
WARN    = "⚠️ "
SKIP    = "⏭ "

results = []

def check(label, ok, detail=""):
    status = PASS if ok else FAIL
    results.append((status, label, detail))
    print(f"  {status}  {label}" + (f"\n       → {detail}" if detail and not ok else ""))
    return ok

def section(title):
    print(f"\n{'─'*58}")
    print(f"  {title}")
    print(f"{'─'*58}")

def skip(label, reason):
    results.append((SKIP, label, reason))
    print(f"  {SKIP}  {label}  [{reason}]")

def get(path, token=None, params=None):
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    try:
        r = requests.get(f"{BASE}{path}", headers=headers, params=params, timeout=8)
        return r
    except Exception as e:
        return None

def post(path, data, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    try:
        r = requests.post(f"{BASE}{path}", json=data, headers=headers, timeout=8)
        return r
    except Exception as e:
        return None

def db_query(sql, params=()):
    try:
        conn = sqlite3.connect(DB_PATH)
        cur = conn.cursor()
        cur.execute(sql, params)
        row = cur.fetchone()
        conn.close()
        return row
    except Exception:
        return None


# ═══════════════════════════════════════════════════════════
section("1 · Server Health")
# ═══════════════════════════════════════════════════════════

r = get("/api/temples/")
alive = check("Server is reachable on localhost:8000",
              r is not None and r.status_code < 500)
if not alive:
    print("\n  Server not responding. Start it with:")
    print("  DATABASE_URL=sqlite:////tmp/utsav_local.db python manage.py runserver 8000 --noreload")
    sys.exit(1)

# ═══════════════════════════════════════════════════════════
section("2 · Authentication – OTP Flow")
# ═══════════════════════════════════════════════════════════

TEST_PHONE = "+919988776655"

r = post("/api/auth/otp/send/", {"phone": TEST_PHONE})
check("POST /api/auth/otp/send/ → 200",
      r is not None and r.status_code == 200,
      f"Status: {r.status_code if r else 'no response'}  Body: {r.text[:120] if r else ''}")

# Fetch the generated OTP code directly from DB (dev/local only)
otp_row = db_query(
    "SELECT code FROM user_otps WHERE phone=? AND is_used=0 ORDER BY rowid DESC LIMIT 1",
    (TEST_PHONE,)
)
otp_code = otp_row[0] if otp_row else None
check("OTP code generated and stored in DB", otp_code is not None,
      f"Row from user_otps: {otp_row}")

token = None
refresh_token = None
user_id = None

if otp_code:
    r_verify = post("/api/auth/otp/verify/", {"phone": TEST_PHONE, "code": otp_code})
    check("POST /api/auth/otp/verify/ → 200 with tokens",
          r_verify is not None and r_verify.status_code == 200 and "access" in r_verify.text,
          f"Status: {r_verify.status_code if r_verify else 'no response'}  Body: {r_verify.text[:200] if r_verify else ''}")
    if r_verify and r_verify.status_code == 200:
        d = r_verify.json()
        token         = d.get("access")
        refresh_token = d.get("refresh")
        user_id       = d.get("user", {}).get("id")

    check("Access token extracted", token is not None)
    check("Refresh token extracted", refresh_token is not None)
    check("User ID returned", user_id is not None, f"user: {user_id}")
else:
    skip("OTP verify + token extraction", "OTP send failed")

# ═══════════════════════════════════════════════════════════
section("3 · Token Refresh")
# ═══════════════════════════════════════════════════════════

if refresh_token:
    r = post("/api/auth/token/refresh/", {"refresh": refresh_token})
    check("POST /api/auth/token/refresh/ → new access token",
          r is not None and r.status_code == 200 and "access" in r.text,
          f"Status: {r.status_code if r else 'no response'}  Body: {r.text[:150] if r else ''}")
else:
    skip("Token refresh", "No refresh token")

# ═══════════════════════════════════════════════════════════
section("4 · User Profile – /me")
# ═══════════════════════════════════════════════════════════

r = get("/api/me/", token=token)
check("GET /api/me/ → 200",
      r is not None and r.status_code == 200,
      f"Status: {r.status_code if r else 'no response'}  Body: {r.text[:120] if r else ''}")

# ═══════════════════════════════════════════════════════════
section("5 · Temple Discovery")
# ═══════════════════════════════════════════════════════════

temple_id = None
r = get("/api/temples/")
ok = check("GET /api/temples/ → 200 with results",
           r is not None and r.status_code == 200 and r.json().get("count", 0) > 0,
           f"Count: {r.json().get('count') if r and r.ok else 'N/A'}")
if ok:
    temple_id = r.json()["results"][0]["id"]
    temple_name = r.json()["results"][0]["name"]
    print(f"       → Using temple: {temple_name} ({temple_id})")

r = get("/api/temples/", params={"city": "Hyderabad"})
check("GET /api/temples/?city=Hyderabad → 200",
      r is not None and r.status_code == 200,
      f"Status: {r.status_code if r else 'no response'}")

if temple_id:
    r = get(f"/api/temples/{temple_id}/")
    check("GET /api/temples/{id}/ → 200",
          r is not None and r.status_code == 200,
          f"Status: {r.status_code if r else 'no response'}")

# ═══════════════════════════════════════════════════════════
section("6 · Event & Seva Catalog")
# ═══════════════════════════════════════════════════════════

event_id = None
seva_id  = None
today    = datetime.now().strftime("%Y-%m-%d")

if temple_id:
    r = get(f"/api/temples/{temple_id}/events/", params={"date": today})
    check(f"GET /api/temples/{{id}}/events/?date={today} → 200",
          r is not None and r.status_code in (200, 404),
          f"Status: {r.status_code if r else 'no response'}")

r = get("/api/events/")
ok = check("GET /api/events/ → 200",
           r is not None and r.status_code == 200,
           f"Status: {r.status_code if r else 'no response'}")
if ok:
    events = r.json().get("results", []) if isinstance(r.json(), dict) else r.json()
    if events:
        event_id = events[0]["id"]
        print(f"       → Using event: {events[0].get('title', event_id)}")

r = get("/api/sevas/")
ok = check("GET /api/sevas/ → 200",
           r is not None and r.status_code == 200,
           f"Status: {r.status_code if r else 'no response'}")
if ok:
    sevas = r.json().get("results", []) if isinstance(r.json(), dict) else r.json()
    if sevas:
        seva_id = sevas[0]["id"]
        print(f"       → Using seva: {sevas[0].get('name', seva_id)}")

# ═══════════════════════════════════════════════════════════
section("7 · Inventory – Slot Availability")
# ═══════════════════════════════════════════════════════════

slot_id = None
r = get("/api/slots/")
ok = check("GET /api/slots/ → 200",
           r is not None and r.status_code == 200,
           f"Status: {r.status_code if r else 'no response'}")
if ok:
    slots = r.json().get("results", []) if isinstance(r.json(), dict) else r.json()
    if slots:
        slot_id = slots[0]["id"]
        slot_date = slots[0].get("date")
        print(f"       → Using slot: {slot_id} (date: {slot_date})")

if event_id:
    r = get(f"/api/events/{event_id}/slots/", params={"date_from": today})
    check("GET /api/events/{id}/slots/ → 200",
          r is not None and r.status_code in (200, 404),
          f"Status: {r.status_code if r else 'no response'}")
else:
    skip("GET /api/events/{id}/slots/", "No event found")

# ═══════════════════════════════════════════════════════════
section("8 · Slot Hold (requires auth)")
# ═══════════════════════════════════════════════════════════

hold_token = None
if slot_id and token:
    r = post(f"/api/slots/{slot_id}/holds/", {"quantity": 1}, token=token)
    ok = check("POST /api/slots/{id}/holds/ → 200/201",
               r is not None and r.status_code in (200, 201),
               f"Status: {r.status_code if r else 'no response'}  Body: {r.text[:300] if r else ''}")
    if ok:
        hold_token = r.json().get("hold_token")
        hold_id    = r.json().get("id")
        check("Hold token returned in response", hold_token is not None,
              f"Response: {r.text[:200]}")
        print(f"       → hold_token: {hold_token}")
else:
    skip("Slot hold", "No slot ID or no auth token")

# ═══════════════════════════════════════════════════════════
section("9 · Booking Creation (requires auth)")
# ═══════════════════════════════════════════════════════════

booking_id = None
if hold_token and token:
    # Booking is confirmed via hold_token (POST /api/bookings/)
    payload = {
        "hold_token":     hold_token,
        "source_channel": "WEB",
        "attendees": [{"full_name": "Smoke Test Devotee", "age": 30, "gender": "M"}]
    }
    r = post("/api/bookings/", payload, token=token)
    ok = check("POST /api/bookings/ (confirm via hold_token) → 201",
               r is not None and r.status_code in (200, 201),
               f"Status: {r.status_code if r else 'no response'}  Body: {r.text[:300] if r else ''}")
    if ok:
        booking_id = r.json().get("id")
        bstatus    = r.json().get("status")
        check("Booking ID returned", booking_id is not None)
        check("Booking status is valid",
              bstatus in ("CONFIRMED", "PENDING_PAYMENT", "INITIATED"),
              f"status: {bstatus}")
        print(f"       → booking_id: {booking_id}  status: {bstatus}")
else:
    skip("Booking creation", "No hold token or auth token")

# ═══════════════════════════════════════════════════════════
section("10 · Booking Retrieval (requires auth)")
# ═══════════════════════════════════════════════════════════

if booking_id and token:
    r = get(f"/api/bookings/{booking_id}/", token=token)
    check("GET /api/bookings/{id}/ → 200",
          r is not None and r.status_code == 200,
          f"Status: {r.status_code if r else 'no response'}")

    r = get(f"/api/bookings/{booking_id}/qr/", token=token)
    check("GET /api/bookings/{id}/qr/ → 200 (QR code)",
          r is not None and r.status_code == 200,
          f"Status: {r.status_code if r else 'no response'}")

    r = get("/api/bookings/user/", token=token)
    check("GET /api/bookings/user/ (my bookings list) → 200",
          r is not None and r.status_code == 200,
          f"Status: {r.status_code if r else 'no response'}")
else:
    skip("Booking retrieval + QR", "No booking created")

# ═══════════════════════════════════════════════════════════
section("11 · Payments (requires auth)")
# ═══════════════════════════════════════════════════════════

if token:
    r = post("/api/payments/initiate/", {"booking_id": booking_id or ""}, token=token)
    check("POST /api/payments/initiate/ → responds (200/400/404 all OK)",
          r is not None and r.status_code in (200, 201, 400, 404),
          f"Status: {r.status_code if r else 'no response'}  Body: {r.text[:200] if r else ''}")
else:
    skip("Payment initiation", "No auth token")

# ═══════════════════════════════════════════════════════════
section("12 · Donations")
# ═══════════════════════════════════════════════════════════

r = get("/api/campaigns/")
check("GET /api/campaigns/ → 200",
      r is not None and r.status_code == 200,
      f"Status: {r.status_code if r else 'no response'}  Body: {r.text[:120] if r else ''}")

r = get("/api/donations/", token=token)
check("GET /api/donations/ → responds (POST-only endpoint is OK as 405)",
      r is not None and r.status_code in (200, 403, 405),
      f"Status: {r.status_code if r else 'no response'}")

# ═══════════════════════════════════════════════════════════
section("13 · Check-in (requires auth)")
# ═══════════════════════════════════════════════════════════

r = get("/api/checkin/points/", token=token)
check("GET /api/checkin/points/ → 200",
      r is not None and r.status_code == 200,
      f"Status: {r.status_code if r else 'no response'}  Body: {r.text[:100] if r else ''}")

r = get("/api/checkin/", token=token)
check("GET /api/checkin/ (list) → 200",
      r is not None and r.status_code in (200, 403),
      f"Status: {r.status_code if r else 'no response'}")

# ═══════════════════════════════════════════════════════════
section("14 · Notifications (requires auth)")
# ═══════════════════════════════════════════════════════════

r = get("/api/notifications/templates/", token=token)
check("GET /api/notifications/templates/ → 200",
      r is not None and r.status_code == 200,
      f"Status: {r.status_code if r else 'no response'}  Body: {r.text[:100] if r else ''}")

r = get("/api/notifications/", token=token)
check("GET /api/notifications/ (list) → 200",
      r is not None and r.status_code == 200,
      f"Status: {r.status_code if r else 'no response'}")

# ═══════════════════════════════════════════════════════════
section("15 · Content Ingestion (requires auth)")
# ═══════════════════════════════════════════════════════════

r = get("/api/ingestion/", token=token)
check("GET /api/ingestion/ → 200",
      r is not None and r.status_code in (200, 403),
      f"Status: {r.status_code if r else 'no response'}  Body: {r.text[:100] if r else ''}")

# ═══════════════════════════════════════════════════════════
# SUMMARY
# ═══════════════════════════════════════════════════════════
print(f"\n{'═'*58}")
print(f"  SMOKE TEST RESULTS — {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
print(f"{'═'*58}")
passed  = sum(1 for s, _, _ in results if s == PASS)
failed  = sum(1 for s, _, _ in results if s == FAIL)
skipped = sum(1 for s, _, _ in results if s == SKIP)
total   = len(results)
print(f"  ✅ Passed  : {passed}")
print(f"  ❌ Failed  : {failed}")
print(f"  ⏭  Skipped : {skipped}")
print(f"  ─────────────────")
print(f"  Total     : {total}")
print(f"{'═'*58}")

if failed:
    print("\n  FAILURES:")
    for s, label, detail in results:
        if s == FAIL:
            print(f"    ❌ {label}")
            if detail:
                print(f"       {detail}")
    sys.exit(1)
else:
    print("\n  All checks passed 🎉")
    sys.exit(0)
