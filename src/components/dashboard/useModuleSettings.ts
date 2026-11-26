"use client";

import { useState, useEffect, useCallback } from "react";

export interface GuildChannel {
  id: string;
  name: string;
  type?: number;
}

export interface GuildRole {
  id: string;
  name: string;
  color?: number;
}

export function useModuleSettings<T extends Record<string, any>>(
  guildId: string,
  endpointPath: string,
  initialFallback: T,
  saveMethod: "PUT" | "POST" = "PUT"
) {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const [settings, setSettings] = useState<T | null>(null);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [isOwner, setIsOwner] = useState(false);
  const [canEdit, setCanEdit] = useState(true);
  const [isPremium, setIsPremium] = useState(false);
  const [channelWarning, setChannelWarning] = useState<string | null>(null);
  const [extraMeta, setExtraMeta] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"success" | "error" | null>(null);
  const [saveErrorText, setSaveErrorText] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    if (!token || !guildId) return;
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [modRes, chRes, roleRes] = await Promise.all([
        fetch(`${apiBase}${endpointPath}`, { headers }),
        fetch(`${apiBase}/api/guilds/${guildId}/channels`, { headers }),
        fetch(`${apiBase}/api/guilds/${guildId}/roles`, { headers }),
      ]);

      if (modRes.ok) {
        const data = await modRes.json();
        const s = data.settings ? { ...initialFallback, ...data.settings } : { ...initialFallback, ...data };
        setSettings(s);
        setIsOwner(Boolean(data.is_owner));
        setCanEdit(data.can_edit !== undefined ? Boolean(data.can_edit) : true);
        setIsPremium(Boolean(data.is_premium));
        setChannelWarning(data.channel_warning || null);
        setExtraMeta(data);
      } else {
        setSettings({ ...initialFallback });
      }

      if (chRes.ok) {
        const chData = await chRes.json();
        setChannels(Array.isArray(chData) ? chData : []);
      }
      if (roleRes.ok) {
        const rData = await roleRes.json();
        setRoles(Array.isArray(rData) ? rData.filter((r: GuildRole) => r.name !== "@everyone") : []);
      }
    } catch {
      setSettings((prev) => prev || { ...initialFallback });
    }
  }, [apiBase, endpointPath, guildId]);

  useEffect(() => {
    reload();
  }, [reload]);

  const saveSettings = async (overridePayload?: T) => {
    const payload = overridePayload || settings;
    if (!payload) return false;
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    if (!token) return false;

    setSaving(true);
    setSaveStatus(null);
    setSaveErrorText(null);
    try {
      const res = await fetch(`${apiBase}${endpointPath}`, {
        method: saveMethod,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings({ ...initialFallback, ...data.settings });
        setSaveStatus("success");
        setTimeout(() => setSaveStatus(null), 3500);
        return true;
      } else {
        const err = await res.json().catch(() => ({}));
        setSaveErrorText(err.detail || "Failed to save settings");
        setSaveStatus("error");
        return false;
      }
    } catch {
      setSaveErrorText("Connection error");
      setSaveStatus("error");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const callAction = async (path: string, body: any = {}, method: "POST" | "PUT" | "PATCH" | "DELETE" | "GET" = "POST") => {
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    if (!token) return null;
    const opts: RequestInit = {
      method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    };
    if (method !== "GET" && method !== "DELETE") {
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(`${apiBase}${path}`, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Request failed");
    return data;
  };

  return {
    apiBase,
    settings,
    setSettings,
    channels,
    roles,
    isOwner,
    canEdit,
    isPremium,
    channelWarning,
    extraMeta,
    saving,
    saveStatus,
    saveErrorText,
    saveSettings,
    reload,
    callAction,
  };
}
