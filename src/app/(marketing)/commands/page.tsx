"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { CommandsListSkeleton } from "@/components/ui/skeleton";

interface Command {
  name: string;
  description: string;
  usage: string;
  permissions: string;
}

interface CommandModule {
  module: string;
  commands: Command[];
}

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

export default function CommandsIndex() {
  const [modules, setModules] = useState<CommandModule[]>([]);
  const [search, setSearch] = useState<string>("");
  const [selectedModule, setSelectedModule] = useState<string>("All");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    fetch(`${apiBase}/api/guilds/commands/list`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load commands");
        return res.json();
      })
      .then((data) => setModules(data))
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.warn("Backend unavailable, commands list could not be loaded.");
        }
      })
      .finally(() => {
        clearTimeout(timeout);
        setLoading(false);
      });
  }, []);

  // Filter commands
  const filteredModules = modules.map((m) => {
    const matchedCommands = m.commands.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase())
    );
    return {
      ...m,
      commands: matchedCommands
    };
  }).filter((m) => 
    (selectedModule === "All" || m.module === selectedModule) &&
    m.commands.length > 0
  );

  const categories = ["All", ...modules.map((m) => m.module)];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-16">
      {/* Title */}
      <section className="text-center space-y-5 pt-8">
        <span className="text-[11px] font-semibold text-violet-400 uppercase tracking-[0.2em] bg-violet-500/[0.06] border border-violet-500/[0.12] px-4 py-1.5 rounded-full badge-shine">
          Command Reference
        </span>
        <h1 className="text-4xl md:text-6xl font-black font-outfit text-white leading-tight tracking-tight">
          Slash Commands<br />
          <span className="text-gradient-hero">Index</span>
        </h1>
        <p className="text-zinc-400 text-sm max-w-xl mx-auto font-light leading-relaxed">
          Search and browse all of Nexus's application slash commands, including required permissions and usage syntax.
        </p>
      </section>

      {/* Search & Categories */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center max-w-4xl mx-auto relative z-20">
        {/* Search */}
        <div className="relative md:col-span-2">
          <input
            type="text"
            placeholder="Search commands by name, description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input w-full text-sm pl-12 pr-6"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
            <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </div>
        </div>

        {/* Category Selector */}
        <select
          value={selectedModule}
          onChange={(e) => setSelectedModule(e.target.value)}
          className="glass-input text-sm w-full"
        >
          {categories.map((c, idx) => (
            <option key={idx} value={c}>
              {c}
            </option>
          ))}
        </select>
      </section>

      {/* Listings */}
      {loading ? (
        <CommandsListSkeleton />
      ) : filteredModules.length === 0 ? (
        <div className="text-center py-20 space-y-3">
          <div className="text-zinc-600 text-4xl">⌘</div>
          <p className="text-zinc-500 text-sm">No commands found matching your criteria.</p>
        </div>
      ) : (
        <section className="space-y-14 max-w-4xl mx-auto">
          {filteredModules.map((m, idx) => (
            <div key={idx} className="space-y-5">
              <div className="flex items-center space-x-3">
                <div className="w-1 h-6 rounded-full bg-gradient-to-b from-violet-500 to-indigo-500" />
                <h3 className="text-base font-bold text-violet-400 font-outfit uppercase tracking-wider">
                  {m.module}
                </h3>
              </div>
              
              <div className="space-y-4">
                {m.commands.map((c, cIdx) => (
                  <SpotlightCard key={cIdx}>
                    <div className="p-6 space-y-4 relative z-10">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-white/[0.06] pb-3 gap-2">
                        <span className="text-white font-mono font-bold text-base">{c.name}</span>
                        <div className="flex items-center space-x-2 text-[10px]">
                          <span className="bg-white/[0.04] border border-white/[0.08] px-2.5 py-0.5 rounded-lg text-zinc-400 font-medium">
                            Perms: {c.permissions}
                          </span>
                          <span className="bg-violet-500/10 border border-violet-500/20 px-2.5 py-0.5 rounded-lg text-violet-300 font-semibold uppercase tracking-wider">
                            Slash
                          </span>
                        </div>
                      </div>

                      <div className="text-zinc-400 text-xs font-light font-sans leading-relaxed">
                        {c.description}
                      </div>

                      <div className="terminal-chrome">
                        <div className="px-4 py-2 border-b border-white/[0.04] bg-black/20">
                          <span className="text-[9px] text-zinc-600 uppercase font-semibold tracking-wider font-mono">Usage syntax</span>
                        </div>
                        <div className="px-4 py-3">
                          <code className="text-violet-300 text-xs font-mono">{c.usage}</code>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
