"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import ClickSpark from "@/components/ClickSpark/ClickSpark";
import { ModulePageSkeleton, Skeleton } from "@/components/ui/skeleton";
import { fetchJsonWithCache, getApiBase, readSessionCache, writeSessionCache } from "@/lib/api";

function parseJwtUser(token: string): User | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    if (!payload?.id) return null;
    return { id: payload.id, username: payload.username, avatar: payload.avatar ?? null };
  } catch {
    return null;
  }
}

interface User {
  id: string;
  username: string;
  avatar: string | null;
}

const MENU_GROUPS = [
  {
    group: "Core",
    items: [
      { label: "Overview", slug: "", icon: "📊" },
      { label: "Prefix & Commands", slug: "/prefix", icon: "⌨️" },
      { label: "Server Builder", slug: "/ai-builder", icon: "🤖" },
      { label: "Logs", slug: "/logging", icon: "📋" },
    ],
  },
  {
    group: "Security & Moderation",
    items: [
      { label: "Automod & AI Mod", slug: "/ai-moderation", icon: "🛡️" },
      { label: "Antinuke Shield", slug: "/antinuke", icon: "☢️" },
      { label: "Verification Gate", slug: "/verification", icon: "✅" },
    ],
  },
  {
    group: "Onboarding & Roles",
    items: [
      { label: "Welcome & Goodbye", slug: "/welcome", icon: "👋" },
      { label: "Auto Role", slug: "/auto-role", icon: "🎭" },
      { label: "Reaction Roles", slug: "/reaction-roles", icon: "✨" },
    ],
  },
  {
    group: "Community & Events",
    items: [
      { label: "Ticket System", slug: "/tickets", icon: "🎫" },
      { label: "Announcements", slug: "/announcements", icon: "📢" },
      { label: "Forms & Forums", slug: "/forms", icon: "📝" },
      { label: "Giveaways", slug: "/giveaways", icon: "🎉" },
      { label: "eSports Hub", slug: "/esports", icon: "🏆" },
      { label: "Reminders", slug: "/reminders", icon: "⏰" },
    ],
  },
  {
    group: "Notifications & Info",
    items: [
      { label: "YouTube Notify", slug: "/youtube-notify", icon: "▶️" },
      { label: "Insta Notify", slug: "/insta-notify", icon: "📸" },
      { label: "Free Games", slug: "/free-games", icon: "🕹️" },
      { label: "Server Info", slug: "/server-info", icon: "ℹ️" },
      { label: "Bot Info", slug: "/bot-info", icon: "🤖" },
      { label: "User Info", slug: "/user-info", icon: "👤" },
    ],
  },
  {
    group: "Media & Fun",
    items: [
      { label: "Music System", slug: "/music", icon: "🎵" },
      { label: "Text-to-Speech", slug: "/tts", icon: "🗣️" },
      { label: "AI Image Studio", slug: "/ai-image", icon: "🎨" },
      { label: "Games Arcade", slug: "/games", icon: "🎮" },
    ],
  },
];

export default function ServerDashboardLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const guildId = params.guildId as string;

  const [user, setUser] = useState<User | null>(null);
  const [serverLoading, setServerLoading] = useState<boolean>(true);
  const [serverName, setServerName] = useState<string>("");
  const [serverIcon, setServerIcon] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState<boolean>(false);
  const apiBase = getApiBase();

  useEffect(() => {
    let cancelled = false;
    const token = typeof window !== "undefined" ? localStorage.getItem("nexus_token") : null;
    if (!token) {
      router.push("/");
      return;
    }

    const jwtUser = parseJwtUser(token);
    if (jwtUser) {
      setUser(jwtUser);
    }

    const authHeader = `Bearer ${token}`;
    const cacheKey = `nexus_guilds:${jwtUser?.id || "me"}`;

    const applyGuildList = (guilds: any[]) => {
      const currentGuild = guilds.find((g) => g.id === guildId);
      if (currentGuild) {
        setServerName(currentGuild.name);
        setServerIcon(currentGuild.icon);
        setIsOwner(Boolean(currentGuild.owner));
        return true;
      }
      return false;
    };

    const cached = readSessionCache<any[]>(cacheKey, 120000);
    if (Array.isArray(cached) && applyGuildList(cached)) {
      setServerLoading(false);
    } else {
      setServerLoading(true);
    }

    fetchJsonWithCache<any[]>(cacheKey, `${apiBase}/api/guilds/`, { Authorization: authHeader }, 60000, 26000)
      .then((guilds) => {
        if (cancelled) return;
        writeSessionCache(cacheKey, guilds);
        if (!Array.isArray(guilds) || !applyGuildList(guilds)) {
          setServerName(`Server #${guildId.slice(0, 6)}`);
        }
      })
      .catch((err: any) => {
        if (cancelled) return;
        if (err?.status === 401 || err?.status === 400) {
          localStorage.removeItem("nexus_token");
          router.push("/");
          return;
        }
        if (!cached) {
          setServerName(`Server #${guildId.slice(0, 6)}`);
        }
      })
      .finally(() => {
        if (!cancelled) setServerLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [guildId, router, apiBase]);

  const allItems = MENU_GROUPS.flatMap((g) =>
    g.items.map((it) => ({ ...it, path: `/dashboard/${guildId}${it.slug}` }))
  );

  const getAvatarUrl = (userObj: User) =>
    userObj.avatar
      ? `https://cdn.discordapp.com/avatars/${userObj.id}/${userObj.avatar}.png`
      : "https://cdn.discordapp.com/embed/avatars/0.png";

  const getGuildIconUrl = () =>
    serverIcon
      ? `https://cdn.discordapp.com/icons/${guildId}/${serverIcon}.png`
      : "https://cdn.discordapp.com/embed/avatars/1.png";

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-64 glass-panel border-y-0 border-l-0 rounded-none flex flex-col justify-between h-full z-20 shrink-0">
        <div className="flex flex-col min-h-0 flex-1">
          <div className="p-5 border-b border-white/5 flex items-center space-x-3 shrink-0">
            {serverLoading ? (
              <>
                <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
                <div className="flex flex-col space-y-1.5 flex-1 min-w-0">
                  <Skeleton className="h-4 w-28 rounded" />
                  <Skeleton className="h-3 w-20 rounded" />
                </div>
              </>
            ) : (
              <>
                <img
                  src={getGuildIconUrl()}
                  alt={serverName}
                  className="w-10 h-10 rounded-xl border border-white/5 object-cover"
                />
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-white font-bold font-outfit text-sm truncate">{serverName}</span>
                    {isOwner && <span title="Server Owner" className="text-xs">👑</span>}
                  </div>
                  <Link href="/dashboard" className="text-xs text-violet-400 hover:text-violet-300 transition mt-0.5">
                    ← Switch Server
                  </Link>
                </div>
              </>
            )}
          </div>

          <nav className="p-3 space-y-4 overflow-y-auto flex-1 no-scrollbar">
            {MENU_GROUPS.map((grp) => (
              <div key={grp.group} className="space-y-1">
                <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  {grp.group}
                </div>
                {grp.items.map((item) => {
                  const fullPath = `/dashboard/${guildId}${item.slug}`;
                  const active = pathname === fullPath;
                  return (
                    <Link
                      key={fullPath}
                      href={fullPath}
                      className={`flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs transition-all duration-150 ${
                        active
                          ? "bg-violet-600/20 text-violet-300 border-l-2 border-violet-500 font-semibold"
                          : "text-gray-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span className="text-sm">{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {user ? (
          <div className="p-4 border-t border-white/5 flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-3">
              <img src={getAvatarUrl(user)} alt={user.username} className="w-8 h-8 rounded-full border border-violet-500/20" />
              <span className="text-white text-xs font-semibold max-w-[120px] truncate">{user.username}</span>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem("nexus_token");
                router.push("/");
              }}
              className="p-1.5 hover:bg-red-500/10 text-gray-500 hover:text-red-500 rounded-lg transition"
              title="Logout"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="p-4 border-t border-white/5 flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-3">
              <Skeleton className="w-8 h-8 rounded-full" />
              <Skeleton className="h-3.5 w-24 rounded" />
            </div>
            <Skeleton className="w-7 h-7 rounded-lg" />
          </div>
        )}
      </aside>

      <div className="flex-grow flex flex-col h-full overflow-hidden">
        <header className="h-16 border-b border-white/5 px-8 flex items-center justify-between shrink-0">
          <h2 className="text-white font-bold font-outfit text-lg">
            {allItems.find((item) => item.path === pathname)?.label || "Dashboard"}
          </h2>
          <div className="flex items-center space-x-3">
            {isOwner && (
              <span className="text-xs bg-amber-500/10 border border-amber-500/25 text-amber-300 px-3 py-1 rounded-full font-semibold">
                👑 Server Owner Access
              </span>
            )}
            <span className="text-xs bg-violet-500/10 border border-violet-500/20 text-violet-300 px-3 py-1 rounded-full font-semibold">
              Live Connection
            </span>
          </div>
        </header>

        <main className="flex-grow overflow-y-auto p-8 w-full">
          <ClickSpark
            sparkColor="#A855F7"
            sparkSize={12}
            sparkRadius={22}
            sparkCount={8}
            duration={450}
            easing="ease-out"
            extraScale={1.2}
          >
            <React.Suspense fallback={<ModulePageSkeleton />}>
              {children}
            </React.Suspense>
          </ClickSpark>
        </main>
      </div>
    </div>
  );
}
