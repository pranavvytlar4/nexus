"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { GuildOverviewSkeleton } from "@/components/ui/skeleton";
import { fetchJsonWithCache, getApiBase, readSessionCache, writeSessionCache } from "@/lib/api";

interface Stats {
  member_count: number;
  online_count: number;
  channels_count: number;
  roles_count: number;
  commands_used: number;
  uptime: string;
}

const QUICK_PREFIXES = ["!", "?", ".", "-", ">>", "~"];

export default function ServerOverview() {
  const { guildId } = useParams();
  const apiBase = getApiBase();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Prefix state
  const [prefix, setPrefix] = useState<string>("!");
  const [prefixInput, setPrefixInput] = useState<string>("!");
  const [prefixSaving, setPrefixSaving] = useState<boolean>(false);
  const [prefixMsg, setPrefixMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    const statsKey = `nexus_stats:${guildId}`;
    const cachedStats = readSessionCache<Stats>(statsKey, 180000);
    if (cachedStats) {
      setStats(cachedStats);
      setLoading(false);
    }

    const prefixKey = `nexus_prefix:${guildId}`;
    const cachedPrefix = readSessionCache<{ prefix?: string }>(prefixKey, 180000);
    if (cachedPrefix?.prefix) {
      setPrefix(cachedPrefix.prefix);
      setPrefixInput(cachedPrefix.prefix);
    }

    fetchJsonWithCache<Stats>(statsKey, `${apiBase}/api/guilds/${guildId}/stats`, headers, 120000)
      .then((data) => setStats(data))
      .catch((err) => {
        console.error(err);
        if (!cachedStats) setError(err.message);
      })
      .finally(() => setLoading(false));

    fetch(`${apiBase}/api/guilds/${guildId}/settings`, { headers })
      .then((res) => (res.ok ? res.json() : { prefix: "!" }))
      .then((data) => {
        writeSessionCache(prefixKey, data);
        setPrefix(data.prefix || "!");
        setPrefixInput(data.prefix || "!");
      })
      .catch(() => {});
  }, [guildId, apiBase]);

  const handleSavePrefix = async () => {
    const trimmed = prefixInput.trim();
    if (!trimmed || trimmed.length > 5) {
      setPrefixMsg({ type: "error", text: "Prefix must be 1–5 characters." });
      return;
    }
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    if (!token) return;

    setPrefixSaving(true);
    setPrefixMsg(null);
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ prefix: trimmed })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Failed to save.");
      }
      setPrefix(trimmed);
      setPrefixMsg({ type: "success", text: `Prefix updated to "${trimmed}" — changes apply instantly!` });
    } catch (e: any) {
      setPrefixMsg({ type: "error", text: e.message });
    } finally {
      setPrefixSaving(false);
      setTimeout(() => setPrefixMsg(null), 4000);
    }
  };

  if (loading) {
    return <GuildOverviewSkeleton />;
  }

  if (error) {
    return (
      <div className="glass-panel p-6 text-center text-red-400">
        <p>Failed to load stats: {error}</p>
      </div>
    );
  }

  const statCards = [
    { label: "Total Members", value: stats?.member_count || 0, change: "Active", icon: "👥", color: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
    { label: "Online Now", value: stats?.online_count || 0, change: "Live", icon: "🟢", color: "text-green-500 bg-green-500/10 border-green-500/20" },
    { label: "Channels Created", value: stats?.channels_count || 0, change: "Text & Voice", icon: "💬", color: "text-violet-500 bg-violet-500/10 border-violet-500/20" },
    { label: "Roles Configured", value: stats?.roles_count || 0, change: "Permissions", icon: "🛡️", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
    { label: "Commands Executed", value: stats?.commands_used || 0, change: "Last 30 days", icon: "⚡", color: "text-fuchsia-500 bg-fuchsia-500/10 border-fuchsia-500/20" },
    { label: "Bot Uptime", value: stats?.uptime || "0m", change: "System Health", icon: "⏱️", color: "text-cyan-500 bg-cyan-500/10 border-cyan-500/20" }
  ];

  return (
    <div className="space-y-10">
      {/* Welcome Banner */}
      <div className="glass-panel p-8 bg-gradient-to-r from-violet-500/10 via-transparent to-transparent flex flex-col justify-center">
        <h1 className="text-3xl font-bold font-outfit text-white mb-2">Welcome to your Server Dashboard</h1>
        <p className="text-gray-400 font-light max-w-xl leading-relaxed text-sm">
          Nexus gives you full command over your guild's settings. Setup automation trigger rules, edit embed templates, manage ticket channels, or architect server configurations using AI.
        </p>
      </div>

      {/* Grid of Stats Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {statCards.map((card, i) => (
          <div key={i} className="glass-panel p-6 hover:scale-102 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-400 text-sm font-semibold">{card.label}</span>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl border ${card.color}`}>
                {card.icon}
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white font-outfit mb-1">{card.value}</div>
              <span className="text-xs text-gray-500">{card.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* General Settings */}
      <div className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-xl">⚙️</div>
          <div>
            <h2 className="text-lg font-bold text-white font-outfit">General Settings</h2>
            <p className="text-gray-400 text-xs mt-0.5">Configure global server behaviour for Nexus</p>
          </div>
        </div>

        {/* Command Prefix Row */}
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-1">
              Command Prefix
              <span className="ml-2 text-xs text-gray-500 font-normal">Current: <code className="bg-white/10 px-1.5 py-0.5 rounded text-violet-300">{prefix}</code></span>
            </label>
            <p className="text-xs text-gray-500 mb-3">Set the prefix your server members use for bot commands (e.g. <code className="bg-white/10 px-1 rounded">!ping</code>). Slash commands always use <code className="bg-white/10 px-1 rounded">/</code> regardless of prefix.</p>
          </div>

          {/* Quick-select pills */}
          <div className="flex flex-wrap gap-2 mb-3">
            {QUICK_PREFIXES.map((p) => (
              <button
                key={p}
                id={`prefix-quick-${p.replace(/[^a-z0-9]/gi, "x")}`}
                onClick={() => { setPrefixInput(p); }}
                className={`px-3 py-1.5 rounded-lg text-sm font-mono font-bold border transition-all ${
                  prefixInput === p
                    ? "bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-500/20"
                    : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:border-white/20"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Custom input + save */}
          <div className="flex gap-3 items-center">
            <div className="relative flex-1 max-w-xs">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-mono select-none">Prefix:</span>
              <input
                id="prefix-custom-input"
                type="text"
                maxLength={5}
                value={prefixInput}
                onChange={(e) => setPrefixInput(e.target.value)}
                placeholder="!"
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-16 pr-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
              />
            </div>
            <button
              id="prefix-save-btn"
              onClick={handleSavePrefix}
              disabled={prefixSaving || prefixInput.trim() === prefix}
              className="px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all shadow-lg shadow-violet-500/20"
            >
              {prefixSaving ? "Saving…" : "Save Prefix"}
            </button>
          </div>

          {/* Status message */}
          {prefixMsg && (
            <div className={`text-sm px-4 py-2.5 rounded-lg border ${
              prefixMsg.type === "success"
                ? "bg-green-500/10 border-green-500/30 text-green-400"
                : "bg-red-500/10 border-red-500/30 text-red-400"
            }`}>
              {prefixMsg.type === "success" ? "✅ " : "❌ "}{prefixMsg.text}
            </div>
          )}
        </div>
      </div>

      {/* Quick Action Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white font-outfit mb-4">📢 Announcements Module</h3>
            <p className="text-gray-400 text-sm font-light leading-relaxed mb-6">
              Establish multi-channel announcements and reaction role triggers. Compose custom alerts or design interactive embeds with live previews and automated reaction logs.
            </p>
          </div>
          <a
            href={`/dashboard/${guildId}/announcements`}
            className="inline-flex items-center space-x-2 text-violet-400 hover:text-violet-300 font-semibold text-sm transition mt-auto"
          >
            <span>Open Announcements Panel</span>
            <span>→</span>
          </a>
        </div>
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white font-outfit mb-4">👋 Welcome & Goodbye</h3>
            <p className="text-gray-400 text-sm font-light leading-relaxed mb-6">
              Establish server greetings and logs. Customize automated direct messages on join, format server rules alerts, and assign onboarding staff roles to new arrivals.
            </p>
          </div>
          <a
            href={`/dashboard/${guildId}/welcome`}
            className="inline-flex items-center space-x-2 text-violet-400 hover:text-violet-300 font-semibold text-sm transition mt-auto"
          >
            <span>Open Welcome Panel</span>
            <span>→</span>
          </a>
        </div>
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white font-outfit mb-4">🎫 Active Systems: Ticket Desks</h3>
            <p className="text-gray-400 text-sm font-light leading-relaxed mb-6">
              Help desk panels keep your moderation tasks structured. Configure staff assignment parameters and inspect closed chat logs directly from the transcript viewer.
            </p>
          </div>
          <a
            href={`/dashboard/${guildId}/tickets`}
            className="inline-flex items-center space-x-2 text-violet-400 hover:text-violet-300 font-semibold text-sm transition mt-auto"
          >
            <span>Open Ticket Panel</span>
            <span>→</span>
          </a>
        </div>
      </div>

      {/* Full Module Directory */}
      <div className="glass-panel p-6 space-y-5">
        <div>
          <h3 className="text-lg font-bold text-white font-outfit">🧩 All Server Modules</h3>
          <p className="text-xs text-gray-400 mt-0.5">Every option across all modules is editable by the Server Owner.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: "Automod & AI Mod", href: "ai-moderation", icon: "🛡️", desc: "Spam, words, links, AI & strikes" },
            { name: "Antinuke Shield", href: "antinuke", icon: "☢️", desc: "Anti-raid, snapshots & panic mode" },
            { name: "Verification Gate", href: "verification", icon: "✅", desc: "Captcha, button & alt guards" },
            { name: "Music System", href: "music", icon: "🎵", desc: "DJ roles, filters, 24/7 & live desk" },
            { name: "YouTube Notify", href: "youtube-notify", icon: "▶️", desc: "Uploads, Shorts & stream alerts" },
            { name: "Insta Notify", href: "insta-notify", icon: "📸", desc: "Posts & Reels alerts" },
            { name: "Free Games", href: "free-games", icon: "🕹️", desc: "Epic, Steam & GOG free deals" },
            { name: "Auto Role", href: "auto-role", icon: "🎭", desc: "Join delays & sticky roles" },
            { name: "Reaction Roles", href: "reaction-roles", icon: "✨", desc: "Buttons, dropdowns & reactions" },
            { name: "AI Image Studio", href: "ai-image", icon: "🎨", desc: "/imagine quotas & safety" },
            { name: "Games Arcade", href: "games", icon: "🎮", desc: "TicTacToe, Trivia & economy" },
            { name: "Prefix & Commands", href: "prefix", icon: "⌨️", desc: "Aliases, mentions & toggles" },
            { name: "eSports Hub", href: "esports", icon: "🏆", desc: "Tournaments, scrims & standings" },
            { name: "Reminders", href: "reminders", icon: "⏰", desc: "One-shot & recurring alerts" },
            { name: "Forms & Forums", href: "forms", icon: "📝", desc: "Apps, modals & forum posts" },
            { name: "Text-to-Speech", href: "tts", icon: "🗣️", desc: "Edge-TTS voice & auto-read" },
            { name: "Giveaways", href: "giveaways", icon: "🎉", desc: "Multipliers, requirements & rerolls" },
            { name: "Server Info", href: "server-info", icon: "ℹ️", desc: "Customize /serverinfo embed" },
            { name: "Bot Info", href: "bot-info", icon: "🤖", desc: "Customize /botinfo & links" },
            { name: "User Info", href: "user-info", icon: "👤", desc: "Customize /userinfo inspector" },
          ].map((m) => (
            <a
              key={m.href}
              href={`/dashboard/${guildId}/${m.href}`}
              className="p-4 rounded-xl bg-[#1a1d24] border border-white/5 hover:border-violet-500/40 transition flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-lg">{m.icon}</span>
                  <span className="text-xs text-violet-400 opacity-0 group-hover:opacity-100 transition">→</span>
                </div>
                <div className="text-sm font-bold text-white">{m.name}</div>
                <div className="text-[11px] text-gray-400 mt-0.5">{m.desc}</div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
