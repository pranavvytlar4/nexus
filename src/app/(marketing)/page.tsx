"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MagicBento, { ParticleCard } from "@/components/MagicBento/MagicBento";

/* ─── Sub-Components ─── */

interface StatItemProps {
  value: string;
  label: string;
  icon: React.ReactNode;
}

function StatItem({ value, label, icon }: StatItemProps) {
  return (
    <div className="relative p-6 md:p-8 text-center group">
      <div className="flex items-center justify-center mb-3">
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 group-hover:bg-violet-500/15 transition-all duration-300">
          {icon}
        </div>
      </div>
      <div className="text-3xl md:text-4xl font-extrabold font-outfit tracking-tight text-white counter-glow">
        {value}
      </div>
      <div className="text-[10px] text-zinc-500 font-semibold uppercase tracking-[0.15em] mt-2 select-none">
        {label}
      </div>
    </div>
  );
}

interface FeatureCardProps {
  title: string;
  desc: string;
  icon: React.ReactNode;
  link: string;
  className?: string;
}

function FeatureCard({ title, desc, icon, link, className = "" }: FeatureCardProps) {
  const router = useRouter();

  return (
    <ParticleCard
      glowColor="139, 92, 246"
      clickEffect={true}
      enableTilt={true}
      enableMagnetism={true}
      particleCount={10}
      className={`magic-bento-card magic-bento-card--border-glow ${className}`}
      onClick={() => router.push(link)}
    >
      <div className="magic-bento-card__header flex items-center justify-between w-full">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/15 to-indigo-500/10 border border-violet-500/20 text-violet-400 group-hover:text-violet-300 group-hover:border-violet-500/40 flex items-center justify-center transition-all duration-300">
          {icon}
        </div>
        <div className="magic-bento-card__label">Module</div>
      </div>
      <div className="magic-bento-card__content">
        <h3 className="magic-bento-card__title font-outfit">
          {title}
        </h3>
        <p className="magic-bento-card__description">
          {desc}
        </p>
        <span className="text-xs text-violet-400 font-medium flex items-center space-x-1.5 mt-5">
          <span>Explore module</span>
          <span>→</span>
        </span>
      </div>
    </ParticleCard>
  );
}

/* ─── Main Page ─── */

export default function LandingPage() {
  const [stats, setStats] = useState({ servers: 1042, users: 480293, commands: 1204928 });
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);



  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("nexus_token")) {
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = () => {
    const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID || "1519281991391121408";
    const redirectUri = encodeURIComponent(
      (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000") + "/dashboard"
    );
    window.location.href =
      `https://discord.com/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=identify%20guilds`;
  };




  const faqs = [
    {
      q: "How do I invite Nexus to my Discord server?",
      a: "Authorize Nexus via OAuth2 by logging in with your Discord account, select the guild you want to configure, and grant the required permissions. The dashboard will automatically sync with your guild."
    },
    {
      q: "Is there a limit on how many servers I can add?",
      a: "The standard tier supports up to 3 servers. High-performance communities or network administrators seeking unlimited guilds can unlock Premium tiers to support custom deployment pipelines."
    },
    {
      q: "What makes Nexus AI Server Builder different from standard bot configurations?",
      a: "Instead of configuring channels individually, you can use our advanced AI builder. Select or prompt a theme, and Nexus will automatically structure Categories, Voice Hubs, Text Channels, Roles, and correct read/write permissions via Discord APIs in under 10 seconds."
    },
    {
      q: "Are the music player and leveling systems free?",
      a: "Yes. Leveling boards, Custom XP Cards, high-fidelity Audio streams, and general dashboard panels are entirely free. Premium upgrades unlock custom badges, custom bot avatars/branding, and transcript storage extensions."
    },
    {
      q: "How secure is my server's database?",
      a: "We prioritize user privacy and security. Standard database transactions are encrypted, API requests utilize OAuth2 authorization headers, and we never collect, store, or sell server message contents or user profiling statistics."
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 relative">

      {/* ═══════════════════════════════════════════
          HERO SECTION
          ═══════════════════════════════════════════ */}
      <section className="flex flex-col justify-center items-center text-center pt-20 pb-24 md:pt-32 md:pb-36 relative overflow-hidden">
        {/* Background hero glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-tr from-violet-600/12 via-indigo-600/8 to-cyan-500/5 rounded-full blur-[160px] pointer-events-none -z-10" />
        <div className="absolute top-[20%] right-[10%] w-[300px] h-[300px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

        {/* Floating particles */}
        <div className="absolute inset-0 pointer-events-none -z-5 overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${10 + i * 12}%`,
                top: `${20 + (i % 3) * 25}%`,
                "--duration": `${10 + i * 2}s`,
                "--delay": `${i * 0.8}s`,
                "--dx": `${(i % 2 === 0 ? 1 : -1) * (20 + i * 5)}px`,
                "--dy": `${-40 - i * 10}px`,
                width: `${2 + (i % 3)}px`,
                height: `${2 + (i % 3)}px`,
                background: i % 3 === 0
                  ? "rgba(6, 182, 212, 0.5)"
                  : i % 3 === 1
                  ? "rgba(139, 92, 246, 0.5)"
                  : "rgba(244, 63, 94, 0.4)",
              } as React.CSSProperties}
            />
          ))}
        </div>

        {/* Pill Badge */}
        <div className="inline-flex items-center space-x-2.5 px-4 py-1.5 bg-white/[0.03] border border-white/[0.08] rounded-full text-zinc-400 text-[11px] font-semibold tracking-wider uppercase mb-10 select-none badge-shine fade-up">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Nexus v2.0 — Now Live</span>
        </div>

        {/* Main Title */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black font-outfit text-white tracking-tight mb-7 leading-[0.95] max-w-5xl fade-up fade-up-delay-1">
          Automated Discord<br />
          <span className="text-gradient-hero">
            Server Management
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-zinc-400 text-base md:text-lg max-w-2xl mb-12 leading-relaxed font-light px-4 fade-up fade-up-delay-2">
          Nexus is a production-grade Discord bot paired with a sleek web panel.
          Configure ticketing help desks, trigger AI blueprint generations, and moderate server activity from a clean dashboard.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center z-10 fade-up fade-up-delay-3">
          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="px-8 py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-violet-600/20 hover:shadow-violet-600/40 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center space-x-2.5 cursor-pointer btn-glow"
            >
              <span>Go to Dashboard</span>
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          ) : (
            <button
              onClick={handleLogin}
              suppressHydrationWarning
              className="px-8 py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-violet-600/20 hover:shadow-violet-600/40 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center space-x-3 cursor-pointer btn-glow"
            >
              <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 127.14 96.36">
                <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c2.06-1.5,4.07-3.12,6-4.82a72.06,72.06,0,0,0,66,0c1.9,1.7,3.91,3.32,6,4.82a68.43,68.43,0,0,1-10.5,5A77.7,77.7,0,0,0,101.8,85.51a105.73,105.73,0,0,0,31-18.83C130,54.65,124.5,31.58,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
              </svg>
              <span>Login with Discord</span>
            </button>
          )}
          <Link
            href="/commands"
            className="px-8 py-3.5 bg-white/[0.03] hover:bg-white/[0.06] text-zinc-300 border border-white/[0.08] hover:border-white/[0.15] rounded-xl text-sm font-semibold uppercase tracking-wider transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>View Commands</span>
          </Link>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          STATS BAR
          ═══════════════════════════════════════════ */}
      <section className="relative max-w-5xl mx-auto mb-32 z-10 fade-up fade-up-delay-4">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 via-indigo-500/8 to-cyan-500/6 blur-2xl -z-10 rounded-2xl scale-105" />
        <div className="glass-panel py-4 px-4 grid grid-cols-3 text-center border border-white/[0.08] rounded-2xl bg-white/[0.02]">
          <StatItem
            value={`${stats.servers.toLocaleString("en-US")}+`}
            label="Active Servers"
            icon={<svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>}
          />
          <div className="border-x border-white/[0.06] relative">
            <StatItem
              value={`${stats.users.toLocaleString("en-US")}+`}
              label="Members Served"
              icon={<svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>}
            />
          </div>
          <StatItem
            value={`${stats.commands.toLocaleString("en-US")}+`}
            label="Commands Run"
            icon={<svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z" /></svg>}
          />
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          FEATURES GRID (Bento Spotlight Cards)
          ═══════════════════════════════════════════ */}
      <section id="features" className="py-24 relative z-10">
        <div className="section-divider mb-24" />

        <div className="text-center mb-16 select-none">
          <span className="text-[11px] font-semibold text-violet-400 uppercase tracking-[0.2em] bg-violet-500/[0.06] border border-violet-500/[0.12] px-4 py-1.5 rounded-full badge-shine">
            Product Capabilities
          </span>
          <h2 className="text-3xl md:text-4xl font-bold font-outfit text-white mt-5 tracking-tight">
            Complete Suite of Features
          </h2>
        </div>

        <MagicBento
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
          glowColor="139, 92, 246"
          spotlightRadius={300}
        >
          <FeatureCard
            className="md:col-span-2"
            title="Server Builder"
            desc="Instantly prompt a full Discord server structure (channels, categories, roles, permissions). Build modular developer communities or gaming lounges in seconds."
            icon={
              <svg className="w-5 h-5 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 9h6M9 13h6" />
              </svg>
            }
            link="/bot#ai-builder"
          />

          <FeatureCard
            title="Ticket Help Desk"
            desc="Setup claimable help widgets. Supports automatic transcript backups, button channel creation, and transcript archive storage."
            icon={
              <svg className="w-5 h-5 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            }
            link="/bot#tickets"
          />

          <FeatureCard
            title="Role Manager"
            desc="Build reactive roles, automatic roles on join, and temporary role allocations with drag-and-drop web builders."
            icon={
              <svg className="w-5 h-5 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            }
            link="/bot#roles"
          />

          <FeatureCard
            className="md:col-span-2"
            title="Music Engine"
            desc="Control track queues, audio equalizers, and voice channel volume directly from Discord action buttons or the web dashboard. Features ultra-low latency streams."
            icon={
              <svg className="w-5 h-5 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
              </svg>
            }
            link="/bot#music"
          />

          <FeatureCard
            className="md:col-span-3"
            title="XP & Level Leaderboards"
            desc="Engage members with progress rank cards, custom avatar levels, and beautiful interactive leaderboards."
            icon={
              <svg className="w-5 h-5 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h2m10 4a2 2 0 110-4h-2" />
              </svg>
            }
            link="/bot#leveling"
          />
        </MagicBento>
      </section>


      {/* ═══════════════════════════════════════════
          FAQ ACCORDION
          ═══════════════════════════════════════════ */}
      <section className="py-16 max-w-3xl mx-auto z-10 relative text-left">
        <div className="section-divider mb-20" />

        <div className="text-center mb-14 select-none">
          <span className="text-[11px] font-semibold text-violet-400 uppercase tracking-[0.2em] bg-violet-500/[0.06] border border-violet-500/[0.12] px-4 py-1.5 rounded-full badge-shine">
            Help Desk
          </span>
          <h2 className="text-3xl md:text-4xl font-bold font-outfit text-white mt-5 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div
                key={idx}
                className={`border rounded-xl overflow-hidden transition-all duration-300 ${
                  isOpen
                    ? "border-violet-500/20 bg-violet-500/[0.03]"
                    : "border-white/[0.06] bg-white/[0.01] hover:border-white/[0.1]"
                }`}
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  suppressHydrationWarning
                  className="w-full px-6 py-5 text-left flex items-center justify-between text-white hover:text-violet-200 font-outfit font-semibold text-sm transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <svg
                    className={`w-4 h-4 text-zinc-500 transition-transform duration-300 shrink-0 ml-4 ${isOpen ? "rotate-180 text-violet-400" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div
                  className={`transition-all duration-300 ease-out overflow-hidden ${
                    isOpen ? "max-h-48 border-t border-white/[0.06] opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <p className="px-6 py-5 text-zinc-400 text-sm leading-relaxed font-light font-sans">{faq.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          CTA SECTION
          ═══════════════════════════════════════════ */}
      <section className="py-24 max-w-5xl mx-auto z-10 relative">
        <div className="section-divider mb-24" />

        <div className="gradient-border">
          <div className="rounded-2xl p-8 md:p-14 bg-[#0a0820]/80 backdrop-blur-sm overflow-hidden flex flex-col md:flex-row items-center justify-between gap-12 relative">
            {/* Background mesh glow */}
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-violet-600/10 via-indigo-500/5 to-transparent rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-gradient-to-tr from-cyan-500/8 to-transparent rounded-full blur-[80px] pointer-events-none" />

            <div className="space-y-6 max-w-2xl text-left relative z-10">
              <span className="text-[11px] font-semibold text-violet-400 uppercase tracking-[0.2em] bg-violet-500/[0.06] border border-violet-500/[0.12] px-4 py-1.5 rounded-full select-none badge-shine">
                Control Panel
              </span>
              <h3 className="text-3xl md:text-4xl font-bold text-white font-outfit tracking-tight">
                Sleek Web Interface
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed font-light">
                Manage your Discord server visually. Log in with your Discord account, select your target guild, and adjust settings on the fly. All changes sync directly to the database.
              </p>
              <div>
                {isLoggedIn ? (
                  <Link
                    href="/dashboard"
                    className="px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl text-white text-sm font-semibold uppercase tracking-wider transition-all duration-200 inline-block cursor-pointer shadow-lg shadow-violet-600/15 btn-glow"
                  >
                    Configure Your Server
                  </Link>
                ) : (
                  <button
                    onClick={handleLogin}
                    suppressHydrationWarning
                    className="px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl text-white text-sm font-semibold uppercase tracking-wider transition-all duration-200 flex items-center space-x-2 cursor-pointer shadow-lg shadow-violet-600/15 btn-glow"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 127.14 96.36">
                      <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c2.06-1.5,4.07-3.12,6-4.82a72.06,72.06,0,0,0,66,0c1.9,1.7,3.91,3.32,6,4.82a68.43,68.43,0,0,1-10.5,5A77.7,77.7,0,0,0,101.8,85.51a105.73,105.73,0,0,0,31-18.83C130,54.65,124.5,31.58,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
                    </svg>
                    <span>Login with Discord</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
