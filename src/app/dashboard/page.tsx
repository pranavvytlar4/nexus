"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import GlareHover from "@/components/GlareHover/GlareHover";
import ClickSpark from "@/components/ClickSpark/ClickSpark";
import { ServerSelectorSkeleton } from "@/components/ui/skeleton";
import { clearSessionCachePrefix, fetchJsonWithCache, getApiBase, readSessionCache, ApiHttpError } from "@/lib/api";


function parseJwt(token: string): Record<string, any> | null {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
}

interface Guild {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  in_guild: boolean;
  invite_link: string | null;
}

interface User {
  id: string;
  username: string;
  avatar: string | null;
}

function GuildCard({
  guild,
  onManage,
  onSetup
}: {
  guild: Guild;
  onManage: () => void;
  onSetup: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  }, []);

  const getGuildIconUrl = (g: Guild) => {
    if (!g.icon) return null;
    return `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png`;
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <GlareHover
      borderRadius="1.5rem"
      glareColor="#A855F7"
      glareOpacity={0.2}
      glareAngle={-35}
      glareSize={220}
      transitionDuration={800}
      borderColor={guild.in_guild ? "rgba(139, 92, 246, 0.25)" : "rgba(255, 255, 255, 0.06)"}
      style={{ height: '100%', width: '100%' }}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        className={`spotlight-card p-8 flex flex-col items-center justify-between text-center transition-all duration-300 relative group overflow-hidden w-full h-full ${
          guild.in_guild
            ? "bg-violet-950/[0.02]"
            : ""
        }`}
        style={{ aspectRatio: "1 / 1.15", minHeight: "280px", border: 'none' }}
      >
        <div className="flex flex-col items-center space-y-4 relative z-10 w-full min-w-0">
          {/* Icon container */}
          {getGuildIconUrl(guild) ? (
            <img
              src={getGuildIconUrl(guild)!}
              alt={guild.name}
              className="w-24 h-24 rounded-2xl border border-white/[0.08] object-cover shrink-0 group-hover:scale-105 transition-transform duration-300 shadow-md"
            />
          ) : (
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center font-bold text-white text-3xl border border-white/[0.1] shrink-0 group-hover:scale-105 transition-transform duration-300 shadow-md shadow-violet-500/10">
              {getInitials(guild.name)}
            </div>
          )}

          <div className="flex flex-col items-center w-full min-w-0">
            <span className="text-white font-bold font-outfit text-base truncate w-full px-1 group-hover:text-violet-200 transition-colors duration-200" title={guild.name}>
              {guild.name}
            </span>
            <div className="flex items-center space-x-1.5 mt-2">
              <span className={`text-[9px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                guild.owner
                  ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  : "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20"
              }`}>
                {guild.owner ? "Owner" : "Admin"}
              </span>
              {guild.in_guild && (
                <span className="text-[9px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 animate-pulse">
                  Active
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="relative z-10 w-full mt-5">
          {guild.in_guild ? (
            <button
              onClick={onManage}
              className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold transition active:scale-[0.97] cursor-pointer shadow-md hover:shadow-violet-600/15 btn-glow animate-fade-in"
            >
              Manage
            </button>
          ) : (
            <button
              onClick={onSetup}
              className="w-full py-2.5 bg-white/[0.03] hover:bg-white/[0.08] text-violet-400 hover:text-violet-300 border border-violet-500/20 hover:border-violet-500/40 rounded-xl text-sm font-semibold transition active:scale-[0.97] text-center cursor-pointer"
            >
              Setup
            </button>
          )}
        </div>
      </div>
    </GlareHover>
  );
}

const pendingCodeExchanges = new Map<string, Promise<string>>();
const COMPLETED_CODE_PREFIX = "nexus_oauth_done:";

function exchangeOAuthCodeOnce(apiBase: string, codeParam: string): Promise<string> {
  const existing = pendingCodeExchanges.get(codeParam);
  if (existing) return existing;

  const callbackParams = new URLSearchParams({ code: codeParam });
  if (typeof window !== "undefined") {
    callbackParams.set("redirect_uri", `${window.location.origin}/dashboard`);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 26000);

  const promise = fetch(`${apiBase}/api/auth/callback?${callbackParams.toString()}`, {
    signal: controller.signal,
  })
    .then(async (res) => {
      if (!res.ok) {
        let detail = `Authentication failed (HTTP ${res.status})`;
        try {
          const body = await res.json();
          if (body?.detail) detail = body.detail;
        } catch {}
        throw new Error(detail);
      }
      const data = await res.json();
      if (!data?.token) {
        throw new Error("No token returned");
      }
      if (typeof window !== "undefined") {
        localStorage.setItem("nexus_token", data.token);
        sessionStorage.setItem(COMPLETED_CODE_PREFIX + codeParam, "1");
      }
      return data.token as string;
    })
    .finally(() => {
      clearTimeout(timeout);
      pendingCodeExchanges.delete(codeParam);
    });

  pendingCodeExchanges.set(codeParam, promise);
  return promise;
}

function GuildSelectorInner() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const apiBase = getApiBase();

  useEffect(() => {
    let cancelled = false;
    const guildsController = new AbortController();
    let guildsTimeout: ReturnType<typeof setTimeout> | null = null;

    async function initDashboard() {
      try {
        const params = new URLSearchParams(window.location.search);
        const tokenParam = params.get("token");
        if (tokenParam) {
          localStorage.setItem("nexus_token", tokenParam);
          const redirectTo = localStorage.getItem("nexus_login_redirect") || "/dashboard";
          localStorage.removeItem("nexus_login_redirect");
          if (redirectTo !== "/dashboard") {
            router.replace(redirectTo);
            return;
          }
          window.history.replaceState(null, "", "/dashboard");
        }

        const codeParam = params.get("code");
        const invitedGuildId = params.get("guild_id");
        if (codeParam) {
          setLoading(true);
          if (invitedGuildId) {
            clearSessionCachePrefix("nexus_guilds:");
          }
          const hasExistingToken = Boolean(localStorage.getItem("nexus_token"));
          const alreadyDone =
            (Boolean(invitedGuildId) && hasExistingToken) ||
            (Boolean(sessionStorage.getItem(COMPLETED_CODE_PREFIX + codeParam)) && hasExistingToken);

          if (!alreadyDone) {
            await exchangeOAuthCodeOnce(apiBase, codeParam);
            if (cancelled) return;
          }

          const redirectTo = localStorage.getItem("nexus_login_redirect") || "/dashboard";
          localStorage.removeItem("nexus_login_redirect");
          if (redirectTo !== "/dashboard") {
            router.replace(redirectTo);
            return;
          }
          window.history.replaceState(null, "", "/dashboard");
        }

        const token = localStorage.getItem("nexus_token");
        if (!token) {
          router.push("/");
          return;
        }

        const payload = parseJwt(token);
        if (payload && !cancelled) {
          setUser({ id: payload.id, username: payload.username, avatar: payload.avatar ?? null });
        }

        const guildsCacheKey = `nexus_guilds:${payload?.id || "me"}`;
        const cachedGuilds = invitedGuildId ? null : readSessionCache<Guild[]>(guildsCacheKey, 60000);
        if (Array.isArray(cachedGuilds) && !cancelled) {
          setGuilds(cachedGuilds);
          setLoading(false);
        }

        const guildQuery = new URLSearchParams();
        if (typeof window !== "undefined") {
          guildQuery.set("redirect_uri", `${window.location.origin}/dashboard`);
        }
        if (invitedGuildId) {
          guildQuery.set("refresh", "1");
        }
        const guildsUrl = `${apiBase}/api/guilds/?${guildQuery.toString()}`;

        const guildsData = invitedGuildId
          ? await fetch(guildsUrl, { headers: { Authorization: `Bearer ${token}` } }).then(async (res) => {
              if (!res.ok) throw new ApiHttpError(res.status, `Failed to load manageable servers (HTTP ${res.status})`);
              const d = (await res.json()) as Guild[];
              sessionStorage.setItem(guildsCacheKey, JSON.stringify({ ts: Date.now(), data: d }));
              return d;
            })
          : await fetchJsonWithCache<Guild[]>(
              guildsCacheKey,
              guildsUrl,
              { Authorization: `Bearer ${token}` },
              60000,
              26000
            );
        if (!cancelled) {
          setGuilds(guildsData);
        }
      } catch (err: any) {
        if (cancelled) return;
        if (err instanceof ApiHttpError && (err.status === 401 || err.status === 400)) {
          localStorage.removeItem("nexus_token");
          clearSessionCachePrefix("nexus_");
          router.push("/");
          return;
        }
        const hasCompletedCode =
          typeof window !== "undefined" &&
          Boolean(new URLSearchParams(window.location.search).get("code")) &&
          Boolean(
            sessionStorage.getItem(
              COMPLETED_CODE_PREFIX + (new URLSearchParams(window.location.search).get("code") || "")
            )
          ) &&
          Boolean(localStorage.getItem("nexus_token"));

        if (err?.name === "AbortError") {
          setError(`Request timed out contacting backend via ${apiBase}. Verify Orihost server is running.`);
        } else if (!hasCompletedCode) {
          setError(`${err?.message || "Failed to connect"} (via ${apiBase})`);
        }
      } finally {
        if (guildsTimeout) clearTimeout(guildsTimeout);
        if (!cancelled) setLoading(false);
      }
    }

    initDashboard();
    return () => {
      cancelled = true;
      if (guildsTimeout) clearTimeout(guildsTimeout);
      guildsController.abort();
    };
  }, [router, apiBase]);

  const handleLogout = () => {
    localStorage.removeItem("nexus_token");
    clearSessionCachePrefix("nexus_");
    router.push("/");
  };

  const getAvatarUrl = (userObj: User) => {
    if (!userObj.avatar) return "https://cdn.discordapp.com/embed/avatars/0.png";
    return `https://cdn.discordapp.com/avatars/${userObj.id}/${userObj.avatar}.png`;
  };

  if (loading) {
    return <ServerSelectorSkeleton />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent px-6">
        <div className="glass-panel border border-red-500/20 p-8 max-w-md w-full rounded-2xl text-center shadow-2xl shadow-black/50 bg-[#0a0820]/80 backdrop-blur-xl relative">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-red-500/30 to-transparent" />
          <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mx-auto mb-4">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-white font-outfit mb-2">Connection Error</h2>
          <p className="text-zinc-400 text-xs leading-relaxed mb-6 font-light">{error}</p>
          <button
            onClick={handleLogout}
            className="px-6 py-2.5 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition duration-200 cursor-pointer"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <ClickSpark
      sparkColor="#A855F7"
      sparkSize={10}
      sparkRadius={15}
      sparkCount={8}
      duration={400}
    >
      <div className="min-h-screen flex flex-col max-w-7xl mx-auto px-6 py-8 bg-transparent relative z-10">
      {/* Header */}
      <header className="flex items-center justify-between mb-16 border-b border-white/[0.06] pb-5 relative z-30">
        <Link href="/" className="flex items-center space-x-3 hover:opacity-95 transition group">
          <div className="relative">
            <img src="/nexus.png" alt="Nexus Logo" className="w-9 h-9 object-contain relative z-10" />
            <div className="absolute inset-0 bg-violet-500/20 blur-xl rounded-full scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
          <span className="text-xl font-bold font-outfit text-white tracking-wide">
            NEXUS
          </span>
          <span className="text-[10px] bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 rounded-lg text-zinc-400 font-semibold uppercase tracking-wider">
            Dashboard
          </span>
        </Link>

        {user && (
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2.5 bg-white/[0.04] border border-white/[0.08] px-3 py-1.5 rounded-xl">
              <img
                src={getAvatarUrl(user)}
                alt={user.username}
                className="w-6 h-6 rounded-full border border-violet-500/30"
              />
              <span className="text-white text-xs font-semibold">{user.username}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2.5 bg-white/[0.03] hover:bg-red-500/[0.08] text-zinc-400 hover:text-red-400 border border-white/[0.08] hover:border-red-500/20 rounded-xl transition cursor-pointer"
              title="Logout"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <div className="flex-grow flex flex-col justify-center py-6">
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2.5 px-4 py-1.5 bg-white/[0.03] border border-white/[0.08] rounded-full text-zinc-400 text-[10px] font-semibold tracking-wider uppercase mb-5 select-none badge-shine">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            <span>Connection Established</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black font-outfit text-white tracking-tight mb-3">
            Select a <span className="text-gradient-hero">Server</span>
          </h1>
          <p className="text-zinc-400 text-sm max-w-md mx-auto font-light leading-relaxed">
            Choose a server to configure settings, or authorize the Nexus integration to join your guild.
          </p>
        </div>

        {guilds.length === 0 ? (
          <div className="glass-panel border border-white/[0.08] bg-[#0a0820]/60 backdrop-blur-md p-12 text-center max-w-md mx-auto rounded-2xl shadow-xl">
            <p className="text-zinc-400 text-sm font-semibold mb-2">No manageable servers found.</p>
            <p className="text-zinc-500 text-xs leading-relaxed font-light">
              Make sure you hold Admin or Manage Server permissions on at least one Discord guild.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-5xl mx-auto w-full">
            {guilds.map((g) => (
              <GuildCard
                key={g.id}
                guild={g}
                onManage={() => router.push(`/dashboard/${g.id}`)}
                onSetup={() => {
                  clearSessionCachePrefix("nexus_guilds:");
                  const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID || "1519281991391121408";
                  const redirectUri =
                    typeof window !== "undefined"
                      ? `${window.location.origin}/dashboard`
                      : "https://nexus-three-self-55.vercel.app/dashboard";
                  let target =
                    g.invite_link ||
                    `https://discord.com/oauth2/authorize?client_id=${clientId}&permissions=8&scope=bot%20applications.commands&guild_id=${g.id}&response_type=code`;
                  try {
                    const url = new URL(target);
                    url.searchParams.set("redirect_uri", redirectUri);
                    target = url.toString();
                  } catch {}
                  window.location.href = target;
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  </ClickSpark>
  );
}

export default function GuildSelector() {
  return (
    <React.Suspense fallback={<ServerSelectorSkeleton />}>
      <GuildSelectorInner />
    </React.Suspense>
  );
}
