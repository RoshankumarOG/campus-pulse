import type { MetadataRoute } from "next";

type ExtendedManifest = MetadataRoute.Manifest & {
  share_target?: {
    action: string;
    method: string;
    params: {
      title?: string;
      text?: string;
      url?: string;
    };
  };
};

export default function manifest(): ExtendedManifest {
  return {
    name: "CampusPulse — Campus Event Feed",
    short_name: "CampusPulse",
    description:
      "Single campus event feed with AI poster parser, auto-syncing calendar feed, and club/class clash checker.",
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#4f46e5",
    icons: [
      { src: "/favicon.ico", sizes: "64x64 32x32 24x24 16x16", type: "image/x-icon" },
    ],
    share_target: {
      action: "/",
      method: "GET",
      params: {
        title: "sharedTitle",
        text: "sharedText",
        url: "sharedUrl",
      },
    },
  };
}
