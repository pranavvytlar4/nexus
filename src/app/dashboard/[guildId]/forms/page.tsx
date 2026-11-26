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
} from "@/components/dashboard/ModuleComponents";

export default function FormsPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, setSettings, channels, roles, isOwner, canEdit, channelWarning, saving, saveStatus, saveErrorText, saveSettings, callAction } =
    useModuleSettings(guildId, `/api/guilds/${guildId}/forms`, {
      enabled: false,
      owner_only_edit: false,
      reviewer_role_ids: [] as string[],
      default_review_channel_id: null as string | null,
      default_forum_channel_id: null as string | null,
      log_channel_id: null as string | null,
      embed_color: "#7c3aed",
      embed_footer: "Nexus Forms & Applications",
    });

  const [templates, setTemplates] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [tplForm, setTplForm] = useState({
    name: "Staff Application",
    description: "Click Apply Now to submit your staff application!",
    submission_mode: "modal",
    target_type: "review_channel",
    target_channel_id: "",
    panel_channel_id: "",
    accept_role_id: "",
    button_label: "Apply Now",
    button_emoji: "📋",
    embed_color: "#7c3aed",
    questions: [
      { label: "Why do you want to join staff?", type: "paragraph", required: true, placeholder: "Tell us about yourself..." },
      { label: "What is your timezone & availability?", type: "short", required: true, placeholder: "UTC+5:30 / 3 hrs daily" },
    ],
  });
  const [qLabel, setQLabel] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [t, s] = await Promise.all([
        callAction(`/api/guilds/${guildId}/forms/templates`, {}, "GET"),
        callAction(`/api/guilds/${guildId}/forms/submissions`, {}, "GET"),
      ]);
      if (Array.isArray(t)) setTemplates(t);
      if (Array.isArray(s)) setSubmissions(s);
    } catch {}
  };

  useEffect(() => {
    if (guildId) loadData();
  }, [guildId]);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const forumChannels = channels.filter((c) => c.type === 15);

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Forms & Forum Applications"
        emoji="📝"
        breadcrumb="Forms & Forums"
        description="Build application forms, publish Apply panels, auto-create Discord Forum threads, and review submissions."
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

      <ChannelWarningBanner warning={channelWarning} label="Forms Channel" />
      {statusMsg && <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">{statusMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="⚙️" title="Reviewer Roles & Default Channels">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Default Review Channel</label>
                <CustomSelect disabled={!canEdit} value={settings.default_review_channel_id || ""} onChange={(v) => setSettings({ ...settings, default_review_channel_id: v || null })} options={[{ value: "", label: "(None)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Default Forum Channel</label>
                <CustomSelect disabled={!canEdit} value={settings.default_forum_channel_id || ""} onChange={(v) => setSettings({ ...settings, default_forum_channel_id: v || null })} options={[{ value: "", label: "(None)" }, ...forumChannels.map((c) => ({ value: c.id, label: `🗂️ ${c.name}` }))]} />
              </div>
            </div>
            <MultiSelectPills disabled={!canEdit} values={settings.reviewer_role_ids} onChange={(v) => setSettings({ ...settings, reviewer_role_ids: v })} options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} placeholder="Reviewer roles..." />
          </SettingCard>

          <SettingCard emoji="📋" title="Create Form / Application Template">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input type="text" disabled={!canEdit} value={tplForm.name} onChange={(e) => setTplForm({ ...tplForm, name: e.target.value })} placeholder="Form Name" className="glass-input text-xs p-2.5" />
              <CustomSelect disabled={!canEdit} value={tplForm.target_type} onChange={(v) => setTplForm({ ...tplForm, target_type: v })} options={[{ value: "review_channel", label: "Post to Text Review Channel" }, { value: "forum_channel", label: "Create Thread in Forum Channel" }]} />
              <CustomSelect disabled={!canEdit} value={tplForm.panel_channel_id} onChange={(v) => setTplForm({ ...tplForm, panel_channel_id: v })} placeholder="Apply Panel Channel..." options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))} />
              <CustomSelect disabled={!canEdit} value={tplForm.accept_role_id} onChange={(v) => setTplForm({ ...tplForm, accept_role_id: v })} placeholder="Role granted on Accept..." options={[{ value: "", label: "(None)" }, ...roles.map((r) => ({ value: r.id, label: `@${r.name}` }))]} />
            </div>
            <textarea disabled={!canEdit} value={tplForm.description} onChange={(e) => setTplForm({ ...tplForm, description: e.target.value })} className="glass-input w-full h-16 text-xs p-2.5" />
            <ColorField value={tplForm.embed_color} onChange={(c) => setTplForm({ ...tplForm, embed_color: c })} disabled={!canEdit} />

            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase text-gray-400 block">Questions (up to 5 per Discord Modal)</label>
              <div className="flex gap-2">
                <input type="text" disabled={!canEdit} value={qLabel} onChange={(e) => setQLabel(e.target.value)} placeholder="Add question label..." className="glass-input flex-1 text-xs p-2" />
                <button
                  type="button"
                  disabled={!canEdit || !qLabel.trim()}
                  onClick={() => {
                    setTplForm({ ...tplForm, questions: [...tplForm.questions, { label: qLabel.trim(), type: "paragraph", required: true, placeholder: "" }] });
                    setQLabel("");
                  }}
                  className="px-3 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  + Question
                </button>
              </div>
              {tplForm.questions.map((q, i) => (
                <div key={i} className="p-2 rounded bg-[#14161d] border border-white/5 flex justify-between text-xs">
                  <span>{i + 1}. {q.label}</span>
                  {canEdit && <button type="button" onClick={() => setTplForm({ ...tplForm, questions: tplForm.questions.filter((_, idx) => idx !== i) })} className="text-red-400 font-bold">×</button>}
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={!canEdit || !tplForm.name.trim()}
              onClick={async () => {
                await callAction(`/api/guilds/${guildId}/forms/templates`, {
                  ...tplForm,
                  target_channel_id: tplForm.target_channel_id || (tplForm.target_type === "forum_channel" ? settings.default_forum_channel_id : settings.default_review_channel_id),
                }, "POST");
                setStatusMsg(`✅ Created form template "${tplForm.name}"`);
                loadData();
              }}
              className="px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer"
            >
              ➕ Save Form Template
            </button>

            <div className="space-y-2 pt-2">
              {templates.map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-[#14161d] border border-white/5 flex items-center justify-between text-xs gap-2">
                  <div>
                    <strong className="text-white">{t.name}</strong> ({t.questions?.length || 0} questions • {t.target_type})
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await callAction(`/api/guilds/${guildId}/forms/templates/${t.id}/publish`, {}, "POST");
                          setStatusMsg(`🚀 Published Apply panel for "${t.name}"!`);
                        } catch (e: any) {
                          setStatusMsg(`❌ ${e.message}`);
                        }
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold cursor-pointer"
                    >
                      Publish Panel
                    </button>
                    {canEdit && (
                      <button type="button" onClick={async () => { await callAction(`/api/guilds/${guildId}/forms/templates/${t.id}`, {}, "DELETE"); loadData(); }} className="px-2.5 py-1 rounded bg-red-500/20 text-red-300 text-[10px] font-bold cursor-pointer">
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </SettingCard>

          {submissions.length > 0 && (
            <SettingCard emoji="📥" title="Recent Applications">
              <div className="space-y-2 max-h-56 overflow-y-auto text-xs">
                {submissions.map((s) => (
                  <div key={s.id} className="p-3 rounded-xl bg-[#14161d] border border-white/5 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-white">Application #{s.id} — &lt;@{s.applicant_id}&gt;</div>
                      <div className="text-[11px] text-gray-400">Status: <strong className="uppercase text-violet-300">{s.status}</strong></div>
                    </div>
                    {s.status === "pending" && (
                      <div className="flex gap-2">
                        <button type="button" onClick={async () => { await callAction(`/api/guilds/${guildId}/forms/submissions/${s.id}/decision`, { decision: "accepted" }, "POST"); loadData(); }} className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold cursor-pointer">Accept</button>
                        <button type="button" onClick={async () => { await callAction(`/api/guilds/${guildId}/forms/submissions/${s.id}/decision`, { decision: "denied" }, "POST"); loadData(); }} className="px-2.5 py-1 rounded bg-red-600 text-white text-[10px] font-bold cursor-pointer">Deny</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </SettingCard>
          )}

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Forms Settings" />
        </div>

        <DiscordPreviewShell
          channelName={textChannels.find((c) => c.id === tplForm.panel_channel_id)?.name || "applications"}
          eventLabel="Application Panel"
          embedColor={tplForm.embed_color}
          embedTitle={`${tplForm.button_emoji} ${tplForm.name}`}
          embedDescription={tplForm.description}
          embedFields={tplForm.questions.map((q, i) => ({ name: `Q${i + 1}`, value: q.label, inline: false }))}
          embedFooter={settings.embed_footer}
          buttons={[{ label: tplForm.button_label || "Apply Now", emoji: tplForm.button_emoji || "📋", style: "primary" }]}
        />
      </div>
    </div>
  );
}
