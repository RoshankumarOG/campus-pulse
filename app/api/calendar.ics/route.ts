import { NextResponse } from "next/server";
import { getCampusEvents } from "../../../lib/events-store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");

  const { events } = await getCampusEvents();
  const filtered =
    category && category !== "All"
      ? events.filter((e) => e.category.toLowerCase() === category.toLowerCase())
      : events;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CampusPulse//Campus Event Feed//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:CampusPulse Events",
    "X-WR-TIMEZONE:Asia/Kolkata",
  ];

  for (const ev of filtered) {
    const compactDate = ev.date.replace(/-/g, "");
    const start = `${compactDate}T${ev.startTime.replace(":", "")}00`;
    const end = `${compactDate}T${(ev.endTime || ev.startTime).replace(":", "")}00`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${ev.id}@campuspulse`,
      `DTSTART;TZID=Asia/Kolkata:${start}`,
      `DTEND;TZID=Asia/Kolkata:${end}`,
      `SUMMARY:${ev.title} (${ev.club})`,
      `LOCATION:${ev.venue}`,
      `DESCRIPTION:${ev.regLink ? `Register: ${ev.regLink} | ` : ""}Hosted by ${ev.club}. Synced via CampusPulse.`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");

  return new NextResponse(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="campuspulse.ics"',
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
