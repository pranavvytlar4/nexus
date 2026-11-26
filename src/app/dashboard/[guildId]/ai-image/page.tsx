"use client";

import React, { useEffect, useState } from "react";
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

export default function AIImagePage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, setSettings, channels, roles, isOwner, canEdit, channelWarning, extraMeta, saving, saveStatus, saveErrorText, saveSettings, callAction } =
    useModuleSettings(guildId, `/api/guilds/${guildId}/ai-image`, {
      enabled: false,
      owner_only_edit: false,
      provider: "auto",
      model: "dall-e-3",
      default_size: "1024x1024",
      default_style: "vivid",
      quality: "standard",
      cooldown_seconds: 30,
      daily_limit_per_user: 5,
      ephemeral: false,
      nsfw_filter: true,
      blocked_words: [] as string[],
      allowed_channels: [] as string[],
      blocked_channels: [] as string[],
      allowed_roles: [] as string[],
      log_channel_id: null as string | null,
      embed_color: "#7c3aed",
      embed_footer: "Nexus AI Studio",
      show_prompt_in_embed: true,
      allow_regenerate_button: true,
    });

  const [usage, setUsage] = useState<any[]>([]);
  useEffect(() => {
    if (guildId) {
      callAction(`/api/guilds/${guildId}/ai-image/usage`, {}, "GET").then((d) => Array.isArray(d) && setUsage(d)).catch(() => {});
    }
  }, [guildId]);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="AI Image Creation Studio"
        emoji="🎨"
        breadcrumb="AI Image"
        description="Configure `/imagine` provider, sizes, daily limits, prompt safety filters, and embed styling."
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

      <ChannelWarningBanner warning={channelWarning} label="AI Image Log Channel" />
      {extraMeta.has_image_key === false && (
        <div className="p-4 bg-amber-950/20 border border-amber-500/30 rounded-xl text-amber-200 text-xs">
          ℹ️ <strong>Provider Note:</strong> No <code>OPENAI_API_KEY</code> detected in <code>.env</code>. Auto mode falls back to Pollinations free generation, or set <code>OPENAI_API_KEY</code> for DALL-E 3.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="🤖" title="Model, Size & Quotas">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Provider</label>
                <CustomSelect disabled={!canEdit} value={settings.provider} onChange={(v) => setSettings({ ...settings, provider: v })} options={[{ value: "auto", label: "Auto (OpenAI / Free)" }, { value: "openai", label: "OpenAI DALL-E" }, { value: "pollinations", label: "Pollinations (Free)" }]} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Size</label>
                <CustomSelect disabled={!canEdit} value={settings.default_size} onChange={(v) => setSettings({ ...settings, default_size: v })} options={[{ value: "1024x1024", label: "1024x1024 (Square)" }, { value: "1792x1024", label: "1792x1024 (Wide)" }, { value: "1024x1792", label: "1024x1792 (Portrait)" }]} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Style</label>
                <CustomSelect disabled={!canEdit} value={settings.default_style} onChange={(v) => setSettings({ ...settings, default_style: v })} options={[{ value: "vivid", label: "Vivid" }, { value: "natural", label: "Natural" }]} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Cooldown (sec)</label>
                <input type="number" disabled={!canEdit} value={settings.cooldown_seconds} onChange={(e) => setSettings({ ...settings, cooldown_seconds: Number(e.target.value) || 30 })} className="glass-input w-full text-xs p-2.5" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Daily Limit / User</label>
                <input type="number" disabled={!canEdit} value={settings.daily_limit_per_user} onChange={(e) => setSettings({ ...settings, daily_limit_per_user: Number(e.target.value) || 0 })} className="glass-input w-full text-xs p-2.5" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Usage Log Channel</label>
                <CustomSelect disabled={!canEdit} value={settings.log_channel_id || ""} onChange={(v) => setSettings({ ...settings, log_channel_id: v || null })} options={[{ value: "", label: "(None)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <MultiSelectPills disabled={!canEdit} values={settings.allowed_channels} onChange={(v) => setSettings({ ...settings, allowed_channels: v })} options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))} placeholder="Allowed channels..." />
              <MultiSelectPills disabled={!canEdit} values={settings.blocked_channels} onChange={(v) => setSettings({ ...settings, blocked_channels: v })} options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))} placeholder="Blocked channels..." />
              <MultiSelectPills disabled={!canEdit} values={settings.allowed_roles} onChange={(v) => setSettings({ ...settings, allowed_roles: v })} options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} placeholder="Allowed roles..." />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ToggleRow disabled={!canEdit} label="NSFW Safety Filter" description="Block unsafe keywords before generation." checked={settings.nsfw_filter} onChange={(v) => setSettings({ ...settings, nsfw_filter: v })} />
              <ToggleRow disabled={!canEdit} label="Show Prompt in Embed" description="Display the submitted prompt in the output card." checked={settings.show_prompt_in_embed} onChange={(v) => setSettings({ ...settings, show_prompt_in_embed: v })} />
              <ToggleRow disabled={!canEdit} label="Ephemeral Output" description="Only show generated images privately to requester." checked={settings.ephemeral} onChange={(v) => setSettings({ ...settings, ephemeral: v })} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
              <input type="text" disabled={!canEdit} value={settings.embed_footer} onChange={(e) => setSettings({ ...settings, embed_footer: e.target.value })} placeholder="Embed Footer" className="glass-input text-xs p-2.5 self-start" />
            </div>
          </SettingCard>

          {usage.length > 0 && (
            <SettingCard emoji="📜" title="Recent Generations">
              <div className="space-y-1.5 max-h-40 overflow-y-auto text-xs">
                {usage.slice(0, 10).map((u) => (
                  <div key={u.id} className="p-2 rounded bg-[#14161d] border border-white/5 flex justify-between gap-2">
                    <span className="truncate text-white">{u.prompt}</span>
                    <span className="text-violet-400 shrink-0">{u.provider}</span>
                  </div>
                ))}
              </div>
            </SettingCard>
          )}

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save AI Image Settings" />
        </div>

        <DiscordPreviewShell
          channelName="ai-art"
          eventLabel="/imagine"
          embedColor={settings.embed_color}
          embedTitle="🎨 AI Image Generated"
          embedDescription={settings.show_prompt_in_embed ? "**Prompt:** Futuristic neon cyberpunk dragon guarding a floating crystal citadel" : null}
          embedFields={[
            { name: "Resolution", value: settings.default_size, inline: true },
            { name: "Daily Limit", value: `${settings.daily_limit_per_user}/user`, inline: true },
          ]}
          embedFooter={`${settings.embed_footer} • ${settings.provider}`}
        />
      </div>
    </div>
  );
}
