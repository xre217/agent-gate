import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Agent Gate — a gate for support agents before they go live",
  description:
    "Golden-task evals, a kill switch, and a ledger managers can read. Built for teams already running support agents on Zapier, n8n, or custom code. Contact: trefongwork@gmail.com",
  openGraph: {
    title: "Agent Gate",
    description:
      "Run golden tasks before deploy. Kill switch when something goes wrong. Ledger for managers. Contact: trefongwork@gmail.com",
    url: "https://agent-gate-alpha.vercel.app",
    siteName: "Agent Gate",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${plexSans.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <div className="noise" aria-hidden />
        {children}
      </body>
    </html>
  );
}
