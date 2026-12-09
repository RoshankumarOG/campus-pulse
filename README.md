# CampusPulse

A mobile-first Progressive Web App (PWA) unifying scattered campus club announcements (BYLD, FooBar, DesignHub, E-Cell, etc.) into a single event feed with interest filters, automatic calendar syncing, clash detection, and an AI multimodal poster/WhatsApp parser powered by Gemini.

## Key Features
- **AI Multimodal Poster & WhatsApp Parser:** Upload any event poster screenshot or paste/share a WhatsApp forward to extract title, club, category, date, time, venue, and registration link.
- **Auto-Sync Calendar Feed (`/api/calendar.ics`):** Subscribe once in Google or Apple Calendar (optionally filtered by interest) so new club events sync automatically.
- **1-Click Google Calendar Sync:** Add any individual event to Google Calendar with one tap.
- **Club & Class Clash-Checker:** Flags overlapping club events for organizers and checks events against each student's personal weekly class timetable.
- **Web Share Target PWA:** Install on mobile to share WhatsApp forwards directly into CampusPulse.
- **Dual-Layer Inverted Custom Cursor:** Smooth GPU-accelerated cursor with `mix-blend-mode: difference` for desktop users.

## Impact
### For Students
- **Zero missed deadlines:** Replaces 15+ muted WhatsApp groups, Instagram stories, and buried emails with one filterable feed.
- **No double-booking:** Instant class-timetable clash warnings before registering.

### For Mentors, Faculty & Club Organizers
- **Higher turnout:** Prevents clubs from accidentally scheduling overlapping sessions.
- **Less admin overhead:** One poster upload updates the entire campus feed and subscribed calendars.

## Deploy on Vercel
1. Import this repository on Vercel.
2. Add the environment variable `GEMINI_API_KEY` (from Google AI Studio).
3. Click **Deploy**.
