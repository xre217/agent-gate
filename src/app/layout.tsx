import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Agent Gate — Hard-eval gate + kill switch for support agents",
  description:
    "Block bad support-agent deploys with golden-task evals. Kill switch + audit ledger. Live 60s demo. 3 free design-partner seats.",
  openGraph: {
    title: "Agent Gate — stop bad support agents before prod",
    description:
      "Hard-eval gate · kill switch · ledger. Demo: pass / fail / deploy blocked. Free design partners.",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
