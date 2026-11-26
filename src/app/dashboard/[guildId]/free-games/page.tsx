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
  PlaceholderGuide,
  SettingCard,
  ToggleRow,
} from "@/components/dashboard/ModuleComponents";

export default function FreeGamesPage() {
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
  } = useModuleSettings(guildId, `/api/guilds/${guildId}/free-games`, {
    enabled: false,
    owner_only_edit: false,
    post_channel_id: null as string | null,
    ping_role_id: null as string | null,
    ping_everyone: false,
    poll_interval_minutes: 30,
    include_epic: true,
    include_steam: true,
    include_gog: true,
    include_dlc: false,
    min_original_price: 0,
    message_type: "embed",
    message_content: "🎮 **Free Game Alert:** {title} is free on {store}!",
    embed_color: "#10b981",
    embed_title: "🎁 FREE: {title}",
    embed_description: "{description}\n\n**Store:** {store}\n**Was:** {original_price} → **FREE**\n**Ends:** {expires}",
    embed_footer: "Nexus Free Games Tracker",
    button_label: "Claim Free Game",
  });

  const [history, setHistory] = useState<any[]>([]);
  const [fetchMsg, setFetchMsg] = useState<string | null>(null);

  const loadHistory = async () => {
    try {
      const h = await callAction(`/api/guilds/${guildId}/free-games/history`, {}, "GET");
      if (Array.isArray(h)) setHistory(h);
    } catch {}
  };

  useEffect(() => {
    if (guildId) loadHistory();
  }, [guildId]);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);
  const chName = textChannels.find((c) => c.id === settings.post_channel_id)?.name || "free-games";

  const subVars = (txt: string) =>
    (txt || "")
      .replace(/{title}/g, "Control Ultimate Edition")
      .replace(/{store}/g, "Epic Games Store")
      .replace(/{original_price}/g, "$39.99")
      .replace(/{expires}/g, "2026-12-03")
      .replace(/{url}/g, "https://store.epicgames.com/en-US/free-games")
      .replace(/{description}/g, "Supernatural action-adventure free to keep forever if claimed before expiration.");

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Free Games Stuff"
        emoji="🕹️"
        breadcrumb="Free Games"
        description="Automatically track Epic Games Store, Steam, and GOG 100%-off freebies and post claim embeds."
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
                const res = await callAction(`/api/guilds/${guildId}/free-games/test`, {}, "POST");
                setFetchMsg(`🎁 Posted ${res?.posted || 0} current free game deal(s) to #${chName}!`);
                loadHistory();
              } catch (e: any) {
                setFetchMsg(`❌ ${e.message}`);
              }
            }}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold cursor-pointer"
          >
            🎁 Fetch & Post Now
          </button>
        }
      />

      <ChannelWarningBanner warning={channelWarning} label="Free Games Channel" />
      {fetchMsg && <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">{fetchMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="⚙️" title="Channel, Storefronts & Filters">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Post Channel</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.post_channel_id || ""}
                  onChange={(v) => setSettings({ ...settings, post_channel_id: v || null })}
                  options={[{ value: "", label: "(Not configured)" }, ...textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))]}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Ping Role</label>
                <CustomSelect
                  disabled={!canEdit}
                  value={settings.ping_role_id || ""}
                  onChange={(v) => setSettings({ ...settings, ping_role_id: v || null })}
                  options={[{ value: "", label: "(No ping)" }, ...roles.map((r) => ({ value: r.id, label: `@${r.name}` }))]}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ToggleRow disabled={!canEdit} label="Epic Games Store" description="Monitor weekly free PC titles on Epic." checked={settings.include_epic} onChange={(v) => setSettings({ ...settings, include_epic: v })} />
              <ToggleRow disabled={!canEdit} label="Steam 100% Off" description="Include limited-time free Steam promos." checked={settings.include_steam} onChange={(v) => setSettings({ ...settings, include_steam: v })} />
              <ToggleRow disabled={!canEdit} label="GOG Giveaways" description="Include DRM-free GOG giveaways." checked={settings.include_gog} onChange={(v) => setSettings({ ...settings, include_gog: v })} />
              <ToggleRow disabled={!canEdit} label="Include DLC & Add-Ons" description="Also post free DLC packs." checked={settings.include_dlc} onChange={(v) => setSettings({ ...settings, include_dlc: v })} />
            </div>

            <ToggleRow disabled={!canEdit} label="Ping @everyone" description="Ping everyone whenever a new free game is detected." checked={settings.ping_everyone} onChange={(v) => setSettings({ ...settings, ping_everyone: v })} />
          </SettingCard>

          <SettingCard emoji="🎨" title="Deal Embed & Button Builder">
            <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Embed Title</label>
                <input type="text" disabled={!canEdit} value={settings.embed_title} onChange={(e) => setSettings({ ...settings, embed_title: e.target.value })} className="glass-input w-full text-xs p-2.5" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Claim Button Label</label>
                <input type="text" disabled={!canEdit} value={settings.button_label} onChange={(e) => setSettings({ ...settings, button_label: e.target.value })} className="glass-input w-full text-xs p-2.5" />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-gray-400 block mb-1">Embed Description</label>
              <textarea disabled={!canEdit} value={settings.embed_description} onChange={(e) => setSettings({ ...settings, embed_description: e.target.value })} className="glass-input w-full h-24 text-xs p-3" />
            </div>
          </SettingCard>

          <PlaceholderGuide
            items={[
              { tag: "{title}", desc: "Game title", example: "Control Ultimate Edition" },
              { tag: "{store}", desc: "Storefront name", example: "Epic Games Store" },
              { tag: "{original_price}", desc: "Original retail price", example: "$39.99" },
              { tag: "{expires}", desc: "Offer expiration date", example: "2026-12-03" },
            ]}
          />

          {history.length > 0 && (
            <SettingCard emoji="📜" title="Recently Posted Freebies">
              <div className="space-y-1.5 max-h-40 overflow-y-auto text-xs">
                {history.map((h) => (
                  <div key={h.id} className="p-2 rounded bg-[#14161d] border border-white/5 flex justify-between">
                    <span className="text-white font-semibold">{h.title}</span>
                    <span className="text-emerald-400">{h.store}</span>
                  </div>
                ))}
              </div>
            </SettingCard>
          )}

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Free Games Settings" />
        </div>

        <DiscordPreviewShell
          channelName={chName}
          eventLabel="Free Game Alert"
          messageContent={settings.ping_everyone ? "@everyone" : settings.ping_role_id ? "@FreeGames" : null}
          embedColor={settings.embed_color}
          embedTitle={subVars(settings.embed_title)}
          embedDescription={subVars(settings.embed_description)}
          embedFooter={settings.embed_footer}
          buttons={[{ label: settings.button_label || "Claim Free Game", emoji: "🔗", style: "secondary" }]}
        />
      </div>
    </div>
  );
}
