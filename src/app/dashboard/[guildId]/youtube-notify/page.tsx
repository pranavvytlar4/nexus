"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useModuleSettings } from "@/components/dashboard/useModuleSettings";
import { ModulePageSkeleton } from "@/components/ui/skeleton";
import {
  ColorField,
  CustomSelect,
  DiscordPreviewShell,
  ModuleHeader,
  ModuleSaveBar,
  OptionCards,
  PlaceholderGuide,
  SettingCard,
} from "@/components/dashboard/ModuleComponents";

export default function YouTubeNotifyPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const {
    settings,
    setSettings,
    channels,
    roles,
    isOwner,
    canEdit,
    saving,
    saveStatus,
    saveErrorText,
    saveSettings,
    callAction,
  } = useModuleSettings(guildId, `/api/guilds/${guildId}/youtube`, {
    enabled: false,
    owner_only_edit: false,
    subscriptions: [] as any[],
    poll_interval_minutes: 5,
    message_type: "embed_and_text",
    message_content: "📢 **{channel}** just uploaded a new video!\n{url}",
    embed_color: "#ef4444",
    embed_title: "{title}",
    embed_description: "Watch **{channel}**'s latest upload now!\n\n{url}",
    embed_footer: "Nexus YouTube Notifications",
    embed_image_url: "",
    embed_thumbnail_url: "",
  });

  const [newUrl, setNewUrl] = useState("");
  const [newName, setNewName] = useState("");
  const [newChannelId, setNewChannelId] = useState("");
  const [newPingRole, setNewPingRole] = useState("");
  const [testMsg, setTestMsg] = useState<string | null>(null);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const firstSub = settings.subscriptions?.[0];
  const chName = textChannels.find((c) => c.id === firstSub?.post_channel_id)?.name || "youtube-alerts";

  const subVars = (txt: string) =>
    (txt || "")
      .replace(/{channel}/g, firstSub?.channel_name || "Nexus Creator")
      .replace(/{title}/g, "How to Build a Discord Bot Dashboard in 2026")
      .replace(/{url}/g, "https://youtube.com/watch?v=dQw4w9WgXcQ")
      .replace(/{published}/g, "Just now");

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="YouTube Notifications"
        emoji="▶️"
        breadcrumb="YouTube Notify"
        description="Track YouTube channels and post customizable notifications for uploads, Shorts, and livestreams."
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

      {testMsg && <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">{testMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="📡" title="Add YouTube Subscription">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input type="text" disabled={!canEdit} value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="YouTube Channel URL, @handle, or UC... ID" className="glass-input text-xs p-2.5" />
              <input type="text" disabled={!canEdit} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Display Name (optional)" className="glass-input text-xs p-2.5" />
              <CustomSelect
                disabled={!canEdit}
                value={newChannelId}
                onChange={setNewChannelId}
                placeholder="Select target Discord channel..."
                options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))}
              />
              <CustomSelect
                disabled={!canEdit}
                value={newPingRole}
                onChange={setNewPingRole}
                placeholder="(Optional Ping Role)"
                options={[{ value: "", label: "(No ping)" }, ...roles.map((r) => ({ value: r.id, label: `@${r.name}` }))]}
              />
            </div>
            <button
              type="button"
              disabled={!canEdit || !newUrl.trim() || !newChannelId}
              onClick={() => {
                const sub = {
                  id: String(Date.now()),
                  url: newUrl.trim(),
                  channel_name: newName.trim() || newUrl.trim(),
                  post_channel_id: newChannelId,
                  ping_role_id: newPingRole || null,
                  notify_uploads: true,
                  notify_shorts: true,
                  notify_streams: true,
                };
                setSettings({ ...settings, subscriptions: [...(settings.subscriptions || []), sub] });
                setNewUrl("");
                setNewName("");
              }}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold cursor-pointer"
            >
              ➕ Add Channel Subscription
            </button>

            <div className="space-y-2 pt-2">
              {(settings.subscriptions || []).map((sub: any, idx: number) => (
                <div key={sub.id || idx} className="p-3 rounded-xl bg-[#14161d] border border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-white">{sub.channel_name || sub.url}</div>
                    <div className="text-[11px] text-gray-400">
                      Channel: #{textChannels.find((c) => c.id === sub.post_channel_id)?.name || sub.post_channel_id}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await callAction(`/api/guilds/${guildId}/youtube/test`, sub, "POST");
                          setTestMsg(`✅ Sent test notification for ${sub.channel_name}!`);
                        } catch (e: any) {
                          setTestMsg(`❌ ${e.message}`);
                        }
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 text-[10px] font-bold cursor-pointer"
                    >
                      Test Post
                    </button>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, subscriptions: settings.subscriptions.filter((_: any, i: number) => i !== idx) })}
                        className="px-2.5 py-1 rounded bg-red-500/15 text-red-300 border border-red-500/25 text-[10px] font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </SettingCard>

          <SettingCard emoji="🎨" title="Notification Format & Embed Builder">
            <OptionCards
              disabled={!canEdit}
              label="Message Format"
              value={settings.message_type}
              onChange={(v) => setSettings({ ...settings, message_type: v })}
              options={[
                { value: "plain", label: "💬 Plain Text", desc: "Simple ping + video link." },
                { value: "embed", label: "🖼️ Rich Embed Only", desc: "Styled embed card without prefix text." },
                { value: "embed_and_text", label: "📝 Embed & Text", desc: "Ping/text above a custom embed." },
              ]}
            />

            <div>
              <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Text Content</label>
              <textarea disabled={!canEdit} value={settings.message_content || ""} onChange={(e) => setSettings({ ...settings, message_content: e.target.value })} className="glass-input w-full h-20 text-xs p-3" />
            </div>

            {settings.message_type !== "plain" && (
              <div className="space-y-4 pt-2">
                <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Embed Title</label>
                    <input type="text" disabled={!canEdit} value={settings.embed_title || ""} onChange={(e) => setSettings({ ...settings, embed_title: e.target.value })} className="glass-input w-full text-xs p-2.5" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Embed Footer</label>
                    <input type="text" disabled={!canEdit} value={settings.embed_footer || ""} onChange={(e) => setSettings({ ...settings, embed_footer: e.target.value })} className="glass-input w-full text-xs p-2.5" />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Embed Description</label>
                  <textarea disabled={!canEdit} value={settings.embed_description || ""} onChange={(e) => setSettings({ ...settings, embed_description: e.target.value })} className="glass-input w-full h-20 text-xs p-3" />
                </div>
              </div>
            )}
          </SettingCard>

          <PlaceholderGuide
            items={[
              { tag: "{channel}", desc: "Creator channel name", example: "Nexus Creator" },
              { tag: "{title}", desc: "Video title", example: "New Update Overview" },
              { tag: "{url}", desc: "Direct YouTube watch URL", example: "https://youtube.com/..." },
              { tag: "{published}", desc: "Publish timestamp", example: "Just now" },
            ]}
          />

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save YouTube Settings" />
        </div>

        <DiscordPreviewShell
          channelName={chName}
          eventLabel="YouTube Upload"
          messageContent={settings.message_type !== "embed" ? subVars(settings.message_content) : null}
          embedColor={settings.embed_color}
          embedTitle={settings.message_type !== "plain" ? subVars(settings.embed_title) : null}
          embedDescription={settings.message_type !== "plain" ? subVars(settings.embed_description) : null}
          embedFooter={settings.message_type !== "plain" ? settings.embed_footer : null}
        />
      </div>
    </div>
  );
}
