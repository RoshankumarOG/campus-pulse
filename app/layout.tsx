import type { Metadata, Viewport } from "next";
import "./globals.css";
import CustomCursor from "./components/CustomCursor";

export const metadata: Metadata = {
  title: "CampusPulse — Single Campus Event Feed",
  description: "AI multimodal poster parser, 1-click Google Calendar sync, and club/class clash checker.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#4f46e5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}
