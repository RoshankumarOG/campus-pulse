# CampusPulse

A mobile-first Progressive Web App (PWA) unifying scattered campus club announcements (BYLD, FooBar, DesignHub, E-Cell, etc.) into a shared event feed with interest filters, automatic calendar syncing, organizer free-slot finding, class clash detection, and an AI multimodal poster/WhatsApp parser powered by Gemini.

## Key Features
- **Shared Database Persistence (Supabase + Fallback):** Parsed events persist across devices and automatically appear in everyone's feed and `.ics` calendar subscription.
- **AI Multimodal Poster & WhatsApp Parser:** Upload any event poster screenshot or paste/share a WhatsApp forward to extract title, club, category, date, time, venue, and registration link.
- **Auto-Sync Calendar Feed (`/api/calendar.ics`):** Subscribe once in Google or Apple Calendar (optionally filtered by interest) so new club events sync automatically.
- **Club Organizer Free-Slot Finder & Clash-Checker:** Finds open evening windows before booking venues and flags overlapping club events.
- **Student Class Clash-Checker:** Checks events against each student's personal weekly class timetable.
- **Web Share Target PWA:** Install on mobile to share WhatsApp forwards directly into CampusPulse.

## Deploy on Vercel
1. Import this repository on Vercel.
2. Add the environment variable `GEMINI_API_KEY` (from Google AI Studio).
3. *(Optional for permanent Postgres persistence)* Create a free Supabase project, run `supabase/schema.sql` in its SQL Editor, and add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Environment Variables.
4. Click **Deploy**.
