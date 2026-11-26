"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useModuleSettings } from "@/components/dashboard/useModuleSettings";
import { ModulePageSkeleton } from "@/components/ui/skeleton";
import {
  ColorField,
  DiscordPreviewShell,
  ModuleHeader,
  ModuleSaveBar,
  MultiSelectPills,
  SettingCard,
  ToggleRow,
} from "@/components/dashboard/ModuleComponents";

export default function GamesPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { settings, setSettings, channels, roles, isOwner, canEdit, saving, saveStatus, saveErrorText, saveSettings, callAction } =
    useModuleSettings<Record<string, any>>(guildId, `/api/guilds/${guildId}/games`, {
      enabled: true,
      owner_only_edit: false,
      allowed_channels: [] as string[],
      blocked_roles: [] as string[],
      cooldown_seconds: 3,
      economy_enabled: true,
      currency_name: "Credits",
      currency_emoji: "🪙",
      starting_balance: 250,
      daily_reward: 100,
      win_reward: 50,
      xp_reward_enabled: true,
      tictactoe_enabled: true,
      connect4_enabled: true,
      rps_enabled: true,
      trivia_enabled: true,
      hangman_enabled: true,
      wordguess_enabled: true,
      blackjack_enabled: true,
      embed_color: "#7c3aed",
      embed_footer: "Nexus Arcade",
    });

  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  useEffect(() => {
    if (guildId) {
      callAction(`/api/guilds/${guildId}/games/leaderboard`, {}, "GET").then((d) => Array.isArray(d) && setLeaderboard(d)).catch(() => {});
    }
  }, [guildId]);

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const textChannels = channels.filter((c) => c.type === 0 || c.type === 5 || c.type === undefined);

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Games & Arcade System"
        emoji="🎮"
        breadcrumb="Games"
        description="Toggle Discord mini-games, customize currency rewards, and manage allowed game channels."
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SettingCard emoji="🪙" title="Economy, Rewards & Channel Rules">
            <ToggleRow disabled={!canEdit} label="Enable Arcade Economy" description="Award currency coins for wins and `/games daily` claims." checked={settings.economy_enabled} onChange={(v) => setSettings({ ...settings, economy_enabled: v })} />
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Emoji</label>
                <input type="text" disabled={!canEdit} value={settings.currency_emoji} onChange={(e) => setSettings({ ...settings, currency_emoji: e.target.value })} className="glass-input w-full text-xs p-2" />
              </div>
              <div className="col-span-1 md:col-span-2">
                <label className="text-[10px] text-gray-400 block mb-1">Currency Name</label>
                <input type="text" disabled={!canEdit} value={settings.currency_name} onChange={(e) => setSettings({ ...settings, currency_name: e.target.value })} className="glass-input w-full text-xs p-2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Daily Reward</label>
                <input type="number" disabled={!canEdit} value={settings.daily_reward} onChange={(e) => setSettings({ ...settings, daily_reward: Number(e.target.value) || 0 })} className="glass-input w-full text-xs p-2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Win Reward</label>
                <input type="number" disabled={!canEdit} value={settings.win_reward} onChange={(e) => setSettings({ ...settings, win_reward: Number(e.target.value) || 0 })} className="glass-input w-full text-xs p-2" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <MultiSelectPills disabled={!canEdit} values={settings.allowed_channels} onChange={(v) => setSettings({ ...settings, allowed_channels: v })} options={textChannels.map((c) => ({ value: c.id, label: `# ${c.name}` }))} placeholder="Allowed channels (all)..." />
              <MultiSelectPills disabled={!canEdit} values={settings.blocked_roles} onChange={(v) => setSettings({ ...settings, blocked_roles: v })} options={roles.map((r) => ({ value: r.id, label: `@${r.name}` }))} placeholder="Blocked roles..." />
            </div>
          </SettingCard>

          <SettingCard emoji="🕹️" title="Available Mini-Games & Theme">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                ["tictactoe_enabled", "Tic-Tac-Toe", "Solo AI or 2-player button grid"],
                ["connect4_enabled", "Connect 4", "4-in-a-row interactive strategy"],
                ["rps_enabled", "Rock Paper Scissors", "Quick button duel"],
                ["trivia_enabled", "Trivia Quiz", "Multiple-choice trivia rounds"],
                ["hangman_enabled", "Hangman", "Word-guessing challenge"],
                ["wordguess_enabled", "Word Guess", "Daily & unlimited word puzzles"],
                ["blackjack_enabled", "Blackjack", "Classic card hand vs dealer"],
              ].map(([k, lbl, desc]) => (
                <ToggleRow key={k} disabled={!canEdit} label={lbl} description={desc} checked={Boolean(settings[k])} onChange={(v) => setSettings({ ...settings, [k]: v })} />
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <ColorField value={settings.embed_color} onChange={(c) => setSettings({ ...settings, embed_color: c })} disabled={!canEdit} />
              <input type="text" disabled={!canEdit} value={settings.embed_footer} onChange={(e) => setSettings({ ...settings, embed_footer: e.target.value })} placeholder="Arcade Footer" className="glass-input text-xs p-2.5 self-start" />
            </div>
          </SettingCard>

          {leaderboard.length > 0 && (
            <SettingCard emoji="🏆" title="Server Arcade Leaderboard">
              <div className="space-y-1.5 max-h-40 overflow-y-auto text-xs">
                {leaderboard.map((p, idx) => (
                  <div key={p.user_id} className="p-2 rounded bg-[#14161d] border border-white/5 flex justify-between">
                    <span className="text-white">#{idx + 1} &lt;@{p.user_id}&gt;</span>
                    <span className="text-amber-300">{p.balance} {settings.currency_emoji} ({p.wins}W / {p.losses}L)</span>
                  </div>
                ))}
              </div>
            </SettingCard>
          )}

          <ModuleSaveBar onSave={() => saveSettings()} saving={saving} saveStatus={saveStatus} canEdit={canEdit} label="Save Games Settings" />
        </div>

        <DiscordPreviewShell
          channelName="arcade"
          eventLabel="/games trivia"
          embedColor={settings.embed_color}
          embedTitle="🧠 Trivia Challenge"
          embedDescription={`Answer correctly to earn **${settings.win_reward} ${settings.currency_emoji} ${settings.currency_name}**!\n\nWhich protocol does Discord use for real-time Gateway events?`}
          embedFooter={settings.embed_footer}
          buttons={[
            { label: "WebSockets", style: "primary" },
            { label: "FTP", style: "secondary" },
            { label: "SMTP", style: "secondary" },
          ]}
        />
      </div>
    </div>
  );
}
