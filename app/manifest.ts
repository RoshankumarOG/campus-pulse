import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CampusPulse — Campus Event Feed",
    short_name: "CampusPulse",
    description: "Single campus event feed with AI poster parser, 1-click Google Calendar sync, and clash checker.",
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#4f46e5",
    icons: [
      { src: "/favicon.ico", sizes: "64x64 32x32 24x24 16x16", type: "image/x-icon" },
    ],
  };
}
