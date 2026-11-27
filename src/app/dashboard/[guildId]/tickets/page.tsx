"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ModulePageSkeleton, TicketsTranscriptSkeleton } from "@/components/ui/skeleton";
import { fetchJsonWithCache, getApiBase, readSessionCache, writeSessionCache } from "@/lib/api";

type TicketType = {
  name: string;
  emoji: string;
  category_id: string;
  mention_role_id?: string | null;
  mention_role_ids?: string[];
  welcome_message?: string;
  welcome_title?: string | null;
  welcome_thumbnail_url?: string | null;
  welcome_image_url?: string | null;
  welcome_footer?: string | null;
  closed_category_id?: string | null;
};

type Role = { id: string; name: string };
type Channel = { id: string; name: string; type?: number };

type TicketRow = {
  id: number;
  ticket_number?: number;
  channel_id?: string | null;
  creator_id: string;
  ticket_type: string;
  claimed_by?: string | null;
  status: string;
  created_at?: string | null;
  closed_at?: string | null;
};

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
        <div className="absolute z-40 mt-1.5 min-w-full w-max max-w-[260px] max-h-60 overflow-y-auto glass-panel bg-[#0f0f18]/95 backdrop-blur-md border border-white/10 rounded-xl p-1 shadow-2xl no-scrollbar flex flex-col">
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
                    className={`w-full text-left px-3 py-2 text-xs rounded-lg transition-all cursor-pointer truncate flex items-center justify-between ${isSelected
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

export default function TicketConfig() {
  const params = useParams();
  const guildId = Array.isArray(params?.guildId) ? params.guildId[0] : params?.guildId;

  const [activeTab, setActiveTab] = useState<"setup" | "types" | "inbox" | "analytics">("setup");

  // Server state
  const [settings, setSettings] = useState<any>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);

  // Analytics state
  const [analytics, setAnalytics] = useState<any>(null);

  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [publishStatus, setPublishStatus] = useState<string | null>(null);

  // Live Ticket detail
  const [selectedTicket, setSelectedTicket] = useState<TicketRow | null>(null);
  const [ticketMessages, setTicketMessages] = useState<any[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [ticketSearchQuery, setTicketSearchQuery] = useState("");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("open");
  const [ticketTypeFilter, setTicketTypeFilter] = useState("");
  const [actionUserId, setActionUserId] = useState("");

  // Modals state
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [editingTypeIndex, setEditingTypeIndex] = useState<number | -1>(-1);
  const [typeForm, setTypeForm] = useState<TicketType>({
    name: "",
    emoji: "🎫",
    category_id: "",
    mention_role_ids: [],
    welcome_message: "",
    welcome_title: "",
    welcome_thumbnail_url: "",
    welcome_image_url: "",
    welcome_footer: "",
    closed_category_id: ""
  });

  const [showResetModal, setShowResetModal] = useState(false);
  const [showPlaceholdersModal, setShowPlaceholdersModal] = useState(false);
  const [copiedTag, setCopiedTag] = useState<string | null>(null);

  const handleCopyTag = (tag: string) => {
    navigator.clipboard.writeText(tag);
    setCopiedTag(tag);
    setTimeout(() => {
      setCopiedTag(null);
    }, 1500);
  };
  const [resetConfirmText, setResetConfirmText] = useState("");
  const [previewMode, setPreviewMode] = useState<"panel" | "welcome">("panel");
  const [previewTypeIndex, setPreviewTypeIndex] = useState<number>(-1);

  const apiBase = getApiBase();

  const authHeaders = (): Record<string, string> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    if (!guildId) return;
    loadAllData();
    // Start auto-poll for tickets
    const interval = setInterval(() => {
      if (activeTab === "inbox") {
        loadTickets();
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [guildId, activeTab]);

  const loadAllData = async () => {
    const cachedSettings = readSessionCache<any>(`nexus_ticket_settings:${guildId}`, 180000);
    const cachedRoles = readSessionCache<any[]>(`nexus_roles:${guildId}`, 300000);
    const cachedCh = readSessionCache<any[]>(`nexus_ch:${guildId}`, 300000);
    if (Array.isArray(cachedRoles)) setRoles(cachedRoles);
    if (Array.isArray(cachedCh)) setChannels(cachedCh);
    if (cachedSettings) {
      setSettings(cachedSettings);
      setLoading(false);
    } else {
      setLoading(true);
    }

    loadSettings().finally(() => setLoading(false));
    loadGuildMeta();
    loadTickets();
    loadAnalytics();
  };

  async function loadSettings() {
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/ticket-settings`, {
        headers: authHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        writeSessionCache(`nexus_ticket_settings:${guildId}`, data.settings);
        setSettings(data.settings);
      }
    } catch (err) {
      console.error("Failed to load settings:", err);
    }
  }

  async function loadGuildMeta() {
    try {
      const [rolesData, chansData] = await Promise.all([
        fetchJsonWithCache<any[]>(`nexus_roles:${guildId}`, `${apiBase}/api/guilds/${guildId}/roles`, authHeaders(), 300000).catch(() => null),
        fetchJsonWithCache<any[]>(`nexus_ch:${guildId}`, `${apiBase}/api/guilds/${guildId}/channels`, authHeaders(), 300000).catch(() => null),
      ]);
      if (Array.isArray(rolesData)) setRoles(rolesData);
      if (Array.isArray(chansData)) setChannels(chansData);
    } catch (err) {
      console.error("Failed to fetch server meta:", err);
    }
  }

  async function loadTickets() {
    try {
      const params = new URLSearchParams();
      if (ticketStatusFilter) params.set("status", ticketStatusFilter);
      if (ticketTypeFilter) params.set("ticket_type", ticketTypeFilter);

      const res = await fetch(`${apiBase}/api/guilds/${guildId}/tickets?${params.toString()}`, {
        headers: authHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setTickets(data.tickets || []);
      }
    } catch (err) {
      console.error("Failed to fetch tickets:", err);
    }
  }

  async function loadAnalytics() {
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/tickets/stats/analytics`, {
        headers: authHeaders()
      });
      if (res.ok) {
        setAnalytics(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch analytics:", err);
    }
  }

  async function saveSettings(customSettings = settings) {
    setSaving(true);
    setSaveStatus(null);
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/ticket-settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(customSettings)
      });
      if (res.ok) {
        setSaveStatus("success");
        setTimeout(() => setSaveStatus(null), 3000);
        await loadSettings();
      } else {
        setSaveStatus("error");
      }
    } catch (err) {
      setSaveStatus("error");
    } finally {
      setSaving(false);
    }
  }

  async function publishPanel() {
    setPublishing(true);
    setPublishStatus(null);
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/tickets/publish-panel`, {
        method: "POST",
        headers: authHeaders()
      });
      if (res.ok) {
        setPublishStatus("success");
        setTimeout(() => setPublishStatus(null), 3000);
      } else {
        const data = await res.json();
        setPublishStatus(data.detail || "Error publishing panel");
      }
    } catch (err) {
      setPublishStatus("Connection failed");
    } finally {
      setPublishing(false);
    }
  }

  async function resetConfig() {
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/tickets/reset-config`, {
        method: "POST",
        headers: authHeaders()
      });
      if (res.ok) {
        setShowResetModal(false);
        setResetConfirmText("");
        loadAllData();
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Type Modal Actions
  const handleOpenTypeModal = (index = -1) => {
    setEditingTypeIndex(index);
    if (index >= 0 && settings?.ticket_types?.[index]) {
      const type = settings.ticket_types[index];
      setTypeForm({
        name: type.name,
        emoji: type.emoji || "🎫",
        category_id: type.category_id || "",
        mention_role_ids: type.mention_role_ids || (type.mention_role_id ? [type.mention_role_id] : []),
        welcome_message: type.welcome_message || "",
        welcome_title: type.welcome_title || "",
        welcome_thumbnail_url: type.welcome_thumbnail_url || "",
        welcome_image_url: type.welcome_image_url || "",
        welcome_footer: type.welcome_footer || "",
        closed_category_id: type.closed_category_id || ""
      });
    } else {
      setTypeForm({
        name: "",
        emoji: "🎫",
        category_id: "",
        mention_role_ids: [],
        welcome_message: "",
        welcome_title: "",
        welcome_thumbnail_url: "",
        welcome_image_url: "",
        welcome_footer: "",
        closed_category_id: ""
      });
    }
    setShowTypeModal(true);
  };

  const handleSaveType = async () => {
    if (!typeForm.name || !typeForm.category_id) return;

    let updatedTypes = [...(settings?.ticket_types || [])];
    const newType = {
      ...typeForm,
      mention_role_id: typeForm.mention_role_ids?.[0] || null
    };

    if (editingTypeIndex >= 0) {
      updatedTypes[editingTypeIndex] = newType;
    } else {
      updatedTypes.push(newType);
    }

    const updatedSettings = { ...settings, ticket_types: updatedTypes };
    setSettings(updatedSettings);
    setShowTypeModal(false);
    await saveSettings(updatedSettings);
  };

  const handleDeleteType = async (index: number) => {
    if (!confirm("Are you sure you want to delete this ticket type? This will not delete existing ticket channels, but they will be orphaned.")) return;
    let updatedTypes = [...(settings?.ticket_types || [])];
    updatedTypes.splice(index, 1);
    const updatedSettings = { ...settings, ticket_types: updatedTypes };
    setSettings(updatedSettings);
    await saveSettings(updatedSettings);
  };

  const handleMoveType = async (index: number, direction: "up" | "down") => {
    let updatedTypes = [...(settings?.ticket_types || [])];
    if (direction === "up" && index > 0) {
      const temp = updatedTypes[index];
      updatedTypes[index] = updatedTypes[index - 1];
      updatedTypes[index - 1] = temp;
    } else if (direction === "down" && index < updatedTypes.length - 1) {
      const temp = updatedTypes[index];
      updatedTypes[index] = updatedTypes[index + 1];
      updatedTypes[index + 1] = temp;
    }
    const updatedSettings = { ...settings, ticket_types: updatedTypes };
    setSettings(updatedSettings);
    await saveSettings(updatedSettings);
  };

  // Inbox Detail Actions
  const viewTicketDetail = async (ticket: TicketRow) => {
    setSelectedTicket(ticket);
    setLoadingMessages(true);
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/tickets/${ticket.id}/messages`, {
        headers: authHeaders()
      });
      if (res.ok) {
        setTicketMessages(await res.json());
      } else {
        setTicketMessages([]);
      }
    } catch (err) {
      setTicketMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  const claimTicket = async (ticketId: number) => {
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/tickets/${ticketId}/claim`, {
        method: "POST",
        headers: authHeaders()
      });
      if (res.ok) {
        loadTickets();
        if (selectedTicket && selectedTicket.id === ticketId) {
          viewTicketDetail(selectedTicket);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const closeTicket = async (ticketId: number) => {
    if (!confirm("Are you sure you want to close this ticket? This will archive the channel and generate a transcript.")) return;
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/tickets/${ticketId}/close`, {
        method: "POST",
        headers: authHeaders()
      });
      if (res.ok) {
        loadTickets();
        setSelectedTicket(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addUserToTicket = async (ticketId: number) => {
    if (!actionUserId) return;
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/tickets/${ticketId}/add-user`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ user_id: actionUserId })
      });
      if (res.ok) {
        setActionUserId("");
        alert("User added to ticket channel successfully.");
      } else {
        alert("Failed to add user.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const removeUserFromTicket = async (ticketId: number) => {
    if (!actionUserId) return;
    try {
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/tickets/${ticketId}/remove-user`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ user_id: actionUserId })
      });
      if (res.ok) {
        setActionUserId("");
        alert("User removed from ticket channel successfully.");
      } else {
        alert("Failed to remove user.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <ModulePageSkeleton cardCount={3} />;
  }

  // Welcome preview: resolve per-type first, then global
  const selectedPreviewType = previewTypeIndex >= 0 && settings?.ticket_types?.[previewTypeIndex]
    ? settings.ticket_types[previewTypeIndex] as TicketType
    : null;

  const _resolvePreview = (field: keyof TicketType, globalField: string) => {
    const perTypeVal = selectedPreviewType ? (selectedPreviewType as any)[field] : null;
    const globalVal = (settings as any)?.[globalField];
    return perTypeVal || globalVal || null;
  };

  const rawWelcomeMessage = _resolvePreview("welcome_message", "welcome_message") ||
    "Welcome {user} to your {type} ticket! Support staff has been notified.";

  const previewText = rawWelcomeMessage
    .replace(/{user}/g, "@Username")
    .replace(/{username}/g, "Username")
    .replace(/{type}/g, selectedPreviewType ? selectedPreviewType.name : "Support")
    .replace(/{category}/g, selectedPreviewType ? (channels.find(c => c.id === selectedPreviewType.category_id)?.name || "Category") : "Support Tickets")
    .replace(/{number}/g, "123");

  const rawWelcomeTitle = _resolvePreview("welcome_title", "welcome_title");
  const previewTitle = rawWelcomeTitle
    ? rawWelcomeTitle.replace(/{type}/g, selectedPreviewType?.name || "Support").replace(/{number}/g, "123")
    : (selectedPreviewType
      ? `🎫 Ticket #123 — ${selectedPreviewType.name}`
      : "🎫 Ticket #123 — Support");

  const previewThumbnail = _resolvePreview("welcome_thumbnail_url", "welcome_thumbnail_url");
  const previewImage = _resolvePreview("welcome_image_url", "welcome_image_url");
  const previewFooter = _resolvePreview("welcome_footer", "welcome_footer") || "Nexus Ticket System • Manage ticket using the buttons below";

  const previewChannelName = previewMode === "panel"
    ? (channels.find(c => c.id === settings?.create_channel_id)?.name || "panel-channel")
    : (selectedPreviewType ? `${selectedPreviewType.name.toLowerCase()}-username` : "support-username");

  const filteredTickets = tickets.filter(t => {
    if (!ticketSearchQuery) return true;
    const query = ticketSearchQuery.toLowerCase();
    return (
      t.id.toString().includes(query) ||
      t.ticket_number?.toString().includes(query) ||
      t.creator_id.includes(query) ||
      (t.claimed_by && t.claimed_by.includes(query)) ||
      t.ticket_type.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-300">
            🎫 Ticket System Dashboard
          </h2>
          <p className="text-sm text-gray-400">
            Manage your support routing categories, publish panels, and monitor active ticket logs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-2.5 shadow">
          {/* Tabs switch */}
          <div className="flex items-center space-x-1.5 bg-black/20 p-0.5 rounded-lg border border-white/5">
            <button
              onClick={() => setActiveTab("setup")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-all duration-300 cursor-pointer ${activeTab === "setup"
                  ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow shadow-violet-500/20"
                  : "text-gray-400 hover:text-white"
                }`}
            >
              ⚙️ Setup & General
            </button>
            <button
              onClick={() => setActiveTab("types")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-all duration-300 cursor-pointer ${activeTab === "types"
                  ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow shadow-violet-500/20"
                  : "text-gray-400 hover:text-white"
                }`}
            >
              🗂️ Ticket Types
            </button>
            <button
              onClick={() => setActiveTab("inbox")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-all duration-300 cursor-pointer ${activeTab === "inbox"
                  ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow shadow-violet-500/20"
                  : "text-gray-400 hover:text-white"
                }`}
            >
              📥 Inbox ({tickets.filter(t => t.status !== "closed").length})
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-all duration-300 cursor-pointer ${activeTab === "analytics"
                  ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow shadow-violet-500/20"
                  : "text-gray-400 hover:text-white"
                }`}
            >
              📊 Analytics
            </button>
          </div>
          
          {/* If on activeTab === "setup", show Save button! */}
          {activeTab === "setup" && (
            <>
              <div className="h-6 w-px bg-white/10 hidden sm:block"></div>
              <div className="flex items-center space-x-2 shrink-0">
                {saveStatus === "success" && <span className="text-xxs text-emerald-400 font-semibold animate-pulse mr-1">✓ Saved</span>}
                {saveStatus === "error" && <span className="text-xxs text-red-400 font-semibold mr-1">✗ Error</span>}
                <button
                  onClick={() => saveSettings()}
                  disabled={saving}
                  className="px-4 py-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg text-xxs font-bold uppercase tracking-wider transition-all duration-300 disabled:opacity-50 cursor-pointer shadow-md shadow-violet-500/10"
                >
                  {saving ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tab content 1: Setup */}
      {activeTab === "setup" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* Settings panel - Left Column (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-6 w-full">
            
            {/* GENERAL CONFIGURATION CARD */}
            <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-6 shadow-xl space-y-6">
              <h3 className="text-md font-bold text-white border-b border-white/5 pb-3 flex items-center space-x-2">
                <span>⚙️</span> <span>General Ticket Preferences</span>
              </h3>

              {/* Status Toggle Card */}
              <div className="flex items-center justify-between p-4 bg-white/2 border border-white/5 rounded-xl hover:border-white/10 transition">
                <div>
                  <label className="text-xs font-bold text-white uppercase tracking-wider block font-outfit">System Status</label>
                  <span className="text-[11px] text-gray-400 block mt-0.5 font-light">Enable ticket creation buttons on Discord</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={!!settings?.enabled}
                    onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600"></div>
                </label>
              </div>

              {/* Settings selectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Panel Channel */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Panel Channel</label>
                  <CustomSelect
                    value={settings?.create_channel_id || ""}
                    onChange={(val) => setSettings({ ...settings, create_channel_id: val })}
                    options={[
                      { value: "", label: "(not set)" },
                      ...channels.filter(c => c.type === 0).map(c => ({ value: c.id, label: `# ${c.name}` }))
                    ]}
                    placeholder="(not set)"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Where the creation embed and buttons will reside</span>
                </div>

                {/* Closed Category */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Closed Category</label>
                  <CustomSelect
                    value={settings?.closed_category_id || ""}
                    onChange={(val) => setSettings({ ...settings, closed_category_id: val })}
                    options={[
                      { value: "", label: "(not set)" },
                      ...channels.filter(c => c.type === 4).map(c => ({ value: c.id, label: `📁 ${c.name}` }))
                    ]}
                    placeholder="(not set)"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Category for archiving closed tickets</span>
                </div>

                {/* Logs Channel */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Transcript Logs Channel</label>
                  <CustomSelect
                    value={settings?.transcript_channel_id || ""}
                    onChange={(val) => setSettings({ ...settings, transcript_channel_id: val })}
                    options={[
                      { value: "", label: "(not set)" },
                      ...channels.filter(c => c.type === 0).map(c => ({ value: c.id, label: `# ${c.name}` }))
                    ]}
                    placeholder="(not set)"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Where transcript download links are posted</span>
                </div>

                {/* Max Tickets */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Max Open Tickets</label>
                  <input
                    type="number"
                    min={1}
                    className="glass-input text-xs p-2.5 w-full"
                    value={settings?.max_open_tickets_per_user || 1}
                    onChange={(e) => setSettings({ ...settings, max_open_tickets_per_user: Number(e.target.value) })}
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Limit open tickets a user can have at once</span>
                </div>

                {/* Channel Naming Format */}
                <div className="flex flex-col space-y-1 md:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Channel Naming Format</label>
                  <CustomSelect
                    value={settings?.naming_template || "ticket-{username}"}
                    onChange={(val) => setSettings({ ...settings, naming_template: val })}
                    options={[
                      { value: "ticket-{username}", label: "ticket-username (e.g. ticket-pranav)" },
                      { value: "ticket-{displayname}", label: "ticket-discord (e.g. ticket-Pranav)" },
                      { value: "ticket-{number}", label: "ticket-0001 (e.g. ticket-0001)" },
                    ]}
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">
                    Choose the naming scheme for created ticket channels
                  </span>
                </div>
              </div>

              {/* Save Transcripts checkbox */}
              <div className="flex items-center justify-between p-4 bg-white/2 border border-white/5 rounded-xl hover:border-white/10 transition">
                <div>
                  <label className="text-xs font-bold text-white uppercase tracking-wider block font-outfit">Save Transcripts</label>
                  <span className="text-[11px] text-gray-400 block mt-0.5 font-light">Automatically save logs to database on close</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={!!settings?.save_transcript}
                    onChange={(e) => setSettings({ ...settings, save_transcript: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600"></div>
                </label>
              </div>
            </div>

            {/* CREATION EMBED PANEL CARD */}
            <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-6 shadow-xl space-y-5">
              <h3 className="text-md font-bold text-white border-b border-white/5 pb-3 flex items-center space-x-2">
                <span>🎨</span> <span>Ticket Panel Message</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Title */}
                <div className="flex flex-col space-y-1 md:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Panel Title</label>
                  <input
                    type="text"
                    className="glass-input text-xs p-2.5 w-full"
                    value={settings?.panel_title || ""}
                    onChange={(e) => setSettings({ ...settings, panel_title: e.target.value })}
                    placeholder="e.g. 🎫 Open a Ticket"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light font-outfit">Bold header title of public ticket card</span>
                </div>

                {/* Description */}
                <div className="flex flex-col space-y-1 md:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Panel Description</label>
                  <textarea
                    rows={4}
                    className="glass-input text-xs p-2.5 w-full leading-normal"
                    value={settings?.panel_description || ""}
                    onChange={(e) => setSettings({ ...settings, panel_description: e.target.value })}
                    placeholder="e.g. Click one of the buttons below to open a ticket. Our support team will assist you shortly."
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light font-outfit font-light">Brief explanation of guidelines or support topics</span>
                </div>

                {/* Panel Color Swatch */}
                <div className="flex flex-col space-y-1 md:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Left Side Border Color</label>
                  <div className="flex space-x-2">
                    <input
                      type="color"
                      className="w-10 h-9 bg-transparent cursor-pointer rounded border border-white/10"
                      value={settings?.panel_color || "#7c3aed"}
                      onChange={(e) => setSettings({ ...settings, panel_color: e.target.value })}
                    />
                    <input
                      type="text"
                      maxLength={7}
                      className="glass-input text-xs p-2 flex-grow uppercase font-mono"
                      value={settings?.panel_color || "#7c3aed"}
                      onChange={(e) => setSettings({ ...settings, panel_color: e.target.value })}
                    />
                  </div>
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Hex code for left vertical color strip</span>
                </div>

                {/* Thumbnail Image URL */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Embed Thumbnail URL</label>
                  <input
                    type="text"
                    className="glass-input text-xs p-2.5 w-full font-mono"
                    value={settings?.panel_thumbnail_url || ""}
                    onChange={(e) => setSettings({ ...settings, panel_thumbnail_url: e.target.value })}
                    placeholder="https://example.com/logo.png"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light font-outfit">Small top-right icon image link</span>
                </div>

                {/* Banner Image URL */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Embed Banner URL</label>
                  <input
                    type="text"
                    className="glass-input text-xs p-2.5 w-full font-mono"
                    value={settings?.panel_image_url || ""}
                    onChange={(e) => setSettings({ ...settings, panel_image_url: e.target.value })}
                    placeholder="https://example.com/banner.png"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Large bottom banner image link</span>
                </div>

                {/* Panel Footer */}
                <div className="flex flex-col space-y-1 md:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Panel Footer Text</label>
                  <input
                    type="text"
                    className="glass-input text-xs p-2.5 w-full"
                    value={settings?.panel_footer || ""}
                    onChange={(e) => setSettings({ ...settings, panel_footer: e.target.value })}
                    placeholder="e.g. Server Helpdesk"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Small text info at bottom of creation panel card</span>
                </div>
              </div>

              {/* Publish Panel Control Block */}
              <div className="border-t border-white/5 pt-5 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">📤 Publish Embed Panel</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5 font-light">Send/re-post the creation embed to your designated Panel Channel.</p>
                </div>
                <div className="flex items-center space-x-2.5 shrink-0 self-end">
                  {publishStatus === "success" && <span className="text-xxs text-emerald-400 font-semibold animate-pulse">✓ Published successfully</span>}
                  {publishStatus && publishStatus !== "success" && <span className="text-xxs text-red-400">{publishStatus}</span>}
                  <button
                    onClick={publishPanel}
                    disabled={publishing}
                    className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition duration-300 disabled:opacity-50 cursor-pointer shadow-md shadow-emerald-500/10 flex items-center space-x-1.5"
                  >
                    <span>{publishing ? "Publishing..." : "Publish Panel"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* WELCOME MESSAGE CARD */}
            <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-6 shadow-xl space-y-5">
              <h3 className="text-md font-bold text-white border-b border-white/5 pb-3 flex items-center space-x-2">
                <span>👋</span> <span>Open Ticket Message</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Welcome text template */}
                <div className="flex flex-col space-y-1 md:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Welcome Text Template</label>
                  <textarea
                    rows={4}
                    className="glass-input text-xs p-2.5 w-full leading-normal"
                    value={settings?.welcome_message || ""}
                    onChange={(e) => setSettings({ ...settings, welcome_message: e.target.value })}
                    placeholder="Welcome {user} to your {type} ticket! Our support team will be with you shortly."
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Placeholders: {"{user}"} (mention), {"{username}"} (plain name), {"{type}"} (type name), {"{number}"} (sequential ticket ID)</span>
                </div>

                {/* Welcome Embed Title */}
                <div className="flex flex-col space-y-1 md:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Welcome Embed Title (Optional)</label>
                  <input
                    type="text"
                    className="glass-input text-xs p-2.5 w-full"
                    value={settings?.welcome_title || ""}
                    onChange={(e) => setSettings({ ...settings, welcome_title: e.target.value })}
                    placeholder="🎫 Ticket #{number} — {type}"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Defaults to: "🎫 Ticket #123 — Support" if left empty</span>
                </div>

                {/* Welcome Thumbnail */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Welcome Embed Thumbnail URL</label>
                  <input
                    type="text"
                    className="glass-input text-xs p-2.5 w-full font-mono"
                    value={settings?.welcome_thumbnail_url || ""}
                    onChange={(e) => setSettings({ ...settings, welcome_thumbnail_url: e.target.value })}
                    placeholder="https://example.com/icon.png"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Small top-right icon image link inside ticket welcome card</span>
                </div>

                {/* Welcome Banner */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Welcome Embed Banner URL</label>
                  <input
                    type="text"
                    className="glass-input text-xs p-2.5 w-full font-mono"
                    value={settings?.welcome_image_url || ""}
                    onChange={(e) => setSettings({ ...settings, welcome_image_url: e.target.value })}
                    placeholder="https://example.com/banner.png"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Large bottom banner image link inside welcome card</span>
                </div>

                {/* Welcome Footer */}
                <div className="flex flex-col space-y-1 md:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Welcome Embed Footer Text</label>
                  <input
                    type="text"
                    className="glass-input text-xs p-2.5 w-full"
                    value={settings?.welcome_footer || ""}
                    onChange={(e) => setSettings({ ...settings, welcome_footer: e.target.value })}
                    placeholder="e.g. Nexus Ticket System • Manage ticket using the buttons below"
                  />
                  <span className="text-[10px] text-gray-500 leading-normal font-light">Footer text displayed inside welcome card</span>
                </div>
              </div>
            </div>

            {/* VARIABLE GUIDE */}
            <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-5 shadow-xl space-y-4 text-left">
              <div className="border-b border-white/5 pb-2">
                <h4 className="text-xs font-bold text-violet-300 uppercase tracking-wider flex items-center space-x-1.5 select-none">
                  <span>💡</span> <span>Variable & Placeholder Reference Guide</span>
                </h4>
                <p className="text-[10px] text-gray-400 mt-1 leading-normal font-light">
                  Use these dynamic placeholder tags inside welcome message templates or title strings. They resolve automatically based on the user or ticket context when created.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left select-none">
                {[
                  { tag: "{user}", desc: "Mentions the ticket creator", example: "Hey {user}, your ticket is open!" },
                  { tag: "{username}", desc: "Plaintext Discord username of creator", example: "Hello {username}!" },
                  { tag: "{type}", desc: "Inserts the ticket type name", example: "Billing Ticket opened" },
                  { tag: "{number}", desc: "Inserts the sequential ticket number", example: "Ticket #{number}" },
                  { tag: "{category}", desc: "Inserts the channel category name", example: "Posted in {category}" },
                  { tag: "{server}", desc: "Inserts the guild server name", example: "Welcome to {server} support!" },
                  { tag: "{everyone}", desc: "Inserts tag @everyone", example: "Attention {everyone}!" },
                  { tag: "{here}", desc: "Inserts tag @here", example: "Hello {here}!" },
                  { tag: "{&Role Name}", desc: "Mentions a role in the server by name", example: "Notifying: {&Support}" },
                  { tag: "{#Channel Name}", desc: "Creates clickable link to a channel", example: "See rules at {#rules}" },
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

            {/* SAVE BOTTOM ACTIONS BAR */}
            <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between shadow-xl">
              <span className="text-[11px] text-gray-400 leading-relaxed font-light max-w-xs select-none">
                Verify panel embed fields and button titles in the live preview on the right before saving.
              </span>
              <div className="flex items-center space-x-2.5 shrink-0 self-end">
                {saveStatus === "success" && <span className="text-xxs text-emerald-400 font-semibold animate-pulse">✓ Saved settings successfully</span>}
                {saveStatus === "error" && <span className="text-xxs text-red-400 font-semibold">✗ Failed to save settings</span>}
                <button
                  onClick={() => saveSettings()}
                  disabled={saving}
                  className="px-6 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 disabled:opacity-50 cursor-pointer shadow-md shadow-violet-500/10 flex items-center space-x-1.5"
                >
                  {saving ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </div>

          </div>

          {/* Live Preview Embed - Right Column (Moved back to Right Column, lg:col-span-5) */}
          <div className="lg:col-span-5 glass-panel p-5 space-y-4 h-fit sticky top-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5">
                <span>👁️</span> <span>Live Embed Preview</span>
              </h4>
              <div className="flex space-x-1 bg-black/40 p-0.5 rounded-lg border border-white/10">
                <button
                  type="button"
                  onClick={() => setPreviewMode("panel")}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition duration-200 cursor-pointer ${previewMode === "panel" ? "bg-violet-600 text-white shadow" : "text-gray-400 hover:text-white"
                    }`}
                >
                  Panel
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("welcome")}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition duration-200 cursor-pointer ${previewMode === "welcome" ? "bg-violet-600 text-white shadow" : "text-gray-400 hover:text-white"
                    }`}
                >
                  Welcome
                </button>
              </div>
            </div>

            {previewMode === "welcome" && settings?.ticket_types?.length > 0 && (
              <div className="flex flex-col space-y-1 bg-white/2 border border-white/5 rounded-xl p-2.5">
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block font-medium">Preview Ticket Type</span>
                <CustomSelect
                  value={previewTypeIndex.toString()}
                  onChange={(val) => setPreviewTypeIndex(parseInt(val))}
                  options={[
                    { value: "-1", label: "Global Default Template" },
                    ...settings.ticket_types.map((t: any, idx: number) => ({
                      value: idx.toString(),
                      label: `${t.emoji || "🎫"} ${t.name}`
                    }))
                  ]}
                  placeholder="Global Default Template"
                />
              </div>
            )}

            {/* Mock Discord Window */}
            <div className="border border-white/10 rounded-xl overflow-hidden shadow-2xl bg-[#313338] text-left">
              {/* Discord channel header mockup */}
              <div className="bg-[#2b2d31] px-3.5 py-2 flex items-center justify-between text-[11px] text-gray-300 border-b border-black/15">
                <div className="flex items-center space-x-1.5 font-semibold">
                  <span className="text-gray-400 font-normal text-sm">#</span>
                  <span>{previewChannelName}</span>
                </div>
                <div className="flex space-x-2 text-gray-400">
                  <span title="Search bar" className="bg-[#1e1f22] px-2 py-0.5 rounded text-[10px]">Search</span>
                </div>
              </div>

              {/* Discord Message Log mockup */}
              <div className="p-4 flex space-x-3 items-start select-none">
                {/* Bot Avatar */}
                <div className="w-9 h-9 rounded-full bg-violet-600 flex-shrink-0 flex items-center justify-center font-bold text-white text-xs select-none shadow shadow-violet-500/20">
                  N
                </div>

                {/* Bot Message Body */}
                <div className="flex-grow space-y-2.5 min-w-0">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-xs font-bold text-white hover:underline cursor-pointer">Nexus Bot</span>
                    <span className="bg-[#5865F2] text-white text-[9px] px-1 py-0.5 rounded font-bold uppercase tracking-wide leading-none">BOT</span>
                    <span className="text-[10px] text-gray-400 ml-1">Today at {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  {previewMode === "panel" ? (
                    <>
                      {/* Embed Container */}
                      <div
                        className="border-l-4 rounded-r-lg bg-[#2b2d31] p-3 border-l-violet-600 max-w-[520px] shadow-md space-y-3"
                        style={{ borderLeftColor: settings?.panel_color || "#7c3aed" }}
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <h5 className="text-xs font-bold text-white leading-snug">{settings?.panel_title || "🎫 Open a Ticket"}</h5>
                            <p className="text-xxs text-[#dbdee1] whitespace-pre-wrap leading-normal font-light">
                              {settings?.panel_description || "Click one of the buttons below to open a ticket. Our support team will assist you shortly."}
                            </p>
                          </div>
                          {settings?.panel_thumbnail_url && (
                            <img
                              src={settings.panel_thumbnail_url}
                              alt=""
                              className="w-12 h-12 object-cover rounded flex-shrink-0 bg-black/20 border border-white/5 shadow"
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                          )}
                        </div>

                        {settings?.panel_image_url && (
                          <div className="overflow-hidden rounded border border-white/5 bg-black/20">
                            <img
                              src={settings.panel_image_url}
                              alt=""
                              className="w-full max-h-36 object-cover"
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                          </div>
                        )}

                        <div className="text-[9px] text-gray-400 border-t border-white/5 pt-1.5">
                          {settings?.panel_footer || "Server Helpdesk"}
                        </div>
                      </div>

                      {/* Mock buttons in Discord layout */}
                      <div className="flex flex-wrap gap-1.5 pt-1.5">
                        {settings?.ticket_types?.length > 0 ? (
                          settings.ticket_types.map((t: any, idx: number) => (
                            <button
                              key={idx}
                              className="px-2.5 py-1.5 bg-[#5865F2] hover:bg-[#4752C4] text-white rounded font-bold text-xxs flex items-center space-x-1 transition duration-150 active:scale-95 leading-none cursor-pointer"
                            >
                              <span>{t.emoji || "🎫"}</span>
                              <span>{t.name}</span>
                            </button>
                          ))
                        ) : (
                          <div className="text-xxs text-gray-500 italic font-light">No ticket buttons configured yet</div>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Welcome embed content */}
                      <div
                        className="border-l-4 rounded-r-lg bg-[#2b2d31] p-3 border-l-violet-600 max-w-[520px] shadow-md space-y-2.5"
                        style={{ borderLeftColor: settings?.panel_color || "#7c3aed" }}
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <h5 className="text-xs font-bold text-white leading-snug">{previewTitle}</h5>
                            <p className="text-xxs text-[#dbdee1] whitespace-pre-wrap leading-normal font-light">{previewText || "Embed Description..."}</p>
                          </div>
                          {previewThumbnail && (
                            <img
                              src={previewThumbnail}
                              alt=""
                              className="w-12 h-12 object-cover rounded flex-shrink-0 bg-black/20 border border-white/5 shadow"
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                          )}
                        </div>
                        {previewImage && (
                          <div className="overflow-hidden rounded border border-white/5 bg-black/20">
                            <img
                              src={previewImage}
                              alt=""
                              className="w-full max-h-32 object-cover"
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                          </div>
                        )}
                        <div className="text-[9px] text-gray-400 border-t border-white/5 pt-1.5">{previewFooter}</div>
                      </div>
                      {/* Welcome action buttons mockup */}
                      <div className="flex flex-wrap gap-1.5 pt-1.5">
                        <button className="px-2.5 py-1.5 bg-[#da373c] hover:bg-[#a1282f] text-white rounded font-bold text-xxs flex items-center space-x-1 transition leading-none cursor-pointer">
                          <span>🔒</span> <span>Close</span>
                        </button>
                        <button className="px-2.5 py-1.5 bg-[#248046] hover:bg-[#1a6535] text-white rounded font-bold text-xxs flex items-center space-x-1 transition leading-none cursor-pointer">
                          <span>🙋</span> <span>Claim</span>
                        </button>
                        <button className="px-2.5 py-1.5 bg-[#4e5058] hover:bg-[#6d6f78] text-white rounded font-bold text-[10px] flex items-center space-x-1 transition leading-none cursor-pointer">
                          <span>📝</span> <span>Transcript</span>
                        </button>
                        <button className="px-2.5 py-1.5 bg-[#4e5058] hover:bg-[#6d6f78] text-white rounded font-bold text-[10px] flex items-center space-x-1 transition leading-none cursor-pointer">
                          <span>➕</span> <span>Add User</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Tab content 2: Ticket Types */}
      {activeTab === "types" && (
        <div className="glass-panel p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-white/5 pb-4 gap-4">
            <div>
              <h3 className="text-xl font-bold text-white">🗂️ Ticket Types</h3>
              <p className="text-xs text-gray-400 mt-1">Configure type-based routing and customized welcome templates per ticket option.</p>
            </div>
            <button
              onClick={() => handleOpenTypeModal()}
              className="px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider shadow shadow-violet-500/20 transition-all duration-300 cursor-pointer shrink-0"
            >
              + Add Ticket Type
            </button>
          </div>

          {settings?.ticket_types?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {settings.ticket_types.map((t: TicketType, index: number) => {
                const catName = channels.find(c => c.id === t.category_id)?.name || `ID: ${t.category_id}`;

                const mentionRoleNames = t.mention_role_ids?.map(rid => {
                  return roles.find(r => r.id === rid)?.name || `ID: ${rid}`;
                }) || (t.mention_role_id ? [roles.find(r => r.id === t.mention_role_id)?.name || `ID: ${t.mention_role_id}`] : []);

                return (
                  <div
                    key={index}
                    className="p-5 rounded-xl border border-white/5 bg-[#1a1d24] flex flex-col justify-between space-y-4 hover:border-white/10 hover:shadow-lg transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-3.5 min-w-0">
                        <div className="text-3xl bg-white/3 border border-white/5 rounded-xl w-14 h-14 flex items-center justify-center shrink-0">
                          {t.emoji || "🎫"}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-white text-base truncate">{t.name}</h4>
                          <span className="text-[10px] text-violet-300 font-bold bg-violet-600/10 px-2 py-0.5 rounded border border-violet-500/10 inline-block mt-1">
                            📁 Open: {catName}
                          </span>
                          {t.closed_category_id ? (
                            <span className="text-[10px] text-gray-400 bg-white/3 px-2 py-0.5 rounded border border-white/5 inline-block ml-1 mt-1">
                              📂 Closed: {channels.find(c => c.id === t.closed_category_id)?.name || `ID: ${t.closed_category_id}`}
                            </span>
                          ) : (
                            <span className="text-[10px] text-gray-500 italic block mt-1">Closed fallback: Global category</span>
                          )}
                        </div>
                      </div>

                      {/* Move Order buttons */}
                      <div className="flex space-x-1 shrink-0 bg-black/20 p-1 border border-white/5 rounded-lg">
                        <button
                          onClick={() => handleMoveType(index, "up")}
                          disabled={index === 0}
                          className="p-1.5 hover:bg-white/5 rounded text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition cursor-pointer"
                          title="Move Up"
                        >
                          ▲
                        </button>
                        <button
                          onClick={() => handleMoveType(index, "down")}
                          disabled={index === settings.ticket_types.length - 1}
                          className="p-1.5 hover:bg-white/5 rounded text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition cursor-pointer"
                          title="Move Down"
                        >
                          ▼
                        </button>
                      </div>
                    </div>

                    {/* Details row: Custom welcome */}
                    <div className="text-xs text-gray-300 space-y-1 border-t border-white/5 pt-3">
                      <div className="font-bold text-[10px] uppercase text-gray-400 tracking-wider">Welcome Message</div>
                      {t.welcome_message ? (
                        <p className="font-mono text-xxs italic bg-black/15 border border-white/5 rounded p-2 text-gray-400 line-clamp-2">
                          "{t.welcome_message}"
                        </p>
                      ) : (
                        <span className="text-xxs text-gray-500 italic">No override. Global default template fallback.</span>
                      )}
                    </div>

                    {/* Roles pinged */}
                    <div className="space-y-1">
                      <div className="font-bold text-[10px] uppercase text-gray-400 tracking-wider">Role Mentions (Pings)</div>
                      <div className="flex flex-wrap gap-1 items-center min-h-[22px]">
                        {mentionRoleNames.length > 0 ? mentionRoleNames.map((name, i) => (
                          <span key={i} className="px-2 py-0.5 rounded text-xxs font-semibold bg-violet-600/10 text-violet-300 border border-violet-500/15">
                            @{name}
                          </span>
                        )) : <span className="text-gray-500 italic text-xxs">No roles assigned for pings</span>}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex justify-end space-x-2 border-t border-white/5 pt-3">
                      <button
                        onClick={() => handleOpenTypeModal(index)}
                        className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg text-xxs font-bold uppercase transition cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteType(index)}
                        className="px-3.5 py-1.5 bg-red-600/10 hover:bg-red-600/25 text-red-400 rounded-lg text-xxs font-bold uppercase transition cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center text-gray-500 border border-dashed border-white/10 rounded-xl bg-[#1a1d24]">
              <span className="text-3xl block">🗂️</span>
              <p className="text-sm font-semibold mt-2">No Ticket Types configured</p>
              <p className="text-xs text-gray-600 max-w-xs mx-auto mt-1">Get started by clicking the "+ Add Ticket Type" button at the top right.</p>
            </div>
          )}
        </div>
      )}

      {/* Tab content 3: Inbox */}
      {activeTab === "inbox" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-230px)] min-h-[500px]">
          {/* Ticket list thread pane - Left Side */}
          <div className="lg:col-span-1 glass-panel flex flex-col h-full overflow-hidden shadow-xl">
            {/* Inbox header / filters */}
            <div className="p-4 border-b border-white/5 space-y-3 shrink-0 bg-white/[0.01]">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white text-base">📥 Ticket Inbox</h3>
                <span className="text-xxs font-bold text-violet-300 bg-violet-600/10 border border-violet-500/10 px-2 py-0.5 rounded-full">
                  {tickets.filter(t => t.status !== "closed").length} Active
                </span>
              </div>

              {/* Search query input */}
              <input
                type="text"
                placeholder="Search ticket number, creator, role..."
                className="glass-input text-xs p-2.5 w-full font-light"
                value={ticketSearchQuery}
                onChange={(e) => setTicketSearchQuery(e.target.value)}
              />

              {/* Status and Type filter row */}
              <div className="grid grid-cols-2 gap-2">
                <CustomSelect
                  value={ticketStatusFilter}
                  onChange={(val) => {
                    setTicketStatusFilter(val);
                    setSelectedTicket(null); // Clear active selected since filter re-loads
                  }}
                  options={[
                    { value: "", label: "All Statuses" },
                    { value: "open", label: "Open (Unclaimed)" },
                    { value: "claimed", label: "Claimed" },
                    { value: "closed", label: "Closed" }
                  ]}
                  placeholder="All Statuses"
                />
                <CustomSelect
                  value={ticketTypeFilter}
                  onChange={(val) => {
                    setTicketTypeFilter(val);
                    setSelectedTicket(null);
                  }}
                  options={[
                    { value: "", label: "All Types" },
                    ...Array.from(new Set(tickets.map(t => t.ticket_type))).map(type => ({ value: type, label: type }))
                  ]}
                  placeholder="All Types"
                />
              </div>
            </div>

            {/* Scrollable list of ticket cards */}
            <div className="flex-grow overflow-y-auto p-3 space-y-2.5 no-scrollbar">
              {filteredTickets.length > 0 ? (
                filteredTickets.map((t) => {
                  const isActive = selectedTicket?.id === t.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => viewTicketDetail(t)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-200 ${isActive
                          ? "bg-violet-600/10 border-violet-500/40 shadow shadow-violet-500/5"
                          : "bg-white/2 border-white/5 hover:bg-white/5 hover:border-white/10"
                        }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-white text-sm">
                          #{t.ticket_number || t.id}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xxs font-semibold uppercase ${t.status === "closed"
                            ? "bg-red-500/10 text-red-400 border border-red-500/15"
                            : t.status === "claimed"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/15"
                              : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15"
                          }`}>
                          {t.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xxs text-gray-400">
                        <span className="bg-white/5 px-2 py-0.5 rounded font-mono text-[10px] text-gray-300">
                          {t.ticket_type}
                        </span>
                        <span className="font-light">
                          {t.created_at ? new Date(t.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ""}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center text-gray-500 py-12 italic text-xs font-light">
                  No tickets match current filters.
                </div>
              )}
            </div>
          </div>

          {/* Ticket Detail Chat pane - Right Side (2/3 width) */}
          <div className="lg:col-span-2 glass-panel flex flex-col h-full overflow-hidden shadow-xl">
            {selectedTicket ? (
              <>
                {/* Chat header area */}
                <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0 bg-white/[0.01]">
                  <div>
                    <h3 className="text-base font-bold text-white">Ticket #{selectedTicket.ticket_number || selectedTicket.id}</h3>
                    <div className="flex items-center space-x-2 mt-0.5">
                      <span className="text-[10px] text-violet-300 font-bold bg-violet-600/15 px-2 py-0.5 rounded border border-violet-500/10">
                        {selectedTicket.ticket_type}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        Created: {selectedTicket.created_at ? new Date(selectedTicket.created_at).toLocaleString() : ""}
                      </span>
                    </div>
                  </div>

                  {/* Action buttons toolbar */}
                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    <button
                      disabled={selectedTicket.status === "claimed" || selectedTicket.status === "closed"}
                      onClick={() => claimTicket(selectedTicket.id)}
                      className="px-3 py-1.5 bg-[#248046] hover:bg-[#1a6535] disabled:opacity-30 disabled:hover:bg-[#248046] text-white rounded-lg text-xxs font-bold uppercase transition cursor-pointer flex items-center space-x-1 leading-none"
                    >
                      <span>🙋</span> <span>Claim</span>
                    </button>
                    <button
                      disabled={selectedTicket.status === "closed"}
                      onClick={() => closeTicket(selectedTicket.id)}
                      className="px-3 py-1.5 bg-[#da373c] hover:bg-[#a1282f] disabled:opacity-30 disabled:hover:bg-[#da373c] text-white rounded-lg text-xxs font-bold uppercase transition cursor-pointer flex items-center space-x-1 leading-none"
                    >
                      <span>🔒</span> <span>Close</span>
                    </button>
                    <a
                      href={`${apiBase}/api/guilds/${guildId}/tickets/${selectedTicket.id}/transcript`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 border border-white/10 hover:bg-white/5 text-gray-300 hover:text-white rounded-lg text-xxs font-bold uppercase transition flex items-center space-x-1 leading-none"
                    >
                      <span>📝</span> <span>Transcript</span>
                    </a>
                  </div>
                </div>

                {/* Ticket metadata row */}
                <div className="bg-black/15 border-b border-white/5 px-4 py-2.5 text-xxs text-gray-400 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                  <div className="flex space-x-4">
                    <span>Creator ID: <strong className="font-mono text-gray-300">{selectedTicket.creator_id}</strong></span>
                    <span>Staff Claimed: <strong className="text-gray-300">{selectedTicket.claimed_by || "Unassigned"}</strong></span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase shrink-0 ${selectedTicket.status === "closed" ? "bg-red-500/10 text-red-400 border border-red-500/15" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15"
                    }`}>
                    Status: {selectedTicket.status}
                  </span>
                </div>

                {/* Messages Chat scroll log */}
                <div className="flex-grow overflow-y-auto p-4 space-y-4 no-scrollbar bg-[#2b2d31]/10 text-left">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center border-b border-white/5 pb-2 mb-4">
                    💬 Live Message Log Transcripts
                  </div>
                  {loadingMessages ? (
                    <TicketsTranscriptSkeleton />
                  ) : ticketMessages.length > 0 ? (
                    <div className="space-y-4 text-left">
                      {ticketMessages.map((m: any, idx: number) => (
                        <div key={idx} className="flex items-start space-x-3">
                          {/* Chat Avatar Placeholder */}
                          <div className="w-8 h-8 rounded-full bg-violet-600/30 border border-violet-500/20 text-violet-300 flex-shrink-0 flex items-center justify-center font-bold text-xs uppercase shadow">
                            {m.author_name ? m.author_name[0] : "?"}
                          </div>
                          <div className="flex-grow min-w-0">
                            <div className="flex items-baseline space-x-2">
                              <span className="text-xs font-bold text-white">@{m.author_name}</span>
                              <span className="text-[9px] text-gray-500">
                                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs text-gray-300 mt-1 whitespace-pre-wrap bg-white/2 border border-white/5 rounded-xl p-3 leading-relaxed break-words font-light">
                              {m.content}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-gray-500 py-16 italic text-xs font-light">
                      No message exchanges recorded inside this channel.
                    </div>
                  )}
                </div>

                {/* Bottom access management bar */}
                <div className="p-4 border-t border-white/5 bg-white/[0.01] shrink-0">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block shrink-0 sm:mb-0 mb-1">
                      Manage Channel Access:
                    </span>
                    <div className="flex flex-grow space-x-2">
                      <input
                        type="text"
                        placeholder="Type Discord User ID..."
                        className="glass-input text-xs py-2 px-3 flex-grow"
                        value={actionUserId}
                        onChange={(e) => setActionUserId(e.target.value)}
                      />
                      <button
                        onClick={() => addUserToTicket(selectedTicket.id)}
                        className="px-3.5 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-xxs font-bold uppercase tracking-wider transition cursor-pointer"
                      >
                        Add
                      </button>
                      <button
                        onClick={() => removeUserFromTicket(selectedTicket.id)}
                        className="px-3.5 py-2 border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xxs font-bold uppercase tracking-wider transition cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 text-center py-20">
                <span className="text-5xl block animate-bounce">📥</span>
                <p className="text-sm font-semibold mt-4 text-white">No Ticket Selected</p>
                <p className="text-xs text-gray-500 max-w-[240px] mt-1.5 leading-relaxed font-light">
                  Select an active or closed ticket from the inbox pane on the left to inspect, claim, log, or close.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab content 4: Analytics */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: "Total Tickets", value: analytics?.total_tickets || 0, icon: "🎫", border: "border-violet-500/20", glow: "shadow-violet-500/5", color: "text-violet-400" },
              { label: "Open Tickets", value: analytics?.open_tickets || 0, icon: "🟢", border: "border-emerald-500/20", glow: "shadow-emerald-500/5", color: "text-emerald-400" },
              { label: "Claimed Tickets", value: analytics?.claimed_tickets || 0, icon: "🟡", border: "border-amber-500/20", glow: "shadow-amber-500/5", color: "text-amber-400" },
              { label: "Closed Tickets", value: analytics?.closed_tickets || 0, icon: "🔴", border: "border-red-500/20", glow: "shadow-red-500/5", color: "text-red-400" },
            ].map((stat, i) => (
              <div
                key={i}
                className={`glass-panel p-6 flex items-center justify-between border ${stat.border} shadow-lg ${stat.glow} hover:-translate-y-1 transition duration-300`}
              >
                <div>
                  <span className="text-gray-400 text-xs font-semibold block">{stat.label}</span>
                  <span className={`text-3xl font-extrabold ${stat.color} font-outfit mt-1.5 inline-block`}>{stat.value}</span>
                </div>
                <div className="text-2xl bg-white/2 border border-white/5 rounded-xl w-11 h-11 flex items-center justify-center shadow">
                  {stat.icon}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Active tickets by type */}
            <div className="glass-panel p-5 space-y-4 lg:col-span-2 shadow-xl">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <span>📊</span> <span>Active Tickets by Type</span>
              </h3>
              <div className="space-y-4 pt-2">
                {analytics?.tickets_by_type ? (
                  Object.entries(analytics.tickets_by_type).map(([name, count]: any) => {
                    const total = analytics.total_tickets || 1;
                    const percent = Math.round((count / total) * 100);
                    return (
                      <div key={name} className="space-y-1.5 text-left">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-gray-300">{name}</span>
                          <span className="text-violet-400">{count} Open ({percent}%)</span>
                        </div>
                        <div className="w-full bg-black/30 rounded-full h-2.5 border border-white/5 overflow-hidden">
                          <div className="bg-gradient-to-r from-violet-600 to-indigo-600 h-full rounded-full transition-all duration-500" style={{ width: `${percent}%` }}></div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-500 text-xs italic font-light py-4">No tickets currently open inside the system.</p>
                )}
              </div>
            </div>

            {/* Leaderboard */}
            <div className="glass-panel p-5 space-y-4 lg:col-span-1 shadow-xl">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <span>🏆</span> <span>Staff Performance Leaderboard</span>
              </h3>
              <div className="overflow-hidden rounded-xl border border-white/5 bg-black/25">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/3 text-gray-400 font-bold uppercase tracking-wider border-b border-white/5">
                    <tr>
                      <th className="p-3 w-12 text-center text-[10px]">Rank</th>
                      <th className="p-3 text-[10px]">Staff Member</th>
                      <th className="p-3 text-center text-[10px]">Claimed</th>
                      <th className="p-3 text-right text-[10px]">Solved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-gray-300">
                    {analytics?.leaderboard?.length > 0 ? (
                      analytics.leaderboard.map((item: any, idx: number) => {
                        const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
                        return (
                          <tr key={idx} className="hover:bg-white/2 transition">
                            <td className="p-3 text-center font-bold text-violet-400 text-xs">{medal}</td>
                            <td className="p-3 font-semibold text-gray-200">
                              <div className="flex items-center space-x-2">
                                {item.avatar ? (
                                  <img src={item.avatar} className="w-6 h-6 rounded-full border border-white/10" alt="" />
                                ) : (
                                  <div className="w-6 h-6 rounded-full bg-violet-600/20 text-violet-300 border border-violet-500/10 flex items-center justify-center font-bold text-[10px]">
                                    {item.name ? item.name.slice(0, 2).toUpperCase() : "??"}
                                  </div>
                                )}
                                <span className="truncate max-w-[120px] block" title={item.name}>{item.name}</span>
                              </div>
                            </td>
                            <td className="p-3 text-center font-extrabold text-amber-400 text-xs">{item.claimed_count || 0}</td>
                            <td className="p-3 text-right font-extrabold text-emerald-400 text-xs">{item.closed_count || 0}</td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={4} className="p-6 text-center text-gray-500 italic font-light">No active staff resolved/claimed tickets yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Removed floating placeholders modal */}

      {/* Add / Edit Ticket Type Modal */}
      {showTypeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="w-full max-w-lg bg-[#0c0d12] border border-white/10 rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white border-b border-white/5 pb-2">
              {editingTypeIndex >= 0 ? "Edit Ticket Type" : "Add Ticket Type"}
            </h3>

            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1 no-scrollbar text-left">
              {/* Type Name */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Type Name</label>
                <input
                  type="text"
                  placeholder="e.g. Support"
                  className="glass-input text-sm p-2.5 w-full"
                  value={typeForm.name}
                  onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })}
                />
              </div>

              {/* Emoji */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Emoji Character</label>
                <input
                  type="text"
                  placeholder="e.g. 🎫"
                  className="glass-input text-sm p-2.5 w-full"
                  value={typeForm.emoji}
                  onChange={(e) => setTypeForm({ ...typeForm, emoji: e.target.value })}
                />
              </div>

              {/* Category */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Route Category</label>
                <CustomSelect
                  value={typeForm.category_id}
                  onChange={(val) => setTypeForm({ ...typeForm, category_id: val })}
                  options={channels.filter(c => c.type === 4).map(c => ({ value: c.id, label: `📁 ${c.name}` }))}
                  placeholder="Select a channel category..."
                />
              </div>

              {/* Closed Category */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Closed Category Override (Optional)</label>
                <CustomSelect
                  value={typeForm.closed_category_id || ""}
                  onChange={(val) => setTypeForm({ ...typeForm, closed_category_id: val || null })}
                  options={[
                    { value: "", label: "Fallback to Global Closed Category" },
                    ...channels.filter(c => c.type === 4).map(c => ({ value: c.id, label: `📁 ${c.name}` }))
                  ]}
                  placeholder="Fallback to Global Closed Category"
                />
                <span className="text-[10px] text-gray-500">Overrides global category archives.</span>
              </div>

              {/* Mention Roles Checklist */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Ping Roles (Multiple)</label>
                <div className="max-h-36 overflow-y-auto border border-white/10 rounded-xl p-3 space-y-2 bg-black/20">
                  {roles.map((r) => {
                    const isChecked = typeForm.mention_role_ids?.includes(r.id);
                    return (
                      <label key={r.id} className="flex items-center space-x-3 text-xs text-gray-300 cursor-pointer hover:text-white">
                        <input
                          type="checkbox"
                          checked={!!isChecked}
                          onChange={(e) => {
                            const currentList = new Set(typeForm.mention_role_ids || []);
                            if (e.target.checked) {
                              currentList.add(r.id);
                            } else {
                              currentList.delete(r.id);
                            }
                            setTypeForm({
                              ...typeForm,
                              mention_role_ids: Array.from(currentList)
                            });
                          }}
                          className="accent-violet-600 w-4 h-4 cursor-pointer"
                        />
                        <span>{r.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Custom Welcome Message */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Custom Welcome Text (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Welcome {user} to your Support ticket!"
                  className="glass-input text-sm p-2.5 w-full"
                  value={typeForm.welcome_message || ""}
                  onChange={(e) => setTypeForm({ ...typeForm, welcome_message: e.target.value })}
                />
                <span className="text-[10px] text-gray-500">Overrides global welcome template.</span>
              </div>

              {/* Per-type Welcome Embed Title */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Welcome Title Override (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 🎫 Billing Ticket #{number}"
                  className="glass-input text-sm p-2.5 w-full"
                  value={typeForm.welcome_title || ""}
                  onChange={(e) => setTypeForm({ ...typeForm, welcome_title: e.target.value || null })}
                />
              </div>

              {/* Per-type Welcome Thumbnail */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Welcome Thumbnail Override</label>
                <input
                  type="text"
                  placeholder="Leave blank to use global thumbnail"
                  className="glass-input text-sm p-2.5 w-full"
                  value={typeForm.welcome_thumbnail_url || ""}
                  onChange={(e) => setTypeForm({ ...typeForm, welcome_thumbnail_url: e.target.value || null })}
                />
              </div>

              {/* Per-type Welcome Banner */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Welcome Banner Override</label>
                <input
                  type="text"
                  placeholder="Leave blank to use global banner"
                  className="glass-input text-sm p-2.5 w-full"
                  value={typeForm.welcome_image_url || ""}
                  onChange={(e) => setTypeForm({ ...typeForm, welcome_image_url: e.target.value || null })}
                />
              </div>

              {/* Per-type Welcome Footer */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Welcome Footer Override</label>
                <input
                  type="text"
                  placeholder="Leave blank to use global footer"
                  className="glass-input text-sm p-2.5 w-full"
                  value={typeForm.welcome_footer || ""}
                  onChange={(e) => setTypeForm({ ...typeForm, welcome_footer: e.target.value || null })}
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 border-t border-white/5 pt-4">
              <button
                onClick={() => setShowTypeModal(false)}
                className="px-4 py-2 border border-white/10 text-gray-400 hover:bg-white/5 rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={!typeForm.name || !typeForm.category_id}
                onClick={handleSaveType}
                className="px-5 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 text-white rounded-lg text-xs font-bold shadow transition-all duration-300 cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Danger Zone Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-[#0c0d12] border border-red-500/20 rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-red-400 border-b border-white/5 pb-2">⚠️ Confirm Settings Reset</h3>
            <p className="text-xs text-gray-400">
              This action will reset your ticket configuration parameter settings back to defaults (excluding resolved ticket history logs).
            </p>
            <div className="flex flex-col space-y-1">
              <label className="text-xxs text-gray-500 uppercase tracking-wider block font-bold">Type "RESET" to confirm</label>
              <input
                type="text"
                placeholder="RESET"
                className="glass-input text-sm p-3 w-full border border-red-500/20"
                value={resetConfirmText}
                onChange={(e) => setResetConfirmText(e.target.value)}
              />
            </div>
            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => { setShowResetModal(false); setResetConfirmText(""); }}
                className="px-4 py-2 border border-white/10 text-gray-400 hover:bg-white/5 rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={resetConfirmText !== "RESET"}
                onClick={resetConfig}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white rounded-lg text-xs font-bold shadow transition duration-200 cursor-pointer"
              >
                Reset Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
