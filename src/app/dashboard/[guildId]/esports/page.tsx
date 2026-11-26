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

export default function EsportsPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, setSettings, channels, roles, isOwner, canEdit, channelWarning, saving, saveStatus, saveErrorText, saveSettings, callAction } =
    useModuleSettings(guildId, `/api/guilds/${guildId}/esports`, {
      enabled: false,
      owner_only_edit: false,
      organizer_role_ids: [] as string[],
      registration_channel_id: null as string | null,
      schedule_channel_id: null as string | null,
      results_channel_id: null as string | null,
      match_category_id: null as string | null,
      auto_create_team_roles: true,
      auto_create_match_channels: true,
      require_checkin: true,
      checkin_minutes: 15,
      embed_color: "#f59e0b",
      embed_footer: "Nexus eSports Arena",
    });

  const [events, setEvents] = useState<any[]>([]);
  const [evForm, setEvForm] = useState({
    title: "",
    game: "Valorant",
    event_type: "tournament",
    team_size: "5v5",
    bracket_format: "single_elim",
    max_teams: 16,
    prize_pool: "Nitro + Champions Role",
    rules: "Standard fair-play rules. Check in 15 minutes before start.",
    starts_at: "Saturday 8:00 PM",
    panel_channel_id: "",
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadEvents = async () => {
    try {
      const data = await callAction(`/api/guilds/${guildId}/esports/events`, {}, "GET");
      if (Array.isArray(data)) setEvents(data);
    } catch {}
  };

  useEffect(() => {
    if (guildId) loadEvents();
  }, [guildId]);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const categories = channels.filter((c) => c.type === 4);

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="eSports Tournament & Scrim Hub"
        emoji="🏆"
        breadcrumb="eSports"
        description="Run tournaments & scrims with team registration panels, check-ins, auto-roles, and live standings."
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

      <ChannelWarningBanner warning={channelWarning} label="eSports Channel" />
      {statusMsg && <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">{statusMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="⚙️" title="Arena Channels, Organizers & Automation">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Registration Channel</label>
                <CustomSelect disabled={!canEdit} value={settings.registration_channel_id || ""} onChange={(v) => setSettings({ ...settings, registration_channel_id: v || null })} options={[{ value: "", label: "(Select channel)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Schedule Channel</label>
                <CustomSelect disabled={!canEdit} value={settings.schedule_channel_id || ""} onChange={(v) => setSettings({ ...settings, schedule_channel_id: v || null })} options={[{ value: "", label: "(Optional)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Results Channel</label>
                <CustomSelect disabled={!canEdit} value={settings.results_channel_id || ""} onChange={(v) => setSettings({ ...settings, results_channel_id: v || null })} options={[{ value: "", label: "(Optional)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Match Rooms Category</label>
                <CustomSelect disabled={!canEdit} value={settings.match_category_id || ""} onChange={(v) => setSettings({ ...settings, match_category_id: v || null })} options={[{ value: "", label: "(Optional)" }, ...categories.map((c) => ({ value: c.id, label: `📁 ${c.name}` }))]} />
              </div>
            </div>

            <MultiSelectPills disabled={!canEdit} values={settings.organizer_role_ids} onChange={(v) => setSettings({ ...settings, organizer_role_ids: v })} options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} placeholder="Organizer / Staff roles..." />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ToggleRow disabled={!canEdit} label="Auto-Create Team Roles" description="Create a dedicated role when a team registers." checked={settings.auto_create_team_roles} onChange={(v) => setSettings({ ...settings, auto_create_team_roles: v })} />
              <ToggleRow disabled={!canEdit} label="Require Check-In" description={`Teams check in ${settings.checkin_minutes}m before start.`} checked={settings.require_checkin} onChange={(v) => setSettings({ ...settings, require_checkin: v })} />
            </div>
            <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
          </SettingCard>

          <SettingCard emoji="🏆" title="Create Tournament or Scrim">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input type="text" disabled={!canEdit} value={evForm.title} onChange={(e) => setEvForm({ ...evForm, title: e.target.value })} placeholder="Event Title (e.g. Nexus Winter Cup)" className="glass-input text-xs p-2.5" />
              <input type="text" disabled={!canEdit} value={evForm.game} onChange={(e) => setEvForm({ ...evForm, game: e.target.value })} placeholder="Game (Valorant, BGMI, CS2...)" className="glass-input text-xs p-2.5" />
              <CustomSelect disabled={!canEdit} value={evForm.team_size} onChange={(v) => setEvForm({ ...evForm, team_size: v })} options={[{ value: "Solo", label: "Solo" }, { value: "Duo", label: "Duo" }, { value: "Squad", label: "Squad (4v4)" }, { value: "5v5", label: "5v5 Team" }]} />
              <CustomSelect disabled={!canEdit} value={evForm.bracket_format} onChange={(v) => setEvForm({ ...evForm, bracket_format: v })} options={[{ value: "single_elim", label: "Single Elimination" }, { value: "double_elim", label: "Double Elimination" }, { value: "points_table", label: "Scrim Points Table" }]} />
              <input type="number" disabled={!canEdit} value={evForm.max_teams} onChange={(e) => setEvForm({ ...evForm, max_teams: Number(e.target.value) || 16 })} placeholder="Max Slots" className="glass-input text-xs p-2.5" />
              <input type="text" disabled={!canEdit} value={evForm.prize_pool} onChange={(e) => setEvForm({ ...evForm, prize_pool: e.target.value })} placeholder="Prize Pool" className="glass-input text-xs p-2.5" />
              <input type="text" disabled={!canEdit} value={evForm.starts_at} onChange={(e) => setEvForm({ ...evForm, starts_at: e.target.value })} placeholder="Start Time" className="glass-input text-xs p-2.5" />
              <CustomSelect disabled={!canEdit} value={evForm.panel_channel_id} onChange={(v) => setEvForm({ ...evForm, panel_channel_id: v })} placeholder="Override channel..." options={[{ value: "", label: "(Use Registration Channel)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
            </div>
            <textarea disabled={!canEdit} value={evForm.rules} onChange={(e) => setEvForm({ ...evForm, rules: e.target.value })} className="glass-input w-full h-16 text-xs p-2.5" />
            <button
              type="button"
              disabled={!canEdit || !evForm.title.trim()}
              onClick={async () => {
                try {
                  await callAction(`/api/guilds/${guildId}/esports/events`, { ...evForm, panel_channel_id: evForm.panel_channel_id || settings.registration_channel_id }, "POST");
                  setEvForm({ ...evForm, title: "" });
                  setStatusMsg("✅ eSports event created!");
                  loadEvents();
                } catch (e: any) {
                  setStatusMsg(`❌ ${e.message}`);
                }
              }}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              ➕ Create Event
            </button>

            <div className="space-y-3 pt-2">
              {events.map((ev) => (
                <div key={ev.id} className="p-4 rounded-xl bg-[#14161d] border border-white/5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <strong className="text-white text-sm">{ev.title}</strong>
                      <span className="ml-2 text-amber-400">{ev.game} • {ev.team_size} • {ev.registrations_count}/{ev.max_teams} teams</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await callAction(`/api/guilds/${guildId}/esports/events/${ev.id}/publish`, {}, "POST");
                            setStatusMsg(`🚀 Published signup panel for ${ev.title}!`);
                          } catch (e: any) {
                            setStatusMsg(`❌ ${e.message}`);
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold cursor-pointer"
                      >
                        Publish Signup
                      </button>
                      {canEdit && (
                        <button type="button" onClick={async () => { await callAction(`/api/guilds/${guildId}/esports/events/${ev.id}`, {}, "DELETE"); loadEvents(); }} className="px-2.5 py-1 rounded bg-red-500/20 text-red-300 text-[10px] font-bold cursor-pointer">
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                  {ev.registrations?.length > 0 && (
                    <div className="space-y-1 pt-2 border-t border-white/5">
                      {ev.registrations.map((r: any) => (
                        <div key={r.id} className="flex items-center justify-between text-[11px] bg-black/20 p-2 rounded">
                          <span>{r.team_name} {r.checked_in ? "✅" : "⏳"}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-amber-300">{r.points} pts</span>
                            <button
                              type="button"
                              onClick={async () => {
                                await callAction(`/api/guilds/${guildId}/esports/registrations/${r.id}`, { points: (r.points || 0) + 10, wins: (r.wins || 0) + 1 }, "PATCH");
                                loadEvents();
                              }}
                              className="px-2 py-0.5 bg-violet-600/30 text-violet-200 rounded cursor-pointer"
                            >
                              +10 pts
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save eSports Settings" />
        </div>

        <DiscordPreviewShell
          channelName={textChannels.find((c) => c.id === settings.registration_channel_id)?.name || "tournaments"}
          eventLabel="Registration Panel"
          embedColor={settings.embed_color}
          embedTitle={`🏆 ${evForm.title || "Nexus Champions Cup"}`}
          embedDescription={`**Game:** ${evForm.game} (${evForm.team_size})\n**Format:** ${evForm.bracket_format}\n**Max Slots:** ${evForm.max_teams}\n**Prize:** ${evForm.prize_pool}\n\n${evForm.rules}`}
          embedFields={[{ name: "🕒 Starts", value: evForm.starts_at || "TBD", inline: true }]}
          embedFooter={settings.embed_footer}
          buttons={[
            { label: "Register Team", emoji: "🏆", style: "primary" },
            { label: "Check-In", emoji: "✅", style: "success" },
          ]}
        />
      </div>
    </div>
  );
}
