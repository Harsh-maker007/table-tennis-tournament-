import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Table Tennis Tournament Manager | India's Premier TT Platform",
  description:
    "Launch professional table tennis tournaments in under 5 minutes. Live scoring, auto brackets, UPI registration, corporate leaderboards, and instant certificates.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased selection:bg-blue-500/30 selection:text-blue-200 pb-20 md:pb-0">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
