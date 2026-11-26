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

export default function BotInfoPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, setSettings, channels, isOwner, canEdit, saving, saveStatus, saveErrorText, saveSettings } =
    useModuleSettings(guildId, `/api/guilds/${guildId}/bot-info`, {
      enabled: true,
      owner_only_edit: false,
      ephemeral: false,
      allowed_channels: [] as string[],
      ignored_channels: [] as string[],
      embed_color: "#7c3aed",
      embed_title: "🤖 Nexus Bot Overview",
      embed_description: "Live system metrics and bot diagnostics.",
      embed_thumbnail_url: "",
      embed_image_url: "",
      embed_footer: "Nexus Bot Info",
      show_uptime: true,
      show_latency: true,
      show_counts: true,
      show_commands_used: true,
      show_system_hw: true,
      show_versions: true,
      invite_url: "",
      support_url: "",
      dashboard_url: "",
    });

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const fields: { name: string; value: string; inline?: boolean }[] = [];
  if (settings.show_latency) fields.push({ name: "📡 Latency", value: "24 ms", inline: true });
  if (settings.show_counts) fields.push({ name: "🌐 Reach", value: "5 servers • 1,240 users", inline: true });
  if (settings.show_commands_used) fields.push({ name: "⚡ Commands", value: "104", inline: true });
  if (settings.show_uptime) fields.push({ name: "⏱️ Started", value: "Online", inline: true });
  if (settings.show_system_hw) fields.push({ name: "💻 Hardware", value: "Bot RAM: 98 MB • Windows", inline: true });
  if (settings.show_versions) fields.push({ name: "📦 Runtime", value: "Python 3.12 • discord.py 2.7.1", inline: true });

  const btns: { label: string; emoji?: string; style?: "secondary" }[] = [];
  if (settings.invite_url) btns.push({ label: "Invite Bot", emoji: "🔗", style: "secondary" });
  if (settings.support_url) btns.push({ label: "Support", emoji: "💬", style: "secondary" });
  if (settings.dashboard_url) btns.push({ label: "Dashboard", emoji: "🌐", style: "secondary" });

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Bot Info Command"
        emoji="🤖"
        breadcrumb="Bot Info"
        description="Customize `/botinfo` diagnostics, link buttons, channel rules, and embed branding."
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
          <SettingCard emoji="🎨" title="Branding, Links & Channels">
            <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input type="text" disabled={!canEdit} value={settings.embed_title} onChange={(e) => setSettings({ ...settings, embed_title: e.target.value })} placeholder="Embed Title" className="glass-input text-xs p-2.5" />
              <input type="text" disabled={!canEdit} value={settings.embed_footer} onChange={(e) => setSettings({ ...settings, embed_footer: e.target.value })} placeholder="Footer" className="glass-input text-xs p-2.5" />
            </div>
            <textarea disabled={!canEdit} value={settings.embed_description} onChange={(e) => setSettings({ ...settings, embed_description: e.target.value })} className="glass-input w-full h-20 text-xs p-3" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input type="text" disabled={!canEdit} value={settings.invite_url || ""} onChange={(e) => setSettings({ ...settings, invite_url: e.target.value })} placeholder="Invite URL" className="glass-input text-xs p-2.5" />
              <input type="text" disabled={!canEdit} value={settings.support_url || ""} onChange={(e) => setSettings({ ...settings, support_url: e.target.value })} placeholder="Support URL" className="glass-input text-xs p-2.5" />
              <input type="text" disabled={!canEdit} value={settings.dashboard_url || ""} onChange={(e) => setSettings({ ...settings, dashboard_url: e.target.value })} placeholder="Dashboard URL" className="glass-input text-xs p-2.5" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <MultiSelectPills disabled={!canEdit} values={settings.allowed_channels} onChange={(v) => setSettings({ ...settings, allowed_channels: v })} options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))} placeholder="Allowed channels (all)..." />
              <MultiSelectPills disabled={!canEdit} values={settings.ignored_channels} onChange={(v) => setSettings({ ...settings, ignored_channels: v })} options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))} placeholder="Ignored channels..." />
            </div>
          </SettingCard>

          <SettingCard emoji="📊" title="Visible Stat Sections">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ToggleRow disabled={!canEdit} label="Ephemeral Reply" description="Show output privately to caller." checked={settings.ephemeral} onChange={(v) => setSettings({ ...settings, ephemeral: v })} />
              <ToggleRow disabled={!canEdit} label="Show Latency" description="Display WebSocket ping." checked={settings.show_latency} onChange={(v) => setSettings({ ...settings, show_latency: v })} />
              <ToggleRow disabled={!canEdit} label="Show Server & User Counts" description="Display total guilds and users." checked={settings.show_counts} onChange={(v) => setSettings({ ...settings, show_counts: v })} />
              <ToggleRow disabled={!canEdit} label="Show Uptime" description="Display bot start timestamp." checked={settings.show_uptime} onChange={(v) => setSettings({ ...settings, show_uptime: v })} />
              <ToggleRow disabled={!canEdit} label="Show Commands Used" description="Display command counter." checked={settings.show_commands_used} onChange={(v) => setSettings({ ...settings, show_commands_used: v })} />
              <ToggleRow disabled={!canEdit} label="Show System Hardware" description="Display RAM, CPU, and OS metrics." checked={settings.show_system_hw} onChange={(v) => setSettings({ ...settings, show_system_hw: v })} />
              <ToggleRow disabled={!canEdit} label="Show Runtime Versions" description="Python and discord.py versions." checked={settings.show_versions} onChange={(v) => setSettings({ ...settings, show_versions: v })} />
            </div>
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Bot Info Settings" />
        </div>

        <DiscordPreviewShell
          channelName="bot-commands"
          eventLabel="/botinfo"
          embedColor={settings.embed_color}
          embedTitle={settings.embed_title}
          embedDescription={settings.embed_description}
          embedFields={fields}
          embedFooter={settings.embed_footer}
          buttons={btns}
        />
      </div>
    </div>
  );
}
