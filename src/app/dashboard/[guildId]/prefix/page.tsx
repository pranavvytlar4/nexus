"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useModuleSettings } from "@/components/dashboard/useModuleSettings";
import { ModulePageSkeleton } from "@/components/ui/skeleton";
import {
  DiscordPreviewShell,
  ModuleHeader,
  ModuleSaveBar,
  SettingCard,
  ToggleRow,
} from "@/components/dashboard/ModuleComponents";

const QUICK_PREFIXES = ["!", "?", ".", "-", ">>", "~", "$", "&"];

export default function PrefixPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, setSettings, isOwner, canEdit, saving, saveStatus, saveErrorText, saveSettings } =
    useModuleSettings(guildId, `/api/guilds/${guildId}/prefix-settings`, {
      prefix: "!",
      alias_prefixes: [] as string[],
      mention_as_prefix: true,
      case_insensitive_prefix: true,
      delete_prefix_invocation: false,
      disabled_commands: [] as string[],
      command_overrides: {} as Record<string, any>,
      owner_only_edit: false,
    });

  const [aliasInput, setAliasInput] = useState("");
  const [disabledCmdInput, setDisabledCmdInput] = useState("");

  if (!settings) {
    return <ModulePageSkeleton cardCount={2} />;
  }

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Prefix & Command Controls"
        emoji="⌨️"
        breadcrumb="Prefix"
        description="Configure primary & alias prefixes, @mention trigger, auto-delete invocations, and disabled commands."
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
          <SettingCard emoji="⌨️" title="Primary & Alias Prefixes">
            <div className="flex flex-wrap gap-2">
              {QUICK_PREFIXES.map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={!canEdit}
                  onClick={() => setSettings({ ...settings, prefix: p })}
                  className={`px-3 py-1.5 rounded-lg text-sm font-mono font-bold border transition cursor-pointer ${
                    settings.prefix === p ? "bg-violet-600 border-violet-500 text-white" : "bg-white/5 border-white/10 text-gray-300"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Custom Primary Prefix (1–5 chars)</label>
              <input
                type="text"
                disabled={!canEdit}
                maxLength={5}
                value={settings.prefix}
                onChange={(e) => setSettings({ ...settings, prefix: e.target.value })}
                className="glass-input w-48 font-mono text-sm p-2.5"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase text-gray-400 block">Alias Prefixes (up to 5)</label>
              <div className="flex gap-2">
                <input type="text" disabled={!canEdit} maxLength={5} value={aliasInput} onChange={(e) => setAliasInput(e.target.value)} placeholder="e.g. ?" className="glass-input flex-1 text-xs p-2 font-mono" />
                <button
                  type="button"
                  disabled={!canEdit || !aliasInput.trim()}
                  onClick={() => {
                    const a = aliasInput.trim().slice(0, 5);
                    if (a && !settings.alias_prefixes.includes(a)) {
                      setSettings({ ...settings, alias_prefixes: [...settings.alias_prefixes, a] });
                    }
                    setAliasInput("");
                  }}
                  className="px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Add Alias
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(settings.alias_prefixes || []).map((a: string, i: number) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs font-mono flex items-center gap-1.5">
                    {a}
                    {canEdit && <button type="button" onClick={() => setSettings({ ...settings, alias_prefixes: settings.alias_prefixes.filter((_: string, idx: number) => idx !== i) })} className="text-red-400">×</button>}
                  </span>
                ))}
              </div>
            </div>
          </SettingCard>

          <SettingCard emoji="⚙️" title="Behavior & Disabled Commands">
            <div className="space-y-3">
              <ToggleRow disabled={!canEdit} label="Mention as Prefix (@Nexus)" description="Allow members to invoke commands by pinging the bot." checked={settings.mention_as_prefix} onChange={(v) => setSettings({ ...settings, mention_as_prefix: v })} />
              <ToggleRow disabled={!canEdit} label="Case-Insensitive Commands" description="Allow commands regardless of capitalization." checked={settings.case_insensitive_prefix} onChange={(v) => setSettings({ ...settings, case_insensitive_prefix: v })} />
              <ToggleRow disabled={!canEdit} label="Auto-Delete Prefix Invocations" description="Delete the user's command message after a prefix command completes." checked={settings.delete_prefix_invocation} onChange={(v) => setSettings({ ...settings, delete_prefix_invocation: v })} />
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-[11px] font-bold uppercase text-gray-400 block">Disabled Commands</label>
              <div className="flex gap-2">
                <input type="text" disabled={!canEdit} value={disabledCmdInput} onChange={(e) => setDisabledCmdInput(e.target.value)} placeholder="Command name (e.g. ping, imagine)" className="glass-input flex-1 text-xs p-2" />
                <button
                  type="button"
                  disabled={!canEdit || !disabledCmdInput.trim()}
                  onClick={() => {
                    const c = disabledCmdInput.trim().toLowerCase();
                    if (c && !settings.disabled_commands.includes(c)) {
                      setSettings({ ...settings, disabled_commands: [...settings.disabled_commands, c] });
                    }
                    setDisabledCmdInput("");
                  }}
                  className="px-4 py-2 bg-red-600/80 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Disable
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(settings.disabled_commands || []).map((c: string, i: number) => (
                  <span key={i} className="px-2.5 py-1 rounded bg-red-500/10 border border-red-500/20 text-xs text-red-300 font-mono flex items-center gap-1.5">
                    {c}
                    {canEdit && <button type="button" onClick={() => setSettings({ ...settings, disabled_commands: settings.disabled_commands.filter((_: string, idx: number) => idx !== i) })} className="text-gray-300">×</button>}
                  </span>
                ))}
              </div>
            </div>
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Prefix Settings" />
        </div>

        <DiscordPreviewShell
          channelName="bot-commands"
          eventLabel="Command Preview"
          messageContent={`User: \`${settings.prefix}ping\` ${settings.alias_prefixes?.length ? `or \`${settings.alias_prefixes[0]}ping\`` : ""}${settings.mention_as_prefix ? " or `@Nexus ping`" : ""}`}
          embedColor="#7c3aed"
          embedTitle="📡 Latency & DB Diagnostics"
          embedDescription={`Primary Prefix: \`${settings.prefix}\`\nSlash Commands: Always available via \`/\`\nAuto-Delete Invocation: ${settings.delete_prefix_invocation ? "Enabled" : "Disabled"}`}
          embedFooter="Nexus Command Router"
        />
      </div>
    </div>
  );
}
