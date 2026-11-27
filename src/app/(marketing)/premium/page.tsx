"use client";

import React, { useEffect, useState } from "react";
import { getApiBase } from "@/lib/api";

export default function PremiumUpgrade() {
  const [loginUrl, setLoginUrl] = useState<string>("");

  useEffect(() => {
    const apiBase = getApiBase();
    const loginParams = new URLSearchParams();
    if (typeof window !== "undefined") {
      loginParams.set("redirect_uri", `${window.location.origin}/dashboard`);
    }
    fetch(`${apiBase}/api/auth/login?${loginParams.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.url) setLoginUrl(data.url);
      })
      .catch((err) => console.error("Failed to load auth URL:", err));
  }, []);

  const handleUpgradeClick = () => {
    if (loginUrl) {
      window.location.href = loginUrl;
    } else {
      const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID || "1519281991391121408";
      window.location.href = `https://discord.com/oauth2/authorize?client_id=${clientId}&permissions=8&scope=bot%20applications.commands`;
    }
  };

  const matrix = [
    { feature: "AI Server Structure Builder", free: "Mock Template Only", premium: "Unlimited Generation (Gemini)" },
    { feature: "Welcome & Goodbye System", free: "Basic Text Message", premium: "Custom Embeds & Preview Editor" },
    { feature: "Support Tickets Desks", free: "Max 3 open tickets", premium: "Unlimited active tickets & archives" },
    { feature: "Leveling Role Rewards", free: "Not supported", premium: "Award roles automatically on goals" },
    { feature: "Audio Player DJ locks", free: "Not supported", premium: "DJ role and queue limit controls" },
    { feature: "Multi-server sync manager", free: "Not supported", premium: "Apply settings to all servers in 1 click" },
    { feature: "System support priority", free: "Standard queue", premium: "Priority 24/7 Support line" }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-28">
      {/* Title */}
      <section className="text-center space-y-5 pt-8">
        <span className="text-[11px] font-semibold text-violet-400 uppercase tracking-[0.2em] bg-violet-500/[0.06] border border-violet-500/[0.12] px-4 py-1.5 rounded-full badge-shine">
          Premium Licensing
        </span>
        <h1 className="text-4xl md:text-6xl font-black font-outfit text-white leading-tight tracking-tight">
          Nexus Premium<br />
          <span className="text-gradient-hero">Plans</span>
        </h1>
        <p className="text-zinc-400 text-sm max-w-xl mx-auto font-light leading-relaxed">
          Upgrade your Discord community with infinite AI builder generations, custom image welcomers, and multi-server configuration syncs.
        </p>
      </section>

      {/* Pricing Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
        {/* Free Plan */}
        <div className="spotlight-card p-8 flex flex-col justify-between rounded-2xl relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-white mb-1.5 font-outfit">Standard Tier</h3>
            <p className="text-zinc-500 text-xs mb-6">Perfect for small, casual servers</p>
            <div className="text-4xl font-extrabold text-white mb-8 font-outfit">$0 <span className="text-xs text-zinc-500 font-normal">/ forever</span></div>
            <ul className="space-y-4 text-xs text-zinc-300 mb-8 text-left">
              <li className="flex items-center space-x-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                <span>Basic Welcome & Goodbye messages</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                <span>1 Support Category / 3 Active tickets</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                <span>Standard Leveling & XP tracking</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                <span>Basic Music player control panel</span>
              </li>
            </ul>
          </div>
          <button onClick={handleUpgradeClick} className="w-full py-3 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl text-white font-semibold text-sm transition-all duration-200 active:scale-[0.98] cursor-pointer relative z-10">
            Get Started Free
          </button>
        </div>

        {/* Premium Plan */}
        <div className="gradient-border relative">
          <div className="spotlight-card p-8 bg-white/[0.02] flex flex-col justify-between rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-violet-500/40 to-transparent" />
            <div className="absolute top-4 right-4 px-3 py-1 border border-violet-500/20 bg-violet-500/10 text-violet-400 text-[9px] font-semibold uppercase tracking-wider rounded-full pulse-glow z-10">
              Recommended
            </div>
            <div className="relative z-10">
              <h3 className="text-xl font-bold text-white mb-1.5 font-outfit">Premium Pro</h3>
              <p className="text-zinc-500 text-xs mb-6">For professional communities</p>
              <div className="text-4xl font-extrabold text-white mb-8 font-outfit">$4.99 <span className="text-xs text-violet-400 font-normal">/ month</span></div>
              <ul className="space-y-4 text-xs text-zinc-300 mb-8 text-left">
                <li className="flex items-center space-x-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                  <span>AI Server Structure Builder (Unlimited)</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                  <span>Multi-server bulk configuration sync</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                  <span>Unlimited active support tickets & archives</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                  <span>Custom welcome cards with preview editor</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                  <span>Leveling role reward integrations</span>
                </li>
              </ul>
            </div>
            <button onClick={handleUpgradeClick} className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-violet-600/15 active:scale-[0.98] cursor-pointer btn-glow relative z-10">
              Upgrade to Premium
            </button>
          </div>
        </div>
      </section>

      {/* Feature matrix */}
      <section className="max-w-3xl mx-auto">
        <div className="spotlight-card p-8 rounded-2xl relative overflow-hidden">
          <div className="border-b border-white/[0.06] pb-5 mb-6 text-left relative z-10">
            <h3 className="text-lg font-bold text-white font-outfit">Tier Comparison Matrix</h3>
            <p className="text-xxs text-zinc-500 font-light mt-1">Understand what features are included or gate-locked per subscription tier.</p>
          </div>

          <div className="overflow-x-auto relative z-10">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] text-zinc-500 font-semibold text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4">Feature Details</th>
                  <th className="py-3 px-4">Standard Free</th>
                  <th className="py-3 px-4">Premium Pro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] text-zinc-300">
                {matrix.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02] transition-colors duration-150">
                    <td className="py-4 px-4 font-semibold text-white text-xs">{row.feature}</td>
                    <td className="py-4 px-4 text-zinc-500 text-xs">{row.free}</td>
                    <td className="py-4 px-4 text-violet-400 font-medium text-xs">{row.premium}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
