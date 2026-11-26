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

export default function GiveawaysPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, setSettings, channels, roles, isOwner, canEdit, channelWarning, saving, saveStatus, saveErrorText, saveSettings, callAction } =
    useModuleSettings(guildId, `/api/guilds/${guildId}/giveaways`, {
      enabled: true,
      owner_only_edit: false,
      manager_role_ids: [] as string[],
      default_channel_id: null as string | null,
      winner_log_channel_id: null as string | null,
      dm_winners: true,
      embed_color: "#7c3aed",
      embed_footer: "Nexus Giveaways",
      button_label: "Enter Giveaway",
      button_emoji: "🎉",
    });

  const [giveaways, setGiveaways] = useState<any[]>([]);
  const [gwForm, setGwForm] = useState({
    channel_id: "",
    prize: "Discord Nitro (1 Month)",
    description: "Click the button below to enter! Good luck everyone.",
    winner_count: 1,
    duration_minutes: 60,
    required_role_id: "",
    min_level: 0,
    min_account_age_days: 0,
    min_server_days: 0,
    bonus_role_id: "",
    bonus_multiplier: 2,
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadGiveaways = async () => {
    try {
      const data = await callAction(`/api/guilds/${guildId}/giveaways/items`, {}, "GET");
      if (Array.isArray(data)) setGiveaways(data);
    } catch {}
  };

  useEffect(() => {
    if (guildId) loadGiveaways();
  }, [guildId]);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const targetChId = gwForm.channel_id || settings.default_channel_id || "";
  const chName = textChannels.find((c) => c.id === targetChId)?.name || "giveaways";

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Giveaways Manager"
        emoji="🎉"
        breadcrumb="Giveaways"
        description="Launch persistent button giveaways with role/level requirements, bonus entry multipliers, and rerolls."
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

      <ChannelWarningBanner warning={channelWarning} label="Default Giveaway Channel" />
      {statusMsg && <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">{statusMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="⚙️" title="Defaults, Manager Roles & Styling">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Default Channel</label>
                <CustomSelect disabled={!canEdit} value={settings.default_channel_id || ""} onChange={(v) => setSettings({ ...settings, default_channel_id: v || null })} options={[{ value: "", label: "(Select channel)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Winner Log Channel</label>
                <CustomSelect disabled={!canEdit} value={settings.winner_log_channel_id || ""} onChange={(v) => setSettings({ ...settings, winner_log_channel_id: v || null })} options={[{ value: "", label: "(None)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              </div>
            </div>
            <MultiSelectPills disabled={!canEdit} values={settings.manager_role_ids} onChange={(v) => setSettings({ ...settings, manager_role_ids: v })} options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} placeholder="Giveaway Manager roles..." />
            <ToggleRow disabled={!canEdit} label="DM Winners" description="Send congratulatory DMs when a giveaway finishes." checked={settings.dm_winners} onChange={(v) => setSettings({ ...settings, dm_winners: v })} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
              <input type="text" disabled={!canEdit} value={settings.button_emoji} onChange={(e) => setSettings({ ...settings, button_emoji: e.target.value })} placeholder="Button Emoji" className="glass-input text-xs p-2.5 self-start" />
              <input type="text" disabled={!canEdit} value={settings.button_label} onChange={(e) => setSettings({ ...settings, button_label: e.target.value })} placeholder="Button Label" className="glass-input text-xs p-2.5 self-start" />
            </div>
          </SettingCard>

          <SettingCard emoji="🎁" title="Launch New Giveaway">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input type="text" disabled={!canEdit} value={gwForm.prize} onChange={(e) => setGwForm({ ...gwForm, prize: e.target.value })} placeholder="Prize Name" className="glass-input text-xs p-2.5" />
              <CustomSelect disabled={!canEdit} value={gwForm.channel_id} onChange={(v) => setGwForm({ ...gwForm, channel_id: v })} placeholder="(Use Default Channel)" options={[{ value: "", label: "(Use Default Channel)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Winners</label>
                <input type="number" disabled={!canEdit} min={1} max={20} value={gwForm.winner_count} onChange={(e) => setGwForm({ ...gwForm, winner_count: Number(e.target.value) || 1 })} className="glass-input w-full text-xs p-2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Duration (minutes)</label>
                <input type="number" disabled={!canEdit} min={1} value={gwForm.duration_minutes} onChange={(e) => setGwForm({ ...gwForm, duration_minutes: Number(e.target.value) || 60 })} className="glass-input w-full text-xs p-2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Required Role</label>
                <CustomSelect disabled={!canEdit} value={gwForm.required_role_id} onChange={(v) => setGwForm({ ...gwForm, required_role_id: v })} options={[{ value: "", label: "(None)" }, ...roles.map((r) => ({ value: r.id, label: `@${r.name}` }))]} />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Min Level</label>
                <input type="number" disabled={!canEdit} min={0} value={gwForm.min_level} onChange={(e) => setGwForm({ ...gwForm, min_level: Number(e.target.value) || 0 })} className="glass-input w-full text-xs p-2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Bonus Entries Role</label>
                <CustomSelect disabled={!canEdit} value={gwForm.bonus_role_id} onChange={(v) => setGwForm({ ...gwForm, bonus_role_id: v })} options={[{ value: "", label: "(None)" }, ...roles.map((r) => ({ value: r.id, label: `@${r.name}` }))]} />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Bonus Multiplier (e.g. 2x)</label>
                <input type="number" disabled={!canEdit} min={1} max={10} value={gwForm.bonus_multiplier} onChange={(e) => setGwForm({ ...gwForm, bonus_multiplier: Number(e.target.value) || 2 })} className="glass-input w-full text-xs p-2" />
              </div>
            </div>
            <textarea disabled={!canEdit} value={gwForm.description} onChange={(e) => setGwForm({ ...gwForm, description: e.target.value })} className="glass-input w-full h-16 text-xs p-2.5" />
            <button
              type="button"
              disabled={!canEdit || !targetChId || !gwForm.prize.trim()}
              onClick={async () => {
                try {
                  await callAction(`/api/guilds/${guildId}/giveaways/items`, {
                    channel_id: targetChId,
                    prize: gwForm.prize,
                    description: gwForm.description,
                    winner_count: gwForm.winner_count,
                    duration_minutes: gwForm.duration_minutes,
                    required_role_id: gwForm.required_role_id || null,
                    min_level: gwForm.min_level,
                    bonus_roles: gwForm.bonus_role_id ? { [gwForm.bonus_role_id]: gwForm.bonus_multiplier } : {},
                    embed_color: settings.embed_color,
                    button_label: settings.button_label,
                    button_emoji: settings.button_emoji,
                  }, "POST");
                  setStatusMsg(`🎉 Launched giveaway for "${gwForm.prize}"!`);
                  loadGiveaways();
                } catch (e: any) {
                  setStatusMsg(`❌ ${e.message}`);
                }
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              🚀 Launch Giveaway
            </button>

            <div className="space-y-2 pt-2">
              {giveaways.map((g) => (
                <div key={g.id} className="p-3 rounded-xl bg-[#14161d] border border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-white">🎉 {g.prize} ({g.status})</div>
                    <div className="text-[11px] text-gray-400">Winners: {g.winner_count} • {g.winners?.length ? `Won by ${g.winners.map((w: string) => `<@${w}>`).join(", ")}` : `Ends ${g.ends_at?.slice(0, 16).replace("T", " ")}`}</div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.status === "active" && (
                      <>
                        <button type="button" onClick={async () => { await callAction(`/api/guilds/${guildId}/giveaways/items/${g.id}/action`, { action: "end" }, "POST"); loadGiveaways(); }} className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold cursor-pointer">End Now</button>
                        <button type="button" onClick={async () => { await callAction(`/api/guilds/${guildId}/giveaways/items/${g.id}/action`, { action: "pause" }, "POST"); loadGiveaways(); }} className="px-2 py-1 rounded bg-white/10 text-gray-200 text-[10px] font-bold cursor-pointer">Pause</button>
                      </>
                    )}
                    {g.status === "paused" && (
                      <button type="button" onClick={async () => { await callAction(`/api/guilds/${guildId}/giveaways/items/${g.id}/action`, { action: "resume" }, "POST"); loadGiveaways(); }} className="px-2 py-1 rounded bg-violet-600 text-white text-[10px] font-bold cursor-pointer">Resume</button>
                    )}
                    {g.status === "ended" && (
                      <button type="button" onClick={async () => { await callAction(`/api/guilds/${guildId}/giveaways/items/${g.id}/action`, { action: "reroll" }, "POST"); loadGiveaways(); }} className="px-2 py-1 rounded bg-amber-600 text-white text-[10px] font-bold cursor-pointer">Reroll</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Giveaway Settings" />
        </div>

        <DiscordPreviewShell
          channelName={chName}
          eventLabel="Active Giveaway"
          embedColor={settings.embed_color}
          embedTitle={`🎉 ${gwForm.prize || "Giveaway Prize"}`}
          embedDescription={`${gwForm.description}\n\n**Winners:** ${gwForm.winner_count}\n**Ends:** in ${gwForm.duration_minutes} minutes\n**Entries:** \`0\``}
          embedFooter={settings.embed_footer}
          buttons={[{ label: settings.button_label || "Enter Giveaway", emoji: settings.button_emoji || "🎉", style: "primary" }]}
        />
      </div>
    </div>
  );
}
