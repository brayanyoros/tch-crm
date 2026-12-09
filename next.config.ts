import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  env: { NEXT_PUBLIC_DEMO_ACCESS: process.env.NEXT_PUBLIC_DEMO_ACCESS ?? "", NEXT_PUBLIC_META_CONFIG_ID: process.env.NEXT_PUBLIC_META_CONFIG_ID ?? "" },
  // Páginas públicas (sem login) geradas por site/_paginas.py.
  rewrites: async () => ["politica-de-privacidade", "exclusao-de-dados"].map((s) => ({ source: `/${s}`, destination: `/${s}.html` })),
};
export default config;
