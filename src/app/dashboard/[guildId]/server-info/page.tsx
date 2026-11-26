"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useModuleSettings } from "@/components/dashboard/useModuleSettings";
import { ModulePageSkeleton } from "@/components/ui/skeleton";
import {
  ColorField,
  DiscordPreviewShell,
  ModuleHeader,
  ModuleSaveBar,
  MultiSelectPills,
  SettingCard,
  ToggleRow,
} from "@/components/dashboard/ModuleComponents";

export default function ServerInfoPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const {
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
  } = useModuleSettings<Record<string, any>>(guildId, `/api/guilds/${guildId}/server-info`, {
    enabled: true,
    owner_only_edit: false,
    ephemeral: false,
    cooldown_seconds: 5,
    allowed_channels: [] as string[],
    ignored_channels: [] as string[],
    allowed_roles: [] as string[],
    embed_color: "#7c3aed",
    embed_title: "{server} — Server Info",
    embed_footer: "Nexus Server Info",
    show_owner: true,
    show_created_at: true,
    show_members: true,
    show_boosts: true,
    show_channels: true,
    show_roles: true,
    show_emojis: true,
    show_security: true,
    show_vanity: true,
    show_banner: true,
    show_thumbnail: true,
  });

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const fields: { name: string; value: string; inline?: boolean }[] = [];
  if (settings.show_owner) fields.push({ name: "👑 Owner", value: "@ServerOwner", inline: true });
  if (settings.show_created_at) fields.push({ name: "📅 Created", value: "2 years ago", inline: true });
  if (settings.show_members) fields.push({ name: "👥 Members", value: "Total: 420\nHumans: 405 | Bots: 15", inline: true });
  if (settings.show_boosts) fields.push({ name: "🚀 Boosts", value: "Level 2 (9 boosts)", inline: true });
  if (settings.show_channels) fields.push({ name: "💬 Channels", value: "Text: 18 | Voice: 6", inline: true });
  if (settings.show_roles) fields.push({ name: "🛡️ Roles", value: "24 roles", inline: true });
  if (settings.show_emojis) fields.push({ name: "✨ Emojis", value: "42 emojis / 4 stickers", inline: true });
  if (settings.show_security) fields.push({ name: "🔒 Verification", value: "Medium", inline: true });
  if (settings.show_vanity) fields.push({ name: "🔗 Vanity URL", value: "discord.gg/nexus", inline: true });

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Server Info Command"
        emoji="ℹ️"
        breadcrumb="Server Info"
        description="Customize `/serverinfo` visibility, channel & role access, embed styling, and displayed server sections."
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="⚙️" title="Permissions, Cooldown & Channels">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Cooldown (seconds)</label>
                <input type="number" disabled={!canEdit} value={settings.cooldown_seconds} onChange={(e) => setSettings({ ...settings, cooldown_seconds: Number(e.target.value) || 0 })} className="glass-input w-full text-xs p-2.5" />
              </div>
              <ToggleRow disabled={!canEdit} label="Ephemeral Reply" description="Show output privately only to the user." checked={settings.ephemeral} onChange={(v) => setSettings({ ...settings, ephemeral: v })} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Allowed Channels</label>
                <MultiSelectPills disabled={!canEdit} values={settings.allowed_channels} onChange={(v) => setSettings({ ...settings, allowed_channels: v })} options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))} placeholder="All channels..." />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Ignored Channels</label>
                <MultiSelectPills disabled={!canEdit} values={settings.ignored_channels} onChange={(v) => setSettings({ ...settings, ignored_channels: v })} options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))} placeholder="None ignored..." />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Allowed Roles</label>
                <MultiSelectPills disabled={!canEdit} values={settings.allowed_roles} onChange={(v) => setSettings({ ...settings, allowed_roles: v })} options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} placeholder="Everyone..." />
              </div>
            </div>
          </SettingCard>

          <SettingCard emoji="🎨" title="Embed Design & Visible Fields">
            <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Title Template</label>
                <input type="text" disabled={!canEdit} value={settings.embed_title} onChange={(e) => setSettings({ ...settings, embed_title: e.target.value })} className="glass-input w-full text-xs p-2.5" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Footer</label>
                <input type="text" disabled={!canEdit} value={settings.embed_footer} onChange={(e) => setSettings({ ...settings, embed_footer: e.target.value })} className="glass-input w-full text-xs p-2.5" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                ["show_owner", "Show Server Owner", "Display guild owner mention"],
                ["show_created_at", "Show Creation Date", "Display relative server age"],
                ["show_members", "Show Member Breakdown", "Total, humans, and bots count"],
                ["show_boosts", "Show Boost Status", "Server nitro boost level & count"],
                ["show_channels", "Show Channels Count", "Text, voice, and forum counts"],
                ["show_roles", "Show Roles Count", "Total configured roles"],
                ["show_emojis", "Show Emojis & Stickers", "Custom emoji and sticker counts"],
                ["show_security", "Show Verification Level", "Discord security gate tier"],
                ["show_vanity", "Show Vanity URL", "Custom invite link if present"],
                ["show_thumbnail", "Show Server Icon", "Display guild icon thumbnail"],
                ["show_banner", "Show Server Banner", "Display guild banner image"],
              ].map(([k, lbl, desc]) => (
                <ToggleRow key={k} disabled={!canEdit} label={lbl} description={desc} checked={Boolean(settings[k])} onChange={(v) => setSettings({ ...settings, [k]: v })} />
              ))}
            </div>
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Server Info Settings" />
        </div>

        <DiscordPreviewShell
          channelName="bot-commands"
          eventLabel="/serverinfo"
          embedColor={settings.embed_color}
          embedTitle={(settings.embed_title || "{server}").replace(/{server}/g, "Nexus Community")}
          embedFields={fields}
          embedFooter={settings.embed_footer}
        />
      </div>
    </div>
  );
}
