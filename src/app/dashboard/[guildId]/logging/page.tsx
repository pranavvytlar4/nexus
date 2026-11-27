"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { LoggingPageSkeleton } from "@/components/ui/skeleton";
import { fetchJsonWithCache, getApiBase, readSessionCache, writeSessionCache } from "@/lib/api";

interface LogChannelConfig {
  log_type: string;
  channel_id: string | null;
  enabled: boolean;
}

interface LoggingSettings {
  enabled: boolean;
  staff_role_id: string | null;
}

interface Channel {
  id: string;
  name: string;
  type?: number;
}

interface Role {
  id: string;
  name: string;
}

interface LogEntry {
  id: number;
  log_type: string;
  channel_id: string | null;
  message_id: string | null;
  event_summary: string;
  triggered_by_user_id: string | null;
  timestamp: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  size?: "sm" | "md";
  className?: string;
}

function CustomSelect({ value, onChange, options, placeholder = "Select option...", size = "md", className = "w-full max-w-xs" }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const selectedOption = options.find(o => o.value === value);

  useEffect(() => {
    if (!isOpen) return;
    const handleClose = () => setIsOpen(false);
    window.addEventListener("click", handleClose);
    return () => window.removeEventListener("click", handleClose);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
    }
  }, [isOpen]);

  const filteredOptions = options.filter(opt =>
    opt.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const showSearch = options.length >= 6;
  const isSmall = size === "sm";

  return (
    <div className={`relative text-left ${className}`} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`glass-input w-full flex items-center justify-between cursor-pointer focus:border-[#7c3aed]/50 hover:bg-white/5 transition text-left text-white bg-transparent ${
          isSmall 
            ? "text-[10px] py-1 px-2.5 rounded-md border border-white/5" 
            : "text-xs p-2.5 rounded-lg border border-white/10"
        }`}
      >
        <span className="truncate text-gray-200 select-none">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className="text-gray-400 text-[8px] ml-2 shrink-0 transition-transform duration-200 select-none" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          ▼
        </span>
      </button>

      {isOpen && (
        <div className={`absolute z-40 mt-1.5 w-full max-h-60 overflow-y-auto glass-panel bg-[#0f0f18]/95 backdrop-blur-md border border-white/10 rounded-xl p-1 shadow-2xl no-scrollbar flex flex-col ${isSmall ? "min-w-[150px] right-0" : ""}`}>
          {showSearch && (
            <div className="p-1 border-b border-white/5 sticky top-0 bg-[#0f0f18]/95 backdrop-blur-md z-10">
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full bg-white/5 border border-white/5 rounded-lg focus:outline-none focus:border-[#7c3aed]/50 placeholder-gray-500 text-white ${
                  isSmall ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"
                }`}
              />
            </div>
          )}
          <div className="overflow-y-auto max-h-48 py-1">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left rounded-lg transition-all cursor-pointer truncate flex items-center justify-between ${
                      isSmall ? "px-2.5 py-1.5 text-[10px]" : "px-3 py-2 text-xs"
                    } ${
                      isSelected
                        ? "bg-[#7c3aed]/20 text-[#7c3aed] font-semibold border-l-2 border-[#7c3aed]"
                        : "text-gray-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="select-none">{opt.label}</span>
                    {isSelected && <span className="text-[#7c3aed] text-[10px] select-none">✓</span>}
                  </button>
                );
              })
            ) : (
              <div className="px-3 py-2 text-xs text-gray-500 italic select-none">No matches found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const LOG_TYPE_LABELS = {
  mod_log: "📌 Moderation Log",
  automod_log: "🔨 Auto-Mod Log",
  message_delete: "🗑️ Message Deletion Log",
  message_edit: "✏️ Message Editing Log",
  bulk_delete: "📦 Bulk Delete Log",
  member_update: "👤 Member Log",
  member_join: "✅ User Join Log",
  member_leave: "❌ User Leave Log",
  member_ban: "🚫 Member Ban Log",
  member_unban: "✅ Member Unban Log",
  member_timeout: "⏱️ Member Timeout Log",
  role_create: "🎭 Role Create Log",
  role_delete: "🗑️ Role Delete Log",
  role_update: "✏️ Role Update Log",
  role_assign: "👤 Role Assign Log",
  role_remove: "👤 Role Remove Log",
  channel_create: "➕ Channel Create Log",
  channel_delete: "🗑️ Channel Delete Log",
  channel_update: "✏️ Channel Update Log",
  voice_activity: "🎙️ Voice Activity Log",
  voice_mute: "🔇 Voice Mute/Deafen Log",
  server_activity: "🌐 Server Activity Log",
  emoji_log: "😀 Emoji Log",
  invite_log: "📌 Invite Log",
  webhook_log: "🔗 Webhook Log",
  thread_create: "🧵 Thread Create Log",
  thread_delete: "🧵 Thread Delete Log",
  thread_update: "🧵 Thread Update Log",
};

const CATEGORIES = {
  "Moderation Logs": [
    { type: "mod_log", emoji: "📌", title: "Moderation Log", desc: "Logs bans, kicks, mutes, warns, timeouts, unbans, unmutes" },
    { type: "automod_log", emoji: "🔨", title: "Auto-Mod Log", desc: "Automated actions: spam, word filters, raid triggers" },
    { type: "member_ban", emoji: "🚫", title: "Member Ban Log", desc: "Logs member bans (who banned and reason)" },
    { type: "member_unban", emoji: "✅", title: "Member Unban Log", desc: "Logs member unbans" },
    { type: "member_timeout", emoji: "⏱️", title: "Member Timeout Log", desc: "Logs timeouts, durations, and reasons" }
  ],
  "Message Logs": [
    { type: "message_delete", emoji: "🗑️", title: "Message Deletion Log", desc: "Logs deleted messages content, author, channel" },
    { type: "message_edit", emoji: "✏️", title: "Message Editing Log", desc: "Logs before/after content of edited messages" },
    { type: "bulk_delete", emoji: "📦", title: "Bulk Delete Log", desc: "Logs bulk deletions, count, and target channel" }
  ],
  "Member Logs": [
    { type: "member_update", emoji: "👤", title: "Member Log", desc: "Logs nicknames, avatars, and username changes" },
    { type: "member_join", emoji: "✅", title: "User Join Log", desc: "Logs account age, invite link, join timestamp" },
    { type: "member_leave", emoji: "❌", title: "User Leave Log", desc: "Logs exit roles and time spent in server" },
    { type: "role_assign", emoji: "👤", title: "Role Assign Log", desc: "Logs assigned roles, member, and issuer" },
    { type: "role_remove", emoji: "👤", title: "Role Remove Log", desc: "Logs removed roles, member, and issuer" }
  ],
  "Role Logs": [
    { type: "role_create", emoji: "🎭", title: "Role Create Log", desc: "Logs created roles, colors, and permissions granted" },
    { type: "role_delete", emoji: "🗑️", title: "Role Delete Log", desc: "Logs deleted roles and what they had" },
    { type: "role_update", emoji: "✏️", title: "Role Update Log", desc: "Logs name, color, and permission modifications" }
  ],
  "Channel Logs": [
    { type: "channel_create", emoji: "➕", title: "Channel Create Log", desc: "Logs channel creations, types, and categories" },
    { type: "channel_delete", emoji: "🗑️", title: "Channel Delete Log", desc: "Logs channel deletion events" },
    { type: "channel_update", emoji: "✏️", title: "Channel Update Log", desc: "Logs name changes, topic updates, permissions override edits" }
  ],
  "Voice Logs": [
    { type: "voice_activity", emoji: "🎙️", title: "Voice Activity Log", desc: "Logs voice state join, leave, move between channels" },
    { type: "voice_mute", emoji: "🔇", title: "Voice Mute/Deafen Log", desc: "Logs server-wide mute and deafen status updates" }
  ],
  "Server Logs": [
    { type: "server_activity", emoji: "🌐", title: "Server Activity Log", desc: "Logs server updates: name, verification, icons, boosts" },
    { type: "emoji_log", emoji: "😀", title: "Emoji Log", desc: "Logs custom server emojis creations, deletions, renames" },
    { type: "invite_log", emoji: "📌", title: "Invite Log", desc: "Logs invite links creations, deletions, and usages" },
    { type: "webhook_log", emoji: "🔗", title: "Webhook Log", desc: "Logs webhook creations, deletions, and updates" }
  ],
  "Thread Logs": [
    { type: "thread_create", emoji: "🧵", title: "Thread Create Log", desc: "Logs public or private threads created under channels" },
    { type: "thread_delete", emoji: "🧵", title: "Thread Delete Log", desc: "Logs thread deletions" },
    { type: "thread_update", emoji: "🧵", title: "Thread Update Log", desc: "Logs thread name changes and archive updates" }
  ]
};

export default function LoggingDashboard() {
  const params = useParams();
  const guildId = Array.isArray(params?.guildId) ? params.guildId[0] : (params?.guildId as string);

  // States
  const [settings, setSettings] = useState<LoggingSettings>({ enabled: false, staff_role_id: null });
  const [channelsConfig, setChannelsConfig] = useState<LogChannelConfig[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  
  // Collapse
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    "Moderation Logs": true,
    "Message Logs": true,
    "Member Logs": false,
    "Role Logs": false,
    "Channel Logs": false,
    "Voice Logs": false,
    "Server Logs": false,
    "Thread Logs": false,
  });

  // Action status
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Log entries
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [logFilter, setLogFilter] = useState("");
  const [logSearch, setLogSearch] = useState("");

  const apiBase = getApiBase();

  const authHeaders = (): Record<string, string> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    if (guildId) {
      const cached = readSessionCache<any>(`nexus_log_settings:${guildId}`, 180000);
      const cachedCh = readSessionCache<Channel[]>(`nexus_ch:${guildId}`, 300000);
      const cachedRoles = readSessionCache<Role[]>(`nexus_roles:${guildId}`, 300000);
      if (Array.isArray(cachedCh)) setChannels(cachedCh.filter((c) => c.type === 0 || c.type === 4));
      if (Array.isArray(cachedRoles)) setRoles(cachedRoles);
      if (cached) {
        setSettings(cached.settings);
        setChannelsConfig(cached.channels);
        setInitialLoading(false);
      } else {
        setInitialLoading(true);
      }

      loadLoggingSettings().finally(() => setInitialLoading(false));
      loadChannels();
      loadRoles();
      loadLogEntries();
    }
  }, [guildId]);

  // Toast helper
  const showToast = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  async function loadLoggingSettings() {
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/logging-settings`, {
        headers: authHeaders() as HeadersInit,
      });
      if (!res.ok) throw new Error("Failed to load logging settings");
      const data = await res.json();
      writeSessionCache(`nexus_log_settings:${guildId}`, data);
      setSettings(data.settings);
      setChannelsConfig(data.channels);
    } catch (err) {
      console.error(err);
      showToast("error", "Failed to retrieve configuration.");
    }
  }

  async function loadChannels() {
    try {
      const data = await fetchJsonWithCache<Channel[]>(
        `nexus_ch:${guildId}`,
        `${apiBase}/api/guilds/${guildId}/channels`,
        authHeaders(),
        300000
      );
      setChannels((data || []).filter((c: Channel) => c.type === 0 || c.type === 4));
    } catch (err) {
      console.error(err);
    }
  }

  async function loadRoles() {
    try {
      const data = await fetchJsonWithCache<Role[]>(
        `nexus_roles:${guildId}`,
        `${apiBase}/api/guilds/${guildId}/roles`,
        authHeaders(),
        300000
      );
      setRoles(data || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function loadLogEntries() {
    try {
      const params = new URLSearchParams();
      if (logFilter) params.append("log_type", logFilter);
      if (logSearch) params.append("search", logSearch);
      
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/logging/entries?${params.toString()}`, {
        headers: authHeaders() as HeadersInit,
      });
      if (res.ok) {
        const data = await res.json();
        setLogEntries(data);
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Trigger loading when filters update
  useEffect(() => {
    if (guildId) {
      loadLogEntries();
    }
  }, [logFilter, logSearch]);

  const handleToggleModule = async () => {
    const updatedState = !settings.enabled;
    setSettings(prev => ({ ...prev, enabled: updatedState }));
    
    // Save to server
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/logging-settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(authHeaders() as Record<string, string>),
        } as HeadersInit,
        body: JSON.stringify({
          enabled: updatedState,
          staff_role_id: settings.staff_role_id,
          channels: channelsConfig
        }),
      });
      if (!res.ok) throw new Error("Failed to save module status");
      showToast("success", `Logging module ${updatedState ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      console.error(err);
      setSettings(prev => ({ ...prev, enabled: !updatedState }));
      showToast("error", "Failed to update module state.");
    }
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/logging-settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(authHeaders() as Record<string, string>),
        } as HeadersInit,
        body: JSON.stringify({
          enabled: settings.enabled,
          staff_role_id: settings.staff_role_id,
          channels: channelsConfig
        }),
      });
      if (!res.ok) throw new Error("Save configurations failed");
      showToast("success", "Configurations successfully saved!");
      loadLoggingSettings();
    } catch (err) {
      console.error(err);
      showToast("error", "Error saving configurations.");
    } finally {
      setSaving(false);
    }
  };

  // Channel Mapping helper updates
  const handleUpdateChannel = (type: string, val: string | null) => {
    setChannelsConfig(prev =>
      prev.map(c => (c.log_type === type ? { ...c, channel_id: val } : c))
    );
  };

  const handleToggleEvent = (type: string) => {
    setChannelsConfig(prev =>
      prev.map(c => (c.log_type === type ? { ...c, enabled: !c.enabled } : c))
    );
  };

  const handleApplyCategoryChannel = (categoryName: string, channelId: string) => {
    const listTypes = CATEGORIES[categoryName as keyof typeof CATEGORIES].map(e => e.type);
    setChannelsConfig(prev =>
      prev.map(c => (listTypes.includes(c.log_type) ? { ...c, channel_id: channelId } : c))
    );
    showToast("success", `Applied channel to all rows in ${categoryName}.`);
  };

  // Bot API Triggers
  const handleBotAction = async (action: string) => {
    setActionLoading(action);
    try {
      let endpoint = "";
      if (action === "generate") endpoint = "auto-generate";
      else if (action === "remove") endpoint = "remove-channels";
      else if (action === "test") endpoint = "test-logs";
      else if (action === "undo") endpoint = "undo";

      const res = await fetch(`${apiBase}/api/guilds/${guildId}/logging/${endpoint}`, {
        method: "POST",
        headers: authHeaders() as HeadersInit
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Action failed");
      }
      
      const resData = await res.json();
      if (action === "generate") {
        showToast("success", "Channels generated and mapped! Undo available for 10 minutes.");
      } else if (action === "remove") {
        showToast("success", "Auto-generated channels deleted successfully.");
      } else if (action === "test") {
        showToast("success", "Test entries sent to all active log channels.");
      } else if (action === "undo") {
        showToast("success", "Generation rolled back and channels deleted.");
      }
      
      // Reload configurations
      loadLoggingSettings();
    } catch (err: any) {
      console.error(err);
      showToast("error", err.message || "Failed to execute bot command.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleExportLogs = (format: "csv" | "json") => {
    if (logEntries.length === 0) {
      showToast("error", "No entries to export.");
      return;
    }

    let dataStr = "";
    let mimeType = "";
    let fileName = "";

    if (format === "csv") {
      const headers = "ID,Event Type,Summary,Channel ID,Message ID,User,Timestamp\n";
      const rows = logEntries.map(e => 
        `"${e.id}","${e.log_type}","${e.event_summary.replace(/"/g, '""')}","${e.channel_id || ''}","${e.message_id || ''}","${e.triggered_by_user_id || ''}","${e.timestamp}"`
      ).join("\n");
      dataStr = headers + rows;
      mimeType = "text/csv;charset=utf-8;";
      fileName = `logging_export_${guildId}.csv`;
    } else {
      dataStr = JSON.stringify(logEntries, null, 2);
      mimeType = "application/json;charset=utf-8;";
      fileName = `logging_export_${guildId}.json`;
    }

    const blob = new Blob([dataStr], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("success", `Logs exported to ${format.toUpperCase()}`);
  };

  // Selector choices mapping
  const channelOptions = [
    { value: "unconfigured", label: "❌ Unassigned / Not Set" },
    ...channels.map(c => ({ value: c.id, label: `${c.type === 4 ? '📁' : '#'} ${c.name}` }))
  ];

  const roleOptions = [
    { value: "unconfigured", label: "❌ None Configured" },
    ...roles.map(r => ({ value: r.id, label: `@${r.name}` }))
  ];

  if (initialLoading) {
    return <LoggingPageSkeleton />;
  }

  return (
    <div className="space-y-8 font-sans pb-16">
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-3 border animate-in slide-in-from-top duration-300 ${
          toast.type === "success" 
            ? "bg-green-500/10 border-green-500/20 text-green-400" 
            : "bg-red-500/10 border-red-500/20 text-red-400"
        }`}>
          <span className="text-sm font-semibold">{toast.msg}</span>
        </div>
      )}

      {/* Header Info Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 glass-panel rounded-2xl border border-white/5 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            <span>Modules</span>
            <span>/</span>
            <span className="text-white font-medium">Logs</span>
          </div>
          <h1 className="text-2xl font-bold font-outfit text-white mt-1">📋 Server Logs</h1>
          <p className="text-xs text-gray-400 mt-0.5">Audit actions and monitor updates across channels in real-time.</p>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-xs text-gray-400">Module State</span>
          <button
            onClick={handleToggleModule}
            className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${
              settings.enabled ? "bg-[#7c3aed]" : "bg-white/10"
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
              settings.enabled ? "translate-x-6" : "translate-x-0"
            }`} />
          </button>
        </div>
      </div>

      {/* SECTION 1: Quick Actions & Configuration Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 p-6 glass-panel rounded-2xl border border-white/5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-white font-outfit mb-1">⚡ Quick Module Commands</h2>
            <p className="text-xs text-gray-400 mb-6">Manage logging infrastructure instantly directly from the dashboard.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleBotAction("generate")}
              disabled={actionLoading !== null}
              className="px-4 py-2 bg-[#7c3aed] hover:bg-[#6d28d9] disabled:bg-gray-700 text-white rounded-lg text-xs font-semibold transition cursor-pointer flex items-center space-x-1.5"
            >
              <span>⚙️</span>
              <span>{actionLoading === "generate" ? "Generating..." : "Auto-Generate Channels"}</span>
            </button>
            
            <button
              onClick={() => handleBotAction("remove")}
              disabled={actionLoading !== null}
              className="px-4 py-2 bg-red-600/20 border border-red-500/30 hover:bg-red-600/35 text-red-300 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center space-x-1.5"
            >
              <span>🗑️</span>
              <span>{actionLoading === "remove" ? "Removing..." : "Remove Log Channels"}</span>
            </button>

            <button
              onClick={() => handleBotAction("test")}
              disabled={actionLoading !== null}
              className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-lg text-xs font-semibold transition cursor-pointer flex items-center space-x-1.5"
            >
              <span>👁️</span>
              <span>{actionLoading === "test" ? "Testing..." : "Test All Logs"}</span>
            </button>

            <button
              onClick={() => handleBotAction("undo")}
              disabled={actionLoading !== null}
              className="px-4 py-2 bg-[#7C3AED]/20 border border-[#7C3AED]/30 hover:bg-[#7C3AED]/30 text-violet-300 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center space-x-1.5"
              title="Undo channel creation (Available within 10 minutes)"
            >
              <span>↩️</span>
              <span>Undo Last Setup</span>
            </button>
          </div>
        </div>

        <div className="p-6 glass-panel rounded-2xl border border-white/5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-white font-outfit mb-1">🛡️ Configured Staff Role</h2>
            <p className="text-xs text-gray-400 mb-4">Staff permitted to view logging channels.</p>
            
            <CustomSelect
              value={settings.staff_role_id || "unconfigured"}
              onChange={(val) => setSettings(prev => ({ ...prev, staff_role_id: val === "unconfigured" ? null : val }))}
              options={roleOptions}
              placeholder="Select Staff Role"
            />
          </div>

          <div className="flex justify-end mt-4">
            <button
              onClick={handleSaveAll}
              disabled={saving}
              className="w-full py-2 bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-semibold text-xs rounded-lg transition"
            >
              {saving ? "Saving Changes..." : "Save Settings"}
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 2: Category Configuration Cards */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-white font-outfit">🎛️ Log Channel Configuration</h2>
          <span className="text-xs text-gray-500">*Changes are updated locally. Remember to click Save Settings at the top!</span>
        </div>

        {Object.entries(CATEGORIES).map(([catName, events]) => {
          const isExpanded = expandedCategories[catName];
          return (
            <div key={catName} className="glass-panel rounded-2xl border border-white/5 transition-all duration-300">
              {/* Category Header */}
              <div
                onClick={() => setExpandedCategories(prev => ({ ...prev, [catName]: !isExpanded }))}
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-white/[0.02] select-none border-b border-white/5"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-base">{events[0].emoji}</span>
                  <span className="text-sm font-bold text-white font-outfit">{catName}</span>
                  <span className="text-[10px] bg-white/5 px-2.5 py-0.5 rounded-full text-gray-400 border border-white/5">
                    {events.length} logs
                  </span>
                </div>

                <div className="flex items-center space-x-4" onClick={(e) => e.stopPropagation()}>
                  {/* Category Bulk Action */}
                  <div className="hidden sm:flex items-center space-x-2 relative" onClick={(e) => e.stopPropagation()}>
                    <span className="text-[10px] text-gray-400 select-none">Map All to:</span>
                    <CustomSelect
                      value="none"
                      onChange={(val) => {
                        if (val && val !== "none") {
                          handleApplyCategoryChannel(catName, val);
                        }
                      }}
                      options={[
                        { value: "none", label: "Choose channel..." },
                        ...channels.map(c => ({ value: c.id, label: `# ${c.name}` }))
                      ]}
                      placeholder="Choose channel..."
                      size="sm"
                      className="w-36"
                    />
                  </div>
                  <span className="text-gray-400 text-xs">{isExpanded ? "▲" : "▼"}</span>
                </div>
              </div>

              {/* Collapsible Container */}
              {isExpanded && (
                <div className="p-4 space-y-3 bg-[#0f0f18]/30">
                  {events.map(ev => {
                    const matchedConfig = channelsConfig.find(cc => cc.log_type === ev.type) || { log_type: ev.type, channel_id: null, enabled: true };
                    
                    return (
                      <div key={ev.type} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition gap-4">
                        {/* Event details */}
                        <div className="flex items-start space-x-3 max-w-md">
                          <button
                            onClick={() => handleToggleEvent(ev.type)}
                            className={`mt-0.5 w-8 h-4 rounded-full p-0.5 transition-colors focus:outline-none shrink-0 ${
                              matchedConfig.enabled ? "bg-green-500" : "bg-white/10"
                            }`}
                          >
                            <div className={`w-3 h-3 rounded-full bg-white transform transition-transform ${
                              matchedConfig.enabled ? "translate-x-4" : "translate-x-0"
                            }`} />
                          </button>
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-bold text-white">{ev.title}</span>
                              <span className="text-[9px] text-[#7c3aed] font-mono bg-[#7c3aed]/10 px-1.5 rounded">{ev.type}</span>
                            </div>
                            <p className="text-[11px] text-gray-400 mt-0.5">{ev.desc}</p>
                          </div>
                        </div>

                        {/* Channel selector */}
                        <CustomSelect
                          value={matchedConfig.channel_id || "unconfigured"}
                          onChange={(val) => handleUpdateChannel(ev.type, val === "unconfigured" ? null : val)}
                          options={channelOptions}
                          placeholder="Select Logging Channel"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* SECTION 4: Log Viewer Table */}
      <div className="glass-panel rounded-2xl border border-white/5 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-white/5 gap-4">
          <div>
            <h2 className="text-base font-bold text-white font-outfit">📋 DB Log History (Real-Time Feed)</h2>
            <p className="text-xs text-gray-400 mt-0.5">Audit log records stored in database.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <CustomSelect
              value={logFilter}
              onChange={(val) => setLogFilter(val || "")}
              options={[
                { value: "", label: "All Events" },
                ...Object.entries(LOG_TYPE_LABELS).map(([k, label]) => ({
                  value: k,
                  label: label
                }))
              ]}
              placeholder="All Events"
              className="w-48"
            />

            <input
              type="text"
              placeholder="Search descriptions..."
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              className="bg-[#0f0f18] text-xs text-white border border-white/10 rounded-lg px-3 py-2 focus:outline-none placeholder-gray-500 max-w-xs"
            />

            <div className="flex items-center space-x-1 border border-white/5 rounded-lg overflow-hidden bg-white/5">
              <button
                onClick={() => handleExportLogs("csv")}
                className="px-3 py-2 text-xs font-semibold hover:bg-white/5 transition text-gray-300"
              >
                CSV
              </button>
              <div className="w-[1px] h-6 bg-white/5" />
              <button
                onClick={() => handleExportLogs("json")}
                className="px-3 py-2 text-xs font-semibold hover:bg-white/5 transition text-gray-300"
              >
                JSON
              </button>
            </div>
          </div>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[10px] text-gray-400 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">Summary</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4">Trigger User</th>
                <th className="py-3 px-4 text-right">Discord Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-gray-200">
              {logEntries.length > 0 ? (
                logEntries.map(entry => {
                  const targetChannel = channels.find(c => c.id === entry.channel_id);
                  const dateStr = new Date(entry.timestamp).toLocaleString();
                  return (
                    <tr key={entry.id} className="hover:bg-white/[0.01] transition">
                      <td className="py-3.5 px-4 font-mono text-gray-400 whitespace-nowrap">{dateStr}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-[10px] bg-[#7c3aed]/10 text-[#7c3aed] font-mono px-2 py-0.5 rounded border border-[#7c3aed]/20">
                          {entry.log_type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 max-w-sm truncate text-gray-100" title={entry.event_summary}>
                        {entry.event_summary}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-gray-400">
                        {targetChannel ? `#${targetChannel.name}` : entry.channel_id || "N/A"}
                      </td>
                      <td className="py-3.5 px-4 text-gray-400 font-mono">
                        {entry.triggered_by_user_id ? `ID: ${entry.triggered_by_user_id}` : "N/A"}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {entry.channel_id && entry.message_id ? (
                          <a
                            href={`https://discord.com/channels/${guildId}/${entry.channel_id}/${entry.message_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-violet-400 hover:text-violet-300 transition text-[11px] underline"
                          >
                            Jump to Message
                          </a>
                        ) : (
                          <span className="text-gray-600">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500 italic select-none">
                    No log entries found in the database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
