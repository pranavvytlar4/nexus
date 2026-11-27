"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { fetchJsonWithCache, getApiBase, readSessionCache, writeSessionCache } from "@/lib/api";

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
  const apiBase = getApiBase();
  const fallbackRef = useRef(initialFallback);
  fallbackRef.current = initialFallback;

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
    const fallback = fallbackRef.current;

    const modCacheKey = `nexus_mod:${endpointPath}`;
    const chCacheKey = `nexus_ch:${guildId}`;
    const roleCacheKey = `nexus_roles:${guildId}`;

    const applyModulePayload = (data: any) => {
      const s = data?.settings ? { ...fallback, ...data.settings } : { ...fallback, ...data };
      setSettings(s);
      setIsOwner(Boolean(data?.is_owner));
      setCanEdit(data?.can_edit !== undefined ? Boolean(data.can_edit) : true);
      setIsPremium(Boolean(data?.is_premium));
      setChannelWarning(data?.channel_warning || null);
      setExtraMeta(data || {});
    };

    const cachedMod = readSessionCache<any>(modCacheKey, 180000);
    if (cachedMod) {
      applyModulePayload(cachedMod);
    }
    const cachedCh = readSessionCache<GuildChannel[]>(chCacheKey, 300000);
    if (Array.isArray(cachedCh)) setChannels(cachedCh);
    const cachedRoles = readSessionCache<GuildRole[]>(roleCacheKey, 300000);
    if (Array.isArray(cachedRoles)) setRoles(cachedRoles.filter((r) => r.name !== "@everyone"));

    // Fetch module settings independently so channels/roles never block page rendering
    const modController = new AbortController();
    const modTimer = setTimeout(() => modController.abort(), 18000);
    fetch(`${apiBase}${endpointPath}`, { headers, signal: modController.signal })
      .then(async (modRes) => {
        if (modRes.ok) {
          const data = await modRes.json();
          writeSessionCache(modCacheKey, data);
          applyModulePayload(data);
        } else {
          setSettings((prev) => prev || { ...fallback });
        }
      })
      .catch(() => {
        setSettings((prev) => prev || { ...fallback });
      })
      .finally(() => clearTimeout(modTimer));

    // Fetch channels & roles concurrently in background with 5-minute shared session cache
    fetchJsonWithCache<GuildChannel[]>(chCacheKey, `${apiBase}/api/guilds/${guildId}/channels`, headers, 300000)
      .then((chData) => {
        if (Array.isArray(chData)) setChannels(chData);
      })
      .catch(() => {});

    fetchJsonWithCache<GuildRole[]>(roleCacheKey, `${apiBase}/api/guilds/${guildId}/roles`, headers, 300000)
      .then((rData) => {
        if (Array.isArray(rData)) setRoles(rData.filter((r: GuildRole) => r.name !== "@everyone"));
      })
      .catch(() => {});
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
        const modCacheKey = `nexus_mod:${endpointPath}`;
        if (data.settings) {
          const merged = { ...fallbackRef.current, ...data.settings };
          setSettings(merged);
          writeSessionCache(modCacheKey, {
            ...extraMeta,
            ...data,
            settings: merged,
          });
        } else {
          writeSessionCache(modCacheKey, {
            ...extraMeta,
            ...data,
            settings: payload,
          });
        }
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
