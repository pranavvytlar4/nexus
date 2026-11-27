"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { InlineListSkeleton, Skeleton } from "@/components/ui/skeleton";
import { getApiBase, readSessionCache, writeSessionCache } from "@/lib/api";

interface HistoryLog {
  id: number;
  prompt: string;
  created_roles: number;
  created_channels: number;
  created_categories: number;
  rolled_back: boolean;
  created_at: string;
}

export default function AIBuilderConfig() {
  const { guildId } = useParams();
  const apiBase = getApiBase();

  const [prompt, setPrompt] = useState<string>("");
  const [customCategories, setCustomCategories] = useState<string>("5");
  const [customChannels, setCustomChannels] = useState<string>("15");
  const [customRoles, setCustomRoles] = useState<string>("8");
  
  const [generating, setGenerating] = useState<boolean>(false);
  const [structure, setStructure] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [applying, setApplying] = useState<boolean>(false);
  const [applyResult, setApplyResult] = useState<any | null>(null);

  const [history, setHistory] = useState<HistoryLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(true);
  const [rollingBackId, setRollingBackId] = useState<number | null>(null);

  const loadHistory = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    if (!token) {
      setLoadingHistory(false);
      return;
    }

    const cacheKey = `nexus_aibuilder_hist:${guildId}`;
    const cached = readSessionCache<HistoryLog[]>(cacheKey, 120000);
    if (Array.isArray(cached)) {
      setHistory(cached);
      setLoadingHistory(false);
    } else {
      setLoadingHistory(true);
    }

    fetch(`${apiBase}/api/ai-builder/history/${guildId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          writeSessionCache(cacheKey, data);
          setHistory(data);
        } else if (!cached) {
          setHistory([]);
        }
      })
      .catch((err) => {
        console.error("Failed to load history:", err);
        if (!cached) setHistory([]);
      })
      .finally(() => setLoadingHistory(false));
  };

  useEffect(() => {
    if (guildId) {
      loadHistory();
    }
  }, [guildId]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setStructure(null);
    setApplyResult(null);
    setError(null);

    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    
    const parts = [];
    if (customCategories.trim()) parts.push(`${customCategories.trim()} categories`);
    if (customChannels.trim()) parts.push(`${customChannels.trim()} channels`);
    if (customRoles.trim()) parts.push(`${customRoles.trim()} roles`);
    const activeScale = parts.length > 0 ? parts.join(", ") : "5 categories, 15 channels, 8 roles";

    try {
      const res = await fetch(`${apiBase}/api/ai-builder/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          prompt,
          scale: activeScale
        })
      });
      if (!res.ok) throw new Error("Failed to generate structure. Check bot/backend API logs.");
      const data = await res.json();
      setStructure(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleApply = async () => {
    if (!structure) return;
    setApplying(true);
    setApplyResult(null);
    setError(null);

    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;

    try {
      const res = await fetch(`${apiBase}/api/ai-builder/apply/${guildId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ structure, prompt })
      });
      if (!res.ok) throw new Error("Failed to apply structure to Discord API.");
      const data = await res.json();
      setApplyResult(data);
      setStructure(null); // Clear preview since it is applied
      setPrompt("");
      loadHistory(); // Reload history log
    } catch (err: any) {
      setError(err.message);
    } finally {
      setApplying(false);
    }
  };

  const handleRollback = async (logId: number) => {
    setRollingBackId(logId);
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;

    try {
      const res = await fetch(`${apiBase}/api/ai-builder/rollback/${logId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to revert configuration.");
      loadHistory();
      if (applyResult && applyResult.log_id === logId) {
        setApplyResult(null); // Clear active confirmation
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setRollingBackId(null);
    }
  };

  return (
    <div className="space-y-10">
      {/* Design Request Form */}
      <div className="glass-panel p-6 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white font-outfit">Server Structure Builder</h3>
          <p className="text-xs text-gray-500 font-light mt-0.5">Let the builder automatically construct standard categories, voice/text channels, custom roles, and permission gates.</p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            {/* Prompt */}
            <div className="flex flex-col space-y-2 lg:col-span-4">
              <label className="text-sm font-semibold text-gray-300">Community Theme/Topic</label>
              <input
                type="text"
                placeholder="Type community theme or topic..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="glass-input text-sm"
                disabled={generating || applying}
              />
            </div>

            {/* Categories */}
            <div className="flex flex-col space-y-2 lg:col-span-2">
              <label className="text-sm font-semibold text-gray-300">Categories</label>
              <input
                type="number"
                placeholder="5"
                value={customCategories}
                onChange={(e) => setCustomCategories(e.target.value)}
                className="glass-input text-sm w-full text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                disabled={generating || applying}
              />
            </div>

            {/* Channels */}
            <div className="flex flex-col space-y-2 lg:col-span-2">
              <label className="text-sm font-semibold text-gray-300">Channels</label>
              <input
                type="number"
                placeholder="15"
                value={customChannels}
                onChange={(e) => setCustomChannels(e.target.value)}
                className="glass-input text-sm w-full text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                disabled={generating || applying}
              />
            </div>

            {/* Roles */}
            <div className="flex flex-col space-y-2 lg:col-span-2">
              <label className="text-sm font-semibold text-gray-300">Roles</label>
              <input
                type="number"
                placeholder="8"
                value={customRoles}
                onChange={(e) => setCustomRoles(e.target.value)}
                className="glass-input text-sm w-full text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                disabled={generating || applying}
              />
            </div>

            {/* Generate Button */}
            <div className="lg:col-span-2">
              <button
                onClick={handleGenerate}
                disabled={generating || applying || !prompt.trim()}
                className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-800 text-white rounded-lg text-sm font-semibold transition active:scale-95 shadow-md shadow-violet-500/10 w-full"
              >
                {generating ? "Generating..." : "Generate Design"}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="text-red-400 text-xs font-semibold mt-2">
            ✗ {error}
          </div>
        )}
      </div>

      {/* Generation Skeleton while AI synthesizes */}
      {generating && !structure && (
        <div className="glass-panel p-6 space-y-6 border-violet-500/20" aria-busy="true" aria-label="Generating server architecture">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div className="space-y-2">
              <Skeleton className="h-5 w-60 rounded" />
              <Skeleton className="h-3.5 w-80 max-w-full rounded" />
            </div>
            <Skeleton className="h-10 w-44 rounded-lg" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, col) => (
              <div key={col} className="space-y-3">
                <Skeleton className="h-4 w-32 rounded" />
                {Array.from({ length: 5 }).map((__, row) => (
                  <Skeleton key={row} className="h-9 w-full rounded-lg" />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Generation Preview Card */}
      {structure && (
        <div className="glass-panel p-6 space-y-6 bg-violet-500/2 border-violet-500/20">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div>
              <h4 className="text-base font-bold text-white font-outfit">Dry-Run Preview: Design Output</h4>
              <p className="text-xs text-gray-500">Preview proposed role layout and channel hierarchies. Apply structure to create them.</p>
            </div>
            <button
              onClick={handleApply}
              disabled={applying}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-semibold transition active:scale-95 shadow-lg shadow-emerald-500/10"
            >
              {applying ? "Applying..." : "Apply Design to Discord"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Roles preview */}
            <div className="space-y-3">
              <span className="text-sm font-bold text-violet-400">Custom Roles</span>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                {structure.roles?.map((r: any, idx: number) => (
                  <div key={idx} className="flex items-center space-x-2 bg-white/2 border border-white/5 px-3 py-2 rounded-lg">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.color || "#99aab5" }} />
                    <span className="text-white text-xs font-semibold">{r.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Channels Hierarchy preview */}
            <div className="space-y-3 md:col-span-2">
              <span className="text-sm font-bold text-violet-400">Categories & Channel Maps</span>
              <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                {structure.categories?.map((cat: any, idx: number) => (
                  <div key={idx} className="border border-white/5 bg-black/10 rounded-lg p-4">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">📁 {cat.name}</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 pl-2 border-l border-white/5">
                      {cat.channels?.map((ch: any, cIdx: number) => (
                        <div key={cIdx} className="text-xs text-gray-400 flex items-center space-x-2 py-1">
                          <span>{ch.type === "voice" ? "🔊" : "#"}</span>
                          <span className="font-semibold text-gray-300">{ch.name}</span>
                          {ch.topic && <span className="text-[10px] text-gray-600 truncate">({ch.topic})</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Apply Success Confirmation with Undo Button */}
      {applyResult && (
        <div className="glass-panel p-6 bg-emerald-500/5 border-emerald-500/20 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-base font-bold text-white font-outfit">🎉 Setup Applied Successfully!</h4>
            <button
              onClick={() => handleRollback(applyResult.log_id)}
              disabled={rollingBackId === applyResult.log_id}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-semibold transition active:scale-95 shadow-md shadow-red-500/10"
            >
              {rollingBackId === applyResult.log_id ? "Undoing..." : "Undo / Rollback"}
            </button>
          </div>
          <p className="text-gray-400 text-xs font-light max-w-xl">
            Created <strong className="font-semibold text-white">{applyResult.created_roles} roles</strong>, <strong className="font-semibold text-white">{applyResult.created_categories} categories</strong>, and <strong className="font-semibold text-white">{applyResult.created_channels} channels</strong>. If you are unsatisfied, you can revert all creations using the button above.
          </p>
        </div>
      )}

      {/* Build History */}
      <div className="glass-panel p-6">
        <div className="border-b border-white/5 pb-4 mb-6">
          <h3 className="text-lg font-bold text-white font-outfit">Design Run Log History</h3>
          <p className="text-xs text-gray-500 font-light mt-0.5 font-sans">History of all designs applied to this server.</p>
        </div>

        {loadingHistory ? (
          <InlineListSkeleton rows={3} />
        ) : history.length === 0 ? (
          <div className="text-center py-10 text-gray-500 text-sm">
            No design logs recorded in this guild.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/5 text-gray-400 font-semibold">
                  <th className="py-3 px-4 w-20">Log ID</th>
                  <th className="py-3 px-4">Theme Prompt</th>
                  <th className="py-3 px-4 w-24">Scale</th>
                  <th className="py-3 px-4 w-64">Created Details</th>
                  <th className="py-3 px-4 w-32">Status</th>
                  <th className="py-3 px-4 text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/2 text-gray-300">
                {history.map((log) => (
                  <tr key={log.id} className="hover:bg-white/1 hover:text-white transition">
                    <td className="py-3.5 px-4 font-mono text-xs">#{log.id}</td>
                    <td className="py-3.5 px-4 text-gray-300 max-w-md truncate" title={log.prompt}>
                      {log.prompt}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-violet-400">Applied</td>
                    <td className="py-3.5 px-4 text-xs text-gray-500">
                      {log.created_roles} roles, {log.created_categories} categories, {log.created_channels} channels
                    </td>
                    <td className="py-3.5 px-4">
                      {log.rolled_back ? (
                        <span className="px-2.5 py-0.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-full text-xs font-medium">
                          Rolled Back
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 bg-green-500/10 border border-green-500/20 text-green-400 rounded-full text-xs font-medium">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {!log.rolled_back && (
                        <button
                          onClick={() => handleRollback(log.id)}
                          disabled={rollingBackId === log.id}
                          className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/15 rounded-md text-xs font-semibold transition"
                        >
                          {rollingBackId === log.id ? "Undoing..." : "Rollback"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
