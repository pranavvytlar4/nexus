"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchJsonWithCache, getApiBase, readSessionCache, writeSessionCache } from "@/lib/api";

interface Channel {
  id: string;
  name: string;
  type?: number;
}

export default function DashboardLogsSettings() {
  const params = useParams();
  const guildId = Array.isArray(params?.guildId) ? params.guildId[0] : (params?.guildId as string);

  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannelId, setSelectedChannelId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"success" | "error" | null>(null);

  const apiBase = getApiBase();

  const authHeaders = (): Record<string, string> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    if (guildId) {
      const cachedCh = readSessionCache<Channel[]>(`nexus_ch:${guildId}`, 300000);
      if (Array.isArray(cachedCh)) {
        setChannels(cachedCh.filter((ch) => ch.type === 0));
      }
      const cachedLogCh = readSessionCache<{ channel_id?: string }>(`nexus_dashlog:${guildId}`, 180000);
      if (cachedLogCh) {
        if (cachedLogCh.channel_id) setSelectedChannelId(cachedLogCh.channel_id);
        setLoading(false);
      } else {
        setLoading(true);
      }
      loadLogChannel().finally(() => setLoading(false));
      loadChannels();
    }
  }, [guildId]);

  async function loadLogChannel() {
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/log-channel`, {
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Failed to load log channel");
      const data = await res.json();
      writeSessionCache(`nexus_dashlog:${guildId}`, data);
      if (data.channel_id) {
        setSelectedChannelId(data.channel_id);
      }
    } catch (err) {
      console.error("Failed to load log channel:", err);
    }
  }

  async function loadChannels() {
    try {
      const data = await fetchJsonWithCache<Channel[]>(
        `nexus_ch:${guildId}`,
        `${apiBase}/api/guilds/${guildId}/channels`,
        authHeaders(),
        300000
      );
      const textChannels = (data || []).filter((ch: Channel) => ch.type === 0);
      setChannels(textChannels);
    } catch (err) {
      console.error("Failed to load channels:", err);
    }
  }

  async function handleSave() {
    setSaving(true);
    setSaveStatus(null);
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/log-channel`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify({ channel_id: selectedChannelId || null }),
      });
      if (!res.ok) throw new Error("Failed to save");
      setSaveStatus("success");
    } catch (err) {
      console.error("Failed to save log channel:", err);
      setSaveStatus("error");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus(null), 3000);
    }
  }

  return (
    <div className="space-y-8">
      <div className="glass-panel p-8 bg-gradient-to-r from-violet-500/10 via-transparent to-transparent">
        <h1 className="text-3xl font-bold font-outfit text-white mb-2">Dashboard Logs</h1>
        <p className="text-gray-400 font-light max-w-xl leading-relaxed text-sm">
          Select a Discord channel where you want to receive log messages every time settings are changed from this dashboard.
        </p>
      </div>

      <div className="glass-panel p-6">
        {loading ? (
          <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard logs settings">
            <div className="space-y-2">
              <Skeleton className="h-4 w-28 rounded" />
              <Skeleton className="h-10 w-full max-w-md rounded-lg" />
              <Skeleton className="h-3 w-72 rounded" />
            </div>
            <Skeleton className="h-10 w-24 rounded-lg" />
          </div>
        ) : (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Log Channel
            </label>
            <select
              value={selectedChannelId}
              onChange={(e) => setSelectedChannelId(e.target.value)}
              className="w-full max-w-md bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50"
            >
              <option value="">-- Disabled --</option>
              {channels.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  #{ch.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-2">
              {selectedChannelId
                ? "All dashboard settings changes will be logged to this channel."
                : "No log channel set. Dashboard changes will not be sent to Discord."}
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg font-semibold text-sm transition"
            >
              {saving ? "Saving..." : "Save"}
            </button>

            {saveStatus === "success" && (
              <span className="text-green-400 text-sm font-semibold">
                Saved successfully!
              </span>
            )}
            {saveStatus === "error" && (
              <span className="text-red-400 text-sm font-semibold">
                Failed to save. Try again.
              </span>
            )}
          </div>
        </div>
        )}
      </div>

      <div className="glass-panel p-6">
        <h2 className="text-lg font-bold text-white font-outfit mb-4">How It Works</h2>
        <div className="space-y-3 text-sm text-gray-400 leading-relaxed">
          <p>
            <span className="text-violet-400 font-semibold">1.</span> Select a text channel above and click Save.
          </p>
          <p>
            <span className="text-violet-400 font-semibold">2.</span> Every time you or your staff change a setting on this dashboard (Welcome, Tickets, AI Moderation, etc.), a log embed will be sent to that channel.
          </p>
          <p>
            <span className="text-violet-400 font-semibold">3.</span> Each log includes the module name, the action performed, and who made the change.
          </p>
          <p>
            <span className="text-violet-400 font-semibold">4.</span> To disable, simply select "-- Disabled --" and save.
          </p>
        </div>
      </div>
    </div>
  );
}
