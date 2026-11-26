"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { useModuleSettings } from "@/components/dashboard/useModuleSettings";
import { ModulePageSkeleton } from "@/components/ui/skeleton";
import {
  ColorField,
  CustomSelect,
  DiscordPreviewShell,
  ModuleHeader,
  ModuleSaveBar,
  MultiSelectPills,
  SettingCard,
  ToggleRow,
} from "@/components/dashboard/ModuleComponents";

interface Track {
  title: string;
  url: string;
  duration: number;
  duration_str: string;
  thumbnail?: string;
  uploader?: string;
  requester?: string;
}

export default function MusicDashboard() {
  const { guildId } = useParams<{ guildId: string }>();
  const {
    apiBase,
    settings,
    setSettings,
    channels,
    roles,
    isOwner,
    canEdit,
    saving,
    saveStatus,
    saveErrorText,
    saveSettings,
    callAction,
  } = useModuleSettings(
    guildId,
    `/api/modules/music/${guildId}`,
    {
      enabled: true,
      owner_only_edit: false,
      dj_only: false,
      dj_role_id: null as string | null,
      max_queue_length: 100,
      allowed_voice_channels: [] as string[],
      allowed_text_channels: [] as string[],
      default_volume: 80,
      stay_24_7: false,
      idle_timeout_seconds: 180,
      vote_skip_percent: 50,
      allow_youtube: true,
      allow_spotify: true,
      allow_soundcloud: true,
      allow_playlists: true,
      audio_filter: "none",
      embed_color: "#7c3aed",
      embed_footer: "Powered by Nexus Music System",
    },
    "PUT"
  );

  const [liveState, setLiveState] = useState<any>({
    is_active: false,
    current: null,
    elapsed: 0,
    volume: 0.8,
    loop_mode: "OFF",
    shuffled: false,
    queue: [],
    history: [],
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [movieSearchQuery, setMovieSearchQuery] = useState("");
  const [movieResults, setMovieResults] = useState<{ playlist_name: string; total: number; tracks: Track[] } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [localElapsed, setLocalElapsed] = useState(0);

  const refreshLive = async () => {
    try {
      const data = await callAction(`/api/modules/music/${guildId}/state`, {}, "GET");
      if (data) {
        setLiveState(data);
        if (data.current) setLocalElapsed(data.elapsed || 0);
      }
    } catch { }
  };

  useEffect(() => {
    if (!guildId) return;
    refreshLive();
    const id = setInterval(refreshLive, 4000);
    return () => clearInterval(id);
  }, [guildId]);

  useEffect(() => {
    if (liveState.is_active && liveState.current) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setLocalElapsed((p) => (liveState.current && p >= liveState.current.duration ? p : p + 1));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setLocalElapsed(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [liveState.is_active, liveState.current]);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const voiceChannels = channels.filter((c) => c.type === 2 || c.type === 13);
  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Music System & Live Player"
        emoji="🎵"
        breadcrumb="Music"
        description="Configure DJ roles, channel restrictions, 24/7 mode, audio filters, and control live playback."
        enabled={settings.enabled}
        onToggleEnabled={(v) => setSettings({ ...settings, enabled: v })}
        ownerOnlyEdit={settings.owner_only_edit}
        onToggleOwnerOnly={(v) => setSettings({ ...settings, owner_only_edit: v })}
        isOwner={isOwner}
        canEdit={canEdit}
        onSave={() => saveSettings()}
        saving={saving}
        saveStatus={saveStatus}
        saveErrorText={saveErrorText}
      />

      {statusMessage && <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">{statusMessage}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="🎛️" title="Playback, DJ & Channel Restrictions">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">DJ Role</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.dj_role_id || ""}
                  onChange={(v) => setSettings({ ...settings, dj_role_id: v || null })}
                  options={[{ value: "", label: "(Anyone)" }, ...roles.map((r) => ({ value: r.id, label: `@${r.name}` }))]}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Audio Filter Preset</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.audio_filter}
                  onChange={(v) => setSettings({ ...settings, audio_filter: v })}
                  options={[
                    { value: "none", label: "Flat / Natural" },
                    { value: "bassboost", label: "🔊 Bass Boost" },
                    { value: "nightcore", label: "⚡ Nightcore" },
                    { value: "vaporwave", label: "🌊 Vaporwave" },
                    { value: "8d", label: "🎧 8D Surround" },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Default Vol (%)</label>
                <input type="number" disabled={!canEdit} min={1} max={100} value={settings.default_volume} onChange={(e) => setSettings({ ...settings, default_volume: Number(e.target.value) || 80 })} className="glass-input w-full text-xs p-2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Max Queue</label>
                <input type="number" disabled={!canEdit} value={settings.max_queue_length} onChange={(e) => setSettings({ ...settings, max_queue_length: Number(e.target.value) || 100 })} className="glass-input w-full text-xs p-2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Vote Skip %</label>
                <input type="number" disabled={!canEdit} min={10} max={100} value={settings.vote_skip_percent} onChange={(e) => setSettings({ ...settings, vote_skip_percent: Number(e.target.value) || 50 })} className="glass-input w-full text-xs p-2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Idle Leave (s)</label>
                <input type="number" disabled={!canEdit} value={settings.idle_timeout_seconds} onChange={(e) => setSettings({ ...settings, idle_timeout_seconds: Number(e.target.value) || 180 })} className="glass-input w-full text-xs p-2" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Allowed Voice Channels</label>
                <MultiSelectPills
                  disabled={!canEdit}
                  values={settings.allowed_voice_channels}
                  onChange={(v) => setSettings({ ...settings, allowed_voice_channels: v })}
                  options={voiceChannels.map((c) => ({ value: c.id, label: `🔊 ${c.name}` }))}
                  placeholder="All voice channels..."
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Allowed Request Text Channels</label>
                <MultiSelectPills
                  disabled={!canEdit}
                  values={settings.allowed_text_channels}
                  onChange={(v) => setSettings({ ...settings, allowed_text_channels: v })}
                  options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))}
                  placeholder="All text channels..."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ToggleRow disabled={!canEdit} label="DJ-Only Mode" description="Restrict skip, stop, and queue edits to DJ role / Owner." checked={settings.dj_only} onChange={(v) => setSettings({ ...settings, dj_only: v })} />
              <ToggleRow disabled={!canEdit} label="24/7 Stay in VC" description="Keep bot connected in voice channel indefinitely." checked={settings.stay_24_7} onChange={(v) => setSettings({ ...settings, stay_24_7: v })} />
              <ToggleRow disabled={!canEdit} label="Allow YouTube" description="Permit YouTube tracks and playlists." checked={settings.allow_youtube} onChange={(v) => setSettings({ ...settings, allow_youtube: v })} />
              <ToggleRow disabled={!canEdit} label="Allow Spotify" description="Resolve Spotify tracks, albums, and playlists." checked={settings.allow_spotify} onChange={(v) => setSettings({ ...settings, allow_spotify: v })} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <ColorField label="Player Embed Color" value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Embed Footer</label>
                <input type="text" disabled={!canEdit} value={settings.embed_footer || ""} onChange={(e) => setSettings({ ...settings, embed_footer: e.target.value })} className="glass-input w-full text-xs p-2.5" />
              </div>
            </div>
          </SettingCard>

          <SettingCard emoji="🎧" title="Remote Playback & Movie Soundtrack Search">
            <div className="flex gap-2">
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="YouTube / Spotify URL or song name..." className="glass-input flex-1 text-xs p-2.5" />
              <button
                type="button"
                disabled={actionLoading}
                onClick={async () => {
                  if (!searchQuery.trim()) return;
                  setActionLoading(true);
                  try {
                    await callAction(`/api/modules/music/${guildId}/play`, { query: searchQuery }, "POST");
                    setSearchQuery("");
                    setStatusMessage("✅ Track queued!");
                    refreshLive();
                  } catch (e: any) {
                    setStatusMessage(`❌ ${e.message}`);
                  } finally {
                    setActionLoading(false);
                  }
                }}
                className="px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                Play / Queue
              </button>
            </div>

            <div className="flex gap-2">
              <input type="text" value={movieSearchQuery} onChange={(e) => setMovieSearchQuery(e.target.value)} placeholder="Search movie soundtrack (e.g. Interstellar)..." className="glass-input flex-1 text-xs p-2.5" />
              <button
                type="button"
                disabled={actionLoading}
                onClick={async () => {
                  if (!movieSearchQuery.trim()) return;
                  setActionLoading(true);
                  try {
                    const data = await callAction(`/api/modules/music/${guildId}/movie-search?query=${encodeURIComponent(movieSearchQuery)}`, {}, "GET");
                    setMovieResults(data);
                  } catch (e: any) {
                    setStatusMessage(`❌ ${e.message}`);
                  } finally {
                    setActionLoading(false);
                  }
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                Search OST
              </button>
            </div>

            {movieResults && (
              <div className="p-3 rounded-xl bg-[#14161d] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <strong className="text-white">{movieResults.playlist_name} ({movieResults.tracks.length} tracks)</strong>
                  <button
                    type="button"
                    onClick={async () => {
                      await callAction(`/api/modules/music/${guildId}/play-batch`, { playlist_name: movieResults.playlist_name, tracks: movieResults.tracks.slice(0, 20) }, "POST");
                      setStatusMessage(`✅ Queued soundtrack: ${movieResults.playlist_name}`);
                      refreshLive();
                    }}
                    className="px-3 py-1 bg-emerald-600 text-white rounded text-[11px] font-bold cursor-pointer"
                  >
                    Queue All
                  </button>
                </div>
              </div>
            )}
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Music Settings" />
        </div>

        <DiscordPreviewShell
          channelName="music-requests"
          eventLabel={liveState.is_active ? "Now Playing (Live)" : "Now Playing Preview"}
          embedColor={settings.embed_color}
          embedTitle={liveState.current ? `🎵 ${liveState.current.title}` : "🎵 Waiting for Tracks"}
          embedDescription={
            liveState.current
              ? `By **${liveState.current.uploader || "Artist"}**\nElapsed: \`${localElapsed}s / ${liveState.current.duration_str}\`\nVolume: \`${Math.round((liveState.volume || 0.8) * 100)}%\` • Loop: \`${liveState.loop_mode}\``
              : `Default Volume: \`${settings.default_volume}%\` • Max Queue: \`${settings.max_queue_length}\` • Filter: \`${settings.audio_filter}\``
          }
          embedThumbnailUrl={liveState.current?.thumbnail || null}
          embedFooter={settings.embed_footer}
          buttons={[
            { label: "Play / Pause", emoji: "⏯️", style: "primary" },
            { label: "Skip", emoji: "⏭️", style: "secondary" },
            { label: "Stop", emoji: "⏹️", style: "danger" },
          ]}
          extraContent={
            liveState.is_active && (
              <div className="flex gap-2 pt-2">
                {(["playpause", "skip", "stop"] as const).map((act) => (
                  <button
                    key={act}
                    type="button"
                    onClick={async () => {
                      await callAction(`/api/modules/music/${guildId}/control`, { action: act }, "POST");
                      refreshLive();
                    }}
                    className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer capitalize"
                  >
                    {act}
                  </button>
                ))}
              </div>
            )
          }
        />
      </div>
    </div>
  );
}
