"use client";

import React, { useState, useEffect } from "react";
import { ColorPicker } from "@/components/ui/color-picker";

export function ColorField({
  label = "Embed Color",
  value,
  onChange,
  disabled = false,
}: {
  label?: string;
  value: string;
  onChange: (hex: string) => void;
  disabled?: boolean;
}) {
  const safeHex = (value || "#7c3aed").startsWith("#") ? value || "#7c3aed" : `#${value}`;
  return (
    <div className="flex flex-col space-y-1">
      {label && <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">{label}</label>}
      <div className="flex space-x-2">
        <ColorPicker value={safeHex as `#${string}`} onValueChange={(val) => !disabled && onChange(val.hex)}>
          <button
            type="button"
            disabled={disabled}
            className="w-10 h-9 rounded border border-white/10 cursor-pointer transition-transform hover:scale-105 shrink-0 disabled:opacity-50"
            style={{ backgroundColor: safeHex }}
            aria-label={label}
          />
        </ColorPicker>
        <input
          type="text"
          maxLength={7}
          disabled={disabled}
          className="glass-input text-xs p-2 flex-grow uppercase font-mono"
          value={safeHex}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Select option...",
  disabled = false,
}: {
  value: string;
  onChange: (val: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const selectedOption = options.find((o) => o.value === value);

  useEffect(() => {
    if (!isOpen) return;
    const handleClose = () => setIsOpen(false);
    window.addEventListener("click", handleClose);
    return () => window.removeEventListener("click", handleClose);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) setSearchTerm("");
  }, [isOpen]);

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative text-left w-full" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className="glass-input text-xs p-2.5 w-full flex items-center justify-between cursor-pointer focus:border-violet-500 hover:bg-white/5 transition text-left disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="truncate text-gray-200 select-none">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span
          className="text-gray-400 text-[8px] ml-2 shrink-0 transition-transform duration-200 select-none"
          style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
        >
          ▼
        </span>
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1.5 w-full max-h-60 overflow-y-auto glass-panel bg-[#0f0f18]/95 backdrop-blur-md border border-white/10 rounded-xl p-1 shadow-2xl no-scrollbar flex flex-col">
          {options.length >= 6 && (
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

export function MultiSelectPills({
  values,
  onChange,
  options,
  placeholder = "Add item...",
  disabled = false,
}: {
  values: string[];
  onChange: (vals: string[]) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
}) {
  const safeValues = Array.isArray(values) ? values : [];
  const available = options.filter((o) => o.value && !safeValues.includes(o.value));

  return (
    <div className="space-y-2">
      <CustomSelect
        value=""
        disabled={disabled}
        placeholder={placeholder}
        options={available}
        onChange={(val) => {
          if (val && !safeValues.includes(val)) onChange([...safeValues, val]);
        }}
      />
      {safeValues.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {safeValues.map((id) => {
            const opt = options.find((o) => o.value === id);
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-200 text-[11px]"
              >
                <span className="truncate max-w-[160px]">{opt ? opt.label : id}</span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => onChange(safeValues.filter((v) => v !== id))}
                    className="text-gray-400 hover:text-red-400 font-bold cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ModuleHeader({
  title,
  emoji,
  breadcrumb,
  description,
  enabled,
  onToggleEnabled,
  onSave,
  saving,
  saveStatus,
  saveErrorText,
  ownerOnlyEdit,
  onToggleOwnerOnly,
  isOwner,
  canEdit,
  extraActions,
}: {
  title: string;
  emoji: string;
  breadcrumb: string;
  description: string;
  enabled?: boolean;
  onToggleEnabled?: (v: boolean) => void;
  onSave?: () => void;
  saving?: boolean;
  saveStatus?: "success" | "error" | null;
  saveErrorText?: string | null;
  ownerOnlyEdit?: boolean;
  onToggleOwnerOnly?: (v: boolean) => void;
  isOwner?: boolean;
  canEdit?: boolean;
  extraActions?: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <div className="text-xs text-gray-400 mb-1 flex items-center space-x-2 select-none">
            <span>Modules</span>
            <span>/</span>
            <span className="text-violet-400 font-medium">{breadcrumb}</span>
            {isOwner && (
              <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold">
                👑 Server Owner
              </span>
            )}
          </div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-300">
            {emoji} {title}
          </h2>
          <p className="text-sm text-gray-400 mt-0.5">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-2.5 shadow self-start xl:self-auto">
          {onToggleEnabled && enabled !== undefined && (
            <div className="flex items-center space-x-2 select-none">
              <span className="text-xs font-semibold text-gray-300">Module Status</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={enabled}
                  onChange={(e) => onToggleEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-white/10 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600" />
              </label>
            </div>
          )}

          {onToggleOwnerOnly && ownerOnlyEdit !== undefined && (
            <>
              <div className="h-6 w-px bg-white/10 hidden sm:block" />
              <div
                className="flex items-center space-x-2 select-none"
                title={isOwner ? "Restrict editing strictly to Server Owner" : "Only Server Owner can change this lock"}
              >
                <span className="text-xs font-semibold text-amber-300">👑 Owner Lock</span>
                <label className={`relative inline-flex items-center ${isOwner ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}>
                  <input
                    type="checkbox"
                    disabled={!isOwner}
                    checked={ownerOnlyEdit}
                    onChange={(e) => isOwner && onToggleOwnerOnly(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-white/10 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500" />
                </label>
              </div>
            </>
          )}

          {extraActions}

          {onSave && (
            <>
              <div className="h-6 w-px bg-white/10 hidden sm:block" />
              <div className="flex items-center space-x-2 shrink-0">
                {saveStatus === "success" && (
                  <span className="text-xs text-emerald-400 font-semibold animate-pulse mr-1">✓ Saved</span>
                )}
                {saveStatus === "error" && (
                  <span className="text-xs text-red-400 font-semibold mr-1">✗ {saveErrorText || "Error"}</span>
                )}
                <button
                  type="button"
                  onClick={onSave}
                  disabled={saving || canEdit === false}
                  className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 disabled:opacity-50 cursor-pointer shadow-md shadow-violet-500/10"
                >
                  {saving ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {canEdit === false && (
        <div className="p-4 bg-amber-950/20 border border-amber-500/30 rounded-xl text-amber-200 text-xs flex items-center space-x-3">
          <span className="text-base">🔒</span>
          <div>
            <strong className="font-bold">Owner-Only Lock Active:</strong> The Discord Server Owner has locked editing for this module strictly to the Server Owner. You can view settings in read-only mode.
          </div>
        </div>
      )}
    </div>
  );
}

export function ChannelWarningBanner({ warning, label = "Target Channel" }: { warning: string | null; label?: string }) {
  if (!warning) return null;
  return (
    <div className="p-4 bg-red-950/20 border border-red-500/30 rounded-xl text-red-200 text-xs flex items-center space-x-3">
      <span className="text-base">⚠️</span>
      <div>
        <strong className="font-bold">{label} Warning:</strong>{" "}
        {warning === "dead_channel" && "The configured channel has been deleted or is invisible to the bot."}
        {warning === "invalid_channel_type" && "The configured channel type does not match what this module expects."}
        {warning === "bot_lacks_permissions" && "The bot lacks permissions to access server channels."}
        {warning === "guild_not_found" && "The bot is not currently present in this server."}
        {!["dead_channel", "invalid_channel_type", "bot_lacks_permissions", "guild_not_found"].includes(warning) && warning}
      </div>
    </div>
  );
}

export function SettingCard({
  emoji,
  title,
  children,
  action,
}: {
  emoji: string;
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <h3 className="text-md font-bold text-white flex items-center space-x-2">
          <span>{emoji}</span> <span>{title}</span>
        </h3>
        {action}
      </div>
      {children}
    </div>
  );
}

export function ToggleRow({
  label,
  description,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between p-4 bg-white/2 border border-white/5 rounded-xl hover:border-white/10 transition">
      <div className="pr-4">
        <label className="text-xs font-bold text-white uppercase tracking-wider block">{label}</label>
        <span className="text-[11px] text-gray-400 block mt-0.5">{description}</span>
      </div>
      <label className={`relative inline-flex items-center shrink-0 ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}>
        <input
          type="checkbox"
          disabled={disabled}
          checked={Boolean(checked)}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-9 h-5 bg-white/10 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600" />
      </label>
    </div>
  );
}

export function OptionCards<T extends string>({
  label,
  value,
  onChange,
  options,
  disabled = false,
}: {
  label: string;
  value: T;
  onChange: (val: T) => void;
  options: { value: T; label: string; desc: string }[];
  disabled?: boolean;
}) {
  return (
    <div className="space-y-3">
      <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">{label}</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 select-none">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <div
              key={opt.value}
              onClick={() => !disabled && onChange(opt.value)}
              className={`p-4 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between min-h-[82px] ${
                disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
              } ${
                active
                  ? "bg-pink-500/10 border-violet-500/50 shadow shadow-violet-500/5"
                  : "bg-white/2 border-white/5 hover:bg-white/5 hover:border-white/10"
              }`}
            >
              <span className="font-bold text-white text-xs block mb-1">{opt.label}</span>
              <span className="text-[10px] text-gray-400 leading-normal font-light">{opt.desc}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AccordionSection({
  emoji,
  title,
  defaultOpen = false,
  children,
}: {
  emoji: string;
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-white/5 rounded-xl overflow-hidden bg-black/10">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full p-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-300 hover:bg-[#1a1d24] transition select-none cursor-pointer"
      >
        <span className="flex items-center space-x-2">
          <span>{emoji}</span> <span>{title}</span>
        </span>
        <span className={`transform transition-transform text-[9px] text-gray-500 ${open ? "rotate-90" : ""}`}>▶</span>
      </button>
      {open && <div className="p-4 border-t border-white/5 space-y-4 bg-[#11131a]/50">{children}</div>}
    </div>
  );
}

export function PlaceholderGuide({
  items,
}: {
  items: { tag: string; desc: string; example: string }[];
}) {
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-5 shadow-xl space-y-4 text-left">
      <div className="border-b border-white/5 pb-2">
        <h4 className="text-xs font-bold text-violet-300 uppercase tracking-wider flex items-center space-x-1.5">
          <span>💡</span> <span>Variable & Placeholder Reference</span>
        </h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 select-none">
        {items.map((item) => (
          <div
            key={item.tag}
            onClick={() => {
              navigator.clipboard?.writeText(item.tag);
              setCopied(item.tag);
              setTimeout(() => setCopied(null), 1500);
            }}
            className="p-3 bg-[#14161d] hover:bg-[#1c1e2a] border border-white/5 hover:border-violet-500/30 rounded-xl flex flex-col justify-between space-y-1 transition cursor-pointer"
          >
            <div className="flex justify-between items-center">
              <span className="text-violet-400 font-mono text-xs font-semibold">{item.tag}</span>
              {copied === item.tag ? (
                <span className="text-[9px] font-bold text-emerald-400">Copied!</span>
              ) : (
                <span className="text-[9px] text-gray-500">Copy</span>
              )}
            </div>
            <span className="text-[11px] text-gray-300">{item.desc}</span>
            <span className="text-[9px] text-gray-500 font-mono italic">Eg: {item.example}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ModuleSaveBar({
  onSave,
  saving,
  saveStatus,
  canEdit = true,
  label = "Save Settings",
}: {
  onSave: () => void;
  saving: boolean;
  saveStatus: "success" | "error" | null;
  canEdit?: boolean;
  label?: string;
}) {
  return (
    <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between shadow-xl">
      <span className="text-[11px] text-gray-400 font-light">
        Verify your configuration in the live Discord preview on the right before saving.
      </span>
      <div className="flex items-center space-x-2.5 shrink-0 self-end">
        {saveStatus === "success" && <span className="text-xs text-emerald-400 font-semibold animate-pulse">✓ Saved</span>}
        {saveStatus === "error" && <span className="text-xs text-red-400 font-semibold">✗ Failed</span>}
        <button
          type="button"
          onClick={onSave}
          disabled={saving || !canEdit}
          className="px-6 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition disabled:opacity-50 cursor-pointer shadow-md"
        >
          {saving ? "Saving..." : label}
        </button>
      </div>
    </div>
  );
}

export function DiscordPreviewShell({
  channelName = "general",
  eventLabel = "Live Preview",
  messageContent,
  embedColor = "#7c3aed",
  embedTitle,
  embedDescription,
  embedFields = [],
  embedFooter,
  embedThumbnailUrl,
  embedImageUrl,
  buttons = [],
  extraContent,
}: {
  channelName?: string;
  eventLabel?: string;
  messageContent?: string | null;
  embedColor?: string;
  embedTitle?: string | null;
  embedDescription?: string | null;
  embedFields?: { name: string; value: string; inline?: boolean }[];
  embedFooter?: string | null;
  embedThumbnailUrl?: string | null;
  embedImageUrl?: string | null;
  buttons?: { label: string; emoji?: string; style?: "primary" | "success" | "danger" | "secondary" }[];
  extraContent?: React.ReactNode;
}) {
  const btnColors = {
    primary: "bg-[#5865f2] text-white",
    success: "bg-[#248046] text-white",
    danger: "bg-[#da373c] text-white",
    secondary: "bg-[#4e5058] text-white",
  };
  return (
    <div className="lg:col-span-5 glass-panel p-5 space-y-4 h-fit sticky top-6 shadow-xl text-left">
      <div className="flex items-center justify-between border-b border-white/5 pb-2 select-none">
        <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5">
          <span>👁️</span> <span>Discord Live Preview</span>
        </h4>
        <span className="text-[9px] text-gray-500 uppercase tracking-widest font-mono">{eventLabel}</span>
      </div>

      <div className="border border-white/10 rounded-xl overflow-hidden shadow-2xl bg-[#313338] text-left">
        <div className="bg-[#2b2d31] px-3.5 py-2 flex items-center justify-between text-[11px] text-gray-300 border-b border-black/15 select-none">
          <div className="flex items-center space-x-1.5 font-semibold">
            <span className="text-gray-400 text-sm">#</span>
            <span>{channelName}</span>
          </div>
          <span className="bg-[#1e1f22] px-2 py-0.5 rounded text-[10px] text-gray-400">Discord Preview</span>
        </div>

        <div className="p-4 flex space-x-3 items-start">
          <div className="w-9 h-9 rounded-full bg-violet-600/30 border border-violet-500/30 shrink-0 flex items-center justify-center font-bold text-violet-200 text-xs">
            NX
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-semibold text-white">Nexus</span>
              <span className="bg-[#5865f2] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">APP</span>
              <span className="text-[10px] text-gray-400">Today at 9:30 PM</span>
            </div>

            {messageContent && (
              <p className="text-xs text-gray-200 whitespace-pre-wrap break-words leading-relaxed">{messageContent}</p>
            )}

            {(embedTitle || embedDescription || embedFields.length > 0) && (
              <div
                className="bg-[#2b2d31] rounded-r-lg rounded-l-sm p-3.5 border-l-4 space-y-2 max-w-full"
                style={{ borderLeftColor: embedColor || "#7c3aed" }}
              >
                <div className="flex justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    {embedTitle && <div className="text-sm font-bold text-white break-words">{embedTitle}</div>}
                    {embedDescription && (
                      <div className="text-xs text-gray-300 whitespace-pre-wrap break-words leading-relaxed">
                        {embedDescription}
                      </div>
                    )}
                  </div>
                  {embedThumbnailUrl && (
                    <img src={embedThumbnailUrl} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0 border border-white/10" />
                  )}
                </div>

                {embedFields.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {embedFields.map((f, idx) => (
                      <div key={idx} className={f.inline === false ? "col-span-2" : "col-span-1"}>
                        <div className="text-[11px] font-bold text-white">{f.name}</div>
                        <div className="text-[11px] text-gray-300 whitespace-pre-wrap break-words">{f.value}</div>
                      </div>
                    ))}
                  </div>
                )}

                {embedImageUrl && (
                  <img src={embedImageUrl} alt="" className="w-full max-h-44 rounded-lg object-cover border border-white/10 mt-2" />
                )}

                {embedFooter && (
                  <div className="text-[10px] text-gray-400 pt-1 border-t border-white/5">{embedFooter}</div>
                )}
              </div>
            )}

            {buttons.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {buttons.map((b, i) => (
                  <span
                    key={i}
                    className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium ${
                      btnColors[b.style || "primary"]
                    }`}
                  >
                    {b.emoji && <span>{b.emoji}</span>}
                    <span>{b.label}</span>
                  </span>
                ))}
              </div>
            )}

            {extraContent}
          </div>
        </div>
      </div>
    </div>
  );
}
