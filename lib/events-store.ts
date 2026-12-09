export type CampusEvent = {
  id: string;
  title: string;
  club: string;
  category: string;
  date: string;      // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string;   // HH:MM
  venue: string;
  regLink?: string;
};

const SEED_EVENTS: CampusEvent[] = [
  {
    id: "seed-1",
    title: "Intro to Rust & Systems",
    club: "BYLD",
    category: "Tech",
    date: "2026-12-11",
    startTime: "17:00",
    endTime: "19:00",
    venue: "C-102 Lecture Hall",
  },
  {
    id: "seed-2",
    title: "Figma Prototyping Sprint",
    club: "DesignHub",
    category: "Design",
    date: "2026-12-11",
    startTime: "18:00",
    endTime: "20:00",
    venue: "Design Lab",
  },
  {
    id: "seed-3",
    title: "Competitive Coding Ladder",
    club: "FooBar",
    category: "Tech",
    date: "2026-12-12",
    startTime: "15:00",
    endTime: "17:00",
    venue: "C-201",
  },
  {
    id: "seed-4",
    title: "Startup Pitch Night",
    club: "E-Cell",
    category: "Business",
    date: "2026-12-14",
    startTime: "16:30",
    endTime: "18:30",
    venue: "Seminar Block Auditorium",
  },
];

// Shared server-side fallback store when Supabase env vars are not set yet
const globalStore = globalThis as unknown as { __campusEvents?: CampusEvent[] };
if (!globalStore.__campusEvents) {
  globalStore.__campusEvents = [...SEED_EVENTS];
}

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

export function isSupabaseConfigured() {
  return Boolean(getSupabaseConfig());
}

export async function getCampusEvents(): Promise<{ events: CampusEvent[]; storage: "supabase" | "memory" }> {
  const sb = getSupabaseConfig();
  if (!sb) {
    return { events: globalStore.__campusEvents || SEED_EVENTS, storage: "memory" };
  }

  try {
    const res = await fetch(`${sb.url}/rest/v1/events?select=*&order=date.asc,start_time.asc`, {
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return { events: globalStore.__campusEvents || SEED_EVENTS, storage: "memory" };
    }

    const rows = await res.json();
    const mapped: CampusEvent[] = rows.map((r: any) => ({
      id: String(r.id),
      title: r.title,
      club: r.club,
      category: r.category || "Tech",
      date: r.date,
      startTime: r.start_time,
      endTime: r.end_time,
      venue: r.venue,
      regLink: r.reg_link || undefined,
    }));

    return { events: mapped, storage: "supabase" };
  } catch {
    return { events: globalStore.__campusEvents || SEED_EVENTS, storage: "memory" };
  }
}

export async function createCampusEvent(
  input: Omit<CampusEvent, "id">
): Promise<{ event: CampusEvent; storage: "supabase" | "memory" }> {
  const sb = getSupabaseConfig();
  if (!sb) {
    const created: CampusEvent = { ...input, id: Date.now().toString() };
    globalStore.__campusEvents = [created, ...(globalStore.__campusEvents || [])];
    return { event: created, storage: "memory" };
  }

  try {
    const res = await fetch(`${sb.url}/rest/v1/events`, {
      method: "POST",
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        title: input.title,
        club: input.club,
        category: input.category || "Tech",
        date: input.date,
        start_time: input.startTime,
        end_time: input.endTime,
        venue: input.venue,
        reg_link: input.regLink || null,
      }),
    });

    if (!res.ok) throw new Error("Supabase insert failed");
    const [row] = await res.json();
    return {
      event: {
        id: String(row.id),
        title: row.title,
        club: row.club,
        category: row.category,
        date: row.date,
        startTime: row.start_time,
        endTime: row.end_time,
        venue: row.venue,
        regLink: row.reg_link || undefined,
      },
      storage: "supabase",
    };
  } catch {
    const created: CampusEvent = { ...input, id: Date.now().toString() };
    globalStore.__campusEvents = [created, ...(globalStore.__campusEvents || [])];
    return { event: created, storage: "memory" };
  }
}
