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

export default function AutoRolePage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, setSettings, channels, roles, isOwner, canEdit, channelWarning, saving, saveStatus, saveErrorText, saveSettings } =
    useModuleSettings(guildId, `/api/guilds/${guildId}/autorole`, {
      enabled: false,
      owner_only_edit: false,
      autoroles: [] as any[],
      joinable_ranks: [] as any[],
      sticky_roles: false,
      sticky_role_ids: [] as string[],
      require_verification: false,
      min_account_age_days: 0,
      ignore_bots: false,
      log_channel_id: null as string | null,
      embed_color: "#7c3aed",
    });

  const [newRoleId, setNewRoleId] = useState("");
  const [newType, setNewType] = useState<"human" | "bot">("human");
  const [newDelay, setNewDelay] = useState(0);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const logChName = textChannels.find((c) => c.id === settings.log_channel_id)?.name || "role-logs";

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Auto Role & Sticky Roles"
        emoji="🎭"
        breadcrumb="Auto Role"
        description="Assign roles automatically on join with configurable delays, bot roles, and sticky-role restoration."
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

      <ChannelWarningBanner warning={channelWarning} label="Auto Role Log Channel" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="🎭" title="Add Join Auto-Role Rule">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <CustomSelect
                disabled={!canEdit}
                value={newRoleId}
                onChange={setNewRoleId}
                placeholder="Select role..."
                options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))}
              />
              <CustomSelect
                disabled={!canEdit}
                value={newType}
                onChange={(v) => setNewType(v as "human" | "bot")}
                options={[
                  { value: "human", label: "👤 Humans Only" },
                  { value: "bot", label: "🤖 Bots Only" },
                ]}
              />
              <input
                type="number"
                disabled={!canEdit}
                min={0}
                value={newDelay}
                onChange={(e) => setNewDelay(Number(e.target.value) || 0)}
                placeholder="Delay (seconds)"
                className="glass-input text-xs p-2.5"
              />
            </div>
            <button
              type="button"
              disabled={!canEdit || !newRoleId}
              onClick={() => {
                const roleObj = roles.find((r) => r.id === newRoleId);
                setSettings({
                  ...settings,
                  autoroles: [
                    ...(settings.autoroles || []),
                    { role_id: newRoleId, role_name: roleObj?.name || newRoleId, delay_seconds: newDelay, type: newType },
                  ],
                });
                setNewRoleId("");
              }}
              className="px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              ➕ Add Auto-Role Rule
            </button>

            <div className="space-y-2">
              {(settings.autoroles || []).map((rule: any, idx: number) => (
                <div key={idx} className="p-3 rounded-xl bg-[#14161d] border border-white/5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-white">@{rule.role_name || rule.role_id}</span>
                    <span className="text-gray-400 ml-2">({rule.type === "bot" ? "🤖 Bot" : "👤 Human"} • Delay: {rule.delay_seconds || 0}s)</span>
                  </div>
                  {canEdit && (
                    <button type="button" onClick={() => setSettings({ ...settings, autoroles: settings.autoroles.filter((_: any, i: number) => i !== idx) })} className="text-red-400 text-xs font-bold cursor-pointer">
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </SettingCard>

          <SettingCard emoji="⚙️" title="Sticky Roles, Guards & Logging">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Audit Log Channel</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.log_channel_id || ""}
                  onChange={(v) => setSettings({ ...settings, log_channel_id: v || null })}
                  options={[{ value: "", label: "(Disabled)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Min Account Age (days)</label>
                <input type="number" disabled={!canEdit} value={settings.min_account_age_days} onChange={(e) => setSettings({ ...settings, min_account_age_days: Number(e.target.value) || 0 })} className="glass-input w-full text-xs p-2.5" />
              </div>
            </div>

            <ToggleRow disabled={!canEdit} label="Enable Sticky Roles" description="Save a departing member's roles and restore them if they rejoin." checked={settings.sticky_roles} onChange={(v) => setSettings({ ...settings, sticky_roles: v })} />
            {settings.sticky_roles && (
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Sticky Roles Whitelist (empty = all roles)</label>
                <MultiSelectPills disabled={!canEdit} values={settings.sticky_role_ids} onChange={(v) => setSettings({ ...settings, sticky_role_ids: v })} options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} placeholder="All manageable roles..." />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ToggleRow disabled={!canEdit} label="Wait for Verification" description="Only assign auto-roles after member passes verification." checked={settings.require_verification} onChange={(v) => setSettings({ ...settings, require_verification: v })} />
              <ToggleRow disabled={!canEdit} label="Ignore Bots" description="Do not assign roles to joining bot accounts." checked={settings.ignore_bots} onChange={(v) => setSettings({ ...settings, ignore_bots: v })} />
            </div>

            <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Auto Role Settings" />
        </div>

        <DiscordPreviewShell
          channelName={logChName}
          eventLabel="Member Join Event"
          embedColor={settings.embed_color}
          embedTitle="🎭 Auto Role Assigned"
          embedDescription={`**Member:** @NewMember\n**Rules Matched:** ${(settings.autoroles || []).map((r: any) => `@${r.role_name}`).join(", ") || "None yet"}`}
          embedFields={[
            { name: "Sticky Roles", value: settings.sticky_roles ? "✅ Active" : "❌ Off", inline: true },
            { name: "Min Age Guard", value: `${settings.min_account_age_days || 0} days`, inline: true },
          ]}
          embedFooter="Nexus Auto Role Engine"
        />
      </div>
    </div>
  );
}
