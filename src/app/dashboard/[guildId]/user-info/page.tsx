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

export default function UserInfoPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, setSettings, channels, roles, isOwner, canEdit, saving, saveStatus, saveErrorText, saveSettings } =
    useModuleSettings<Record<string, any>>(guildId, `/api/guilds/${guildId}/user-info`, {
      enabled: true,
      owner_only_edit: false,
      ephemeral: false,
      allow_external_lookup: true,
      allowed_channels: [] as string[],
      ignored_channels: [] as string[],
      allowed_roles: [] as string[],
      embed_color: "#7c3aed",
      embed_footer: "Nexus User Inspector",
      show_account_created: true,
      show_joined_at: true,
      show_avatar_banner: true,
      show_badges: true,
      show_roles: true,
      show_permissions: true,
      show_voice_state: true,
      show_booster: true,
      show_activity_stats: true,
    });

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const fields: { name: string; value: string; inline?: boolean }[] = [];
  if (settings.show_account_created) fields.push({ name: "📅 Account Created", value: "3 years ago", inline: true });
  if (settings.show_joined_at) fields.push({ name: "📥 Joined Server", value: "8 months ago", inline: true });
  if (settings.show_booster) fields.push({ name: "💎 Booster", value: "Yes", inline: true });
  if (settings.show_roles) fields.push({ name: "🛡️ Roles (3)", value: "@Moderator @VIP @Member", inline: false });
  if (settings.show_permissions) fields.push({ name: "🔑 Key Permissions", value: "Manage Messages, Kick Members", inline: false });
  if (settings.show_voice_state) fields.push({ name: "🔊 Voice Channel", value: "#General VC", inline: true });
  if (settings.show_badges) fields.push({ name: "🏅 Badges", value: "HypeSquad Brilliance", inline: true });

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="User Info Command"
        emoji="👤"
        breadcrumb="User Info"
        description="Configure `/userinfo` member inspector fields, external user lookup, and channel/role permissions."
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
          <SettingCard emoji="⚙️" title="Lookup Rules & Access">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ToggleRow disabled={!canEdit} label="Allow External User ID Lookup" description="Permit inspecting users outside the server by ID." checked={settings.allow_external_lookup} onChange={(v) => setSettings({ ...settings, allow_external_lookup: v })} />
              <ToggleRow disabled={!canEdit} label="Ephemeral Reply" description="Keep inspection output private to caller." checked={settings.ephemeral} onChange={(v) => setSettings({ ...settings, ephemeral: v })} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <MultiSelectPills disabled={!canEdit} values={settings.allowed_channels} onChange={(v) => setSettings({ ...settings, allowed_channels: v })} options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))} placeholder="Allowed channels..." />
              <MultiSelectPills disabled={!canEdit} values={settings.ignored_channels} onChange={(v) => setSettings({ ...settings, ignored_channels: v })} options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))} placeholder="Ignored channels..." />
              <MultiSelectPills disabled={!canEdit} values={settings.allowed_roles} onChange={(v) => setSettings({ ...settings, allowed_roles: v })} options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} placeholder="Allowed roles..." />
            </div>
          </SettingCard>

          <SettingCard emoji="🎨" title="Inspector Embed & Displayed Sections">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Footer Text</label>
                <input type="text" disabled={!canEdit} value={settings.embed_footer} onChange={(e) => setSettings({ ...settings, embed_footer: e.target.value })} className="glass-input w-full text-xs p-2.5" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                ["show_account_created", "Account Created", "Show Discord registration date"],
                ["show_joined_at", "Server Join Date", "Show when member joined this guild"],
                ["show_roles", "Member Roles", "Show assigned roles list"],
                ["show_permissions", "Key Permissions", "Highlight moderator/admin permissions"],
                ["show_badges", "Profile Badges", "Display Discord public badges"],
                ["show_voice_state", "Voice State", "Show current connected voice channel"],
                ["show_booster", "Booster Status", "Show Nitro boost status"],
                ["show_avatar_banner", "Avatar Thumbnail", "Include member display avatar"],
              ].map(([k, lbl, desc]) => (
                <ToggleRow key={k} disabled={!canEdit} label={lbl} description={desc} checked={Boolean(settings[k])} onChange={(v) => setSettings({ ...settings, [k]: v })} />
              ))}
            </div>
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save User Info Settings" />
        </div>

        <DiscordPreviewShell
          channelName="bot-commands"
          eventLabel="/userinfo"
          embedColor={settings.embed_color}
          embedTitle="👤 NexusMember"
          embedDescription="**Username:** `nexusmember`\n**ID:** `123456789012345`\n**Bot:** No"
          embedFields={fields}
          embedFooter={settings.embed_footer}
        />
      </div>
    </div>
  );
}
