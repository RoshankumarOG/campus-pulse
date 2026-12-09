"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  AlertTriangle,
  Upload,
  Sparkles,
  MapPin,
  Clock,
  ExternalLink,
  BookOpen,
  Plus,
  Trash2,
  Rss,
  Check,
} from "lucide-react";

type CampusEvent = {
  id: string;
  title: string;
  club: string;
  category: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  regLink?: string;
};

type ClassSlot = {
  id: string;
  name: string;
  day: string;
  startTime: string;
  endTime: string;
};

const INITIAL_EVENTS: CampusEvent[] = [
  {
    id: "1",
    title: "Intro to Rust & Systems",
    club: "BYLD",
    category: "Tech",
    date: "2026-12-11",
    startTime: "17:00",
    endTime: "19:00",
    venue: "C-102 Lecture Hall",
  },
  {
    id: "2",
    title: "Figma Prototyping Sprint",
    club: "DesignHub",
    category: "Design",
    date: "2026-12-11",
    startTime: "18:00",
    endTime: "20:00",
    venue: "Design Lab",
  },
  {
    id: "3",
    title: "Competitive Coding Ladder",
    club: "FooBar",
    category: "Tech",
    date: "2026-12-12",
    startTime: "15:00",
    endTime: "17:00",
    venue: "C-201",
  },
  {
    id: "4",
    title: "Startup Pitch Night",
    club: "E-Cell",
    category: "Business",
    date: "2026-12-14",
    startTime: "16:30",
    endTime: "18:30",
    venue: "Seminar Block Auditorium",
  },
];

const INITIAL_CLASSES: ClassSlot[] = [
  { id: "c1", name: "DSA Lab", day: "Fri", startTime: "16:30", endTime: "18:00" },
  { id: "c2", name: "Linear Algebra", day: "Mon", startTime: "16:00", endTime: "17:30" },
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getGoogleCalendarUrl(ev: CampusEvent) {
  const start = `${ev.date.replace(/-/g, "")}T${ev.startTime.replace(":", "")}00`;
  const end = `${ev.date.replace(/-/g, "")}T${(ev.endTime || ev.startTime).replace(":", "")}00`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${ev.title} (${ev.club})`,
    dates: `${start}/${end}`,
    location: ev.venue,
    details: ev.regLink ? `Register: ${ev.regLink}` : `Hosted by ${ev.club}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function timesOverlap(s1: string, e1: string, s2: string, e2: string) {
  return s1 < (e2 || "23:59") && (e1 || "23:59") > s2;
}

function getDayName(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return "";
  return DAYS[new Date(y, m - 1, d).getDay()];
}

export default function Home() {
  const [events, setEvents] = useState<CampusEvent[]>(INITIAL_EVENTS);
  const [classes, setClasses] = useState<ClassSlot[]>(INITIAL_CLASSES);
  const [filter, setFilter] = useState("All");
  const [whatsappText, setWhatsappText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showTimetable, setShowTimetable] = useState(false);
  const [copiedFeed, setCopiedFeed] = useState(false);
  const [newClass, setNewClass] = useState({
    name: "",
    day: "Mon",
    startTime: "10:00",
    endTime: "11:00",
  });

  // Handle incoming WhatsApp / Web Share Target text
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = [params.get("sharedTitle"), params.get("sharedText"), params.get("sharedUrl")]
      .filter(Boolean)
      .join("\n");
    if (shared) {
      setWhatsappText(shared);
    }
  }, []);

  const categories = ["All", "Tech", "Design", "Business", "Cultural"];
  const filtered = filter === "All" ? events : events.filter((e) => e.category === filter);

  async function handleCopyAutoSync() {
    const query = filter !== "All" ? `?category=${encodeURIComponent(filter)}` : "";
    const feedUrl = `${window.location.origin}/api/calendar.ics${query}`;
    try {
      await navigator.clipboard.writeText(feedUrl);
      setCopiedFeed(true);
      setTimeout(() => setCopiedFeed(false), 3000);
    } catch {
      window.open(feedUrl, "_blank");
    }
  }

  async function handleParse(imageBase64?: string, mimeType?: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/parse-poster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: whatsappText, imageBase64, mimeType }),
      });
      const parsed = await res.json();
      if (!res.ok) throw new Error(parsed.error || "Failed to parse");
      if (parsed.title) {
        setEvents((prev) => [{ ...parsed, id: Date.now().toString() }, ...prev]);
        setWhatsappText("");
      }
    } catch (err: any) {
      setError(err.message || "Could not parse event. Check GEMINI_API_KEY.");
    } finally {
      setLoading(false);
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      handleParse(base64, file.type);
    };
    reader.readAsDataURL(file);
  }

  function addClassSlot() {
    if (!newClass.name.trim()) return;
    setClasses((prev) => [...prev, { ...newClass, id: Date.now().toString() }]);
    setNewClass({ name: "", day: "Mon", startTime: "10:00", endTime: "11:00" });
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 max-w-3xl mx-auto">
      <header className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CampusPulse</h1>
          <p className="text-slate-400 text-sm">All club events, zero clashes.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyAutoSync}
            className="bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 px-3 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
            title="Copy subscribable .ics URL for automatic Google/Apple Calendar sync"
          >
            {copiedFeed ? <Check className="w-4 h-4 text-emerald-400" /> : <Rss className="w-4 h-4" />}
            {copiedFeed ? "Copied .ics URL!" : "Auto-Sync Cal"}
          </button>
          <button
            onClick={() => setShowTimetable((v) => !v)}
            className="bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
          >
            <BookOpen className="w-4 h-4 text-indigo-400" />
            My Classes ({classes.length})
          </button>
        </div>
      </header>

      {copiedFeed && (
        <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-xl p-3">
          <strong>Auto-Sync Feed Copied!</strong> In Google Calendar, go to{" "}
          <strong>Other calendars (+) → From URL</strong> and paste it to receive all future{" "}
          <strong>{filter}</strong> club events automatically.
        </div>
      )}

      {showTimetable && (
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 mb-6 space-y-3">
          <h2 className="text-sm font-semibold text-indigo-400">
            My Weekly Class Timetable (for Clash Detection)
          </h2>
          <div className="space-y-2">
            {classes.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between bg-slate-950 px-3 py-2 rounded-lg text-xs"
              >
                <span>
                  <strong>{c.name}</strong> — {c.day} {c.startTime}–{c.endTime}
                </span>
                <button
                  onClick={() => setClasses((prev) => prev.filter((x) => x.id !== c.id))}
                  className="text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 pt-2">
            <input
              placeholder="Class name"
              value={newClass.name}
              onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
              className="col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs"
            />
            <select
              value={newClass.day}
              onChange={(e) => setNewClass({ ...newClass, day: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <input
              type="time"
              value={newClass.startTime}
              onChange={(e) => setNewClass({ ...newClass, startTime: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs"
            />
            <input
              type="time"
              value={newClass.endTime}
              onChange={(e) => setNewClass({ ...newClass, endTime: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs"
            />
          </div>
          <button
            onClick={addClassSlot}
            className="bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Class
          </button>
        </section>
      )}

      {/* AI Multimodal Parser */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 mb-6 space-y-3">
        <div className="flex items-center gap-2 text-indigo-400 font-medium text-sm">
          <Sparkles className="w-4 h-4" /> AI Poster &amp; WhatsApp Parser
        </div>
        <textarea
          value={whatsappText}
          onChange={(e) => setWhatsappText(e.target.value)}
          placeholder="Paste a WhatsApp forward, share directly to this PWA, or upload a club poster screenshot..."
          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm focus:outline-none focus:border-indigo-500"
          rows={3}
        />
        {error && <p className="text-xs text-rose-400">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleParse()}
            disabled={loading || !whatsappText.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium"
          >
            {loading ? "Parsing with AI..." : "Extract Event"}
          </button>
          <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2">
            <Upload className="w-4 h-4" /> Upload Poster
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </section>

      {/* Interest Filters */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
              filter === cat ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Event Feed */}
      <div className="space-y-4">
        {filtered.map((ev) => {
          const clubClashes = events.filter(
            (other) =>
              other.id !== ev.id &&
              other.date === ev.date &&
              timesOverlap(ev.startTime, ev.endTime, other.startTime, other.endTime)
          );
          const evDay = getDayName(ev.date);
          const classClashes = classes.filter(
            (c) => c.day === evDay && timesOverlap(ev.startTime, ev.endTime, c.startTime, c.endTime)
          );

          return (
            <article
              key={ev.id}
              data-cursor="interactive"
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 transition rounded-xl p-4"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className="text-xs font-semibold text-indigo-400">
                    {ev.club} • {ev.category}
                  </span>
                  <h2 className="text-lg font-semibold mt-0.5">{ev.title}</h2>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {ev.regLink && (
                    <a
                      href={ev.regLink}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1"
                    >
                      Register <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <a
                    href={getGoogleCalendarUrl(ev)}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5" /> Add to Cal
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-slate-400 mt-3">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {ev.date} ({evDay}) • {ev.startTime}–{ev.endTime}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {ev.venue}
                </span>
              </div>

              {clubClashes.length > 0 && (
                <div className="mt-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs rounded-lg p-2.5 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Club Clash:{" "}
                    <strong>{clubClashes.map((c) => `${c.title} (${c.club})`).join(", ")}</strong>
                  </span>
                </div>
              )}

              {classClashes.length > 0 && (
                <div className="mt-2 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-lg p-2.5 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>
                    Clashes with your class:{" "}
                    <strong>
                      {classClashes.map((c) => `${c.name} (${c.startTime}–${c.endTime})`).join(", ")}
                    </strong>
                  </span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}
