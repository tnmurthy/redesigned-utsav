# Low-Level Design (LLD)

*Last Updated: 2026-04-22*

This document provides a low-level look into the key architectural patterns implemented in the TempleUtsav codebase.

## 1. Vercel Serverless Integration (Django)

To bridge the traditional WSGI interface of Django with Vercel's serverless environment, we utilize a specific integration pattern in `utsav/wsgi.py`.

```python
import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'utsav.settings')
application = get_wsgi_application()

# Vercel's @vercel/python builder specifically looks for an object named `app`
app = application
```

In `vercel.json`, we configure routes and rewrites to funnel all traffic under `/api/` to this serverless function:

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/utsav/wsgi.py" },
    { "source": "/admin/(.*)", "destination": "/utsav/wsgi.py" }
  ]
}
```

## 2. Server-Side Rendering (Next.js & Supabase)

To maximize performance, the Next.js frontend fetches data directly from Supabase on the server using `@supabase/ssr`. This eliminates client-side waterfalls and ensures fast Time-to-Interactive (TTI).

```typescript
// app/page.tsx
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

export default async function Page() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Data is fetched securely on the server before the HTML is generated
  const { data: temples } = await supabase.from('temples').select('*').limit(10);
  
  return (
    // Render UI mapped from 'temples'
  );
}
```

## 3. The Mobile-First UI Wrapper

Since TempleUtsav is designed primarily for mobile devotees but is accessible via the web, we use a central layout wrapper to enforce a mobile form factor on desktop devices, mimicking a native app container.

```tsx
// app/layout.tsx
<body className="min-h-full flex flex-col justify-start bg-[#f3f4f6]">
  {/* The 390px max-width container restricts content expansion on wide monitors */}
  <div className="w-full max-w-[390px] mx-auto min-h-screen bg-background shadow-2xl relative overflow-x-hidden flex flex-col">
    {children}
  </div>
</body>
```
