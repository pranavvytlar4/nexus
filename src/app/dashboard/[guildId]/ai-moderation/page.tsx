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

const ACTION_OPTIONS = [
  { value: "delete_warn", label: "Delete + Warn" },
  { value: "delete_timeout", label: "Delete + Timeout" },
  { value: "delete_only", label: "Delete Only" },
  { value: "kick", label: "Kick Member" },
  { value: "ban", label: "Ban Member" },
];

export default function AutomodPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const {
    settings,
    setSettings,
    channels,
    roles,
    isOwner,
    canEdit,
    channelWarning,
    extraMeta,
    saving,
    saveStatus,
    saveErrorText,
    saveSettings,
    callAction,
  } = useModuleSettings(guildId, `/api/ai-moderation/settings/${guildId}`, {
    enabled: false,
    owner_only_edit: false,
    sensitivity_level: "Medium",
    exempt_channels: [] as string[],
    exempt_roles: [] as string[],
    custom_rules: "",
    log_channel_id: null as string | null,
    embed_color: "#7c3aed",
    dm_on_warn: true,
    ai_enabled: true,
    ai_action: "delete_warn",
    anti_spam_enabled: false,
    anti_spam_max_messages: 5,
    anti_spam_interval_sec: 5,
    anti_spam_action: "delete_timeout",
    bad_words_enabled: false,
    bad_words_list: [] as string[],
    bad_words_regex: [] as string[],
    bad_words_action: "delete_warn",
    anti_links_enabled: false,
    anti_links_whitelist: [] as string[],
    anti_links_action: "delete_warn",
    anti_invites_enabled: false,
    anti_invites_action: "delete_warn",
    anti_mentions_enabled: false,
    anti_mentions_limit: 5,
    anti_mentions_action: "delete_timeout",
    anti_caps_enabled: false,
    anti_caps_percent: 75,
    anti_caps_min_length: 10,
    anti_caps_action: "delete_warn",
    anti_emoji_enabled: false,
    anti_emoji_limit: 8,
    anti_emoji_action: "delete_warn",
    anti_attachments_enabled: false,
    blocked_extensions: [".exe", ".bat", ".scr", ".ps1"],
    anti_attachments_action: "delete_warn",
    duplicate_enabled: false,
    duplicate_window_sec: 30,
    duplicate_action: "delete_warn",
    strike_timeout_minutes: 10,
    strike_escalation: { "3": "timeout", "5": "kick", "7": "ban" } as Record<string, string>,
  });

  const [history, setHistory] = useState<any[]>([]);
  const [strikes, setStrikes] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [wordInput, setWordInput] = useState("");
  const [regexInput, setRegexInput] = useState("");
  const [domainInput, setDomainInput] = useState("");
  const [extInput, setExtInput] = useState("");

  const loadLogs = async (q = "") => {
    try {
      const h = await callAction(`/api/ai-moderation/history/${guildId}${q ? `?query=${encodeURIComponent(q)}` : ""}`, {}, "GET");
      const st = await callAction(`/api/ai-moderation/strikes/${guildId}`, {}, "GET");
      if (Array.isArray(h)) setHistory(h);
      if (Array.isArray(st)) setStrikes(st);
    } catch {}
  };

  useEffect(() => {
    if (guildId) loadLogs();
  }, [guildId]);

  if (!settings) {
    return <ModulePageSkeleton cardCount={4} />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const logChName = textChannels.find((c) => c.id === settings.log_channel_id)?.name || "automod-logs";

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Automod & AI Moderation"
        emoji="🛡️"
        breadcrumb="Automod"
        description="Configure real-time chat filters, AI safety rules, exemptions, and strike escalations."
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

      <ChannelWarningBanner warning={channelWarning} label="Automod Log Channel" />
      {extraMeta.ai_key_configured === false && settings.ai_enabled && (
        <div className="p-4 bg-amber-950/20 border border-amber-500/30 rounded-xl text-amber-200 text-xs">
          ⚠️ <strong>AI Key Notice:</strong> Rule-based Automod filters run locally without any key. To enable LLM toxicity scanning, set <code>OPENAI_API_KEY</code> or <code>GEMINI_API_KEY</code> in <code>.env</code>.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="⚙️" title="Routing, Logging & Exemptions">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Automod Log Channel</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.log_channel_id || ""}
                  onChange={(val) => setSettings({ ...settings, log_channel_id: val || null })}
                  options={[{ value: "", label: "(Disabled)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Timeout Duration (min)</label>
                <input
                  type="number"
                  disabled={!canEdit}
                  value={settings.strike_timeout_minutes}
                  onChange={(e) => setSettings({ ...settings, strike_timeout_minutes: Number(e.target.value) || 10 })}
                  className="glass-input w-full text-xs p-2.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Exempt Channels</label>
                <MultiSelectPills
                  disabled={!canEdit}
                  values={settings.exempt_channels}
                  onChange={(v) => setSettings({ ...settings, exempt_channels: v })}
                  options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))}
                  placeholder="Add exempt channel..."
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Exempt Roles</label>
                <MultiSelectPills
                  disabled={!canEdit}
                  values={settings.exempt_roles}
                  onChange={(v) => setSettings({ ...settings, exempt_roles: v })}
                  options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))}
                  placeholder="Add exempt role..."
                />
              </div>
            </div>

            <ToggleRow
              disabled={!canEdit}
              label="DM Member on Warning"
              description="Send a private notice to members explaining why their message was flagged."
              checked={settings.dm_on_warn}
              onChange={(v) => setSettings({ ...settings, dm_on_warn: v })}
            />

            <div className="space-y-2">
              <ColorField label="Alert Embed Color" value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
            </div>
          </SettingCard>

          <SettingCard emoji="🤖" title="AI Moderation & Custom Policy">
            <ToggleRow
              disabled={!canEdit}
              label="Enable AI Content Scanning"
              description="Evaluate context-aware toxicity, harassment, and custom server rules."
              checked={settings.ai_enabled}
              onChange={(v) => setSettings({ ...settings, ai_enabled: v })}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">AI Flag Action</label>
                <CustomSelect disabled={!canEdit} value={settings.ai_action || "delete_warn"} onChange={(v) => setSettings({ ...settings, ai_action: v })} options={ACTION_OPTIONS} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Strike Escalation (Strikes 3 / 5 / 7)</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {["3", "5", "7"].map((k) => (
                    <CustomSelect
                      key={k}
                      disabled={!canEdit}
                      value={(settings.strike_escalation || {})[k] || "timeout"}
                      onChange={(v) => setSettings({ ...settings, strike_escalation: { ...(settings.strike_escalation || {}), [k]: v } })}
                      options={[
                        { value: "warn", label: `${k}→Warn` },
                        { value: "timeout", label: `${k}→Mute` },
                        { value: "kick", label: `${k}→Kick` },
                        { value: "ban", label: `${k}→Ban` },
                      ]}
                    />
                  ))}
                </div>
              </div>
            </div>
            <OptionCards
              disabled={!canEdit}
              label="Sensitivity Level"
              value={settings.sensitivity_level}
              onChange={(v) => setSettings({ ...settings, sensitivity_level: v })}
              options={[
                { value: "Low", label: "🟢 Low", desc: "Passive detection for severe violations only." },
                { value: "Medium", label: "🟡 Medium", desc: "Balanced everyday community moderation." },
                { value: "High", label: "🔴 High", desc: "Strict filtering with minimal tolerance." },
                { value: "Custom", label: "⚙️ Custom", desc: "Follow custom policy prompt below." },
              ]}
            />
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Custom AI Instructions</label>
              <textarea
                disabled={!canEdit}
                value={settings.custom_rules || ""}
                onChange={(e) => setSettings({ ...settings, custom_rules: e.target.value })}
                placeholder="e.g. Allow friendly gaming banter, block external crypto promotions immediately."
                className="glass-input w-full h-24 text-xs p-3"
              />
            </div>
          </SettingCard>

          <SettingCard emoji="🧱" title="Rule Filters & Thresholds">
            <AccordionSection emoji="⚡" title="Anti-Spam & Duplicate Messages" defaultOpen>
              <ToggleRow
                disabled={!canEdit}
                label="Anti-Spam Flood Protection"
                description="Detect rapid message bursts from a single user."
                checked={settings.anti_spam_enabled}
                onChange={(v) => setSettings({ ...settings, anti_spam_enabled: v })}
              />
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Max Messages</label>
                  <input type="number" disabled={!canEdit} value={settings.anti_spam_max_messages} onChange={(e) => setSettings({ ...settings, anti_spam_max_messages: Number(e.target.value) || 5 })} className="glass-input w-full text-xs p-2" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Window (sec)</label>
                  <input type="number" disabled={!canEdit} value={settings.anti_spam_interval_sec} onChange={(e) => setSettings({ ...settings, anti_spam_interval_sec: Number(e.target.value) || 5 })} className="glass-input w-full text-xs p-2" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Action</label>
                  <CustomSelect disabled={!canEdit} value={settings.anti_spam_action} onChange={(v) => setSettings({ ...settings, anti_spam_action: v })} options={ACTION_OPTIONS} />
                </div>
              </div>
              <ToggleRow
                disabled={!canEdit}
                label="Duplicate Message Filter"
                description="Delete repeated identical messages sent within the duplicate window."
                checked={settings.duplicate_enabled}
                onChange={(v) => setSettings({ ...settings, duplicate_enabled: v })}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Duplicate Window (sec)</label>
                  <input type="number" disabled={!canEdit} value={settings.duplicate_window_sec} onChange={(e) => setSettings({ ...settings, duplicate_window_sec: Number(e.target.value) || 30 })} className="glass-input w-full text-xs p-2" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Duplicate Action</label>
                  <CustomSelect disabled={!canEdit} value={settings.duplicate_action} onChange={(v) => setSettings({ ...settings, duplicate_action: v })} options={ACTION_OPTIONS} />
                </div>
              </div>
            </AccordionSection>

            <AccordionSection emoji="🤬" title="Bad Words & Regex Filter">
              <ToggleRow
                disabled={!canEdit}
                label="Enable Word & Regex Filter"
                description="Block specific words, phrases, or regex patterns."
                checked={settings.bad_words_enabled}
                onChange={(v) => setSettings({ ...settings, bad_words_enabled: v })}
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={!canEdit}
                  value={wordInput}
                  onChange={(e) => setWordInput(e.target.value)}
                  placeholder="Add blocked word..."
                  className="glass-input flex-1 text-xs p-2"
                />
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => {
                    if (wordInput.trim()) {
                      setSettings({ ...settings, bad_words_list: [...settings.bad_words_list, wordInput.trim()] });
                      setWordInput("");
                    }
                  }}
                  className="px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {settings.bad_words_list.map((w: string, idx: number) => (
                  <span key={idx} className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs text-gray-200 flex items-center gap-1.5">
                    {w}
                    {canEdit && (
                      <button type="button" onClick={() => setSettings({ ...settings, bad_words_list: settings.bad_words_list.filter((_: string, i: number) => i !== idx) })} className="text-red-400">×</button>
                    )}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={!canEdit}
                  value={regexInput}
                  onChange={(e) => setRegexInput(e.target.value)}
                  placeholder="Add blocked regex pattern (e.g. free\s+nitro)..."
                  className="glass-input flex-1 text-xs p-2 font-mono"
                />
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => {
                    if (regexInput.trim()) {
                      setSettings({ ...settings, bad_words_regex: [...(settings.bad_words_regex || []), regexInput.trim()] });
                      setRegexInput("");
                    }
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  + Regex
                </button>
              </div>
              {(settings.bad_words_regex || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {(settings.bad_words_regex || []).map((rx: string, idx: number) => (
                    <span key={idx} className="px-2.5 py-1 rounded bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-200 font-mono flex items-center gap-1.5">
                      {rx}
                      {canEdit && (
                        <button type="button" onClick={() => setSettings({ ...settings, bad_words_regex: settings.bad_words_regex.filter((_: string, i: number) => i !== idx) })} className="text-red-400">×</button>
                      )}
                    </span>
                  ))}
                </div>
              )}
              <CustomSelect disabled={!canEdit} value={settings.bad_words_action} onChange={(v) => setSettings({ ...settings, bad_words_action: v })} options={ACTION_OPTIONS} />
            </AccordionSection>

            <AccordionSection emoji="🔗" title="Anti-Links & Anti-Invites">
              <ToggleRow
                disabled={!canEdit}
                label="Block Discord Server Invites"
                description="Remove unauthorized discord.gg / invite links."
                checked={settings.anti_invites_enabled}
                onChange={(v) => setSettings({ ...settings, anti_invites_enabled: v })}
              />
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Anti-Invites Action</label>
                <CustomSelect disabled={!canEdit} value={settings.anti_invites_action} onChange={(v) => setSettings({ ...settings, anti_invites_action: v })} options={ACTION_OPTIONS} />
              </div>
              <ToggleRow
                disabled={!canEdit}
                label="Block External Links"
                description="Block URLs except whitelisted domains below."
                checked={settings.anti_links_enabled}
                onChange={(v) => setSettings({ ...settings, anti_links_enabled: v })}
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={!canEdit}
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  placeholder="Whitelist domain (e.g. youtube.com)"
                  className="glass-input flex-1 text-xs p-2"
                />
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => {
                    if (domainInput.trim()) {
                      setSettings({ ...settings, anti_links_whitelist: [...settings.anti_links_whitelist, domainInput.trim()] });
                      setDomainInput("");
                    }
                  }}
                  className="px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Allow
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {settings.anti_links_whitelist.map((d: string, idx: number) => (
                  <span key={idx} className="px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-1.5">
                    {d}
                    {canEdit && (
                      <button type="button" onClick={() => setSettings({ ...settings, anti_links_whitelist: settings.anti_links_whitelist.filter((_: string, i: number) => i !== idx) })} className="text-red-400">×</button>
                    )}
                  </span>
                ))}
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Anti-Links Action</label>
                <CustomSelect disabled={!canEdit} value={settings.anti_links_action} onChange={(v) => setSettings({ ...settings, anti_links_action: v })} options={ACTION_OPTIONS} />
              </div>
            </AccordionSection>

            <AccordionSection emoji="📢" title="Mass Mentions, Caps, Emojis & Attachments">
              <ToggleRow
                disabled={!canEdit}
                label="Mass Mentions Guard"
                description={`Block messages mentioning >= ${settings.anti_mentions_limit} users/roles.`}
                checked={settings.anti_mentions_enabled}
                onChange={(v) => setSettings({ ...settings, anti_mentions_enabled: v })}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Max Mentions Limit</label>
                  <input type="number" disabled={!canEdit} min={2} value={settings.anti_mentions_limit} onChange={(e) => setSettings({ ...settings, anti_mentions_limit: Number(e.target.value) || 5 })} className="glass-input w-full text-xs p-2" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Mass Mentions Action</label>
                  <CustomSelect disabled={!canEdit} value={settings.anti_mentions_action} onChange={(v) => setSettings({ ...settings, anti_mentions_action: v })} options={ACTION_OPTIONS} />
                </div>
              </div>
              <ToggleRow
                disabled={!canEdit}
                label="Excessive Caps Filter"
                description={`Block messages with >= ${settings.anti_caps_percent}% uppercase characters.`}
                checked={settings.anti_caps_enabled}
                onChange={(v) => setSettings({ ...settings, anti_caps_enabled: v })}
              />
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Caps % Threshold</label>
                  <input type="number" disabled={!canEdit} min={30} max={100} value={settings.anti_caps_percent} onChange={(e) => setSettings({ ...settings, anti_caps_percent: Number(e.target.value) || 75 })} className="glass-input w-full text-xs p-2" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Min Characters</label>
                  <input type="number" disabled={!canEdit} min={4} value={settings.anti_caps_min_length} onChange={(e) => setSettings({ ...settings, anti_caps_min_length: Number(e.target.value) || 10 })} className="glass-input w-full text-xs p-2" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Caps Action</label>
                  <CustomSelect disabled={!canEdit} value={settings.anti_caps_action} onChange={(v) => setSettings({ ...settings, anti_caps_action: v })} options={ACTION_OPTIONS} />
                </div>
              </div>
              <ToggleRow
                disabled={!canEdit}
                label="Emoji Spam Filter"
                description={`Block messages exceeding ${settings.anti_emoji_limit} emojis.`}
                checked={settings.anti_emoji_enabled}
                onChange={(v) => setSettings({ ...settings, anti_emoji_enabled: v })}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Max Emojis</label>
                  <input type="number" disabled={!canEdit} min={3} value={settings.anti_emoji_limit} onChange={(e) => setSettings({ ...settings, anti_emoji_limit: Number(e.target.value) || 8 })} className="glass-input w-full text-xs p-2" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Emoji Action</label>
                  <CustomSelect disabled={!canEdit} value={settings.anti_emoji_action} onChange={(v) => setSettings({ ...settings, anti_emoji_action: v })} options={ACTION_OPTIONS} />
                </div>
              </div>
              <ToggleRow
                disabled={!canEdit}
                label="Blocked File Extensions"
                description={`Block uploads ending with ${(settings.blocked_extensions || []).join(", ")}.`}
                checked={settings.anti_attachments_enabled}
                onChange={(v) => setSettings({ ...settings, anti_attachments_enabled: v })}
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={!canEdit}
                  value={extInput}
                  onChange={(e) => setExtInput(e.target.value)}
                  placeholder="Add blocked ext (e.g. .apk)"
                  className="glass-input flex-1 text-xs p-2"
                />
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => {
                    if (extInput.trim()) {
                      const ext = extInput.trim().startsWith(".") ? extInput.trim().toLowerCase() : `.${extInput.trim().toLowerCase()}`;
                      setSettings({ ...settings, blocked_extensions: [...(settings.blocked_extensions || []), ext] });
                      setExtInput("");
                    }
                  }}
                  className="px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Block Ext
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(settings.blocked_extensions || []).map((ext: string, idx: number) => (
                  <span key={idx} className="px-2.5 py-1 rounded bg-red-500/10 border border-red-500/20 text-xs text-red-200 flex items-center gap-1.5">
                    {ext}
                    {canEdit && (
                      <button type="button" onClick={() => setSettings({ ...settings, blocked_extensions: settings.blocked_extensions.filter((_: string, i: number) => i !== idx) })} className="text-red-400">×</button>
                    )}
                  </span>
                ))}
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Attachment Action</label>
                <CustomSelect disabled={!canEdit} value={settings.anti_attachments_action} onChange={(v) => setSettings({ ...settings, anti_attachments_action: v })} options={ACTION_OPTIONS} />
              </div>
            </AccordionSection>
          </SettingCard>

          <SettingCard
            emoji="📜"
            title="Moderation Logs & Active Strikes"
            action={
              <input
                type="text"
                placeholder="Search logs..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  loadLogs(e.target.value);
                }}
                className="glass-input text-xs px-3 py-1.5 w-44"
              />
            }
          >
            {history.length === 0 ? (
              <p className="text-xs text-gray-500">No moderation incidents recorded yet.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {history.slice(0, 12).map((act) => (
                  <div key={act.id} className="p-3 rounded-xl bg-[#14161d] border border-white/5 flex items-center justify-between text-xs gap-3">
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{act.user_tag} • <span className="text-violet-400">{act.classification_category}</span></div>
                      <div className="text-[11px] text-gray-400 truncate">{act.reason} — "{act.message_content}"</div>
                    </div>
                    {act.undone ? (
                      <span className="text-[10px] text-gray-500 shrink-0">Overridden</span>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          await callAction(`/api/ai-moderation/override/${guildId}/${act.id}`, {}, "POST");
                          loadLogs(search);
                        }}
                        className="px-2.5 py-1 rounded bg-red-500/15 text-red-300 border border-red-500/25 text-[10px] font-bold shrink-0 cursor-pointer"
                      >
                        Override
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {strikes.length > 0 && (
              <div className="pt-2 border-t border-white/5 space-y-2">
                <div className="text-[11px] font-bold uppercase text-gray-400">Top Member Strikes</div>
                <div className="flex flex-wrap gap-2">
                  {strikes.slice(0, 8).map((s) => (
                    <div key={s.id} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs flex items-center gap-2">
                      <span>&lt;@{s.user_id}&gt;: <strong className="text-amber-300">{s.strikes}</strong></span>
                      <button
                        type="button"
                        onClick={async () => {
                          await callAction(`/api/ai-moderation/strikes/${guildId}/${s.user_id}`, {}, "DELETE");
                          loadLogs(search);
                        }}
                        className="text-red-400 text-[10px] hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </SettingCard>

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Automod Settings" />
        </div>

        <DiscordPreviewShell
          channelName={logChName}
          eventLabel="Automod Alert"
          embedColor={settings.embed_color}
          embedTitle="🛡️ Automod Triggered — Anti-Invites"
          embedDescription="**Member:** @ExampleUser (`123456789`)\n**Channel:** #general\n**Action:** `delete_warn` (Strike #1)\n**Reason:** Posted unauthorized Discord invite link"
          embedFields={[
            { name: "Sensitivity", value: settings.sensitivity_level, inline: true },
            { name: "Timeout Setting", value: `${settings.strike_timeout_minutes}m`, inline: true },
          ]}
          embedFooter="Nexus Automod • Real-Time Guard"
        />
      </div>
    </div>
  );
}
