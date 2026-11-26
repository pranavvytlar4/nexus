"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Radio from "@/components/ui/glass-radio-group";
import ClickSpark from "@/components/ClickSpark/ClickSpark";


interface User {
  id: string;
  username: string;
  avatar: string | null;
}

function parseJwt(token: string): Record<string, any> | null {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
}

function getAvatarUrl(user: User): string {
  if (!user.avatar) return "https://cdn.discordapp.com/embed/avatars/0.png";
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`;
}

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Scroll listener for sticky navbar effect
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("nexus_token");
      if (token) {
        const payload = parseJwt(token);
        if (payload) {
          setUser({ id: payload.id, username: payload.username, avatar: payload.avatar ?? null });
        }
      }
    }
  }, []);

  const handleLogin = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nexus_login_redirect", window.location.pathname);
    }
    const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID || "1519281991391121408";
    const redirectUri = encodeURIComponent(
      (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000") + "/dashboard"
    );
    window.location.href =
      `https://discord.com/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=identify%20guilds`;
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("nexus_token");
      setUser(null);
      setDropdownOpen(false);
      window.location.href = "/";
    }
  };

  const navItems = [
    { label: "Features", path: "/bot" },
    { label: "Commands", path: "/commands" },
    { label: "Docs", path: "/docs" },
    { label: "Premium", path: "/premium" }
  ];

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Background Glowing Blobs */}
      <div className="bg-glow-container">
        <div className="bg-glow-blob1"></div>
        <div className="bg-glow-blob2"></div>
        <div className="bg-glow-blob3"></div>
      </div>

      {/* ═══ Sticky Header Navigation ═══ */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#030014]/80 backdrop-blur-xl border-b border-white/[0.06] shadow-lg shadow-black/20"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 hover:opacity-90 transition group">
            <div className="relative">
              <img src="/nexus.png" alt="Nexus Logo" className="w-9 h-9 object-contain relative z-10" />
              <div className="absolute inset-0 bg-violet-500/20 blur-xl rounded-full scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            <span className="text-xl font-bold font-outfit text-white tracking-wide">
              NEXUS
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <Radio
              activeTab={
                pathname === "/bot" ? "features" :
                pathname === "/commands" ? "commands" :
                pathname === "/docs" ? "docs" :
                pathname === "/premium" ? "premium" :
                undefined
              }
              onChange={(tab) => {
                const pathMap: Record<string, string> = {
                  features: "/bot",
                  commands: "/commands",
                  docs: "/docs",
                  premium: "/premium"
                };
                router.push(pathMap[tab]);
              }}
            />
          </div>

          {/* Right Side — Auth */}
          <div className="flex items-center space-x-3">
            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              suppressHydrationWarning
              className="md:hidden p-2 text-zinc-400 hover:text-white transition"
              aria-label="Toggle menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen((o) => !o)}
                  suppressHydrationWarning
                  className="flex items-center space-x-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-violet-500/30 px-3 py-1.5 rounded-xl transition-all duration-200 group"
                >
                  <img
                    src={getAvatarUrl(user)}
                    alt={user.username}
                    className="w-7 h-7 rounded-full border-2 border-violet-500/30 group-hover:border-violet-400/50 transition"
                  />
                  <span className="text-white text-sm font-semibold hidden sm:block">{user.username}</span>
                  <svg
                    className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[#0a0820]/95 backdrop-blur-xl border border-white/[0.08] rounded-xl shadow-2xl shadow-black/50 overflow-hidden z-50">
                    {/* Profile header */}
                    <div className="px-4 py-3 border-b border-white/[0.06] flex items-center space-x-3">
                      <img
                        src={getAvatarUrl(user)}
                        alt={user.username}
                        className="w-9 h-9 rounded-full border border-violet-500/30"
                      />
                      <div className="overflow-hidden">
                        <p className="text-white text-sm font-semibold truncate">{user.username}</p>
                        <p className="text-zinc-500 text-xs">Discord Account</p>
                      </div>
                    </div>
                    {/* Actions */}
                    <Link
                      href="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center space-x-2.5 w-full px-4 py-3 text-sm text-zinc-300 hover:text-white hover:bg-white/[0.04] transition"
                    >
                      <svg className="w-4 h-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                      <span>Dashboard</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      suppressHydrationWarning
                      className="flex items-center space-x-2.5 w-full px-4 py-3 text-sm text-zinc-300 hover:text-red-400 hover:bg-red-500/[0.06] transition"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={handleLogin}
                suppressHydrationWarning
                className="hidden sm:flex px-5 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg text-sm font-semibold transition-all duration-200 shadow-lg shadow-violet-600/15 hover:shadow-violet-600/30 hover:scale-[1.02] active:scale-[0.98] items-center space-x-2 btn-glow"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 127.14 96.36">
                  <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c2.06-1.5,4.07-3.12,6-4.82a72.06,72.06,0,0,0,66,0c1.9,1.7,3.91,3.32,6,4.82a68.43,68.43,0,0,1-10.5,5A77.7,77.7,0,0,0,101.8,85.51a105.73,105.73,0,0,0,31-18.83C130,54.65,124.5,31.58,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
                </svg>
                <span>Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#030014]/95 backdrop-blur-xl border-t border-white/[0.06] px-6 py-4 space-y-1">
            {navItems.map((item, idx) => {
              const active = pathname === item.path;
              return (
                <Link
                  key={idx}
                  href={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-3 rounded-lg text-sm font-medium transition ${
                    active ? "text-white bg-white/[0.06]" : "text-zinc-400 hover:text-white hover:bg-white/[0.03]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {!user && (
              <button
                onClick={handleLogin}
                suppressHydrationWarning
                className="w-full mt-2 px-4 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg text-sm font-semibold flex items-center justify-center space-x-2"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 127.14 96.36">
                  <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c2.06-1.5,4.07-3.12,6-4.82a72.06,72.06,0,0,0,66,0c1.9,1.7,3.91,3.32,6,4.82a68.43,68.43,0,0,1-10.5,5A77.7,77.7,0,0,0,101.8,85.51a105.73,105.73,0,0,0,31-18.83C130,54.65,124.5,31.58,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
                </svg>
                <span>Login with Discord</span>
              </button>
            )}
          </div>
        )}
      </header>

      {/* Spacer for fixed header */}
      <div className="h-16" />

      {/* Main Page Workspace */}
      <main className="flex-grow z-10">
        <ClickSpark
          sparkColor="#A855F7"
          sparkSize={10}
          sparkRadius={15}
          sparkCount={8}
          duration={400}
        >
          {children}
        </ClickSpark>
      </main>

      {/* ═══ Footer ═══ */}
      <footer className="relative z-20 mt-20">
        {/* Gradient Divider */}
        <div className="section-divider" />

        <div className="bg-[#030014]/80 backdrop-blur-sm py-16">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10">
            {/* Brand Column */}
            <div className="space-y-5">
              <div className="flex items-center space-x-3">
                <img src="/nexus.png" alt="Nexus Logo" className="w-8 h-8 object-contain" />
                <span className="text-lg font-bold font-outfit text-white tracking-wide">
                  NEXUS
                </span>
              </div>
              <p className="text-zinc-500 text-xs leading-relaxed max-w-xs">
                Premium Discord server automation, ticket help desks, leveling systems, and AI architecture builder.
              </p>
              {/* Social Row */}
              <div className="flex space-x-3 pt-1">
                <a href="https://discord.com" className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-zinc-500 hover:text-violet-400 hover:border-violet-500/30 transition-all duration-200">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 127.14 96.36">
                    <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c2.06-1.5,4.07-3.12,6-4.82a72.06,72.06,0,0,0,66,0c1.9,1.7,3.91,3.32,6,4.82a68.43,68.43,0,0,1-10.5,5A77.7,77.7,0,0,0,101.8,85.51a105.73,105.73,0,0,0,31-18.83C130,54.65,124.5,31.58,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
                  </svg>
                </a>
                <a href="#" className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-zinc-500 hover:text-violet-400 hover:border-violet-500/30 transition-all duration-200">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                </a>
              </div>
            </div>
            <div>
              <h5 className="text-white text-xs font-bold font-outfit mb-5 uppercase tracking-wider">Product</h5>
              <ul className="space-y-3 text-xs text-zinc-500">
                <li><Link href="/bot" className="hover:text-white transition duration-150">Features</Link></li>
                <li><Link href="/commands" className="hover:text-white transition duration-150">Commands Index</Link></li>
                <li><Link href="/premium" className="hover:text-white transition duration-150">Premium Tiers</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="text-white text-xs font-bold font-outfit mb-5 uppercase tracking-wider">Resources</h5>
              <ul className="space-y-3 text-xs text-zinc-500">
                <li><Link href="/docs" className="hover:text-white transition duration-150">Docs & FAQ</Link></li>
                <li><a href="https://discord.com" className="hover:text-white transition duration-150">Support Server</a></li>
              </ul>
            </div>
            <div>
              <h5 className="text-white text-xs font-bold font-outfit mb-5 uppercase tracking-wider">Legal</h5>
              <ul className="space-y-3 text-xs text-zinc-500">
                <li><a href="#" className="hover:text-white transition duration-150">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition duration-150">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition duration-150">Cookie Preferences</a></li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="max-w-7xl mx-auto px-6 mt-12 pt-8">
            <div className="section-divider mb-8" />
            <p className="text-center text-[11px] text-zinc-600 font-light">
              © 2026 Nexus Bot Dashboard. All rights reserved. Nexus is not affiliated with Discord Inc.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
