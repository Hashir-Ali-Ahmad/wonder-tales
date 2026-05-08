import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WonderTales — Magical Learning for Kids",
    short_name: "WonderTales",
    description:
      "AI-powered, child-safe educational platform for children aged 3-8. Interactive stories, bilingual learning, and parent monitoring.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFDD0",
    theme_color: "#E96479",
    categories: ["education", "kids"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
