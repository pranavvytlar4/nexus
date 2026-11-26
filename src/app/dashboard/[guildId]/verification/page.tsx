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
  OptionCards,
  SettingCard,
  ToggleRow,
} from "@/components/dashboard/ModuleComponents";

export default function VerificationPage() {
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
  } = useModuleSettings(guildId, `/api/guilds/${guildId}/verification`, {
    enabled: false,
    owner_only_edit: false,
    mode: "button_click",
    verification_channel_id: null as string | null,
    verified_role_id: null as string | null,
    unverified_role_id: null as string | null,
    log_channel_id: null as string | null,
    min_account_age_days: 0,
    max_attempts: 3,
    fail_action: "none",
    dm_on_join: false,
    custom_question: "What is the server passcode?",
    custom_answer: "nexus",
    panel_color: "#10b981",
    panel_title: "✅ Server Verification",
    panel_description: "Click the button below to verify you are human and unlock all channels.",
    panel_thumbnail_url: "",
    panel_image_url: "",
    panel_footer: "Nexus Verification Gate",
    button_label: "Verify Me",
    button_emoji: "✅",
  });

  const [pubMsg, setPubMsg] = useState<string | null>(null);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const chName = textChannels.find((c) => c.id === settings.verification_channel_id)?.name || "verify";

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Server Verification Gate"
        emoji="✅"
        breadcrumb="Verification"
        description="Protect your community with one-click, captcha, or custom-question verification panels."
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
              await saveSettings();
              try {
                await callAction(`/api/guilds/${guildId}/verification/publish`, {}, "POST");
                setPubMsg("✅ Verification panel published to Discord!");
              } catch (e: any) {
                setPubMsg(`❌ ${e.message}`);
              }
            }}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            🚀 Publish Panel
          </button>
        }
      />

      <ChannelWarningBanner warning={channelWarning} label="Verification Channel" />
      {pubMsg && <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">{pubMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="⚙️" title="Channels, Roles & Security Guards">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Verification Channel</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.verification_channel_id || ""}
                  onChange={(v) => setSettings({ ...settings, verification_channel_id: v || null })}
                  options={[{ value: "", label: "(Select channel)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Verified Role (Granted)</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.verified_role_id || ""}
                  onChange={(v) => setSettings({ ...settings, verified_role_id: v || null })}
                  options={[{ value: "", label: "(Select role)" }, ...roles.map((r) => ({ value: r.id, label: `@${r.name}` }))]}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Unverified / Quarantine Role</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.unverified_role_id || ""}
                  onChange={(v) => setSettings({ ...settings, unverified_role_id: v || null })}
                  options={[{ value: "", label: "(None)" }, ...roles.map((r) => ({ value: r.id, label: `@${r.name}` }))]}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Verification Log Channel</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.log_channel_id || ""}
                  onChange={(v) => setSettings({ ...settings, log_channel_id: v || null })}
                  options={[{ value: "", label: "(None)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]}
                />
              </div>
            </div>

            <OptionCards
              disabled={!canEdit}
              label="Verification Challenge Mode"
              value={settings.mode}
              onChange={(v) => setSettings({ ...settings, mode: v })}
              options={[
                { value: "button_click", label: "⚡ One-Click Verify", desc: "Instant role assignment when clicking Verify Me." },
                { value: "math_captcha", label: "🧮 Math Captcha", desc: "Prompt joining users with a randomized math modal." },
                { value: "text_captcha", label: "🔤 Text Code Captcha", desc: "Generate a random 6-character alphanumeric modal." },
                { value: "custom_question", label: "❓ Custom Passcode", desc: "Ask a custom server rules question or passcode." },
              ]}
            />

            {settings.mode === "custom_question" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-black/20 border border-white/5">
                <div>
                  <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Question</label>
                  <input type="text" disabled={!canEdit} value={settings.custom_question} onChange={(e) => setSettings({ ...settings, custom_question: e.target.value })} className="glass-input w-full text-xs p-2.5" />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Expected Answer</label>
                  <input type="text" disabled={!canEdit} value={settings.custom_answer} onChange={(e) => setSettings({ ...settings, custom_answer: e.target.value })} className="glass-input w-full text-xs p-2.5" />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Min Account Age (Days)</label>
                <input type="number" disabled={!canEdit} value={settings.min_account_age_days} onChange={(e) => setSettings({ ...settings, min_account_age_days: Number(e.target.value) || 0 })} className="glass-input w-full text-xs p-2.5" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Max Attempts</label>
                <input type="number" disabled={!canEdit} value={settings.max_attempts} onChange={(e) => setSettings({ ...settings, max_attempts: Number(e.target.value) || 3 })} className="glass-input w-full text-xs p-2.5" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">On Max Fails</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.fail_action}
                  onChange={(v) => setSettings({ ...settings, fail_action: v })}
                  options={[
                    { value: "none", label: "Allow Retry" },
                    { value: "timeout", label: "10m Timeout" },
                    { value: "kick", label: "Kick Member" },
                  ]}
                />
              </div>
            </div>

            <ToggleRow
              disabled={!canEdit}
              label="DM Verification Instructions on Join"
              description="Send a direct message pointing new arrivals to the verification channel."
              checked={settings.dm_on_join}
              onChange={(v) => setSettings({ ...settings, dm_on_join: v })}
            />
          </SettingCard>

          <SettingCard emoji="🎨" title="Panel Embed & Button Design">
            <div className="space-y-3">
              <div>
                <ColorField label="Panel Color" value={settings.panel_color} onChange={(c) => setSettings({ ...settings, panel_color: c })} disabled={!canEdit} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Panel Title</label>
                  <input type="text" disabled={!canEdit} value={settings.panel_title} onChange={(e) => setSettings({ ...settings, panel_title: e.target.value })} className="glass-input w-full text-xs p-2.5" />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Footer</label>
                  <input type="text" disabled={!canEdit} value={settings.panel_footer || ""} onChange={(e) => setSettings({ ...settings, panel_footer: e.target.value })} className="glass-input w-full text-xs p-2.5" />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Panel Description</label>
                <textarea disabled={!canEdit} value={settings.panel_description} onChange={(e) => setSettings({ ...settings, panel_description: e.target.value })} className="glass-input w-full h-24 text-xs p-3" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Button Emoji</label>
                  <input type="text" disabled={!canEdit} value={settings.button_emoji} onChange={(e) => setSettings({ ...settings, button_emoji: e.target.value })} className="glass-input w-full text-xs p-2.5" />
                </div>
                <div className="col-span-1 md:col-span-3">
                  <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Button Label</label>
                  <input type="text" disabled={!canEdit} value={settings.button_label} onChange={(e) => setSettings({ ...settings, button_label: e.target.value })} className="glass-input w-full text-xs p-2.5" />
                </div>
              </div>
            </div>
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Verification Settings" />
        </div>

        <DiscordPreviewShell
          channelName={chName}
          eventLabel="Verification Panel"
          embedColor={settings.panel_color}
          embedTitle={settings.panel_title}
          embedDescription={settings.panel_description}
          embedThumbnailUrl={settings.panel_thumbnail_url || null}
          embedImageUrl={settings.panel_image_url || null}
          embedFooter={settings.panel_footer}
          buttons={[{ label: settings.button_label || "Verify Me", emoji: settings.button_emoji || "✅", style: "success" }]}
        />
      </div>
    </div>
  );
}
