import { NextResponse } from "next/server";

const CAMPUS_EVENTS = [
  {
    id: "byld-rust-2026",
    title: "Intro to Rust & Systems (BYLD)",
    category: "Tech",
    date: "20261211",
    start: "170000",
    end: "190000",
    venue: "C-102 Lecture Hall",
    description: "Hosted by BYLD. Synced automatically via CampusPulse.",
  },
  {
    id: "designhub-figma-2026",
    title: "Figma Prototyping Sprint (DesignHub)",
    category: "Design",
    date: "20261211",
    start: "180000",
    end: "200000",
    venue: "Design Lab",
    description: "Hosted by DesignHub. Synced automatically via CampusPulse.",
  },
  {
    id: "foobar-ladder-2026",
    title: "Competitive Coding Ladder (FooBar)",
    category: "Tech",
    date: "20261212",
    start: "150000",
    end: "170000",
    venue: "C-201",
    description: "Hosted by FooBar. Synced automatically via CampusPulse.",
  },
  {
    id: "ecell-pitch-2026",
    title: "Startup Pitch Night (E-Cell)",
    category: "Business",
    date: "20261214",
    start: "163000",
    end: "183000",
    venue: "Seminar Block Auditorium",
    description: "Hosted by E-Cell. Synced automatically via CampusPulse.",
  },
];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");

  const filtered =
    category && category !== "All"
      ? CAMPUS_EVENTS.filter((e) => e.category.toLowerCase() === category.toLowerCase())
      : CAMPUS_EVENTS;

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
    lines.push(
      "BEGIN:VEVENT",
      `UID:${ev.id}@campuspulse`,
      `DTSTART;TZID=Asia/Kolkata:${ev.date}T${ev.start}`,
      `DTEND;TZID=Asia/Kolkata:${ev.date}T${ev.end}`,
      `SUMMARY:${ev.title}`,
      `LOCATION:${ev.venue}`,
      `DESCRIPTION:${ev.description}`,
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
