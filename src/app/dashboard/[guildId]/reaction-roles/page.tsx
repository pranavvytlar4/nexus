"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useModuleSettings } from "@/components/dashboard/useModuleSettings";
import { InlineListSkeleton, ModulePageSkeleton } from "@/components/ui/skeleton";
import {
  ColorField,
  CustomSelect,
  DiscordPreviewShell,
  ModuleHeader,
  MultiSelectPills,
  OptionCards,
  SettingCard,
  ToggleRow,
} from "@/components/dashboard/ModuleComponents";

const EMPTY_PANEL = {
  id: 0,
  name: "New Reaction Role Panel",
  enabled: true,
  owner_only_edit: false,
  channel_id: null as string | null,
  interaction_mode: "buttons",
  behavior_mode: "toggle",
  max_roles: 0,
  required_role_id: null as string | null,
  blacklisted_roles: [] as string[],
  dm_on_toggle: false,
  embed_color: "#7c3aed",
  embed_title: "✨ Choose Your Roles",
  embed_description: "Select the buttons or reactions below to assign yourself roles.",
  embed_thumbnail_url: "",
  embed_image_url: "",
  embed_footer: "Nexus Reaction Roles",
  items: [] as any[],
};

export default function ReactionRolesPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, channels, roles, isOwner, callAction } = useModuleSettings(
    guildId,
    `/api/guilds/${guildId}/autorole`,
    { enabled: true }
  );

  const [panels, setPanels] = useState<any[]>([]);
  const [loadingPanels, setLoadingPanels] = useState(true);
  const [form, setForm] = useState<any>({ ...EMPTY_PANEL });
  const [itemEmoji, setItemEmoji] = useState("⭐");
  const [itemLabel, setItemLabel] = useState("");
  const [itemRoleId, setItemRoleId] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadPanels = async () => {
    setLoadingPanels(true);
    try {
      const res = await callAction(`/api/guilds/${guildId}/reaction-roles/panels`, {}, "GET");
      if (res?.panels) setPanels(res.panels);
    } catch {} finally {
      setLoadingPanels(false);
    }
  };

  useEffect(() => {
    if (guildId) loadPanels();
  }, [guildId]);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const chName = textChannels.find((c) => c.id === form.channel_id)?.name || "roles";
  const canEdit = isOwner || !form.owner_only_edit;

  const savePanel = async () => {
    try {
      if (form.id) {
        await callAction(`/api/guilds/${guildId}/reaction-roles/panels/${form.id}`, form, "PUT");
        setStatusMsg(`✅ Panel "${form.name}" updated!`);
      } else {
        const res = await callAction(`/api/guilds/${guildId}/reaction-roles/panels`, form, "POST");
        if (res?.panel) setForm(res.panel);
        setStatusMsg(`✅ Panel "${form.name}" created!`);
      }
      await loadPanels();
    } catch (e: any) {
      setStatusMsg(`❌ ${e.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Reaction Roles Studio"
        emoji="✨"
        breadcrumb="Reaction Roles"
        description="Build reaction, button, or dropdown self-role panels with unique limits, gates, and live publishing."
        enabled={form.enabled}
        onToggleEnabled={(v) => setForm({ ...form, enabled: v })}
        ownerOnlyEdit={form.owner_only_edit}
        onToggleOwnerOnly={(v) => setForm({ ...form, owner_only_edit: v })}
        isOwner={isOwner}
        canEdit={canEdit}
        onSave={savePanel}
        extraActions={
          <button
            type="button"
            disabled={!canEdit || !form.id}
            onClick={async () => {
              try {
                await savePanel();
                await callAction(`/api/guilds/${guildId}/reaction-roles/panels/${form.id}/publish`, {}, "POST");
                setStatusMsg("🚀 Panel published to Discord!");
              } catch (e: any) {
                setStatusMsg(`❌ ${e.message}`);
              }
            }}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold cursor-pointer"
          >
            🚀 Publish Panel
          </button>
        }
      />

      {statusMsg && <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">{statusMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard
            emoji="📋"
            title="Saved Panels"
            action={
              <button type="button" onClick={() => setForm({ ...EMPTY_PANEL })} className="px-3 py-1.5 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer">
                + New Panel
              </button>
            }
          >
            {loadingPanels ? (
              <InlineListSkeleton rows={2} />
            ) : (
            <div className="flex flex-wrap gap-2">
              {panels.map((p) => (
                <div key={p.id} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-2 cursor-pointer ${form.id === p.id ? "bg-violet-600/20 border-violet-500 text-white" : "bg-[#14161d] border-white/5 text-gray-300"}`} onClick={() => setForm(p)}>
                  <span>{p.name} ({p.interaction_mode})</span>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await callAction(`/api/guilds/${guildId}/reaction-roles/panels/${p.id}`, {}, "DELETE");
                        if (form.id === p.id) setForm({ ...EMPTY_PANEL });
                        loadPanels();
                      }}
                      className="text-red-400 font-bold"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              {panels.length === 0 && <span className="text-xs text-gray-500">No panels saved yet. Configure below and click Save Settings.</span>}
            </div>
            )}
          </SettingCard>

          <SettingCard emoji="⚙️" title="Panel Mode & Rules">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Panel Name</label>
                <input type="text" disabled={!canEdit} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="glass-input w-full text-xs p-2.5" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Target Channel</label>
                <CustomSelect disabled={!canEdit} value={form.channel_id || ""} onChange={(v) => setForm({ ...form, channel_id: v || null })} options={[{ value: "", label: "(Select channel)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              </div>
            </div>

            <OptionCards
              disabled={!canEdit}
              label="Interaction Mode"
              value={form.interaction_mode}
              onChange={(v) => setForm({ ...form, interaction_mode: v })}
              options={[
                { value: "buttons", label: "🔘 Interactive Buttons", desc: "Discord button row under the embed." },
                { value: "dropdown", label: "🔽 Select Dropdown", desc: "Clean dropdown menu for up to 25 roles." },
                { value: "reactions", label: "😀 Emoji Reactions", desc: "Classic message reaction role toggles." },
              ]}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Behavior</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={form.behavior_mode}
                  onChange={(v) => setForm({ ...form, behavior_mode: v })}
                  options={[
                    { value: "toggle", label: "Toggle (Add/Remove)" },
                    { value: "unique", label: "Unique (Max 1)" },
                    { value: "add_only", label: "Add Only" },
                    { value: "remove_only", label: "Remove Only" },
                  ]}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Max Roles (0=∞)</label>
                <input type="number" disabled={!canEdit} value={form.max_roles} onChange={(e) => setForm({ ...form, max_roles: Number(e.target.value) || 0 })} className="glass-input w-full text-xs p-2.5" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Required Role</label>
                <CustomSelect disabled={!canEdit} value={form.required_role_id || ""} onChange={(v) => setForm({ ...form, required_role_id: v || null })} options={[{ value: "", label: "(Anyone)" }, ...roles.map((r) => ({ value: r.id, label: `@${r.name}` }))]} />
              </div>
            </div>

            <MultiSelectPills disabled={!canEdit} values={form.blacklisted_roles} onChange={(v) => setForm({ ...form, blacklisted_roles: v })} options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} placeholder="Blacklisted roles..." />
            <ToggleRow disabled={!canEdit} label="DM Member on Role Change" description="Notify member privately when they toggle a role." checked={form.dm_on_toggle} onChange={(v) => setForm({ ...form, dm_on_toggle: v })} />
          </SettingCard>

          <SettingCard emoji="🧩" title="Embed & Role Items">
            <ColorField value={form.embed_color} onChange={(c) => setForm({ ...form, embed_color: c })} disabled={!canEdit} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input type="text" disabled={!canEdit} value={form.embed_title} onChange={(e) => setForm({ ...form, embed_title: e.target.value })} placeholder="Embed Title" className="glass-input text-xs p-2.5" />
              <input type="text" disabled={!canEdit} value={form.embed_footer || ""} onChange={(e) => setForm({ ...form, embed_footer: e.target.value })} placeholder="Embed Footer" className="glass-input text-xs p-2.5" />
            </div>
            <textarea disabled={!canEdit} value={form.embed_description} onChange={(e) => setForm({ ...form, embed_description: e.target.value })} className="glass-input w-full h-20 text-xs p-3" />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-2 pt-2">
              <input type="text" disabled={!canEdit} value={itemEmoji} onChange={(e) => setItemEmoji(e.target.value)} placeholder="Emoji" className="glass-input text-xs p-2" />
              <input type="text" disabled={!canEdit} value={itemLabel} onChange={(e) => setItemLabel(e.target.value)} placeholder="Button / Menu Label" className="glass-input text-xs p-2" />
              <CustomSelect disabled={!canEdit} value={itemRoleId} onChange={setItemRoleId} placeholder="Role..." options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} />
              <button
                type="button"
                disabled={!canEdit || !itemRoleId}
                onClick={() => {
                  const r = roles.find((x) => x.id === itemRoleId);
                  setForm({
                    ...form,
                    items: [...(form.items || []), { emoji: itemEmoji || "✨", label: itemLabel || r?.name || "Role", role_id: itemRoleId, style: "secondary" }],
                  });
                  setItemLabel("");
                }}
                className="px-3 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                + Add Role
              </button>
            </div>
            <div className="space-y-1.5">
              {(form.items || []).map((it: any, i: number) => (
                <div key={i} className="p-2.5 rounded-lg bg-[#14161d] border border-white/5 flex items-center justify-between text-xs">
                  <span>{it.emoji} <strong>{it.label}</strong> → @{roles.find((r) => r.id === it.role_id)?.name || it.role_id}</span>
                  {canEdit && <button type="button" onClick={() => setForm({ ...form, items: form.items.filter((_: any, idx: number) => idx !== i) })} className="text-red-400 font-bold">×</button>}
                </div>
              ))}
            </div>
          </SettingCard>
        </div>

        <DiscordPreviewShell
          channelName={chName}
          eventLabel={form.interaction_mode}
          embedColor={form.embed_color}
          embedTitle={form.embed_title}
          embedDescription={form.embed_description}
          embedFooter={form.embed_footer}
          buttons={form.interaction_mode !== "dropdown" ? (form.items || []).map((it: any) => ({ label: it.label, emoji: it.emoji, style: "secondary" as const })) : []}
          extraContent={
            form.interaction_mode === "dropdown" && (
              <div className="bg-[#1e1f22] border border-white/10 rounded px-3 py-2 text-xs text-gray-400">
                Select a role... ({(form.items || []).length} options) ▾
              </div>
            )
          }
        />
      </div>
    </div>
  );
}
