-- ─── Mock Seed Data: Sevas & Bookings ────────────────────────────────────────
-- Run this AFTER the main migration and after you have a user in auth.users
-- Replace USER_ID_PLACEHOLDER with a real auth.users.id

-- First, let's seed some sevas for the top temples
-- (these reference temples already in the temples table)

INSERT INTO public.sevas (temple_id, name, description, default_price, requires_gotra, requires_nakshatra, prasad_included)
SELECT 
  t.id,
  seva_data.name,
  seva_data.description,
  seva_data.price,
  seva_data.requires_gotra,
  false,
  seva_data.prasad_included
FROM public.temples t
CROSS JOIN (
  VALUES 
    ('Special Darshan', 'Priority darshan with direct deity view', 300.00, false, true),
    ('Archana Seva', 'Sacred archana with your name and gothra', 150.00, true, true),
    ('Abhishekam', 'Holy abhishekam performed on the deity', 500.00, true, true),
    ('Satyanarayana Vratam', 'Auspicious vratam for prosperity', 1100.00, true, true),
    ('Kumkuma Puja', 'Special kumkuma archana for well-being', 250.00, false, true),
    ('Annadanam', 'Contribute to free meal distribution', 1001.00, false, false),
    ('Ganapati Homam', 'Sacred fire ritual for Lord Ganesha', 2100.00, true, true),
    ('Navagraha Puja', 'Puja for the nine celestial bodies', 750.00, true, true),
    ('Lakshmi Puja', 'Special puja for Goddess Lakshmi', 500.00, false, true),
    ('General Darshan', 'Standard darshan entry', 0.00, false, false)
) AS seva_data(name, description, price, requires_gotra, prasad_included)
WHERE t.id IN (SELECT id FROM public.temples ORDER BY name LIMIT 20)
ON CONFLICT DO NOTHING;
