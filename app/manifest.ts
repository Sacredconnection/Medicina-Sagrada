import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Medicina Sagrada",
    short_name: "Medicina Sagrada",
    description:
      "Medicinas, arte e cultura dos povos indígenas e tradicionais do Brasil.",
    start_url: "/",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    display: "standalone",
    background_color: "#f5f2e9",
    theme_color: "#1a4020",
    lang: "pt-BR",
  };
}
