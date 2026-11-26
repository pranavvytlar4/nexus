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

export default function InstaNotifyPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const {
    settings,
    setSettings,
    channels,
    roles,
    isOwner,
    canEdit,
    extraMeta,
    saving,
    saveStatus,
    saveErrorText,
    saveSettings,
    callAction,
  } = useModuleSettings(guildId, `/api/guilds/${guildId}/instagram`, {
    enabled: false,
    owner_only_edit: false,
    subscriptions: [] as any[],
    poll_interval_minutes: 10,
    message_type: "embed_and_text",
    message_content: "📸 **{username}** shared a new {media_type}!\n{url}",
    embed_color: "#ec4899",
    embed_title: "New Instagram {media_type} from @{username}",
    embed_description: "{caption}\n\n{url}",
    embed_footer: "Nexus Instagram Notifications",
    embed_image_url: "",
    embed_thumbnail_url: "",
  });

  const [username, setUsername] = useState("");
  const [channelId, setChannelId] = useState("");
  const [pingRoleId, setPingRoleId] = useState("");
  const [testMsg, setTestMsg] = useState<string | null>(null);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const firstSub = settings.subscriptions?.[0];
  const previewUser = (firstSub?.username || "nexus.official").replace(/^@/, "");
  const subVars = (txt: string) =>
    (txt || "")
      .replace(/{username}/g, previewUser)
      .replace(/{media_type}/g, "Reel")
      .replace(/{caption}/g, "Behind the scenes of our latest community update!")
      .replace(/{url}/g, `https://www.instagram.com/${previewUser}/`);

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Instagram Notifications"
        emoji="📸"
        breadcrumb="Insta Notify"
        description="Subscribe to Instagram accounts and push new posts, Reels, and updates to Discord."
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

      {extraMeta.has_ig_credentials === false && (
        <div className="p-4 bg-amber-950/20 border border-amber-500/30 rounded-xl text-amber-200 text-xs">
          ℹ️ <strong>Instagram API Note:</strong> Configure <code>INSTAGRAM_SESSION_ID</code> or <code>RAPIDAPI_KEY</code> in <code>.env</code> for live automated polling. Test posts work immediately.
        </div>
      )}
      {testMsg && <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">{testMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="📸" title="Tracked Instagram Accounts">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input type="text" disabled={!canEdit} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="@username" className="glass-input text-xs p-2.5" />
              <CustomSelect
                disabled={!canEdit}
                value={channelId}
                onChange={setChannelId}
                placeholder="Target Discord channel..."
                options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))}
              />
              <CustomSelect
                disabled={!canEdit}
                value={pingRoleId}
                onChange={setPingRoleId}
                placeholder="(Optional Ping Role)"
                options={[{ value: "", label: "(No ping)" }, ...roles.map((r) => ({ value: r.id, label: `@${r.name}` }))]}
              />
            </div>
            <button
              type="button"
              disabled={!canEdit || !username.trim() || !channelId}
              onClick={() => {
                const sub = {
                  id: String(Date.now()),
                  username: username.trim().replace(/^@/, ""),
                  post_channel_id: channelId,
                  ping_role_id: pingRoleId || null,
                  notify_posts: true,
                  notify_reels: true,
                  notify_stories: false,
                };
                setSettings({ ...settings, subscriptions: [...(settings.subscriptions || []), sub] });
                setUsername("");
              }}
              className="px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              ➕ Add Account
            </button>

            <div className="space-y-2">
              {(settings.subscriptions || []).map((sub: any, idx: number) => (
                <div key={sub.id || idx} className="p-3 rounded-xl bg-[#14161d] border border-white/5 flex items-center justify-between text-xs gap-3">
                  <div>
                    <div className="font-bold text-white">@{sub.username}</div>
                    <div className="text-[11px] text-gray-400">#{textChannels.find((c) => c.id === sub.post_channel_id)?.name || sub.post_channel_id}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await callAction(`/api/guilds/${guildId}/instagram/test`, sub, "POST");
                          setTestMsg(`✅ Sent test post for @${sub.username}`);
                        } catch (e: any) {
                          setTestMsg(`❌ ${e.message}`);
                        }
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 text-[10px] font-bold cursor-pointer"
                    >
                      Test Post
                    </button>
                    {canEdit && (
                      <button type="button" onClick={() => setSettings({ ...settings, subscriptions: settings.subscriptions.filter((_: any, i: number) => i !== idx) })} className="px-2.5 py-1 rounded bg-red-500/15 text-red-300 text-[10px] font-bold cursor-pointer">
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </SettingCard>

          <SettingCard emoji="🎨" title="Message & Embed Builder">
            <OptionCards
              disabled={!canEdit}
              label="Notification Format"
              value={settings.message_type}
              onChange={(v) => setSettings({ ...settings, message_type: v })}
              options={[
                { value: "plain", label: "💬 Plain Text", desc: "Post ping and link." },
                { value: "embed", label: "🖼️ Embed Only", desc: "Clean card without prefix text." },
                { value: "embed_and_text", label: "📝 Embed & Text", desc: "Custom ping text + embed." },
              ]}
            />
            <div>
              <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Text Content</label>
              <textarea disabled={!canEdit} value={settings.message_content} onChange={(e) => setSettings({ ...settings, message_content: e.target.value })} className="glass-input w-full h-20 text-xs p-3" />
            </div>
            <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input type="text" disabled={!canEdit} value={settings.embed_title} onChange={(e) => setSettings({ ...settings, embed_title: e.target.value })} placeholder="Embed Title" className="glass-input text-xs p-2.5" />
              <input type="text" disabled={!canEdit} value={settings.embed_footer} onChange={(e) => setSettings({ ...settings, embed_footer: e.target.value })} placeholder="Embed Footer" className="glass-input text-xs p-2.5" />
            </div>
            <textarea disabled={!canEdit} value={settings.embed_description} onChange={(e) => setSettings({ ...settings, embed_description: e.target.value })} placeholder="Embed Description" className="glass-input w-full h-20 text-xs p-3" />
          </SettingCard>

          <PlaceholderGuide
            items={[
              { tag: "{username}", desc: "Instagram handle", example: "nexus.official" },
              { tag: "{media_type}", desc: "Post, Reel, or Story", example: "Reel" },
              { tag: "{caption}", desc: "Post caption text", example: "New release out now!" },
              { tag: "{url}", desc: "Instagram post URL", example: "https://instagram.com/..." },
            ]}
          />

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Insta Settings" />
        </div>

        <DiscordPreviewShell
          channelName={textChannels.find((c) => c.id === firstSub?.post_channel_id)?.name || "insta-alerts"}
          eventLabel="Instagram Post"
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
