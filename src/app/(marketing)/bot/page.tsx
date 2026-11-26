"use client";

import React, { useRef, useCallback } from "react";
import Link from "next/link";

function SpotlightCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <div ref={ref} onMouseMove={handleMouseMove} className={`spotlight-card ${className}`}>
      {children}
    </div>
  );
}

export default function BotInfo() {
  const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID || "1519281991391121408";
  const inviteUrl = `https://discord.com/oauth2/authorize?client_id=${clientId}&permissions=8&scope=bot%20applications.commands`;

  const modules = [
    {
      id: "ai-builder",
      title: "AI Server Structure Builder",
      desc: "Describe your server's vision in plain English (e.g. 'a high-school study group with specific role rules' or 'a GTA 5 RP community') and our AI engine instantly creates roles with correct permissions, channel categories, and voice/text environments.",
      details: ["Automated role permission hierarchy calculations", "Category structure matching community scale", "One-click dry-run revert/rollback backup system"],
      icon: (
        <svg className="w-6 h-6 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
        </svg>
      )
    },
    {
      id: "tickets",
      title: "Support Ticket Desk",
      desc: "Set up help desks in your channels with clean button panels. When users click, Nexus spawns a private channel, alerts staff, enables support claims, and outputs plain text logs on ticket closure.",
      details: ["Custom channel categories and staff role configuration", "Interactive 'Claim Ticket' button triggers", "HTML/TXT transcript backups logged on close"],
      icon: (
        <svg className="w-6 h-6 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
        </svg>
      )
    },
    {
      id: "welcome",
      title: "Welcome & Goodbye System",
      desc: "Greet new users instantly and announce leaves. Customize embeds, background images, and substitute variables like membercount and server details in real-time.",
      details: ["Live visual preview panel on the dashboard", "Substitutes {user}, {server}, and {membercount}", "Custom image card uploads and thumbnail bindings"],
      icon: (
        <svg className="w-6 h-6 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      )
    },
    {
      id: "leveling",
      title: "Leveling & XP Engine",
      desc: "Reward active members for chatting. Configure customized message cooldown limits, reward specific roles at target levels, and present full, paginated leaderboards.",
      details: ["Beautiful custom rank progress cards", "Automated role grants upon leveling up", "Paginated leaderboard widgets with navigation buttons"],
      icon: (
        <svg className="w-6 h-6 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M18.75 4.236c.982.143 1.954.317 2.916.52A6.003 6.003 0 0016.27 9.728M18.75 4.236V4.5c0 2.108-.966 3.99-2.48 5.228m0 0a6.003 6.003 0 01-3.77 1.522m-3.77-1.522a6.002 6.002 0 003.77 1.522" />
        </svg>
      )
    },
    {
      id: "music",
      title: "Voice Channel Music Deck",
      desc: "High fidelity audio stream control panel. Queue tracks, adjust playback volumes, and limit control rights to DJ roles to prevent voice channel disruptions.",
      details: ["Button-gated player UI in channels", "DJ role authorization locks", "Volume sliders and track queue indexes on dashboard"],
      icon: (
        <svg className="w-6 h-6 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 01-.99-3.467l2.31-.66A2.25 2.25 0 009 15.553z" />
        </svg>
      )
    },
    {
      id: "security",
      title: "Security & Anti-Raid Guard",
      desc: "Protect your server from malicious entries. Spawn verification captcha modals, configure message count antispam thresholds, and block offensive keywords instantly.",
      details: ["Anti-bot verification captcha buttons", "Real-time antispam rate checks", "Custom regex word blacklist filter"],
      icon: (
        <svg className="w-6 h-6 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
      )
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-28">
      {/* Title */}
      <section className="text-center space-y-5 pt-8">
        <span className="text-[11px] font-semibold text-violet-400 uppercase tracking-[0.2em] bg-violet-500/[0.06] border border-violet-500/[0.12] px-4 py-1.5 rounded-full badge-shine">
          Feature Breakdown
        </span>
        <h1 className="text-4xl md:text-6xl font-black font-outfit text-white leading-tight tracking-tight">
          Module Features<br />
          <span className="text-gradient-hero">Breakdown</span>
        </h1>
        <p className="text-zinc-400 text-sm max-w-xl mx-auto font-light leading-relaxed">
          Explore the systems driving Nexus. Every module contains a matching Discord widget interface and a web configurator.
        </p>
      </section>

      {/* Feature Sections */}
      <section className="space-y-8">
        {modules.map((m, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <SpotlightCard key={m.id}>
              <div
                id={m.id}
                className={`flex flex-col ${isEven ? "lg:flex-row" : "lg:flex-row-reverse"} gap-12 items-center justify-between p-8 md:p-12 relative z-10`}
              >
                <div className="space-y-6 max-w-xl">
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/15 to-indigo-500/10 flex items-center justify-center text-violet-400 border border-violet-500/20">
                      {m.icon}
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-white font-outfit tracking-tight">{m.title}</h2>
                  </div>
                  <p className="text-zinc-400 text-sm leading-relaxed font-light font-sans">{m.desc}</p>
                  
                  <ul className="space-y-3">
                    {m.details.map((detail, dIdx) => (
                      <li key={dIdx} className="text-xs text-zinc-300 flex items-center space-x-3 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="w-full lg:w-96 h-64 terminal-chrome flex flex-col shrink-0 select-none">
                  <div className="terminal-header">
                    <span className="terminal-dot terminal-dot-red" />
                    <span className="terminal-dot terminal-dot-yellow" />
                    <span className="terminal-dot terminal-dot-green" />
                    <span className="text-[8px] text-zinc-500 font-semibold ml-2 font-mono uppercase tracking-wider">Module: {m.id}</span>
                  </div>
                  <div className="flex-grow flex items-center justify-center text-center p-6">
                    <span className="text-xs text-zinc-600 italic leading-relaxed">Visual interface matching Discord and Web settings for {m.title}</span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </section>

      {/* CTA Box */}
      <section className="text-center py-8">
        <div className="gradient-border">
          <div className="rounded-2xl p-12 bg-[#0a0820]/80 backdrop-blur-sm flex flex-col items-center space-y-6 relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-gradient-to-b from-violet-600/8 to-transparent rounded-full blur-[80px] pointer-events-none" />
            <h3 className="text-3xl md:text-4xl font-bold text-white font-outfit tracking-tight relative z-10">Ready to automate your community?</h3>
            <p className="text-zinc-400 text-sm max-w-md mx-auto font-light leading-relaxed relative z-10">
              Invite Nexus to your guild now and configure welcome screens, AI architectures, and ticket structures in minutes.
            </p>
            <a
              href={inviteUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="px-8 py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-violet-600/15 active:scale-95 btn-glow relative z-10"
            >
              Add to Discord Server
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
