import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "Nexus - Production-Grade Discord Bot & Dashboard",
  description: "Manage your Discord server with Nexus. Custom welcomes, tickets, leveling, voice channel hubs, auto-moderation, and AI-powered structure design.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("dark font-sans", geist.variable)} style={{ colorScheme: "dark" }}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased bg-[#030014] text-white min-h-screen selection:bg-violet-500/30 selection:text-white">
        {/* Noise Texture Overlay */}
        <div className="noise-overlay" />

        {/* Glow Blobs Background */}
        <div className="bg-glow-container">
          <div className="bg-glow-blob1"></div>
          <div className="bg-glow-blob2"></div>
          <div className="bg-glow-blob3"></div>
        </div>

        {children}
      </body>
    </html>
  );
}
