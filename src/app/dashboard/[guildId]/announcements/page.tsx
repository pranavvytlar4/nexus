"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { ColorPicker } from "@/components/ui/color-picker";
import { AppleEmojiPicker } from "@/components/ui/apple-emoji-picker";
import { AnnouncementsSkeleton } from "@/components/ui/skeleton";
import { fetchJsonWithCache, getApiBase, readSessionCache, writeSessionCache } from "@/lib/api";


// Standard unicode emojis categorized
const UNICODE_EMOJIS = {
  Recent: ["🎉", "🔥", "✅", "⚠️", "❌", "💬", "📢", "⚙️", "👋", "🎫", "🎮", "🎵", "🔔"],
  Smileys: ["😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚", "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🥸", "🤩", "🥳", "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "☹️", "😣", "😖", "😫", "😩", "🥺", "😢", "😭", "😤", "😠", "😡", "🤬", "🤯", "😳", "🥵", "🥶", "😱", "😨", "😰", "😥", "😓", "🤗", "🤔", "🫣", "🤭", "🤫", "🤥", "😶", "😶‍🌫️", "😐", "😑", "😬", "🫨", "🫠", "🙄", "😯", "😦", "😧", "😮", "😲", "🥱", "😴", "🤤", "😪", "😵", "😵‍💫", "🫥", "🤐", "🥴", "🤢", "🤮", "🤧", "😷", "🤒", "🤕"],
  People: ["👋", "🤚", "🖐️", "✋", "🖖", "👌", "🤌", "🤏", "✌️", "🤞", "🫰", "🤟", "🤘", "🤙", "👈", "👉", "👆", "🖕", "👇", "☝️", "👍", "👎", "✊", "👊", "🤛", "🤜", "👏", "🙌", "👐", "🤲", "🤝", "🙏", "✍️", "💅", "🤳", "💪", "🦾", "🦿", "🦵", "🦶", "👂", "🦻", "👃", "🧠", "🫀", "🫁", "🦷", "🦴", "👀", "👁️", "👅", "👄", "💋", "🩸"],
  Animals: ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐻‍❄️", "🐨", "🐯", "🐮", "🐷", "🐽", "🐸", "🐵", "🙈", "🙉", "🙊", "🐒", "🐔", "🐧", "🐦", "🐤", "🐣", "🐥", "🦆", "🦅", "🦉", "🦇", "🐺", "🐗", "🐴", "🦄", "🐝", "🪱", "🐛", "🦋", "🐌", "🐞", "🐜", "🦟", "🦗", "🕷️", "🕸️", "🦂", "🐢", "🐍", "🦎", "🦖", "🦕", "🐙", "🦑", "🦞", "🦀", "🐡", "🐠", "🐟", "🐬", "🐳", "🐋", "🦈", "🐊", "🐅", "🐆", "🦓", "🦍", "🦧", "🐘", "🦛", "🦏", "🐪", "🐫", "🦒", "🦘", "🦬", "🐑", "🐐", "🦌", "🐕", "🐩", "🐈", "🐓", "🦃", "🦚", "🦜", "🦢", "🦩", "🕊️", "🐇", "🦝", "🦡", "🦦", "🦥", "🐿️", "🦫", "🦔"],
  Food: ["🍏", "🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍈", "🍒", "🍑", "🥭", "🍍", "🥥", "🥝", "🍅", "🍆", "🥑", "🥦", "🥬", "🥒", "🌶️", "🫑", "🌽", "🥕", "🫒", "🧄", "🧅", "🥔", "🍠", "🥐", "🥯", "🍞", "🥖", "🥨", "🥞", "🧇", "🧀", "🍖", "🍗", "🥩", "🥓", "🍔", "🍟", "🍕", "🌭", "🥪", "🌮", "🌯", "🫓", "🥚", "🍳", "🥘", "🍲", "🫕", "🥣", "🥗", "🍿", "🧈", "🍖", "🍕", "🌮", "🍦", "🍩", "🍪", "🎂", "🍰", "🧁", "🥧", "🍫", "🍬", "🍭", "🍮", "🍯", "🥛", "☕", "🫖", "🍷", "🍺", "🥤", "🧋", "🧊"],
  Activity: ["⚽", "🏀", "🏈", "⚾", "🥎", "🎾", "🏐", "🏉", "🥏", "🎱", "🪀", "🏓", "🏸", "🏒", "⛳", "🪁", "🏹", "🎣", "🤿", "🥊", "🥋", "🎽", "🛹", "🛼", "🛷", "⛸️", "🥌", "🎿", "⛷️", "🏂", "🏋️", "🤺", "🤼", "🤸", "⛹️", "🤾", "🧗", "🚴", "🚵", "🏃", "🚶", "💃", "🕺", "🕴️", "🎪", "🎭", "🎨", "🎬", "🎲", "🎯", "🎳", "🎮", "👾", "🎰", "🧩"],
  Objects: ["💻", "🖥️", "🖨️", "⌨️", "🖱️", "🖲️", "🗜️", "💽", "💾", "💿", "📀", "📱", "☎️", "📞", "📟", "📠", "📺", "📻", "🎙️", "🎚️", "🎛️", "🧭", "⏱️", "⏰", "⏳", "⌛", "📡", "🔋", "🔌", "💡", "🔦", "🕯️", "🪔", "🗑️", "🛢️", "💸", "💵", "💴", "💶", "💷", "🪙", "💳", "💎", "⚖️", "🔧", "🔨", "⚒️", "🛠️", "⛏️", "⚙️", "🔩", "🧱", "🛡️", "🔑", "🔐", "🔒", "🔓", "🧪", "🧫", "🧬", "🔭", "🔬", "🩻", "🩹", "🩺", "💉", "💊", "🧹", "🪠", "🧺", "🧻", "🧼", "🧽", "🪮", "🧴", "🗝️", "🛍️", "🛒", "🎁", "🎈", "🎏", "🎀", "🪄", "🪅", "🎊", "🧸", "✉️", "📩", "📨", "📧", "📝", "📁", "📂", "📅", "📆", "📊", "📈", "📉", "📜", "📋", "📚", "📖", "🔖", "🏷️", "📌", "📍", "📎", "🖇️", "🖊️", "🖋️", "✒️", "🖌️", "🖍️", "✏️"],
  Symbols: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💖", "🌟", "⭐", "✨", "💥", "💯", "🕳️", "💣", "💤", "🔔", "🔕", "📢", "📣", "💬", "💭", "🗯️", "❔", "❓", "❕", "❗", "🚫", "⛔", "⚠️", "🛑", "❌", "⭕", "➕", "➖", "✖️", "🔄", "♾️", "⬆️", "↗️", "➡️", "↘️", "⬇️", "↙️", "⬅️", "↖️", "↕️", "↔️", "↩️", "↪️", "🔀", "🔁", "🔂", "🔘", "🟢", "🟡", "🔴", "🔵", "🟣", "⚫", "⚪", "🟩", "🟨", "🟥", "🟦", "🟪", "⬛", "⬜"]
};

interface GuildChannel {
  id: string;
  name: string;
  type: number;
}

interface GuildRole {
  id: string;
  name: string;
  color: number;
}

interface CustomEmoji {
  id: string;
  name: string;
  animated: boolean;
}

interface ReactionRoleItem {
  emoji: string;
  role_id: string;
  action_type: string; // add / toggle
}

interface AnnouncementHistoryItem {
  id: number;
  guild_id: string;
  sent_by: string;
  sent_at: string;
  message_type: string;
  message_content: string;
  embed_color: string;
  embed_title: string;
  embed_title_url: string;
  embed_description: string;
  embed_author: string;
  embed_author_icon: string;
  embed_footer: string;
  embed_footer_icon: string;
  embed_image_url: string;
  embed_thumbnail_url: string;
  target_channels: string[];
  message_ids: Record<string, string>;
  reaction_role_count: number;
}

interface ReactionRoleManagerItem {
  id: number;
  guild_id: string;
  channel_id: string;
  message_id: string;
  emoji: string;
  emoji_type: string;
  role_id: string;
  action_type: string;
  created_at: string;
  created_by: string;
  message_preview: string;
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
    <div className="relative text-left w-full min-w-[120px]" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2 text-xs w-full flex items-center justify-between cursor-pointer focus:border-violet-500 hover:bg-white/5 transition text-left"
      >
        <span className="truncate text-gray-200 select-none">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className="text-gray-400 text-[8px] ml-2 shrink-0 transition-transform duration-200 select-none" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          ▼
        </span>
      </button>

      {isOpen && (
        <div className="absolute z-40 mt-1.5 min-w-full w-max max-w-[260px] max-h-60 overflow-y-auto bg-[#1a1d24] border border-gray-800 rounded-lg p-1 shadow-2xl no-scrollbar flex flex-col">
          {showSearch && (
            <div className="p-1 border-b border-gray-800 sticky top-0 bg-[#1a1d24] z-10">
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-2 py-1 text-[11px] text-white focus:outline-none focus:border-violet-500 placeholder-gray-500"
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
                    className={`w-full text-left px-3 py-2 text-xs rounded transition-all cursor-pointer truncate flex items-center justify-between ${
                      isSelected
                        ? "bg-violet-600/20 text-violet-400 font-semibold border-l-2 border-violet-500"
                        : "text-gray-300 hover:bg-white/5"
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

export default function AnnouncementsPage() {
  const apiBase = getApiBase();

  const { guildId } = useParams();

  // Core settings state
  const [enabled, setEnabled] = useState(false);
  const [defaultChannelId, setDefaultChannelId] = useState("");
  const [staffRoleId, setStaffRoleId] = useState("");

  // Metadata loaders
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [customEmojis, setCustomEmojis] = useState<CustomEmoji[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Active section state
  const [activeTab, setActiveTab] = useState<"composer" | "history" | "reaction-roles">("composer");

  // Rich Composer State
  const [messageType, setMessageType] = useState<"plain" | "embed" | "embed_text">("plain");
  const [messageContent, setMessageContent] = useState("");
  
  // Embed details
  const [embedColor, setEmbedColor] = useState("#7c3aed");
  const [embedTitle, setEmbedTitle] = useState("");
  const [embedTitleUrl, setEmbedTitleUrl] = useState("");
  const [embedDescription, setEmbedDescription] = useState("");
  const [embedAuthor, setEmbedAuthor] = useState("");
  const [embedAuthorIcon, setEmbedAuthorIcon] = useState("");
  const [embedFooter, setEmbedFooter] = useState("");
  const [embedFooterIcon, setEmbedFooterIcon] = useState("");
  const [embedImageUrl, setEmbedImageUrl] = useState("");
  const [embedThumbnailUrl, setEmbedThumbnailUrl] = useState("");

  // Embed collapsibles
  const [collapseAuthor, setCollapseAuthor] = useState(true);
  const [collapseImage, setCollapseImage] = useState(true);
  const [collapseFooter, setCollapseFooter] = useState(true);

  // Target channels
  const [targetChannels, setTargetChannels] = useState<string[]>([]);
  const [channelSearch, setChannelSearch] = useState("");
  const [showChannelDropdown, setShowChannelDropdown] = useState(false);

  // Reaction roles composer
  const [reactionRoles, setReactionRoles] = useState<ReactionRoleItem[]>([]);
  const [rrEmoji, setRrEmoji] = useState("");
  const [rrRoleId, setRrRoleId] = useState("");
  const [rrActionType, setRrActionType] = useState("toggle"); // add / toggle

  // Picker popups
  const [activePickerTarget, setActivePickerTarget] = useState<"content" | "description" | "reaction-role" | null>(null);
  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerTab, setPickerTab] = useState<"server" | "animated" | "unicode">("server");

  // Mentions popups
  const [showRoleDropdown, setShowRoleDropdown] = useState<"content" | "description" | null>(null);
  const [showMentionChannelDropdown, setShowMentionChannelDropdown] = useState<"content" | "description" | null>(null);

  // Confirmation state
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // History & logs state
  const [history, setHistory] = useState<AnnouncementHistoryItem[]>([]);
  const [reactionRoleLogs, setReactionRoleLogs] = useState<ReactionRoleManagerItem[]>([]);
  const [historyFilterChannel, setHistoryFilterChannel] = useState("");
  const [historySearch, setHistorySearch] = useState("");

  // Refs for tracking textareas cursor positions
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);
  const descTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Alerts
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    if (guildId) {
      loadAllData();
    }
  }, [guildId]);

  async function loadAllData() {
    const token = localStorage.getItem("nexus_token");
    if (!token) {
      setLoading(false);
      return;
    }
    const headers = { Authorization: `Bearer ${token}` };

    const cachedCh = readSessionCache<GuildChannel[]>(`nexus_ch:${guildId}`, 300000);
    const cachedRoles = readSessionCache<GuildRole[]>(`nexus_roles:${guildId}`, 300000);
    const cachedSettings = readSessionCache<any>(`nexus_ann_settings:${guildId}`, 180000);
    if (Array.isArray(cachedCh)) setChannels(cachedCh);
    if (Array.isArray(cachedRoles)) setRoles(cachedRoles);
    if (cachedSettings) {
      setEnabled(cachedSettings.enabled);
      setDefaultChannelId(cachedSettings.default_channel_id || "");
      setStaffRoleId(cachedSettings.staff_role_id || "");
      if (cachedSettings.default_channel_id) setTargetChannels([cachedSettings.default_channel_id]);
      setLoading(false);
    } else {
      setLoading(true);
    }

    fetch(`${apiBase}/api/guilds/${guildId}/announcements/settings`, { headers })
      .then(async (resSettings) => {
        if (resSettings.ok) {
          const data = await resSettings.json();
          writeSessionCache(`nexus_ann_settings:${guildId}`, data);
          setEnabled(data.enabled);
          setDefaultChannelId(data.default_channel_id || "");
          setStaffRoleId(data.staff_role_id || "");
          if (data.default_channel_id) setTargetChannels([data.default_channel_id]);
        }
      })
      .catch((e) => {
        console.error(e);
        if (!cachedSettings) showAlert("error", "Failed to retrieve configuration elements.");
      })
      .finally(() => setLoading(false));

    fetchJsonWithCache<GuildChannel[]>(`nexus_ch:${guildId}`, `${apiBase}/api/guilds/${guildId}/channels`, headers, 300000)
      .then((d) => { if (Array.isArray(d)) setChannels(d); })
      .catch(() => {});

    fetchJsonWithCache<GuildRole[]>(`nexus_roles:${guildId}`, `${apiBase}/api/guilds/${guildId}/roles`, headers, 300000)
      .then((d) => { if (Array.isArray(d)) setRoles(d); })
      .catch(() => {});

    fetchJsonWithCache<CustomEmoji[]>(`nexus_emojis:${guildId}`, `${apiBase}/api/guilds/${guildId}/emojis`, headers, 300000)
      .then((d) => { if (Array.isArray(d)) setCustomEmojis(d); })
      .catch(() => {});

    loadLogs();
  }

  async function loadLogs() {
    try {
      const token = localStorage.getItem("nexus_token");
      const headers = { Authorization: `Bearer ${token}` };

      const resHistory = await fetch(`${apiBase}/api/guilds/${guildId}/announcements/history`, { headers });
      if (resHistory.ok) setHistory(await resHistory.json());

      const resRR = await fetch(`${apiBase}/api/guilds/${guildId}/announcements/reaction-roles`, { headers });
      if (resRR.ok) setReactionRoleLogs(await resRR.json());
    } catch (e) {
      console.error(e);
    }
  }

  function showAlert(type: "success" | "error", message: string) {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  }

  async function saveGlobalSettings() {
    setSaving(true);
    try {
      const token = localStorage.getItem("nexus_token");
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/announcements/settings`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          guild_id: guildId,
          enabled,
          default_channel_id: defaultChannelId || null,
          staff_role_id: staffRoleId || null
        })
      });
      if (res.ok) {
        showAlert("success", "Global Announcement Settings saved successfully.");
      } else {
        throw new Error("Failed to save settings");
      }
    } catch (e) {
      showAlert("error", "Error saving global settings configuration.");
    } finally {
      setSaving(false);
    }
  }

  // Insert utilities for toolbar buttons
  function insertAtCursor(textarea: HTMLTextAreaElement | null, textToInsert: string) {
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);
    const newVal = before + textToInsert + after;
    
    if (textarea === contentTextareaRef.current) {
      setMessageContent(newVal);
    } else if (textarea === descTextareaRef.current) {
      setEmbedDescription(newVal);
    }
    
    // Reset cursor position after state re-render
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + textToInsert.length;
    }, 50);
  }

  // Emojis click handler
  function handleEmojiSelect(emojiStr: string) {
    if (activePickerTarget === "content") {
      insertAtCursor(contentTextareaRef.current, emojiStr);
    } else if (activePickerTarget === "description") {
      insertAtCursor(descTextareaRef.current, emojiStr);
    } else if (activePickerTarget === "reaction-role") {
      setRrEmoji(emojiStr);
    }
    setActivePickerTarget(null);
  }

  // Role mentions selector
  function handleRoleSelect(role: GuildRole, target: "content" | "description") {
    const code = `<@&${role.id}>`;
    const textarea = target === "content" ? contentTextareaRef.current : descTextareaRef.current;
    insertAtCursor(textarea, code);
    setShowRoleDropdown(null);
  }

  // Channel mentions selector
  function handleChannelSelect(channel: GuildChannel, target: "content" | "description") {
    const code = `<#${channel.id}>`;
    const textarea = target === "content" ? contentTextareaRef.current : descTextareaRef.current;
    insertAtCursor(textarea, code);
    setShowMentionChannelDropdown(null);
  }

  // Add Reaction Role Composer Row
  function addReactionRole() {
    if (!rrEmoji) {
      showAlert("error", "Please select or type an emoji.");
      return;
    }
    if (!rrRoleId) {
      showAlert("error", "Please select a target role.");
      return;
    }
    // Check duplicates
    if (reactionRoles.some(rr => rr.emoji === rrEmoji)) {
      showAlert("error", "This emoji is already assigned to a role in this composer.");
      return;
    }
    setReactionRoles([...reactionRoles, { emoji: rrEmoji, role_id: rrRoleId, action_type: rrActionType }]);
    setRrEmoji("");
    setRrRoleId("");
  }

  function removeReactionRoleComposer(emoji: string) {
    setReactionRoles(reactionRoles.filter(rr => rr.emoji !== emoji));
  }

  // API triggers
  async function triggerSend() {
    if (targetChannels.length === 0) {
      showAlert("error", "Please select at least one target channel.");
      setShowConfirmModal(false);
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("nexus_token");
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/announcements/send`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message_type: messageType,
          message_content: messageContent,
          embed_color: embedColor,
          embed_title: embedTitle,
          embed_title_url: embedTitleUrl,
          embed_description: embedDescription,
          embed_author: embedAuthor,
          embed_author_icon: embedAuthorIcon,
          embed_footer: embedFooter,
          embed_footer_icon: embedFooterIcon,
          embed_image_url: embedImageUrl,
          embed_thumbnail_url: embedThumbnailUrl,
          target_channels: targetChannels,
          reaction_roles: reactionRoles
        })
      });

      if (res.ok) {
        showAlert("success", `Successfully dispatched announcement to ${targetChannels.length} channels.`);
        // Reset composer
        setMessageContent("");
        setEmbedTitle("");
        setEmbedDescription("");
        setEmbedAuthor("");
        setEmbedFooter("");
        setEmbedImageUrl("");
        setEmbedThumbnailUrl("");
        setReactionRoles([]);
        setShowConfirmModal(false);
        // Refresh logs
        await loadLogs();
      } else {
        const errorData = await res.json();
        showAlert("error", errorData.detail || "Failed to dispatch announcement.");
      }
    } catch (e: any) {
      showAlert("error", e.message || "Failed to communicate with bot internal service.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteHistoryEntry(id: number) {
    try {
      const token = localStorage.getItem("nexus_token");
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/announcements/history/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showAlert("success", "Announcement history log removed.");
        await loadLogs();
      }
    } catch (e) {
      showAlert("error", "Error removing log.");
    }
  }

  async function deleteReactionRoleActive(id: number) {
    try {
      const token = localStorage.getItem("nexus_token");
      const res = await fetch(`${apiBase}/api/guilds/${guildId}/announcements/reaction-roles/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showAlert("success", "Active Reaction Role removed successfully.");
        await loadLogs();
      }
    } catch (e) {
      showAlert("error", "Error removing reaction role trigger.");
    }
  }

  // Custom regex parsing for Live Preview
  function renderParsedText(text: string) {
    if (!text) return <span className="text-gray-500 italic">No content written yet...</span>;

    // Split text by custom static/animated emojis, role mentions, and channel mentions
    const elements: React.ReactNode[] = [];
    let currentText = text;
    
    // Pattern matches: <:name:id>, <a:name:id>, <@&role_id>, <#channel_id>
    const regex = /(<a?:[a-zA-Z0-9_]{2,32}:\d{17,21}>|<@&\d{17,21}>|<#\d{17,21}>)/g;
    const parts = currentText.split(regex);

    parts.forEach((part, index) => {
      if (part.startsWith("<:") && part.endsWith(">")) {
        // Custom Static
        const id = part.split(":")[2].replace(">", "");
        const name = part.split(":")[1];
        elements.push(
          <img
            key={index}
            src={`https://cdn.discordapp.com/emojis/${id}.png`}
            alt={name}
            className="inline-block w-5 h-5 mx-0.5 align-bottom"
            onError={(e) => {
              // fallback if cdn link errors
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        );
      } else if (part.startsWith("<a:") && part.endsWith(">")) {
        // Animated Custom
        const id = part.split(":")[2].replace(">", "");
        const name = part.split(":")[1];
        elements.push(
          <img
            key={index}
            src={`https://cdn.discordapp.com/emojis/${id}.gif`}
            alt={name}
            className="inline-block w-5 h-5 mx-0.5 align-bottom"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        );
      } else if (part.startsWith("<@&") && part.endsWith(">")) {
        // Role mention
        const rid = part.replace("<@&", "").replace(">", "");
        const roleObj = roles.find(r => r.id === rid);
        elements.push(
          <span key={index} className="bg-violet-900/40 text-violet-300 px-1 py-0.5 rounded text-xs font-semibold select-all mx-0.5 border border-violet-700/30">
            @{roleObj ? roleObj.name : `deleted-role`}
          </span>
        );
      } else if (part.startsWith("<#") && part.endsWith(">")) {
        // Channel mention
        const cid = part.replace("<#", "").replace(">", "");
        const chanObj = channels.find(c => c.id === cid);
        elements.push(
          <span key={index} className="bg-sky-900/40 text-sky-300 px-1 py-0.5 rounded text-xs font-semibold select-all mx-0.5 border border-sky-700/30">
            #{chanObj ? chanObj.name : "deleted-channel"}
          </span>
        );
      } else {
        // Normal text block
        elements.push(<span key={index}>{part}</span>);
      }
    });

    return <span className="whitespace-pre-wrap leading-relaxed">{elements}</span>;
  }

  // Filter channels for selection
  const filteredChannels = channels.filter(c => 
    c.type === 0 && // only text channels
    c.name.toLowerCase().includes(channelSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0d0f14] text-gray-100 p-6 font-outfit">
      
      {/* Toast Alert popup */}
      {alert && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-5 py-3 rounded-lg shadow-xl animate-bounce border ${
          alert.type === "success" 
            ? "bg-[#14291e] border-emerald-500/30 text-emerald-400" 
            : "bg-[#291414] border-rose-500/30 text-rose-400"
        }`}>
          <span>{alert.type === "success" ? "✅" : "⚠️"}</span>
          <span className="text-sm font-medium">{alert.message}</span>
        </div>
      )}

      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-800 pb-5 mb-8">
        <div>
          <div className="flex items-center space-x-2 text-gray-500 text-xs tracking-wider uppercase mb-1">
            <span>Modules</span>
            <span>/</span>
            <span className="text-violet-400">Announcements</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">📢 Announcements System</h1>
        </div>

        {/* Global toggles in Header */}
        <div className="flex items-center space-x-4 mt-4 md:mt-0">
          <div className="flex items-center space-x-2 bg-[#1a1d24] border border-gray-800 px-4 py-2 rounded-lg">
            <span className="text-sm text-gray-400">Enable Module</span>
            <button
              onClick={() => setEnabled(!enabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                enabled ? "bg-violet-600" : "bg-gray-700"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  enabled ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <AnnouncementsSkeleton />
      ) : (
        <div className="space-y-8">

          {/* TAB SELECTOR */}
          <div className="flex space-x-2 border-b border-gray-800 pb-px">
            <button
              onClick={() => setActiveTab("composer")}
              className={`px-6 py-3 border-b-2 text-sm font-semibold tracking-wide transition ${
                activeTab === "composer"
                  ? "border-violet-500 text-white"
                  : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              🛠️ Composer & Send
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`px-6 py-3 border-b-2 text-sm font-semibold tracking-wide transition relative ${
                activeTab === "history"
                  ? "border-violet-500 text-white"
                  : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              📋 History Log
            </button>
            <button
              onClick={() => setActiveTab("reaction-roles")}
              className={`px-6 py-3 border-b-2 text-sm font-semibold tracking-wide transition ${
                activeTab === "reaction-roles"
                  ? "border-violet-500 text-white"
                  : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              🎭 Active Reaction Roles ({reactionRoleLogs.length})
            </button>
          </div>

          {activeTab === "composer" && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              
              {/* COMPOSER FORM PANEL (8 columns) */}
              <div className="xl:col-span-7 space-y-8">
                
                {/* GLOBAL SETTINGS CARD */}
                <div className="glass-panel p-6 bg-[#1a1d24] border border-gray-800 rounded-lg space-y-4 shadow-lg">
                  <h3 className="text-md font-bold text-white flex items-center space-x-2">
                    <span>⚙️ Global Channel & Permissions Defaults</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex flex-col space-y-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                        Default Log/Announcement Channel
                      </label>
                      <CustomSelect
                        value={defaultChannelId}
                        onChange={setDefaultChannelId}
                        placeholder="No Default (Select Per Send)"
                        options={[
                          { value: "", label: "-- No Default (Select Per Send) --" },
                          ...channels.filter(c => c.type === 0).map(c => ({ value: c.id, label: `#${c.name}` }))
                        ]}
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                        Staff Moderator Permission Role
                      </label>
                      <CustomSelect
                        value={staffRoleId}
                        onChange={setStaffRoleId}
                        placeholder="Administrator Override"
                        options={[
                          { value: "", label: "-- Administrator Override --" },
                          ...roles.map(r => ({ value: r.id, label: `@${r.name}` }))
                        ]}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2 border-t border-gray-800/60">
                    <button
                      onClick={saveGlobalSettings}
                      disabled={saving}
                      className="bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs py-2 px-4 rounded-lg transition disabled:opacity-50"
                    >
                      Save Configuration
                    </button>
                  </div>
                </div>

                {/* COMPOSER CARD */}
                <div className="glass-panel p-6 bg-[#1a1d24] border border-gray-800 rounded-lg space-y-6 shadow-lg">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-800/80 pb-4">
                    <h3 className="text-lg font-bold text-white">✍️ Message Composer</h3>
                    
                    {/* Message type selector */}
                    <div className="flex items-center space-x-3 mt-2 md:mt-0 bg-[#0d0f14] p-1 rounded-lg border border-gray-800">
                      <button
                        onClick={() => setMessageType("plain")}
                        className={`text-xs font-bold px-3 py-1.5 rounded-md transition ${
                          messageType === "plain" 
                            ? "bg-violet-600 text-white" 
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        Plain Text
                      </button>
                      <button
                        onClick={() => setMessageType("embed")}
                        className={`text-xs font-bold px-3 py-1.5 rounded-md transition ${
                          messageType === "embed" 
                            ? "bg-violet-600 text-white" 
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        Rich Embed
                      </button>
                      <button
                        onClick={() => setMessageType("embed_text")}
                        className={`text-xs font-bold px-3 py-1.5 rounded-md transition ${
                          messageType === "embed_text" 
                            ? "bg-violet-600 text-white" 
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        Embed + Content
                      </button>
                    </div>
                  </div>

                  {/* Message Content Area (Visible if plain text or embed_text) */}
                  {(messageType === "plain" || messageType === "embed_text") && (
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        Message Text Content
                      </label>

                      {/* Tool bar */}
                      <div className="flex items-center space-x-2 bg-[#0d0f14] px-3 py-2 rounded-t-lg border-t border-x border-gray-800 relative">
                        <button
                          type="button"
                          onClick={() => setActivePickerTarget(activePickerTarget === "content" ? null : "content")}
                          className="hover:bg-gray-800 text-sm px-2.5 py-1.5 rounded text-gray-300 flex items-center space-x-1"
                          title="Insert Emoji"
                        >
                          <span>😀</span>
                          <span className="text-xs">Emoji</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActivePickerTarget("content");
                            setPickerTab("animated");
                          }}
                          className="hover:bg-gray-800 text-sm px-2.5 py-1.5 rounded text-gray-300 flex items-center space-x-1"
                          title="Insert Animated Server Emoji"
                        >
                          <span>⚡</span>
                          <span className="text-xs">GIF Emoji</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowMentionChannelDropdown(null);
                            setShowRoleDropdown(showRoleDropdown === "content" ? null : "content");
                          }}
                          className="hover:bg-gray-800 text-xs font-semibold px-2.5 py-1.5 rounded text-violet-400"
                        >
                          @ Mention Role
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowRoleDropdown(null);
                            setShowMentionChannelDropdown(showMentionChannelDropdown === "content" ? null : "content");
                          }}
                          className="hover:bg-gray-800 text-xs font-semibold px-2.5 py-1.5 rounded text-sky-400"
                        >
                          # Mention Channel
                        </button>

                        {/* Inline Role Picker */}
                        {showRoleDropdown === "content" && (
                          <div className="absolute top-full left-2 mt-1 z-30 w-64 max-h-48 overflow-y-auto bg-[#1a1d24] border border-gray-700 rounded-lg shadow-2xl p-2 space-y-1">
                            <div className="text-xs text-gray-400 font-bold p-1 border-b border-gray-800">Select Server Role:</div>
                            {roles.map(role => (
                              <button
                                key={role.id}
                                onClick={() => handleRoleSelect(role, "content")}
                                className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-violet-900/40 hover:text-white transition flex items-center justify-between"
                              >
                                <span>@{role.name}</span>
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: `#${role.color.toString(16)}` }} />
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Inline Channel Picker */}
                        {showMentionChannelDropdown === "content" && (
                          <div className="absolute top-full left-2 mt-1 z-30 w-64 max-h-48 overflow-y-auto bg-[#1a1d24] border border-gray-700 rounded-lg shadow-2xl p-2 space-y-1">
                            <div className="text-xs text-gray-400 font-bold p-1 border-b border-gray-800">Select Text Channel:</div>
                            {channels.filter(c => c.type === 0).map(c => (
                              <button
                                key={c.id}
                                onClick={() => handleChannelSelect(c, "content")}
                                className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-sky-900/40 hover:text-white transition"
                              >
                                #{c.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Content text area */}
                      <div className="relative">
                        <textarea
                          ref={contentTextareaRef}
                          value={messageContent}
                          onChange={(e) => setMessageContent(e.target.value)}
                          placeholder="Type your announcement content here. Supports Unicode emojis (🎉), server emojis, and mentions..."
                          rows={6}
                          className="w-full bg-[#0d0f14] border-x border-b border-gray-800 rounded-b-lg px-4 py-3 text-sm text-gray-200 focus:border-violet-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {/* EMBED COMPOSER FORM (Only visible in Embed mode) */}
                  {(messageType === "embed" || messageType === "embed_text") && (
                    <div className="space-y-4 border-t border-gray-800 pt-4">
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                            Embed Title
                          </label>
                          <input
                            type="text"
                            value={embedTitle}
                            onChange={(e) => setEmbedTitle(e.target.value)}
                            placeholder="e.g. Server Updates! 🚀"
                            className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-4 py-2 text-sm text-gray-200 focus:border-violet-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                            Embed Accent Color
                          </label>
                          <div className="flex items-center space-x-2">
                            <ColorPicker
                              value={(embedColor as any) || "#7c3aed"}
                              onValueChange={(val) => setEmbedColor(val.hex)}
                            >
                              <button
                                type="button"
                                className="w-10 h-10 rounded-lg border border-gray-800 cursor-pointer transition-transform hover:scale-105 shrink-0"
                                style={{ backgroundColor: embedColor || "#7c3aed" }}
                                aria-label="Choose Accent Color"
                              />
                            </ColorPicker>
                            <input
                              type="text"
                              value={embedColor}
                              onChange={(e) => setEmbedColor(e.target.value)}
                              placeholder="#7c3aed"
                              className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:border-violet-500 focus:outline-none font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                          Embed Title URL Link
                        </label>
                        <input
                          type="text"
                          value={embedTitleUrl}
                          onChange={(e) => setEmbedTitleUrl(e.target.value)}
                          placeholder="https://nexus-bot.xyz"
                          className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-4 py-2 text-sm text-gray-200 focus:border-violet-500 focus:outline-none"
                        />
                      </div>

                      {/* Embed description with mentions toolbar */}
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">
                          Embed Description
                        </label>
                        <div className="flex items-center space-x-2 bg-[#0d0f14] px-3 py-2 rounded-t-lg border-t border-x border-gray-800 relative">
                          <button
                            type="button"
                            onClick={() => setActivePickerTarget(activePickerTarget === "description" ? null : "description")}
                            className="hover:bg-gray-800 text-sm px-2.5 py-1.5 rounded text-gray-300 flex items-center space-x-1"
                          >
                            <span>😀</span>
                            <span className="text-xs">Emoji</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActivePickerTarget("description");
                              setPickerTab("animated");
                            }}
                            className="hover:bg-gray-800 text-sm px-2.5 py-1.5 rounded text-gray-300 flex items-center space-x-1"
                          >
                            <span>⚡</span>
                            <span className="text-xs">GIF Emoji</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowMentionChannelDropdown(null);
                              setShowRoleDropdown(showRoleDropdown === "description" ? null : "description");
                            }}
                            className="hover:bg-gray-800 text-xs font-semibold px-2.5 py-1.5 rounded text-violet-400"
                          >
                            @ Mention Role
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowRoleDropdown(null);
                              setShowMentionChannelDropdown(showMentionChannelDropdown === "description" ? null : "description");
                            }}
                            className="hover:bg-gray-800 text-xs font-semibold px-2.5 py-1.5 rounded text-sky-400"
                          >
                            # Mention Channel
                          </button>

                          {/* Inline Role Picker */}
                          {showRoleDropdown === "description" && (
                            <div className="absolute top-full left-2 mt-1 z-30 w-64 max-h-48 overflow-y-auto bg-[#1a1d24] border border-gray-700 rounded-lg shadow-2xl p-2 space-y-1">
                              <div className="text-xs text-gray-400 font-bold p-1 border-b border-gray-800">Select Server Role:</div>
                              {roles.map(role => (
                                <button
                                  key={role.id}
                                  onClick={() => handleRoleSelect(role, "description")}
                                  className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-violet-900/40 hover:text-white transition flex items-center justify-between"
                                >
                                  <span>@{role.name}</span>
                                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: `#${role.color.toString(16)}` }} />
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Inline Channel Picker */}
                          {showMentionChannelDropdown === "description" && (
                            <div className="absolute top-full left-2 mt-1 z-30 w-64 max-h-48 overflow-y-auto bg-[#1a1d24] border border-gray-700 rounded-lg shadow-2xl p-2 space-y-1">
                              <div className="text-xs text-gray-400 font-bold p-1 border-b border-gray-800">Select Text Channel:</div>
                              {channels.filter(c => c.type === 0).map(c => (
                                <button
                                  key={c.id}
                                  onClick={() => handleChannelSelect(c, "description")}
                                  className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-sky-900/40 hover:text-white transition"
                                >
                                  #{c.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="relative">
                          <textarea
                            ref={descTextareaRef}
                            value={embedDescription}
                            onChange={(e) => setEmbedDescription(e.target.value)}
                            placeholder="Embed description text. Supports mentions, emojis, formatting..."
                            rows={5}
                            className="w-full bg-[#0d0f14] border-x border-b border-gray-800 rounded-b-lg px-4 py-3 text-sm text-gray-200 focus:border-violet-500 focus:outline-none font-mono"
                          />
                        </div>
                      </div>

                      {/* Collapsible: Author Block */}
                      <div className="border border-gray-800 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setCollapseAuthor(!collapseAuthor)}
                          className="w-full flex items-center justify-between px-4 py-3 bg-[#0d0f14] text-xs font-semibold text-gray-400 hover:text-white transition"
                        >
                          <span>✍️ AUTHOR METADATA</span>
                          <span>{collapseAuthor ? "＋" : "－"}</span>
                        </button>
                        {!collapseAuthor && (
                          <div className="p-4 space-y-4 border-t border-gray-800 bg-[#0d0f14]/50">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-gray-400 mb-1">Author Name</label>
                                <input
                                  type="text"
                                  value={embedAuthor}
                                  onChange={(e) => setEmbedAuthor(e.target.value)}
                                  placeholder="Nexus Agent"
                                  className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:border-violet-500 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-gray-400 mb-1">Author Icon URL</label>
                                <input
                                  type="text"
                                  value={embedAuthorIcon}
                                  onChange={(e) => setEmbedAuthorIcon(e.target.value)}
                                  placeholder="https://nexus.xyz/author.png"
                                  className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:border-violet-500 focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Collapsible: Images Block */}
                      <div className="border border-gray-800 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setCollapseImage(!collapseImage)}
                          className="w-full flex items-center justify-between px-4 py-3 bg-[#0d0f14] text-xs font-semibold text-gray-400 hover:text-white transition"
                        >
                          <span>🖼️ EMBED IMAGES & THUMBNAILS</span>
                          <span>{collapseImage ? "＋" : "－"}</span>
                        </button>
                        {!collapseImage && (
                          <div className="p-4 space-y-4 border-t border-gray-800 bg-[#0d0f14]/50">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-gray-400 mb-1">Large Main Image URL</label>
                                <input
                                  type="text"
                                  value={embedImageUrl}
                                  onChange={(e) => setEmbedImageUrl(e.target.value)}
                                  placeholder="https://nexus.xyz/main_banner.jpg"
                                  className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:border-violet-500 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-gray-400 mb-1">Thumbnail Icon URL (Top Right)</label>
                                <input
                                  type="text"
                                  value={embedThumbnailUrl}
                                  onChange={(e) => setEmbedThumbnailUrl(e.target.value)}
                                  placeholder="https://nexus.xyz/thumbnail.jpg"
                                  className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:border-violet-500 focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Collapsible: Footer Block */}
                      <div className="border border-gray-800 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setCollapseFooter(!collapseFooter)}
                          className="w-full flex items-center justify-between px-4 py-3 bg-[#0d0f14] text-xs font-semibold text-gray-400 hover:text-white transition"
                        >
                          <span>📝 FOOTER INFORMATION</span>
                          <span>{collapseFooter ? "＋" : "－"}</span>
                        </button>
                        {!collapseFooter && (
                          <div className="p-4 space-y-4 border-t border-gray-800 bg-[#0d0f14]/50">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-gray-400 mb-1">Footer Text</label>
                                <input
                                  type="text"
                                  value={embedFooter}
                                  onChange={(e) => setEmbedFooter(e.target.value)}
                                  placeholder="Nexus Bot © 2026"
                                  className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:border-violet-500 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-gray-400 mb-1">Footer Icon URL</label>
                                <input
                                  type="text"
                                  value={embedFooterIcon}
                                  onChange={(e) => setEmbedFooterIcon(e.target.value)}
                                  placeholder="https://nexus.xyz/footer_logo.png"
                                  className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:border-violet-500 focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                </div>

                {/* TARGET CHANNELS SELECTOR CARD */}
                <div className="glass-panel p-6 bg-[#1a1d24] border border-gray-800 rounded-lg space-y-4 shadow-lg">
                  <div className="flex items-center justify-between">
                    <h3 className="text-md font-bold text-white flex items-center space-x-2">
                      <span>📍 Target Dispatch Channels</span>
                    </h3>
                    <div className="flex items-center space-x-2 text-xs">
                      <button
                        onClick={() => setTargetChannels(channels.filter(c => c.type === 0).map(c => c.id))}
                        className="text-violet-400 hover:text-violet-300 font-semibold"
                      >
                        Select All
                      </button>
                      <span className="text-gray-600">|</span>
                      <button
                        onClick={() => setTargetChannels([])}
                        className="text-rose-400 hover:text-rose-300 font-semibold"
                      >
                        Clear All
                      </button>
                    </div>
                  </div>

                  {/* Channels tag view */}
                  <div className="flex flex-wrap gap-2 p-3 bg-[#0d0f14] border border-gray-800 rounded-lg min-h-[50px] items-center">
                    {targetChannels.length === 0 ? (
                      <span className="text-xs text-gray-500 italic">No channels selected. Announcement will not be deliverable.</span>
                    ) : (
                      targetChannels.map(cid => {
                        const cObj = channels.find(c => c.id === cid);
                        return (
                          <div key={cid} className="flex items-center space-x-1.5 bg-violet-950/50 border border-violet-800/40 text-violet-300 text-xs px-2.5 py-1 rounded-full">
                            <span>#{cObj ? cObj.name : "deleted-channel"}</span>
                            <button
                              onClick={() => setTargetChannels(targetChannels.filter(id => id !== cid))}
                              className="text-rose-400 hover:text-rose-300 font-bold hover:scale-110 transition ml-1"
                            >
                              ×
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Channel Search drop box */}
                  <div className="relative">
                    <input
                      type="text"
                      value={channelSearch}
                      onChange={(e) => {
                        setChannelSearch(e.target.value);
                        setShowChannelDropdown(true);
                      }}
                      onFocus={() => setShowChannelDropdown(true)}
                      placeholder="🔍 Search and add server channels..."
                      className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-4 py-2 text-sm text-gray-200 focus:border-violet-500 focus:outline-none"
                    />
                    
                    {showChannelDropdown && channelSearch && (
                      <div className="absolute z-20 top-11 left-0 w-full max-h-48 overflow-y-auto bg-[#1a1d24] border border-gray-700 rounded-lg shadow-2xl p-2 space-y-1">
                        {filteredChannels.length === 0 ? (
                          <div className="text-xs text-gray-500 p-2 italic text-center">No text channels found matching search.</div>
                        ) : (
                          filteredChannels.map(c => {
                            const isSelected = targetChannels.includes(c.id);
                            return (
                              <button
                                key={c.id}
                                onClick={() => {
                                  if (isSelected) {
                                    setTargetChannels(targetChannels.filter(id => id !== c.id));
                                  } else {
                                    setTargetChannels([...targetChannels, c.id]);
                                  }
                                  setChannelSearch("");
                                  setShowChannelDropdown(false);
                                }}
                                className={`w-full text-left text-xs px-3 py-2 rounded transition flex items-center justify-between ${
                                  isSelected ? "bg-violet-900/30 text-white" : "hover:bg-[#0d0f14] text-gray-300"
                                }`}
                              >
                                <span>#{c.name}</span>
                                {isSelected && <span className="text-emerald-400 font-bold">✓</span>}
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* REACTION ROLES COMPOSER CARD */}
                <div className="glass-panel p-6 bg-[#1a1d24] border border-gray-800 rounded-lg space-y-4 shadow-lg">
                  <h3 className="text-md font-bold text-white flex items-center space-x-2">
                    <span>🎭 Reaction Roles (Optional)</span>
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Attach emoji reactions to your announcement. When a member clicks the reaction on Discord, the bot automatically grants or toggles the selected role.
                  </p>

                  {/* Form composer row */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-[#0d0f14]/50 border border-gray-800 p-4 rounded-lg">
                    
                    {/* Emoji input */}
                    <div className="relative">
                      <label className="block text-[10px] font-semibold text-gray-400 uppercase mb-2">Emoji</label>
                      <div className="flex space-x-1">
                        <input
                          type="text"
                          value={rrEmoji}
                          onChange={(e) => setRrEmoji(e.target.value)}
                          placeholder="🎉 or <:name:id>"
                          className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setActivePickerTarget(activePickerTarget === "reaction-role" ? null : "reaction-role")}
                          className="bg-[#1a1d24] border border-gray-800 hover:bg-gray-800 text-sm px-2 py-1 rounded"
                          title="Pick Emoji"
                        >
                          😀
                        </button>
                      </div>
                    </div>

                    {/* Role select */}
                    <div className="flex flex-col space-y-1 w-full">
                      <label className="text-[10px] font-semibold text-gray-400 uppercase mb-1 block">Target Role</label>
                      <CustomSelect
                        value={rrRoleId}
                        onChange={setRrRoleId}
                        placeholder="Select Role"
                        options={[
                          { value: "", label: "-- Select Role --" },
                          ...roles.map(r => ({ value: r.id, label: `@${r.name}` }))
                        ]}
                      />
                    </div>

                    {/* Action type */}
                    <div className="flex flex-col space-y-1 w-full">
                      <label className="text-[10px] font-semibold text-gray-400 uppercase mb-1 block">Action Type</label>
                      <CustomSelect
                        value={rrActionType}
                        onChange={setRrActionType}
                        placeholder="Select Action Mode"
                        options={[
                          { value: "toggle", label: "Toggle Role (add/remove)" },
                          { value: "add", label: "Add Role Only (get role)" }
                        ]}
                      />
                    </div>

                    {/* Confirm add button */}
                    <button
                      onClick={addReactionRole}
                      className="w-full bg-violet-600 hover:bg-[#c2185b] text-white text-xs font-bold py-2 px-4 rounded-lg transition"
                    >
                      ＋ Add Role Binding
                    </button>
                  </div>

                  {/* Active reaction role bindings in composer */}
                  {reactionRoles.length > 0 && (
                    <div className="border border-gray-800 rounded-lg overflow-hidden">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#0d0f14] text-gray-400 font-semibold border-b border-gray-800">
                            <th className="p-3">Emoji</th>
                            <th className="p-3">Role</th>
                            <th className="p-3">Action Mode</th>
                            <th className="p-3 text-right">Remove</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800 bg-[#0d0f14]/20">
                          {reactionRoles.map((rr, idx) => {
                            const roleObj = roles.find(r => r.id === rr.role_id);
                            return (
                              <tr key={idx} className="hover:bg-gray-800/10">
                                <td className="p-3 font-mono text-sm">{rr.emoji}</td>
                                <td className="p-3 font-semibold text-violet-400">@{roleObj ? roleObj.name : "deleted-role"}</td>
                                <td className="p-3 capitalize text-gray-300">{rr.action_type} Role</td>
                                <td className="p-3 text-right">
                                  <button
                                    onClick={() => removeReactionRoleComposer(rr.emoji)}
                                    className="text-rose-400 hover:text-rose-300 font-bold px-2 py-1"
                                  >
                                    🗑️ Remove
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* DISPATCH ACTION BAR */}
                <div className="flex justify-end space-x-4">
                  <button
                    onClick={() => {
                      if (!messageContent && !embedTitle && !embedDescription) {
                        showAlert("error", "Cannot send an empty announcement.");
                        return;
                      }
                      setShowConfirmModal(true);
                    }}
                    className="bg-violet-600 hover:bg-[#c2185b] text-white font-bold text-sm px-6 py-3 rounded-lg shadow-xl shadow-[#7c3aed]/10 transform hover:scale-[1.02] active:scale-95 transition"
                  >
                    📢 Dispatch Announcement
                  </button>
                </div>

              </div>

              {/* LIVE DISCORD RENDER MOCK (5 columns) */}
              <div className="xl:col-span-5 sticky top-6 space-y-4">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Live Discord Desktop Preview</h3>
                
                {/* Discord Preview Panel */}
                <div className="bg-[#313338] text-[#dbdee1] rounded-lg p-5 shadow-2xl font-sans text-[15px] space-y-3 border border-gray-900">
                  
                  {/* Top bot identity row */}
                  <div className="flex items-start space-x-3.5">
                    <div className="w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold text-sm select-none shadow-md">
                      N
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-white hover:underline cursor-pointer">Nexus Bot</span>
                        <span className="bg-[#5865f2] text-white text-[10px] font-bold px-1.5 py-0.5 rounded uppercase select-none tracking-wider flex items-center h-4.5 align-middle">
                          Bot
                        </span>
                        <span className="text-gray-400 text-xs select-none">Today at {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>

                      {/* Main Message Content */}
                      {(messageType === "plain" || messageType === "embed_text") && (
                        <div className="text-[#dbdee1] mt-1 break-words">
                          {renderParsedText(messageContent)}
                        </div>
                      )}

                      {/* Rich Embed Mock */}
                      {(messageType === "embed" || messageType === "embed_text") && (
                        <div 
                          className="border-l-4 rounded-r bg-[#2b2d31] p-3.5 mt-2.5 max-w-[520px] transition-all duration-300"
                          style={{ borderLeftColor: embedColor }}
                        >
                          <div className="flex space-x-4 justify-between">
                            <div className="flex-1 min-w-0 space-y-1.5">
                              
                              {/* Embed Author */}
                              {embedAuthor && (
                                <div className="flex items-center space-x-2 text-xs font-semibold text-white">
                                  {embedAuthorIcon && (
                                    <img 
                                      src={embedAuthorIcon} 
                                      alt="" 
                                      className="w-5 h-5 rounded-full object-cover"
                                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                                    />
                                  )}
                                  <span>{embedAuthor}</span>
                                </div>
                              )}

                              {/* Embed Title */}
                              {embedTitle && (
                                <div className="font-bold text-white text-md hover:underline cursor-pointer">
                                  {embedTitleUrl ? (
                                    <a href={embedTitleUrl} target="_blank" rel="noopener noreferrer" className="text-[#00a8fc]">
                                      {embedTitle}
                                    </a>
                                  ) : (
                                    embedTitle
                                  )}
                                </div>
                              )}

                              {/* Embed Description */}
                              {embedDescription && (
                                <div className="text-[#dbdee1] text-[14px]">
                                  {renderParsedText(embedDescription)}
                                </div>
                              )}

                            </div>

                            {/* Thumbnail */}
                            {embedThumbnailUrl && (
                              <img
                                src={embedThumbnailUrl}
                                alt=""
                                className="w-20 h-20 rounded object-cover flex-shrink-0"
                                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                              />
                            )}
                          </div>

                          {/* Large Image */}
                          {embedImageUrl && (
                            <img
                              src={embedImageUrl}
                              alt=""
                              className="mt-3 rounded max-h-[300px] object-cover max-w-full"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                            />
                          )}

                          {/* Footer */}
                          {embedFooter && (
                            <div className="flex items-center space-x-2 text-xs text-gray-400 mt-3 border-t border-gray-700/30 pt-2">
                              {embedFooterIcon && (
                                <img
                                  src={embedFooterIcon}
                                  alt=""
                                  className="w-4 h-4 rounded-full object-cover"
                                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                                />
                              )}
                              <span>{embedFooter}</span>
                            </div>
                          )}

                        </div>
                      )}

                      {/* Reaction buttons list */}
                      {reactionRoles.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3 select-none">
                          {reactionRoles.map((rr, idx) => (
                            <div key={idx} className="flex items-center space-x-1.5 bg-[#2b2d31] hover:bg-[#35373c] border border-[#3f4147] rounded-md px-2.5 py-1 text-sm font-medium cursor-pointer transition select-none">
                              <span>{rr.emoji}</span>
                              <span className="text-gray-400 text-xs">1</span>
                            </div>
                          ))}
                        </div>
                      )}

                    </div>
                  </div>

                </div>
              </div>

            </div>
          )}

          {activeTab === "history" && (
            <div className="glass-panel p-6 bg-[#1a1d24] border border-gray-800 rounded-lg shadow-lg space-y-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-gray-800 pb-4">
                <h3 className="text-lg font-bold text-white">📋 Sent Announcements Log</h3>
                
                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <CustomSelect
                    value={historyFilterChannel}
                    onChange={setHistoryFilterChannel}
                    placeholder="All Channels"
                    options={[
                      { value: "", label: "All Channels" },
                      ...channels.filter(c => c.type === 0).map(c => ({ value: c.id, label: `#${c.name}` }))
                    ]}
                  />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="🔍 Search snippets..."
                    className="bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-300 focus:outline-none"
                  />
                </div>
              </div>

              {/* Table */}
              {history.length === 0 ? (
                <div className="text-center py-12 text-gray-500 italic text-sm">No past announcements detected in this guild.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#0d0f14] text-gray-400 font-semibold border-b border-gray-800">
                        <th className="p-4">Sent At / Dispatcher</th>
                        <th className="p-4">Message Preview</th>
                        <th className="p-4">Target Channels</th>
                        <th className="p-4 text-center">Reaction Roles</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800 bg-[#0d0f14]/10">
                      {history
                        .filter(a => {
                          if (historyFilterChannel && !a.target_channels.includes(historyFilterChannel)) return false;
                          if (historySearch) {
                            const cText = (a.message_content || "") + (a.embed_title || "") + (a.embed_description || "");
                            if (!cText.toLowerCase().includes(historySearch.toLowerCase())) return false;
                          }
                          return true;
                        })
                        .map(a => (
                          <tr key={a.id} className="hover:bg-gray-800/10 transition">
                            <td className="p-4 space-y-1 select-none">
                              <div className="text-white font-medium text-xs">
                                {new Date(a.sent_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                              </div>
                              <div className="text-xs text-gray-500 font-light">By: {a.sent_by}</div>
                            </td>
                            <td className="p-4 max-w-[280px]">
                              <div className="truncate text-xs text-gray-300 font-light leading-relaxed">
                                {a.message_type === "plain" 
                                  ? a.message_content 
                                  : a.embed_title || a.embed_description || "Embed Template"}
                              </div>
                              <div className="text-[10px] text-gray-500 capitalize">{a.message_type.replace("_", " + ")}</div>
                            </td>
                            <td className="p-4">
                              <div className="flex flex-wrap gap-1">
                                {a.target_channels.map(cid => {
                                  const cObj = channels.find(c => c.id === cid);
                                  const msgId = a.message_ids ? a.message_ids[cid] : null;
                                  return (
                                    <div key={cid} className="flex items-center space-x-1">
                                      {msgId ? (
                                        <a
                                          href={`https://discord.com/channels/${guildId}/${cid}/${msgId}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-xs text-[#00a8fc] hover:underline"
                                          title="View original message in Discord"
                                        >
                                          #{cObj ? cObj.name : "channel"} 🔗
                                        </a>
                                      ) : (
                                        <span className="text-xs text-gray-400">
                                          #{cObj ? cObj.name : "channel"}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </td>
                            <td className="p-4 text-center font-bold text-violet-400 select-none">
                              {a.reaction_role_count > 0 ? `✅ ${a.reaction_role_count}` : "❌"}
                            </td>
                            <td className="p-4 text-right">
                              <button
                                onClick={() => deleteHistoryEntry(a.id)}
                                className="text-rose-400 hover:text-rose-300 text-xs font-semibold px-2 py-1 rounded"
                              >
                                🗑️ Remove Log
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === "reaction-roles" && (
            <div className="glass-panel p-6 bg-[#1a1d24] border border-gray-800 rounded-lg shadow-lg space-y-6">
              <h3 className="text-lg font-bold text-white border-b border-gray-800 pb-4">🎭 Active Reaction Role Dispatch List</h3>
              
              {reactionRoleLogs.length === 0 ? (
                <div className="text-center py-12 text-gray-500 italic text-sm">No active reaction roles detected across messages.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#0d0f14] text-gray-400 font-semibold border-b border-gray-800">
                        <th className="p-4">Message Source</th>
                        <th className="p-4">Channel</th>
                        <th className="p-4 text-center">Emoji</th>
                        <th className="p-4">Assigned Role</th>
                        <th className="p-4">Mode</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800 bg-[#0d0f14]/10">
                      {reactionRoleLogs.map(rr => {
                        const cObj = channels.find(c => c.id === rr.channel_id);
                        const roleObj = roles.find(r => r.id === rr.role_id);
                        return (
                          <tr key={rr.id} className="hover:bg-gray-800/10 transition">
                            <td className="p-4 max-w-[200px]">
                              <div className="truncate font-semibold text-xs text-gray-300">{rr.message_preview}</div>
                              <a
                                href={`https://discord.com/channels/${guildId}/${rr.channel_id}/${rr.message_id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] text-[#00a8fc] hover:underline"
                              >
                                msg: {rr.message_id} 🔗
                              </a>
                            </td>
                            <td className="p-4 text-xs text-gray-400">#{cObj ? cObj.name : "deleted-channel"}</td>
                            <td className="p-4 text-center font-mono text-lg select-all">{rr.emoji}</td>
                            <td className="p-4 text-xs font-semibold text-violet-400">@{roleObj ? roleObj.name : "deleted-role"}</td>
                            <td className="p-4 text-xs capitalize">{rr.action_type} Role</td>
                            <td className="p-4 text-right">
                              <button
                                onClick={() => deleteReactionRoleActive(rr.id)}
                                className="text-rose-400 hover:text-rose-300 text-xs font-semibold px-2 py-1 rounded"
                                title="Removes bot reaction listener and removes reaction from message"
                              >
                                ❌ Remove Listener
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      )}

      {/* DISPATCH CONFIRMATION MODAL */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#1a1d24] border border-gray-800 rounded-lg p-6 max-w-md w-full space-y-6 shadow-2xl animate-scale-up">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <span>📢 Send Announcement Confirmation</span>
              </h3>
              <p className="text-sm text-gray-400 mt-2">
                You are about to dispatch this announcement simultaneously to the following channels:
              </p>
            </div>

            {/* Target list */}
            <div className="bg-[#0d0f14] border border-gray-800 rounded-lg p-3 max-h-36 overflow-y-auto space-y-1">
              {targetChannels.map(cid => {
                const cObj = channels.find(c => c.id === cid);
                return (
                  <div key={cid} className="text-xs text-violet-400 font-semibold">
                    # {cObj ? cObj.name : "channel"}
                  </div>
                );
              })}
            </div>

            {reactionRoles.length > 0 && (
              <div className="text-xs text-gray-400">
                Note: <span className="text-violet-400 font-bold">{reactionRoles.length} reaction roles</span> will be attached to each sent copy automatically.
              </div>
            )}

            <div className="flex space-x-3 justify-end">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="bg-gray-800 hover:bg-gray-700 text-xs font-semibold px-4 py-2.5 rounded-lg text-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={triggerSend}
                disabled={saving}
                className="bg-violet-600 hover:bg-[#c2185b] text-xs font-bold px-5 py-2.5 rounded-lg text-white transition flex items-center space-x-2"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-t border-white"></div>
                    <span>Sending...</span>
                  </>
                ) : (
                  <span>Yes, Confirm Send!</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP EMOJI PICKER MODAL */}
      {activePickerTarget !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setActivePickerTarget(null)}>
          <div 
            className="bg-[#1C1C1E] border border-white/10 rounded-2xl max-w-sm w-full p-0 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()} // stop close on content click
          >
            <div className="flex items-center justify-between border-b border-white/5 p-4 bg-[#1C1C1E]">
              <h4 className="text-sm font-bold text-white font-outfit">😀 Insert Emojis</h4>
              <button onClick={() => setActivePickerTarget(null)} className="text-gray-500 hover:text-white font-bold text-base leading-none">×</button>
            </div>
            <div className="p-2 h-[380px] bg-[#1C1C1E]">
              <AppleEmojiPicker 
                onSelect={(emoji) => {
                  handleEmojiSelect(emoji);
                  setActivePickerTarget(null);
                }} 
                customEmojis={customEmojis}
                onClose={() => setActivePickerTarget(null)}
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
