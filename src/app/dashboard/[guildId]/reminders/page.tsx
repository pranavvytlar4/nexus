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

export default function RemindersPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, setSettings, channels, roles, isOwner, canEdit, channelWarning, saving, saveStatus, saveErrorText, saveSettings, callAction } =
    useModuleSettings(guildId, `/api/guilds/${guildId}/reminders`, {
      enabled: true,
      owner_only_edit: false,
      default_channel_id: null as string | null,
      allowed_channels: [] as string[],
      allowed_roles: [] as string[],
      max_reminders_per_user: 10,
      allow_dm: true,
      allow_role_pings: false,
      embed_color: "#7c3aed",
      embed_title: "⏰ Reminder",
      embed_footer: "Nexus Reminders",
    });

  const [items, setItems] = useState<any[]>([]);
  const [remMsg, setRemMsg] = useState("");
  const [remChannel, setRemChannel] = useState("");
  const [remDelay, setRemDelay] = useState(60);
  const [remRepeat, setRemRepeat] = useState(0);

  const loadItems = async () => {
    try {
      const data = await callAction(`/api/guilds/${guildId}/reminders/items`, {}, "GET");
      if (Array.isArray(data)) setItems(data);
    } catch {}
  };

  useEffect(() => {
    if (guildId) loadItems();
  }, [guildId]);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Reminders Scheduler"
        emoji="⏰"
        breadcrumb="Reminders"
        description="Manage persistent one-shot and recurring server reminders and `/remind` user permissions."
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

      <ChannelWarningBanner warning={channelWarning} label="Default Reminder Channel" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="⚙️" title="Permissions, Quotas & Embed Theme">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Default Channel</label>
                <CustomSelect disabled={!canEdit} value={settings.default_channel_id || ""} onChange={(v) => setSettings({ ...settings, default_channel_id: v || null })} options={[{ value: "", label: "(Command Channel)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Max Reminders / User</label>
                <input type="number" disabled={!canEdit} value={settings.max_reminders_per_user} onChange={(e) => setSettings({ ...settings, max_reminders_per_user: Number(e.target.value) || 10 })} className="glass-input w-full text-xs p-2.5" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <MultiSelectPills disabled={!canEdit} values={settings.allowed_channels} onChange={(v) => setSettings({ ...settings, allowed_channels: v })} options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))} placeholder="Allowed channels..." />
              <MultiSelectPills disabled={!canEdit} values={settings.allowed_roles} onChange={(v) => setSettings({ ...settings, allowed_roles: v })} options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} placeholder="Allowed roles..." />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ToggleRow disabled={!canEdit} label="Allow DM Reminders" description="Permit `/remind dm:true` private alerts." checked={settings.allow_dm} onChange={(v) => setSettings({ ...settings, allow_dm: v })} />
              <ToggleRow disabled={!canEdit} label="Allow Role Pings" description="Allow reminders to mention roles." checked={settings.allow_role_pings} onChange={(v) => setSettings({ ...settings, allow_role_pings: v })} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
              <input type="text" disabled={!canEdit} value={settings.embed_title} onChange={(e) => setSettings({ ...settings, embed_title: e.target.value })} placeholder="Embed Title" className="glass-input text-xs p-2.5 self-start" />
              <input type="text" disabled={!canEdit} value={settings.embed_footer} onChange={(e) => setSettings({ ...settings, embed_footer: e.target.value })} placeholder="Footer" className="glass-input text-xs p-2.5 self-start" />
            </div>
          </SettingCard>

          <SettingCard emoji="📅" title="Schedule Server Reminder">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <CustomSelect disabled={!canEdit} value={remChannel} onChange={setRemChannel} placeholder="Channel..." options={[{ value: "", label: "(Default Channel)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              <div>
                <input type="number" disabled={!canEdit} min={1} value={remDelay} onChange={(e) => setRemDelay(Number(e.target.value) || 60)} className="glass-input w-full text-xs p-2.5" placeholder="In minutes" />
              </div>
              <div>
                <input type="number" disabled={!canEdit} min={0} value={remRepeat} onChange={(e) => setRemRepeat(Number(e.target.value) || 0)} className="glass-input w-full text-xs p-2.5" placeholder="Repeat (0=once, min)" />
              </div>
            </div>
            <textarea disabled={!canEdit} value={remMsg} onChange={(e) => setRemMsg(e.target.value)} placeholder="Reminder message..." className="glass-input w-full h-16 text-xs p-2.5" />
            <button
              type="button"
              disabled={!canEdit || !remMsg.trim()}
              onClick={async () => {
                await callAction(`/api/guilds/${guildId}/reminders/items`, {
                  channel_id: remChannel || settings.default_channel_id,
                  message: remMsg.trim(),
                  delay_minutes: remDelay,
                  repeat_interval_minutes: remRepeat,
                }, "POST");
                setRemMsg("");
                loadItems();
              }}
              className="px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              ⏰ Schedule Reminder
            </button>

            <div className="space-y-2 pt-2">
              {items.map((it) => (
                <div key={it.id} className="p-3 rounded-xl bg-[#14161d] border border-white/5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="text-white font-semibold truncate">{it.message}</div>
                    <div className="text-[11px] text-gray-400">
                      Next: {it.run_at?.slice(0, 16).replace("T", " ")} {it.repeat_interval_minutes > 0 ? `• Repeats every ${it.repeat_interval_minutes}m` : "• One-shot"}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await callAction(`/api/guilds/${guildId}/reminders/items/${it.id}`, { paused: !it.paused }, "PATCH");
                        loadItems();
                      }}
                      className="px-2.5 py-1 rounded bg-white/10 text-gray-200 text-[10px] font-bold cursor-pointer"
                    >
                      {it.paused ? "Resume" : "Pause"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await callAction(`/api/guilds/${guildId}/reminders/items/${it.id}`, {}, "DELETE");
                        loadItems();
                      }}
                      className="px-2.5 py-1 rounded bg-red-500/20 text-red-300 text-[10px] font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {items.length === 0 && <p className="text-xs text-gray-500">No active reminders scheduled.</p>}
            </div>
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Reminder Settings" />
        </div>

        <DiscordPreviewShell
          channelName={textChannels.find((c) => c.id === settings.default_channel_id)?.name || "reminders"}
          eventLabel="Scheduled Alert"
          messageContent="@Member"
          embedColor={settings.embed_color}
          embedTitle={settings.embed_title}
          embedDescription={remMsg || "Community event starts in 15 minutes — join the voice stage!"}
          embedFooter={settings.embed_footer}
        />
      </div>
    </div>
  );
}
