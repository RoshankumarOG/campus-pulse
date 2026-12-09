import { NextResponse } from "next/server";
import { createCampusEvent, getCampusEvents } from "../../../lib/events-store";

export async function GET() {
  const data = await getCampusEvents();
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.title || !body.club || !body.date || !body.startTime || !body.venue) {
      return NextResponse.json({ error: "Missing required event fields" }, { status: 400 });
    }
    const saved = await createCampusEvent({
      title: body.title,
      club: body.club,
      category: body.category || "Tech",
      date: body.date,
      startTime: body.startTime,
      endTime: body.endTime || body.startTime,
      venue: body.venue,
      regLink: body.regLink || "",
    });
    return NextResponse.json(saved, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save event" }, { status: 500 });
  }
}
