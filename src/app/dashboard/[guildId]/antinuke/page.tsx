"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useModuleSettings } from "@/components/dashboard/useModuleSettings";
import { ModulePageSkeleton } from "@/components/ui/skeleton";
import {
  AccordionSection,
  ChannelWarningBanner,
  ColorField,
  CustomSelect,
  DiscordPreviewShell,
  ModuleHeader,
  ModuleSaveBar,
  MultiSelectPills,
  OptionCards,
  SettingCard,
  ToggleRow,
} from "@/components/dashboard/ModuleComponents";

export default function AntinukePage() {
  const { guildId } = useParams<{ guildId: string }>();
  const {
    settings,
    setSettings,
    channels,
    roles,
    isOwner,
    canEdit,
    channelWarning,
    saving,
    saveStatus,
    saveErrorText,
    saveSettings,
    callAction,
  } = useModuleSettings<Record<string, any>>(guildId, `/api/guilds/${guildId}/antinuke`, {
    enabled: false,
    owner_only_edit: true,
    log_channel_id: null as string | null,
    punishment: "strip_roles",
    panic_mode: false,
    auto_recover: true,
    embed_color: "#ef4444",
    whitelist_users: [] as string[],
    whitelist_roles: [] as string[],
    channel_create_enabled: true,
    channel_create_limit: 3,
    channel_delete_enabled: true,
    channel_delete_limit: 2,
    channel_update_enabled: true,
    channel_update_limit: 4,
    role_create_enabled: true,
    role_create_limit: 3,
    role_delete_enabled: true,
    role_delete_limit: 2,
    role_update_enabled: true,
    role_update_limit: 4,
    ban_kick_enabled: true,
    ban_kick_limit: 3,
    webhook_enabled: true,
    webhook_limit: 2,
    bot_add_enabled: true,
    guild_update_enabled: true,
    vanity_protect_enabled: true,
    mass_ping_enabled: true,
    mass_ping_limit: 3,
    window_seconds: 15,
  });

  const [incidents, setIncidents] = useState<any[]>([]);
  const [snapshots, setSnapshots] = useState<any[]>([]);
  const [wlUserInput, setWlUserInput] = useState("");
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const loadFeed = async () => {
    try {
      const data = await callAction(`/api/guilds/${guildId}/antinuke/incidents`, {}, "GET");
      if (data) {
        setIncidents(data.incidents || []);
        setSnapshots(data.snapshots || []);
      }
    } catch {}
  };

  useEffect(() => {
    if (guildId) loadFeed();
  }, [guildId]);

  if (!settings) {
    return <ModulePageSkeleton cardCount={4} />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const logName = textChannels.find((c) => c.id === settings.log_channel_id)?.name || "security-logs";

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Antinuke Protection Shield"
        emoji="☢️"
        breadcrumb="Antinuke"
        description="Protect your server from rogue administrators, mass deletions, and unauthorized bot additions."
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
        extraActions={
          <button
            type="button"
            disabled={!canEdit}
            onClick={async () => {
              const next = !settings.panic_mode;
              try {
                await callAction(`/api/guilds/${guildId}/antinuke/panic`, { panic_mode: next }, "POST");
                setSettings({ ...settings, panic_mode: next });
                setActionMsg(next ? "🚨 Panic Lockdown activated!" : "🟢 Panic Lockdown lifted.");
              } catch (e: any) {
                setActionMsg(`❌ ${e.message}`);
              }
            }}
            className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer ${
              settings.panic_mode ? "bg-emerald-600 text-white" : "bg-red-600/80 hover:bg-red-600 text-white"
            }`}
          >
            {settings.panic_mode ? "Lift Lockdown" : "🚨 Panic Lockdown"}
          </button>
        }
      />

      <ChannelWarningBanner warning={channelWarning} label="Security Log Channel" />
      {actionMsg && <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">{actionMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="⚙️" title="Enforcement & Recovery">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Security Log Channel</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.log_channel_id || ""}
                  onChange={(v) => setSettings({ ...settings, log_channel_id: v || null })}
                  options={[{ value: "", label: "(Not configured)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Rate Window (seconds)</label>
                <input
                  type="number"
                  disabled={!canEdit}
                  value={settings.window_seconds}
                  onChange={(e) => setSettings({ ...settings, window_seconds: Number(e.target.value) || 15 })}
                  className="glass-input w-full text-xs p-2.5"
                />
              </div>
            </div>

            <OptionCards
              disabled={!canEdit}
              label="Punishment Mode"
              value={settings.punishment}
              onChange={(v) => setSettings({ ...settings, punishment: v })}
              options={[
                { value: "strip_roles", label: "🛡️ Strip Dangerous Roles", desc: "Remove all manageable roles from rogue actor." },
                { value: "kick", label: "👢 Kick Actor", desc: "Immediately kick the offending administrator/bot." },
                { value: "ban", label: "🔨 Ban Actor", desc: "Permanently ban the offending actor on threshold." },
              ]}
            />

            <ToggleRow
              disabled={!canEdit}
              label="Auto-Recover Deleted Channels"
              description="Automatically recreate channels deleted by an untrusted actor."
              checked={settings.auto_recover}
              onChange={(v) => setSettings({ ...settings, auto_recover: v })}
            />

            <ColorField label="Alert Embed Color" value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
          </SettingCard>

          <SettingCard emoji="🛡️" title="Protection Limits & Triggers">
            <AccordionSection emoji="📁" title="Channel & Role Protections" defaultOpen>
              {[
                { key: "channel_create", label: "Channel Create" },
                { key: "channel_delete", label: "Channel Delete" },
                { key: "channel_update", label: "Channel Update" },
                { key: "role_create", label: "Role Create" },
                { key: "role_delete", label: "Role Delete" },
                { key: "role_update", label: "Role Update" },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#14161d] border border-white/5">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      disabled={!canEdit}
                      checked={Boolean(settings[`${item.key}_enabled`])}
                      onChange={(e) => setSettings({ ...settings, [`${item.key}_enabled`]: e.target.checked })}
                      className="accent-violet-600 w-4 h-4"
                    />
                    <span className="text-xs font-semibold text-white">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-400">Max / window:</span>
                    <input
                      type="number"
                      disabled={!canEdit}
                      value={settings[`${item.key}_limit`]}
                      onChange={(e) => setSettings({ ...settings, [`${item.key}_limit`]: Number(e.target.value) || 2 })}
                      className="glass-input w-16 text-xs p-1.5 text-center"
                    />
                  </div>
                </div>
              ))}
            </AccordionSection>

            <AccordionSection emoji="🚨" title="Bans, Webhooks, Bot Adds, Vanity & Mass Ping">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <ToggleRow disabled={!canEdit} label="Anti-Mass Ban/Kick" description={`Limit ${settings.ban_kick_limit} per window`} checked={settings.ban_kick_enabled} onChange={(v) => setSettings({ ...settings, ban_kick_enabled: v })} />
                <ToggleRow disabled={!canEdit} label="Anti-Webhook Spam" description={`Limit ${settings.webhook_limit} per window`} checked={settings.webhook_enabled} onChange={(v) => setSettings({ ...settings, webhook_enabled: v })} />
                <ToggleRow disabled={!canEdit} label="Anti-Bot Add" description="Kick unauthorized added bots immediately" checked={settings.bot_add_enabled} onChange={(v) => setSettings({ ...settings, bot_add_enabled: v })} />
                <ToggleRow disabled={!canEdit} label="Server Settings Guard" description="Block unauthorized server name/icon edits" checked={settings.guild_update_enabled} onChange={(v) => setSettings({ ...settings, guild_update_enabled: v })} />
                <ToggleRow disabled={!canEdit} label="Vanity URL Guard" description="Protect vanity invite URL changes" checked={settings.vanity_protect_enabled} onChange={(v) => setSettings({ ...settings, vanity_protect_enabled: v })} />
                <ToggleRow disabled={!canEdit} label="Anti-Mass @everyone/@here" description={`Limit ${settings.mass_ping_limit} pings per window`} checked={settings.mass_ping_enabled} onChange={(v) => setSettings({ ...settings, mass_ping_enabled: v })} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Ban/Kick Limit</label>
                  <input type="number" disabled={!canEdit} min={1} value={settings.ban_kick_limit} onChange={(e) => setSettings({ ...settings, ban_kick_limit: Number(e.target.value) || 3 })} className="glass-input w-full text-xs p-2" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Webhook Limit</label>
                  <input type="number" disabled={!canEdit} min={1} value={settings.webhook_limit} onChange={(e) => setSettings({ ...settings, webhook_limit: Number(e.target.value) || 2 })} className="glass-input w-full text-xs p-2" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Mass Ping Limit</label>
                  <input type="number" disabled={!canEdit} min={1} value={settings.mass_ping_limit} onChange={(e) => setSettings({ ...settings, mass_ping_limit: Number(e.target.value) || 3 })} className="glass-input w-full text-xs p-2" />
                </div>
              </div>
            </AccordionSection>
          </SettingCard>

          <SettingCard emoji="👑" title="Trusted Whitelist (Owner is Always Exempt)">
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase text-gray-400 block">Trusted User IDs</label>
              <div className="flex gap-2">
                <input type="text" disabled={!canEdit} value={wlUserInput} onChange={(e) => setWlUserInput(e.target.value)} placeholder="Discord User ID..." className="glass-input flex-1 text-xs p-2" />
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => {
                    if (wlUserInput.trim()) {
                      setSettings({ ...settings, whitelist_users: [...settings.whitelist_users, wlUserInput.trim()] });
                      setWlUserInput("");
                    }
                  }}
                  className="px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {settings.whitelist_users.map((u: string, i: number) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs flex items-center gap-1.5">
                    <code>{u}</code>
                    {canEdit && <button type="button" onClick={() => setSettings({ ...settings, whitelist_users: settings.whitelist_users.filter((_: string, idx: number) => idx !== i) })} className="text-red-400">×</button>}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Trusted Roles</label>
              <MultiSelectPills
                disabled={!canEdit}
                values={settings.whitelist_roles}
                onChange={(v) => setSettings({ ...settings, whitelist_roles: v })}
                options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))}
                placeholder="Add whitelisted role..."
              />
            </div>
          </SettingCard>

          <SettingCard
            emoji="💾"
            title="Server Snapshots & Incident History"
            action={
              <button
                type="button"
                disabled={!canEdit}
                onClick={async () => {
                  const res = await callAction(`/api/guilds/${guildId}/antinuke/snapshot`, {}, "POST");
                  setActionMsg(`💾 Created ${res?.snapshots_created || 0} recovery snapshots.`);
                  loadFeed();
                }}
                className="px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-bold cursor-pointer"
              >
                + Take Snapshot
              </button>
            }
          >
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {snapshots.slice(0, 10).map((snap) => (
                <div key={snap.id} className="p-2.5 rounded-xl bg-[#14161d] border border-white/5 flex items-center justify-between text-xs">
                  <span>{snap.snapshot_type === "channel" ? "#" : "@"} <strong>{snap.name}</strong></span>
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={async () => {
                      await callAction(`/api/guilds/${guildId}/antinuke/restore/${snap.id}`, {}, "POST");
                      setActionMsg(`♻️ Restored ${snap.name}`);
                    }}
                    className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 text-[10px] font-bold cursor-pointer"
                  >
                    Restore
                  </button>
                </div>
              ))}
              {incidents.length === 0 && snapshots.length === 0 && (
                <p className="text-xs text-gray-500">No snapshots or incidents yet. Click "Take Snapshot" to back up channels and roles.</p>
              )}
            </div>
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Antinuke Settings" />
        </div>

        <DiscordPreviewShell
          channelName={logName}
          eventLabel="Antinuke Alert"
          embedColor={settings.embed_color}
          embedTitle="☢️ Antinuke Triggered"
          embedDescription={`**Actor:** @RogueAdmin\n**Event:** \`channel_delete\`\n**Punishment:** \`${settings.punishment}\`\n**Details:** Deleted channel #general`}
          embedFields={[
            { name: "Auto-Recover", value: settings.auto_recover ? "✅ Restored" : "❌ Off", inline: true },
            { name: "Panic Mode", value: settings.panic_mode ? "🚨 Locked" : "🟢 Normal", inline: true },
          ]}
          embedFooter="Nexus Antinuke Shield"
        />
      </div>
    </div>
  );
}
