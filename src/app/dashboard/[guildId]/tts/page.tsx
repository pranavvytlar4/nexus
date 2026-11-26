"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useModuleSettings } from "@/components/dashboard/useModuleSettings";
import { ModulePageSkeleton } from "@/components/ui/skeleton";
import {
  ChannelWarningBanner,
  ColorField,
  CustomSelect,
  DiscordPreviewShell,
  ModuleHeader,
  ModuleSaveBar,
  MultiSelectPills,
  SettingCard,
  ToggleRow,
} from "@/components/dashboard/ModuleComponents";

const VOICES = [
  { value: "en-US-AriaNeural", label: "🇺🇸 Aria (English US Female)" },
  { value: "en-US-GuyNeural", label: "🇺🇸 Guy (English US Male)" },
  { value: "en-GB-SoniaNeural", label: "🇬🇧 Sonia (English UK Female)" },
  { value: "en-IN-NeerjaNeural", label: "🇮🇳 Neerja (English India Female)" },
  { value: "ja-JP-NanamiNeural", label: "🇯🇵 Nanami (Japanese Female)" },
  { value: "es-ES-ElviraNeural", label: "🇪🇸 Elvira (Spanish Female)" },
];

export default function TTSPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, setSettings, channels, roles, isOwner, canEdit, channelWarning, saving, saveStatus, saveErrorText, saveSettings, callAction } =
    useModuleSettings(guildId, `/api/guilds/${guildId}/tts`, {
      enabled: false,
      owner_only_edit: false,
      auto_read_channel_id: null as string | null,
      allowed_text_channels: [] as string[],
      allowed_voice_channels: [] as string[],
      allowed_roles: [] as string[],
      voice_name: "en-US-AriaNeural",
      language: "en-US",
      rate: "+0%",
      pitch: "+0Hz",
      volume: 100,
      max_chars: 250,
      cooldown_seconds: 3,
      queue_mode: "queue",
      ignore_bots: true,
      ignore_prefixes: true,
      ignore_links: true,
      auto_join: true,
      idle_leave_seconds: 180,
      embed_color: "#06b6d4",
    });

  const [testText, setTestText] = useState("Hello! Nexus text to speech is working cleanly.");
  const [testMsg, setTestMsg] = useState<string | null>(null);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const voiceChannels = channels.filter((c) => c.type === 2 || c.type === 13);

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Text-to-Speech (TTS)"
        emoji="🗣️"
        breadcrumb="TTS"
        description="Configure Edge-TTS neural voices, auto-read text channels, speed/pitch, and voice channel permissions."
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

      <ChannelWarningBanner warning={channelWarning} label="Auto-Read Text Channel" />
      {testMsg && <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">{testMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="🎙️" title="Voice Engine & Speech Controls">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Neural Voice</label>
                <CustomSelect disabled={!canEdit} value={settings.voice_name} onChange={(v) => setSettings({ ...settings, voice_name: v })} options={VOICES} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Queue Mode</label>
                <CustomSelect disabled={!canEdit} value={settings.queue_mode} onChange={(v) => setSettings({ ...settings, queue_mode: v })} options={[{ value: "queue", label: "Queue Messages" }, { value: "interrupt", label: "Interrupt Current Speech" }]} />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Rate (e.g. +10%)</label>
                <input type="text" disabled={!canEdit} value={settings.rate} onChange={(e) => setSettings({ ...settings, rate: e.target.value })} className="glass-input w-full text-xs p-2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Pitch (e.g. +0Hz)</label>
                <input type="text" disabled={!canEdit} value={settings.pitch} onChange={(e) => setSettings({ ...settings, pitch: e.target.value })} className="glass-input w-full text-xs p-2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Volume (0-100)</label>
                <input type="number" disabled={!canEdit} min={1} max={100} value={settings.volume} onChange={(e) => setSettings({ ...settings, volume: Number(e.target.value) || 100 })} className="glass-input w-full text-xs p-2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Max Characters</label>
                <input type="number" disabled={!canEdit} value={settings.max_chars} onChange={(e) => setSettings({ ...settings, max_chars: Number(e.target.value) || 250 })} className="glass-input w-full text-xs p-2" />
              </div>
            </div>
          </SettingCard>

          <SettingCard emoji="⚙️" title="Channels, Filters & Live Test">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Auto-Read Text Channel</label>
                <CustomSelect disabled={!canEdit} value={settings.auto_read_channel_id || ""} onChange={(v) => setSettings({ ...settings, auto_read_channel_id: v || null })} options={[{ value: "", label: "(Manual /tts only)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Cooldown (seconds)</label>
                <input type="number" disabled={!canEdit} value={settings.cooldown_seconds} onChange={(e) => setSettings({ ...settings, cooldown_seconds: Number(e.target.value) || 3 })} className="glass-input w-full text-xs p-2.5" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <MultiSelectPills disabled={!canEdit} values={settings.allowed_voice_channels} onChange={(v) => setSettings({ ...settings, allowed_voice_channels: v })} options={voiceChannels.map((c) => ({ value: c.id, label: `🔊 ${c.name}` }))} placeholder="Allowed voice channels (all)..." />
              <MultiSelectPills disabled={!canEdit} values={settings.allowed_roles} onChange={(v) => setSettings({ ...settings, allowed_roles: v })} options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} placeholder="Allowed roles (everyone)..." />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ToggleRow disabled={!canEdit} label="Auto-Join Voice Channel" description="Automatically join caller's VC on `/tts`." checked={settings.auto_join} onChange={(v) => setSettings({ ...settings, auto_join: v })} />
              <ToggleRow disabled={!canEdit} label="Replace Links with 'link'" description="Avoid reading long URLs aloud." checked={settings.ignore_links} onChange={(v) => setSettings({ ...settings, ignore_links: v })} />
              <ToggleRow disabled={!canEdit} label="Ignore Prefix Commands" description="Do not read `!` / `?` commands in auto-read channel." checked={settings.ignore_prefixes} onChange={(v) => setSettings({ ...settings, ignore_prefixes: v })} />
              <ToggleRow disabled={!canEdit} label="Ignore Bot Messages" description="Skip messages sent by bots." checked={settings.ignore_bots} onChange={(v) => setSettings({ ...settings, ignore_bots: v })} />
            </div>

            <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />

            <div className="flex gap-2 pt-2">
              <input type="text" value={testText} onChange={(e) => setTestText(e.target.value)} className="glass-input flex-1 text-xs p-2.5" />
              <button
                type="button"
                onClick={async () => {
                  try {
                    await callAction(`/api/guilds/${guildId}/tts/test`, { text: testText }, "POST");
                    setTestMsg("🔊 Playing TTS test in your voice channel!");
                  } catch (e: any) {
                    setTestMsg(`❌ ${e.message}`);
                  }
                }}
                className="px-4 py-2 bg-cyan-600 text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                🔊 Test Speak
              </button>
            </div>
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save TTS Settings" />
        </div>

        <DiscordPreviewShell
          channelName={textChannels.find((c) => c.id === settings.auto_read_channel_id)?.name || "vc-chat"}
          eventLabel="TTS Active"
          embedColor={settings.embed_color}
          embedTitle="🗣️ Speaking in Voice Channel"
          embedDescription={`**Voice:** \`${settings.voice_name}\`\n**Message:** "${testText}"`}
          embedFields={[
            { name: "Rate / Pitch", value: `${settings.rate} / ${settings.pitch}`, inline: true },
            { name: "Volume", value: `${settings.volume}%`, inline: true },
          ]}
          embedFooter="Nexus Neural TTS"
        />
      </div>
    </div>
  );
}
