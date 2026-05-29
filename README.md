# Redesigned Utsav: The Modern Spiritual OS

Welcome to **Redesigned Utsav**—a premium, modern platform bridging the ancient and the digital. Our mission is to elevate the spiritual journey for devotees while providing an elegant, powerful operating system for temple administrators. 

By seamlessly blending timeless devotion with cutting-edge technology, we offer a serene mobile-first experience for discovering divine spaces, participating in sacred rituals (Sevas), and engaging with the community.

---

## 🕉️ Mission & Core Features

Our goal is to digitize end-to-end temple participation without losing the sanctity of the experience. 

Recent architectural refinements leverage the latest web technologies to deliver an immersive, lightning-fast experience:

- **Next.js App Router & Server Components**: A fully modernized frontend architecture in the `app/` directory ensures instantaneous page loads, superior SEO, and seamless transitions across devotee journeys.
- **Advanced Image Optimization**: Crisp, beautifully optimized imagery of deities and temples, loaded efficiently to provide a premium visual experience even on slower networks.
- **Sthala Puran Tabs**: Deeply engaging, beautifully structured tabs for exploring the sacred history, lore, and significance (Sthala Purana) of every listed temple.
- **Karma Tracking UI**: An interactive, thoughtfully designed interface that allows devotees to reflect on their spiritual milestones, past sevas, donations, and volunteer activities.
- **Streamlined Temple Operations**: A comprehensive dashboard for temple admins to manage staff, inventory, booking passes, live analytics, and OCR-assisted board/poster ingestion.

---

## 🛠️ Tech Stack

Built for scale, speed, and serenity.

*   **Frontend**: Next.js (App Router, Server Components), React 19, Tailwind CSS. Delivers a snappy, mobile-optimized devotee experience with a clean, modern design system.
*   **Data & Auth**: Supabase / PostgreSQL. Handles multi-tenant data modeling, Row Level Security (RLS), real-time subscriptions, and robust authentication.
*   **Backend & Domain Logic**: Django (Python 3.12+). Manages complex business workflows, inventory algorithms, payment orchestration, and OCR data processing pipelines.
*   **Deployment**: Vercel. Serverless routing for Next.js pages and Python API routes.

---

## 🚀 Setup Instructions

Follow these steps to set up your local development environment.

### 1. Prerequisites
- **Node.js**: v20+ and `npm`
- **Python**: v3.12+ and `pip` / `virtualenv`

### 2. Environment Variables
Clone `.env.example` to `.env.local` and populate the necessary keys.

**Frontend (`.env.local`):**
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

**Backend (`.env` or exported in shell):**
```env
DATABASE_URL=your_postgres_db_url
SUPABASE_JWT_SECRET=your_jwt_secret
DJANGO_SECRET_KEY=your_django_secret
DJANGO_DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
```

### 3. Installation
Install the required dependencies for both frontend and backend.

```bash
# 1. Install frontend dependencies
npm install

# 2. Set up Python virtual environment
python -m venv .venv

# 3. Activate virtual environment
# On macOS/Linux:
source .venv/bin/activate
# On Windows:
.venv\Scripts\activate

# 4. Install backend dependencies
pip install -r requirements.txt
```

### 4. Running the Application

You'll need two terminal windows to run the frontend and backend concurrently.

**Terminal 1 (Frontend):**
```bash
npm run dev
```
*The app will be available at `http://localhost:3000`.*

**Terminal 2 (Backend):**
```bash
# Ensure virtual environment is activated
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
python manage.py migrate
python manage.py runserver
```

---

## 🗺️ Project Structure

```text
app/            Next.js App Router UI (devotee, admin, bookings, discover)
identity/       Django: Identity and auth domain
temples/        Django: Temple domain models and APIs
catalog/        Django: Seva and event catalog
inventory/      Django: Capacity and inventory logic
bookings/       Django: Booking flows, QR passes
supabase/       SQL migrations, views, and stored procedures
```

---

*“Bridging the gap between the ancient and the future.”*
