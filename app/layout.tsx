import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Language } from "@/components/layout/Language";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
// Meta domain verification is configured through Next metadata.
export const metadata: Metadata = {
  title: "CRM · TCH Experiência",
  icons: "/brand/icone.png",
  other: { "facebook-domain-verification": "5olsjozr26pwabishs3rkqr5e5k1zk" },
};

// Roda antes da primeira pintura: evita flash do tema errado.
const themeScript = `try{var u=localStorage.getItem("tch-user");if(localStorage.getItem("tch-theme-"+u)==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}<Language /></body>
    </html>
  );
}
