import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { createCampusEvent } from "../../../lib/events-store";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { text, imageBase64, mimeType } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "GEMINI_API_KEY is not configured" }, { status: 500 });
    }

    const parts: any[] = [
      {
        text: `Extract campus event details from this poster image or WhatsApp forward.
Return strict JSON with:
- title (string)
- club (string, e.g., BYLD, FooBar, DesignHub, E-Cell)
- category (one of: Tech, Design, Business, Cultural)
- date (YYYY-MM-DD; if year is missing assume 2026)
- startTime (HH:MM in 24-hour format)
- endTime (HH:MM in 24-hour format; default to 1 hour after startTime if missing)
- venue (string)
- regLink (string, empty if not present)`,
      },
    ];

    if (text) parts.push({ text });
    if (imageBase64 && mimeType) {
      parts.push({ inlineData: { data: imageBase64, mimeType } });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            club: { type: Type.STRING },
            category: { type: Type.STRING },
            date: { type: Type.STRING },
            startTime: { type: Type.STRING },
            endTime: { type: Type.STRING },
            venue: { type: Type.STRING },
            regLink: { type: Type.STRING },
          },
          required: ["title", "club", "category", "date", "startTime", "endTime", "venue"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    const saved = await createCampusEvent({
      title: parsed.title,
      club: parsed.club,
      category: parsed.category || "Tech",
      date: parsed.date,
      startTime: parsed.startTime,
      endTime: parsed.endTime || parsed.startTime,
      venue: parsed.venue,
      regLink: parsed.regLink || "",
    });

    return NextResponse.json(saved);
  } catch (error) {
    console.error("Parse error:", error);
    return NextResponse.json({ error: "Failed to parse event" }, { status: 500 });
  }
}
