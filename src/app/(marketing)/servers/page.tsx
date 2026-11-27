"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { PublicServersSkeleton } from "@/components/ui/skeleton";
import { fetchJsonWithCache, getApiBase, readSessionCache } from "@/lib/api";

interface PublicGuild {
  id: string;
  name: string;
  icon: string | null;
  member_count: number;
  description: string;
  join_link: string;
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

export default function PublicServers() {
  const [servers, setServers] = useState<PublicGuild[]>([]);
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const apiBase = getApiBase();
    const cached = readSessionCache<PublicGuild[]>("nexus_public_servers", 300000);
    if (Array.isArray(cached)) {
      setServers(cached);
      setLoading(false);
    }
    fetchJsonWithCache<PublicGuild[]>(
      "nexus_public_servers",
      `${apiBase}/api/guilds/public`,
      {},
      300000,
      20000
    )
      .then((data) => setServers(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filteredServers = servers.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-16">
      {/* Title */}
      <section className="text-center space-y-5 pt-8">
        <span className="text-[11px] font-semibold text-violet-400 uppercase tracking-[0.2em] bg-violet-500/[0.06] border border-violet-500/[0.12] px-4 py-1.5 rounded-full badge-shine">
          Community Directory
        </span>
        <h1 className="text-4xl md:text-6xl font-black font-outfit text-white leading-tight tracking-tight">
          Public Server<br />
          <span className="text-gradient-hero">Directory</span>
        </h1>
        <p className="text-zinc-400 text-sm max-w-xl mx-auto font-light leading-relaxed">
          Discover growing Discord communities powered by the Nexus bot. Filter, search, and join active server setups.
        </p>
      </section>

      {/* Search Header */}
      <section className="max-w-md mx-auto relative z-20">
        <div className="relative">
          <input
            type="text"
            placeholder="Search by community name or keywords..."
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
      </section>

      {/* Grid of Servers */}
      {loading ? (
        <PublicServersSkeleton />
      ) : filteredServers.length === 0 ? (
        <div className="text-center py-20 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
            <svg className="w-7 h-7 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </div>
          <p className="text-zinc-500 text-sm">No public servers found matching your query.</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredServers.map((s) => (
            <SpotlightCard key={s.id}>
              <div className="p-6 flex flex-col justify-between relative z-10">
                <div className="flex items-start space-x-4 mb-6">
                  {/* Server Icon */}
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xl border border-white/[0.1] shrink-0 shadow-lg shadow-violet-500/15">
                    {s.name[0]}
                  </div>
                  <div className="space-y-1.5 flex-grow min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-white font-bold font-outfit text-lg truncate">{s.name}</span>
                      <span className="text-[10px] text-zinc-500 bg-white/[0.04] border border-white/[0.06] px-2.5 py-1 rounded-lg font-mono shrink-0">
                        {s.member_count.toLocaleString("en-US")} members
                      </span>
                    </div>
                    <p className="text-zinc-400 text-xs font-light leading-relaxed font-sans line-clamp-2">
                      {s.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <span className="text-[10px] text-zinc-600 font-mono">Guild ID: {s.id}</span>
                  <a
                    href={s.join_link}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-violet-600/10 hover:bg-violet-600/20 text-violet-400 border border-violet-500/20 hover:border-violet-500/30 rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95"
                  >
                    Join Server
                  </a>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </section>
      )}
    </div>
  );
}
