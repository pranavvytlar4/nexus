"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { ColorPicker } from "@/components/ui/color-picker";
import { ModulePageSkeleton } from "@/components/ui/skeleton";
import { fetchJsonWithCache, getApiBase, readSessionCache, writeSessionCache } from "@/lib/api";


type MessageType = "message" | "embed" | "embed_and_text" | "custom_image";

interface WelcomeSettings {
  guild_id: string;
  enabled: boolean;
  message_type: MessageType;
  welcome_channel_id: string | null;
  dm_on_join: boolean;
  message_content: string;
  embed_color: string;
  embed_title: string;
  embed_title_url: string;
  embed_description: string;
  embed_author_name: string;
  embed_author_url: string;
  embed_footer_text: string;
  embed_footer_icon_url: string;
  embed_image_url: string;
  embed_thumbnail_url: string;
  embed_fields: Array<{ name: string; value: string; inline: boolean }>;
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
  color?: number;
}

interface CustomSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}

function CustomSelect({ value, onChange, options, placeholder = "Select option..." }: CustomSelectProps) {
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

  return (
    <div className="relative text-left" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="glass-input text-xs p-2.5 w-full flex items-center justify-between cursor-pointer focus:border-violet-500 hover:bg-white/5 transition text-left"
      >
        <span className="truncate text-gray-200 select-none">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className="text-gray-400 text-[8px] ml-2 shrink-0 transition-transform duration-200 select-none" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          ▼
        </span>
      </button>

      {isOpen && (
        <div className="absolute z-40 mt-1.5 w-full max-h-60 overflow-y-auto glass-panel bg-[#0f0f18]/95 backdrop-blur-md border border-white/10 rounded-xl p-1 shadow-2xl no-scrollbar flex flex-col">
          {showSearch && (
            <div className="p-1 border-b border-white/5 sticky top-0 bg-[#0f0f18]/95 backdrop-blur-md z-10">
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-[11px] text-white focus:outline-none focus:border-violet-500/50 placeholder-gray-500"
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
                    className={`w-full text-left px-3 py-2 text-xs rounded-lg transition-all cursor-pointer truncate flex items-center justify-between ${
                      isSelected
                        ? "bg-violet-600/20 text-violet-300 font-semibold border-l-2 border-violet-500"
                        : "text-gray-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="select-none">{opt.label}</span>
                    {isSelected && <span className="text-violet-400 text-[10px] select-none">✓</span>}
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

export default function WelcomeConfig() {
  const params = useParams();
  const guildId = Array.isArray(params?.guildId) ? params.guildId[0] : (params?.guildId as string);

  const [settings, setSettings] = useState<WelcomeSettings | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isPremium, setIsPremium] = useState(false);
  const [channelWarning, setChannelWarning] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"success" | "error" | null>(null);

  const [showPlaceholdersModal, setShowPlaceholdersModal] = useState(false);
  const [copiedTag, setCopiedTag] = useState<string | null>(null);

  const handleCopyTag = (tag: string) => {
    navigator.clipboard.writeText(tag);
    setCopiedTag(tag);
    setTimeout(() => {
      setCopiedTag(null);
    }, 1500);
  };

  const [expandedSections, setExpandedSections] = useState({
    author: false,
    image: false,
    footer: false,
    fields: false,
  });

  const apiBase = getApiBase();

  const authHeaders = (): Record<string, string> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    if (guildId) {
      const cached = readSessionCache<any>(`nexus_welcome_settings:${guildId}`, 180000);
      const cachedCh = readSessionCache<Channel[]>(`nexus_ch:${guildId}`, 300000);
      const cachedRoles = readSessionCache<Role[]>(`nexus_roles:${guildId}`, 300000);
      if (Array.isArray(cachedCh)) setChannels(cachedCh.filter((c) => c.type === 0 || c.type === 5));
      if (Array.isArray(cachedRoles)) setRoles(cachedRoles.filter((r) => r.id !== guildId));
      if (cached) {
        setSettings(cached.settings);
        setIsPremium(cached.is_premium || false);
        setChannelWarning(cached.channel_warning || null);
      }

      loadSettings();
      loadChannels();
      loadRoles();
    }
  }, [guildId]);

  async function loadSettings() {
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/welcome-settings`, {
        headers: authHeaders() as HeadersInit,
      });
      if (!res.ok) throw new Error("Failed to load settings");
      const data = await res.json();
      writeSessionCache(`nexus_welcome_settings:${guildId}`, data);
      setSettings(data.settings);
      setIsPremium(data.is_premium || false);
      setChannelWarning(data.channel_warning || null);
    } catch (err) {
      console.error("Failed to load welcome settings:", err);
      setSettings((prev) => prev || {
        guild_id: guildId || "",
        enabled: false,
        message_type: "message",
        welcome_channel_id: null,
        dm_on_join: false,
        message_content: "Welcome {user} to {server}!",
        embed_color: "#7c3aed",
        embed_title: "",
        embed_title_url: "",
        embed_description: "",
        embed_author_name: "",
        embed_author_url: "",
        embed_footer_text: "",
        embed_footer_icon_url: "",
        embed_image_url: "",
        embed_thumbnail_url: "",
        embed_fields: [],
        staff_role_id: null,
      });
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
      setChannels((data || []).filter((c: Channel) => c.type === 0 || c.type === 5));
    } catch (err) {
      console.error("Failed to load channels:", err);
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
      setRoles((data || []).filter((r: Role) => r.id !== guildId));
    } catch (err) {
      console.error("Failed to load roles:", err);
    }
  }

  async function saveSettings() {
    if (!settings) return;
    setSaving(true);
    setSaveStatus(null);

    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/welcome-settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(authHeaders() as Record<string, string>),
        } as HeadersInit,
        body: JSON.stringify(settings),
      });

      if (!res.ok) throw new Error("Failed to save");
      setSaveStatus("success");
      setChannelWarning(null);
      setTimeout(() => setSaveStatus(null), 3000);
      loadSettings();
    } catch (err) {
      console.error("Save error:", err);
      setSaveStatus("error");
    } finally {
      setSaving(false);
    }
  }

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const addEmbedField = () => {
    if (!settings) return;
    if (settings.embed_fields.length >= 25) return;
    const updatedFields = [...settings.embed_fields, { name: "Field Name", value: "Field Value", inline: false }];
    setSettings({ ...settings, embed_fields: updatedFields });
  };

  const updateEmbedField = (index: number, key: "name" | "value" | "inline", val: any) => {
    if (!settings) return;
    const updatedFields = settings.embed_fields.map((f, i) => {
      if (i === index) {
        return { ...f, [key]: val };
      }
      return f;
    });
    setSettings({ ...settings, embed_fields: updatedFields });
  };

  const removeEmbedField = (index: number) => {
    if (!settings) return;
    const updatedFields = settings.embed_fields.filter((_, i) => i !== index);
    setSettings({ ...settings, embed_fields: updatedFields });
  };

  const mockSubstitute = (text: string) => {
    if (!text) return "";
    return text
      .replace(/{user}/g, "@NewMember")
      .replace(/{avatar}/g, "https://cdn.discordapp.com/embed/avatars/0.png")
      .replace(/{username}/g, "NewMember")
      .replace(/{server}/g, "Nexus Server")
      .replace(/{channel}/g, "#general")
      .replace(/{membercount}/g, "157")
      .replace(/{everyone}/g, "@everyone")
      .replace(/{here}/g, "@here")
      .replace(/\{&([^}]+)\}/g, (_, name) => `@${name}`)
      .replace(/\{#([^}]+)\}/g, (_, name) => `#${name}`);
  };

  if (!settings) {
    return <ModulePageSkeleton />;
  }

  const previewChannelName = channels.find(c => c.id === settings.welcome_channel_id)?.name || "general";

  return (
    <div className="space-y-6">
      {/* Breadcrumb Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <div className="text-xs text-gray-400 mb-1 flex items-center space-x-2 select-none">
            <span className="hover:text-white cursor-pointer transition">Modules</span>
            <span>/</span>
            <span className="text-violet-400 font-medium">Welcome & Goodbye</span>
          </div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-300">
            👋 Welcome & Goodbye Module
          </h2>
          <p className="text-sm text-gray-400">
            Configure automated greeting embeds and messages for new joining members.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-2.5 shadow">
          <div className="flex items-center space-x-2 select-none">
            <span className="text-xs font-semibold text-gray-300 select-none">Module Status</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600"></div>
            </label>
          </div>
          <div className="h-6 w-px bg-white/10 hidden sm:block"></div>
          <div className="flex items-center space-x-2 shrink-0">
            {saveStatus === "success" && <span className="text-xxs text-emerald-400 font-semibold animate-pulse mr-2">✓ Saved</span>}
            {saveStatus === "error" && <span className="text-xxs text-red-400 font-semibold mr-2">✗ Error</span>}
            <button
              onClick={saveSettings}
              disabled={saving}
              className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg text-xxs font-bold uppercase tracking-wider transition-all duration-300 disabled:opacity-50 cursor-pointer shadow-md shadow-violet-500/10 flex items-center space-x-1.5"
            >
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </div>
      </div>

      {/* Dead Channel Warning Alert */}
      {channelWarning && (
        <div className="p-4 bg-red-950/20 border border-red-500/30 rounded-xl text-red-200 text-xs flex items-center space-x-3 transition animate-pulse">
          <span className="text-base">⚠️</span>
          <div>
            <strong className="font-bold">Welcome Channel Warning:</strong>{" "}
            {channelWarning === "dead_channel" && "The configured welcome channel has been deleted or is not visible to the bot."}
            {channelWarning === "invalid_channel_type" && "The configured channel is not a valid text or announcement channel."}
            {channelWarning === "bot_lacks_permissions" && "The bot lacks permissions to read the server channel directory."}
            {channelWarning === "guild_not_found" && "The bot is not present in this server."}
            {" Please select a valid channel to ensure welcome messages deliver correctly."}
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column - stacked config sections (lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-6 w-full">
          
          {/* GENERAL ROUTING & CHANNELS CARD */}
          <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-6 shadow-xl space-y-6">
            <h3 className="text-md font-bold text-white border-b border-white/5 pb-3 flex items-center space-x-2">
              <span>⚙️</span> <span>Welcome Routing & Channels</span>
            </h3>
            
            {/* Channels & Roles Select dropdowns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Welcome Channel Custom Dropdown */}
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Welcome Channel</label>
                <CustomSelect
                  value={settings.welcome_channel_id || ""}
                  onChange={(val) => setSettings({ ...settings, welcome_channel_id: val || null })}
                  options={[
                    { value: "", label: "(Not configured)" },
                    ...channels.map(c => ({ value: c.id, label: `# ${c.name}` }))
                  ]}
                  placeholder="(Not configured)"
                />
                <span className="text-[10px] text-gray-500 leading-normal">Target text channel to send join cards</span>
              </div>

              {/* Staff Bypass Custom Dropdown */}
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Staff Role Bypass</label>
                <CustomSelect
                  value={settings.staff_role_id || ""}
                  onChange={(val) => setSettings({ ...settings, staff_role_id: val || null })}
                  options={[
                    { value: "", label: "(Admins only)" },
                    ...roles.map(r => ({ value: r.id, label: `@${r.name}` }))
                  ]}
                  placeholder="(Admins only)"
                />
                <span className="text-[10px] text-gray-500 leading-normal">Skip welcome logs for members with this staff role</span>
              </div>
            </div>

            {/* DM On Join Checkbox Toggle */}
            <div className="flex items-center justify-between p-4 bg-white/2 border border-white/5 rounded-xl hover:border-white/10 transition">
              <div className="pr-4">
                <label className="text-xs font-bold text-white uppercase tracking-wider block">DM on Join</label>
                <span className="text-[11px] text-gray-400 block mt-0.5">Send a duplicate copy of this welcome message in a private DM</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={settings.dm_on_join}
                  onChange={(e) => setSettings({ ...settings, dm_on_join: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600"></div>
              </label>
            </div>
          </div>

          {/* MESSAGE FORMAT TYPE CARD */}
          <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-6 shadow-xl space-y-4">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Message Format Type</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 select-none">
              {[
                { value: "message" as const, label: "💬 Plain Text", desc: "Clean markdown text welcome message" },
                { value: "embed" as const, label: "🖼️ Rich Embed Only", desc: "Stunning Discord embed cards without prefix text" },
                { value: "embed_and_text" as const, label: "📝 Embed & Text", desc: "Display a description prefix above the embed" },
                { value: "custom_image" as const, label: "🎨 Image Canvas", desc: "Draw high-res dynamic greeting banners", isPremium: true },
              ].map((option) => {
                const isLocked = option.isPremium && !isPremium;
                const isSelected = settings.message_type === option.value;
                return (
                  <div
                    key={option.value}
                    onClick={() => {
                      if (!isLocked) {
                        setSettings({ ...settings, message_type: option.value });
                      }
                    }}
                    className={`p-4 rounded-xl border text-left cursor-pointer transition-all duration-200 relative flex flex-col justify-between min-h-[90px] ${
                      isSelected
                        ? "bg-pink-500/10 border-violet-500/50 shadow shadow-violet-500/5"
                        : "bg-white/2 border-white/5 hover:bg-white/5 hover:border-white/10"
                    } ${isLocked ? "opacity-60 cursor-not-allowed" : ""}`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-white text-xs flex items-center">
                        {option.label}
                      </span>
                      {isLocked && (
                        <span className="px-1.5 py-0.5 bg-yellow-500/10 text-yellow-400 text-[8px] rounded font-bold uppercase tracking-wider select-none">
                          PRO 🔒
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 leading-normal block font-light">
                      {option.desc}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TEXT MESSAGE CONTENT CARD */}
          {(settings.message_type === "message" || settings.message_type === "embed_and_text" || settings.message_type === "custom_image") && (
            <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-5 shadow-xl space-y-4">
              <h3 className="text-md font-bold text-white border-b border-white/5 pb-3 flex items-center space-x-2">
                <span>📝</span> <span>Plain Text Greeting Message</span>
              </h3>
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                  {settings.message_type === "embed_and_text" || settings.message_type === "custom_image" ? "Message Content (Above Card)" : "Message Content"}
                </label>
                <textarea
                  rows={6}
                  className="glass-input text-xs p-2.5 w-full leading-relaxed"
                  placeholder="Welcome {user} to the server! You are member #{membercount}."
                  value={settings.message_content || ""}
                  onChange={(e) => setSettings({ ...settings, message_content: e.target.value })}
                />
                <span className="text-[10px] text-gray-500 mt-1 block">Placeholders: {"{user}"} (mention), {"{username}"} (plain name), {"{server}"} (server name), {"{membercount}"} (count)</span>
              </div>
            </div>
          )}

          {/* EMBED CONFIGURATION CARD */}
          {(settings.message_type === "embed" || settings.message_type === "embed_and_text" || settings.message_type === "custom_image") && (
            <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-5 shadow-xl space-y-5">
              <h3 className="text-md font-bold text-white border-b border-white/5 pb-3 flex items-center space-x-2">
                <span>🖼️</span> <span>Card Layout & Embed Styles</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Color Swatch */}
                <div className="flex flex-col space-y-1 col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Embed Left Border Color</label>
                  <div className="flex space-x-2">
                    <ColorPicker
                      value={(settings.embed_color as any) || "#7c3aed"}
                      onValueChange={(val) => setSettings({ ...settings, embed_color: val.hex })}
                    >
                      <button
                        type="button"
                        className="w-10 h-9 rounded border border-white/10 cursor-pointer transition-transform hover:scale-105 shrink-0"
                        style={{ backgroundColor: settings.embed_color || "#7c3aed" }}
                        aria-label="Choose Left Border Color"
                      />
                    </ColorPicker>
                    <input
                      type="text"
                      maxLength={7}
                      className="glass-input text-xs p-2 flex-grow uppercase font-mono"
                      value={settings.embed_color || "#7c3aed"}
                      onChange={(e) => setSettings({ ...settings, embed_color: e.target.value })}
                    />
                  </div>
                  <span className="text-[10px] text-gray-500 leading-normal">Hex theme color for welcome embed left border</span>
                </div>

                {/* Title */}
                <div className="flex flex-col space-y-1 col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Embed Title</label>
                  <input
                    type="text"
                    className="glass-input text-xs p-2.5 w-full"
                    value={settings.embed_title || ""}
                    onChange={(e) => setSettings({ ...settings, embed_title: e.target.value })}
                    placeholder="Welcome to {server}!"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal">Main bold header of the embed</span>
                </div>

                {/* Title Link URL */}
                <div className="flex flex-col space-y-1 col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Title Link URL</label>
                  <input
                    type="text"
                    className="glass-input text-xs p-2.5 w-full font-mono"
                    value={settings.embed_title_url || ""}
                    onChange={(e) => setSettings({ ...settings, embed_title_url: e.target.value })}
                    placeholder="https://..."
                  />
                  <span className="text-[10px] text-gray-500 leading-normal">Clicks on title header will redirect to this link</span>
                </div>

                {/* Description */}
                <div className="flex flex-col space-y-1 col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Embed Description</label>
                  <textarea
                    rows={4}
                    className="glass-input text-xs p-2.5 w-full leading-normal"
                    value={settings.embed_description || ""}
                    onChange={(e) => setSettings({ ...settings, embed_description: e.target.value })}
                    placeholder="We are glad you joined us, {username}!"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal">Main text description inside the embed body</span>
                </div>
              </div>
            </div>
          )}

          {/* ADVANCED OPTIONAL ELEMENTS CARD */}
          {(settings.message_type === "embed" || settings.message_type === "embed_and_text" || settings.message_type === "custom_image") && (
            <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-5 shadow-xl space-y-4">
              <h3 className="text-md font-bold text-white border-b border-white/5 pb-3 flex items-center space-x-2">
                <span>🎨</span> <span>Advanced Optional Blocks</span>
              </h3>
              
              {settings.message_type === "custom_image" && !isPremium ? (
                <div className="p-8 bg-[#14161d] rounded-xl flex flex-col items-center justify-center text-center space-y-4 border border-white/5 min-h-[220px]">
                  <div className="text-4xl animate-bounce">🔒</div>
                  <h4 className="text-lg font-bold text-white">Upgrade to Premium</h4>
                  <p className="text-xs text-gray-400 max-w-xs leading-relaxed font-light">
                    Custom Image canvas rendering is a premium feature. Upgrade to create personalized image greeting cards.
                  </p>
                  <a
                    href="https://nexusbot.com/premium"
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-lg text-xs shadow-lg transition uppercase tracking-wider cursor-pointer"
                  >
                    Upgrade to Premium
                  </a>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-xxs text-gray-500 italic mb-2 select-none">* All advanced fields are optional</div>

                  {/* Author block */}
                  <div className="border border-white/5 rounded-xl overflow-hidden bg-black/10">
                    <button
                      type="button"
                      onClick={() => toggleSection("author")}
                      className="flex items-center justify-between w-full p-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-300 hover:bg-[#1a1d24] transition select-none"
                    >
                      <span className="flex items-center space-x-2">
                        <span>👤</span> <span>Author Information</span>
                      </span>
                      <span className={`transform transition-transform text-[9px] text-gray-500 ${expandedSections.author ? "rotate-90" : ""}`}>▶</span>
                    </button>
                    {expandedSections.author && (
                      <div className="p-4 border-t border-white/5 space-y-3 bg-[#11131a]/50">
                        <div className="space-y-1">
                          <label className="text-[10px] text-gray-400 font-bold uppercase">Author Name</label>
                          <input
                            type="text"
                            className="glass-input w-full text-xs p-2"
                            placeholder="e.g. Welcome a new member!"
                            value={settings.embed_author_name || ""}
                            onChange={(e) => setSettings({ ...settings, embed_author_name: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-gray-400 font-bold uppercase">Author Link URL</label>
                          <input
                            type="text"
                            className="glass-input w-full text-xs p-2 font-mono"
                            placeholder="e.g. https://nexusbot.com"
                            value={settings.embed_author_url || ""}
                            onChange={(e) => setSettings({ ...settings, embed_author_url: e.target.value })}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Images block */}
                  <div className="border border-white/5 rounded-xl overflow-hidden bg-black/10">
                    <button
                      type="button"
                      onClick={() => toggleSection("image")}
                      className="flex items-center justify-between w-full p-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-300 hover:bg-[#1a1d24] transition select-none"
                    >
                      <span className="flex items-center space-x-2">
                        <span>🖼️</span> <span>Image & Thumbnail URLs</span>
                      </span>
                      <span className={`transform transition-transform text-[9px] text-gray-500 ${expandedSections.image ? "rotate-90" : ""}`}>▶</span>
                    </button>
                    {expandedSections.image && (
                      <div className="p-4 border-t border-white/5 space-y-3 bg-[#11131a]/50">
                        <div className="space-y-1">
                          <label className="text-[10px] text-gray-400 font-bold uppercase">Main Image URL</label>
                          <input
                            type="text"
                            className="glass-input w-full text-xs p-2 font-mono"
                            placeholder="e.g. https://example.com/welcome.png"
                            value={settings.embed_image_url || ""}
                            onChange={(e) => setSettings({ ...settings, embed_image_url: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-gray-400 font-bold uppercase">Thumbnail URL</label>
                          <input
                            type="text"
                            className="glass-input w-full text-xs p-2 font-mono"
                            placeholder="e.g. https://example.com/logo.png"
                            value={settings.embed_thumbnail_url || ""}
                            onChange={(e) => setSettings({ ...settings, embed_thumbnail_url: e.target.value })}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer block */}
                  <div className="border border-white/5 rounded-xl overflow-hidden bg-black/10">
                    <button
                      type="button"
                      onClick={() => toggleSection("footer")}
                      className="flex items-center justify-between w-full p-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-300 hover:bg-[#1a1d24] transition select-none"
                    >
                      <span className="flex items-center space-x-2">
                        <span>📝</span> <span>Footer Details</span>
                      </span>
                      <span className={`transform transition-transform text-[9px] text-gray-500 ${expandedSections.footer ? "rotate-90" : ""}`}>▶</span>
                    </button>
                    {expandedSections.footer && (
                      <div className="p-4 border-t border-white/5 space-y-3 bg-[#11131a]/50">
                        <div className="space-y-1">
                          <label className="text-[10px] text-gray-400 font-bold uppercase">Footer Text Content</label>
                          <input
                            type="text"
                            className="glass-input w-full text-xs p-2"
                            placeholder="e.g. Nexus Welcome System"
                            value={settings.embed_footer_text || ""}
                            onChange={(e) => setSettings({ ...settings, embed_footer_text: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-gray-400 font-bold uppercase">Footer Icon URL</label>
                          <input
                            type="text"
                            className="glass-input w-full text-xs p-2 font-mono"
                            placeholder="e.g. https://example.com/icon.png"
                            value={settings.embed_footer_icon_url || ""}
                            onChange={(e) => setSettings({ ...settings, embed_footer_icon_url: e.target.value })}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Custom fields block */}
                  <div className="border border-white/5 rounded-xl overflow-hidden bg-black/10">
                    <button
                      type="button"
                      onClick={() => toggleSection("fields")}
                      className="flex items-center justify-between w-full p-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-300 hover:bg-[#1a1d24] transition select-none"
                    >
                      <span className="flex items-center space-x-2">
                        <span>📋</span> <span>Embed Fields ({settings.embed_fields.length}/25)</span>
                      </span>
                      <span className={`transform transition-transform text-[9px] text-gray-500 ${expandedSections.fields ? "rotate-90" : ""}`}>▶</span>
                    </button>
                    {expandedSections.fields && (
                      <div className="p-4 border-t border-white/5 space-y-4 bg-[#11131a]/50">
                        {settings.embed_fields.map((f, i) => (
                          <div key={i} className="p-3 bg-[#14161d] rounded-xl border border-white/5 space-y-2">
                            <div className="flex items-center justify-between select-none">
                              <span className="text-[9px] text-violet-400 font-bold uppercase tracking-wider">Field #{i + 1}</span>
                              <button
                                type="button"
                                onClick={() => removeEmbedField(i)}
                                className="text-[10px] text-red-400 hover:underline cursor-pointer font-bold uppercase"
                              >
                                Remove
                              </button>
                            </div>
                            <input
                              type="text"
                              className="glass-input w-full text-xs p-2"
                              placeholder="Field Title"
                              value={f.name}
                              onChange={(e) => updateEmbedField(i, "name", e.target.value)}
                            />
                            <textarea
                              className="glass-input w-full text-xs h-16 p-2"
                              placeholder="Field Value"
                              value={f.value}
                              onChange={(e) => updateEmbedField(i, "value", e.target.value)}
                            />
                            <label className="flex items-center space-x-2 text-xs text-gray-400 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={f.inline}
                                onChange={(e) => updateEmbedField(i, "inline", e.target.checked)}
                                className="w-3.5 h-3.5 accent-violet-600 cursor-pointer"
                              />
                              <span>Display inline (side-by-side)</span>
                            </label>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={addEmbedField}
                          className="w-full text-center py-2.5 border border-dashed border-white/10 hover:border-violet-500/20 text-gray-400 hover:text-white transition rounded-xl text-xs font-semibold cursor-pointer"
                        >
                          ➕ Add New Field
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>
          )}

          {/* STATIC PLACEHOLDERS REFERENCE LIST */}
          <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-5 shadow-xl space-y-4 text-left">
            <div className="border-b border-white/5 pb-2">
              <h4 className="text-xs font-bold text-violet-300 uppercase tracking-wider flex items-center space-x-1.5">
                <span>💡</span> <span>Variable & Placeholder Reference Guide</span>
              </h4>
              <p className="text-[10px] text-gray-400 mt-1 leading-normal font-light">
                Use these dynamic placeholder tags inside welcome message templates or title strings. They resolve automatically based on the joining member or server.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left select-none">
              {[
                { tag: "{user}", desc: "Mentions the joining member", example: "Welcome {user}!" },
                { tag: "{avatar}", desc: "URL to member's display avatar", example: "Avatar: {avatar}" },
                { tag: "{username}", desc: "Plaintext Discord username of joining member", example: "Hello {username}!" },
                { tag: "{server}", desc: "Inserts the Discord server name", example: "Welcome to {server}!" },
                { tag: "{channel}", desc: "Names the target welcome channel", example: "Join channel: {channel}" },
                { tag: "{membercount}", desc: "Inserts headcount total after join", example: "You are member #{membercount}" },
                { tag: "{everyone}", desc: "Inserts tag @everyone", example: "Attention {everyone}!" },
                { tag: "{here}", desc: "Inserts tag @here", example: "Hello {here}!" },
                { tag: "{&Role Name}", desc: "Mentions a role in the server by name", example: "Role: {&Gamers}" },
                { tag: "{#Channel Name}", desc: "Creates clickable link to a channel", example: "Chat at {#general}" },
              ].map((item, i) => {
                const isCopied = copiedTag === item.tag;
                return (
                  <div 
                    key={i} 
                    onClick={() => handleCopyTag(item.tag)}
                    className="p-3 bg-[#14161d] hover:bg-[#1c1e2a] border border-white/5 hover:border-violet-500/30 rounded-xl flex flex-col justify-between space-y-1 transition duration-200 cursor-pointer group active:scale-[0.98]"
                    title={`Click to copy: ${item.tag}`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-violet-400 font-mono text-xs font-semibold group-hover:text-violet-300 transition-colors">
                        {item.tag}
                      </span>
                      {isCopied ? (
                        <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/25 animate-pulse">
                          Copied!
                        </span>
                      ) : (
                        <span className="text-[9px] text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity font-bold uppercase tracking-wider">
                          Copy 📋
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-gray-300 leading-normal">{item.desc}</span>
                    <span className="text-[9px] text-gray-500 font-mono italic font-light">Eg: {item.example}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SAVE WELCOME SETTINGS BAR */}
          <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between shadow-xl">
            <span className="text-[11px] text-gray-400 leading-relaxed font-light max-w-xs">
              Verify your configurations in the live preview on the right before saving.
            </span>
            <div className="flex items-center space-x-2.5 shrink-0 self-end">
              {saveStatus === "success" && <span className="text-xxs text-emerald-400 font-semibold animate-pulse">✓ Saved settings successfully</span>}
              {saveStatus === "error" && <span className="text-xxs text-red-400 font-semibold">✗ Failed to save settings</span>}
              <button
                onClick={saveSettings}
                disabled={saving}
                className="px-6 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 disabled:opacity-50 cursor-pointer shadow-md shadow-violet-500/10 flex items-center space-x-1.5"
              >
                {saving ? "Saving..." : "Save Welcome Settings"}
              </button>
            </div>
          </div>

        </div>

        {/* Right Column - Live Discord Preview (lg:col-span-5) */}
        <div className="lg:col-span-5 glass-panel p-5 space-y-4 h-fit sticky top-6 shadow-xl text-left">
          <div className="flex items-center justify-between border-b border-white/5 pb-2 select-none">
            <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5">
              <span>👁️</span> <span>Discord Live Preview</span>
            </h4>
            <span className="text-[9px] text-gray-500 uppercase tracking-widest font-mono">Join Event</span>
          </div>

          {/* Mock Discord Client window */}
          <div className="border border-white/10 rounded-xl overflow-hidden shadow-2xl bg-[#313338] text-left">
            
            {/* Header channel bar */}
            <div className="bg-[#2b2d31] px-3.5 py-2 flex items-center justify-between text-[11px] text-gray-300 border-b border-black/15 select-none">
              <div className="flex items-center space-x-1.5 font-semibold">
                <span className="text-gray-400 font-normal text-sm">#</span>
                <span>{previewChannelName}</span>
              </div>
              <div className="flex space-x-2 text-gray-400">
                <span className="bg-[#1e1f22] px-2 py-0.5 rounded text-[10px]">Search</span>
              </div>
            </div>

            {/* Message bubble */}
            <div className="p-4 flex space-x-3 items-start select-none">
              
              {/* Member Avatar mockup */}
              <div className="w-9 h-9 rounded-full bg-violet-600/20 border border-violet-500/20 flex-shrink-0 flex items-center justify-center font-bold text-violet-300 text-xs shadow-md select-none">
                NM
              </div>

              {/* Message body */}
              <div className="flex-grow space-y-2.5 min-w-0">
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-bold text-white hover:underline cursor-pointer">NewMember</span>
                  <span className="text-[10px] text-gray-400">Today at {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                {/* Plain Text content */}
                {(settings.message_type === "message" || settings.message_type === "embed_and_text") && (
                  <div className="text-[#dbdee1] break-words whitespace-pre-wrap leading-relaxed text-xs font-light">
                    {mockSubstitute(settings.message_content) || <span className="italic text-gray-500">(Empty plain content)</span>}
                  </div>
                )}

                {/* Embed Box */}
                {(settings.message_type === "embed" || settings.message_type === "embed_and_text") && (
                  <div
                    className="border-l-4 rounded-r-lg bg-[#2b2d31] p-3 border-l-violet-600 max-w-[520px] shadow-md space-y-3"
                    style={{ borderLeftColor: settings.embed_color || "#7c3aed" }}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1.5 flex-1 min-w-0">
                        {/* Author */}
                        {settings.embed_author_name && (
                          <div className="text-[10px] text-white font-semibold flex items-center">
                            {mockSubstitute(settings.embed_author_name)}
                          </div>
                        )}
                        {/* Title */}
                        {settings.embed_title && (
                          <h5 className="text-xs font-bold text-white leading-snug">
                            {mockSubstitute(settings.embed_title)}
                          </h5>
                        )}
                        {/* Description */}
                        {settings.embed_description && (
                          <p className="text-xxs text-[#dbdee1] whitespace-pre-wrap leading-normal font-light">
                            {mockSubstitute(settings.embed_description)}
                          </p>
                        )}
                      </div>
                      
                      {/* Thumbnail URL */}
                      {settings.embed_thumbnail_url && (
                        <img
                          src={settings.embed_thumbnail_url}
                          alt=""
                          className="w-12 h-12 object-cover rounded flex-shrink-0 bg-black/20 border border-white/5 shadow"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      )}
                    </div>

                    {/* Custom Fields list */}
                    {settings.embed_fields && settings.embed_fields.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 border-t border-white/5 pt-2 text-left">
                        {settings.embed_fields.map((f, i) => (
                          <div key={i} className={`min-w-0 ${f.inline ? "" : "col-span-full"}`}>
                            <div className="text-white text-[9px] font-bold">{mockSubstitute(f.name)}</div>
                            <div className="text-[#dbdee1] text-[9px] leading-relaxed break-words whitespace-pre-wrap mt-0.5 font-light">{mockSubstitute(f.value)}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Main Image banner */}
                    {settings.embed_image_url && (
                      <div className="overflow-hidden rounded border border-white/5 bg-black/20">
                        <img
                          src={settings.embed_image_url}
                          alt=""
                          className="w-full max-h-36 object-cover"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      </div>
                    )}

                    {/* Footer */}
                    {settings.embed_footer_text && (
                      <div className="text-[9px] text-gray-400 border-t border-white/5 pt-1.5 flex items-center space-x-1.5">
                        {settings.embed_footer_icon_url && (
                          <img src={settings.embed_footer_icon_url} alt="" className="w-3.5 h-3.5 rounded-full" />
                        )}
                        <span>{mockSubstitute(settings.embed_footer_text)}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Custom Canvas Image banner */}
                {settings.message_type === "custom_image" && (
                  <div className="max-w-[520px] aspect-[16/9] rounded-xl overflow-hidden border border-[#5865f2]/40 relative mt-1 bg-[#151622] p-4 flex flex-col justify-between shadow-lg">
                    {settings.embed_image_url && (
                      <img 
                        src={settings.embed_image_url} 
                        alt="" 
                        className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    )}
                    <div className="flex flex-col items-center justify-center flex-grow text-center relative z-10 mt-5">
                      <div className="w-16 h-16 rounded-full border-2 border-violet-500 overflow-hidden bg-white/10 flex items-center justify-center font-bold text-violet-300 font-sans mb-3 shrink-0">
                        NM
                      </div>
                      <div>
                        <div className="text-white text-xs font-bold">
                          {settings.embed_title ? mockSubstitute(settings.embed_title) : "NewMember joined the server!"}
                        </div>
                        <div className="text-[10px] text-gray-400 font-light mt-1">
                          {settings.embed_description ? mockSubstitute(settings.embed_description) : "Welcome to Nexus Server"}
                        </div>
                      </div>
                    </div>
                    <div 
                      className="absolute inset-0 pointer-events-none" 
                      style={{
                        background: `radial-gradient(ellipse at center, ${(settings.embed_color || "#7c3aed")}22, transparent, transparent)`
                      }}
                    />
                    <div className="text-right text-[9px] text-violet-400 font-bold uppercase tracking-widest mt-auto font-mono relative z-10">
                      {settings.embed_footer_text ? mockSubstitute(settings.embed_footer_text) : "Member #157"}
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Removed floating placeholders modal */}

    </div>
  );
}
