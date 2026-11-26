"use client";

import React, { useState } from "react";

interface DocSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

export default function DocsCenter() {
  const [activeSection, setActiveSection] = useState<string>("getting-started");
  const [faqOpen, setFaqOpen] = useState<Record<number, boolean>>({});

  const toggleFaq = (idx: number) => {
    setFaqOpen((prev) => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const sections: DocSection[] = [
    {
      id: "getting-started",
      title: "Getting Started Guide",
      content: (
        <div className="space-y-6">
          <p className="text-zinc-400 text-sm font-light leading-relaxed font-sans">
            Nexus is designed to automate server management. Follow these three steps to install the bot and access the control panels:
          </p>
          <div className="space-y-5">
            {[
              { step: 1, title: "Invite Bot to Server", desc: "Click the **Invite Nexus Bot** button on the landing page. Log in with Discord, select your target guild, and authorize permissions." },
              { step: 2, title: "Move Bot Role to Top", desc: "In your Discord Server Settings > Roles, drag the **Nexus** integration role above the other roles you want the bot to manage. Toggle the **Administrator** permission to ON." },
              { step: 3, title: "Run Setup Commands", desc: "Run `/panel` in your server to spawn the interactive control panel, or `/welcome-setup` and `/ticket-setup` to configure modules instantly." }
            ].map((item) => (
              <div key={item.step} className="flex items-start space-x-4">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs shrink-0 mt-0.5 shadow-lg shadow-violet-500/15">
                  {item.step}
                </span>
                <div>
                  <h4 className="text-white font-bold text-sm">{item.title}</h4>
                  <p className="text-xs text-zinc-500 font-light leading-relaxed mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      id: "ai-builder-guide",
      title: "AI Server Builder Guides",
      content: (
        <div className="space-y-6">
          <p className="text-zinc-400 text-sm font-light leading-relaxed font-sans">
            The AI Server Structure Builder reads a theme description and automatically constructs roles, categories, and channels.
          </p>
          <div className="bg-violet-500/[0.05] border border-violet-500/20 p-5 rounded-xl space-y-2">
            <h5 className="text-violet-400 font-bold text-xs uppercase tracking-wide flex items-center space-x-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" /></svg>
              <span>Pro Tip: Rate Limits</span>
            </h5>
            <p className="text-zinc-400 text-xs font-light leading-relaxed font-sans">
              Discord API enforces strict limits on creating channels/roles. Nexus spaces creation actions with 1-second delay padding to prevent rate-limit blocks. Avoid editing channels manually while builder runs.
            </p>
          </div>
          <div className="space-y-3 text-sm text-zinc-400 font-light font-sans">
            <h4 className="text-white font-bold text-sm">How to Rollback AI Designs:</h4>
            <p className="text-xs">Every applied structure logs its created channel, category, and role IDs into the database.</p>
            <p className="text-xs">If you dislike the result, click the <strong className="text-white">Undo / Rollback</strong> button in the Discord notification embed or visit the AI Builder History tab on the dashboard to trigger an instant rollback. The bot will clean up in reverse order (channels &gt; categories &gt; roles) to ensure a safe restore.</p>
          </div>
        </div>
      )
    },
    {
      id: "welcome-system",
      title: "Welcomer variables configuration",
      content: (
        <div className="space-y-6">
          <p className="text-zinc-400 text-sm font-light leading-relaxed font-sans">
            Greetings support text variables to dynamically display user profiles and guild statistics.
          </p>
          <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] text-zinc-500 font-semibold text-[11px] uppercase tracking-wider bg-white/[0.02]">
                  <th className="py-3 px-4">Variable</th>
                  <th className="py-3 px-4">Output result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] text-zinc-300">
                <tr className="hover:bg-white/[0.02] transition">
                  <td className="py-3 px-4 font-mono text-violet-400">{"{user}"}</td>
                  <td className="py-3 px-4">Mentions the joining member (e.g. @User)</td>
                </tr>
                <tr className="hover:bg-white/[0.02] transition">
                  <td className="py-3 px-4 font-mono text-violet-400">{"{server}"}</td>
                  <td className="py-3 px-4">Prints the name of the server (e.g. Nova Script)</td>
                </tr>
                <tr className="hover:bg-white/[0.02] transition">
                  <td className="py-3 px-4 font-mono text-violet-400">{"{membercount}"}</td>
                  <td className="py-3 px-4">Prints the current member count of the guild (e.g. 150)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )
    }
  ];

  const faqs = [
    { q: "Is Nexus free to use?", a: "Yes! The standard tier of Nexus bot is 100% free and includes core modules like basic welcome messages, support tickets (up to 3 active), XP tracking, and mock music controller panels." },
    { q: "How do I solve the '403 Forbidden' permission error?", a: "This happens when the Nexus bot's integration role is lower in the hierarchy than the roles it is trying to create or manage. Go to Server Settings > Roles and drag 'Nexus' to the very top, and verify it has 'Administrator' permission." },
    { q: "Can I host the bot myself?", a: "Yes! The bot is hosting-ready and dockerized. You can fetch the source code, set up a .env file with your Discord client keys, and deploy using 'docker-compose up'." }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-20">
      {/* Title */}
      <section className="text-center space-y-5 pt-8">
        <span className="text-[11px] font-semibold text-violet-400 uppercase tracking-[0.2em] bg-violet-500/[0.06] border border-violet-500/[0.12] px-4 py-1.5 rounded-full badge-shine">
          Documentation
        </span>
        <h1 className="text-4xl md:text-6xl font-black font-outfit text-white leading-tight tracking-tight">
          Help &<br />
          <span className="text-gradient-hero">Documentation</span>
        </h1>
        <p className="text-zinc-400 text-sm max-w-xl mx-auto font-light leading-relaxed">
          Setup guides, parameter tables, and frequently asked troubleshooting questions.
        </p>
      </section>

      {/* Docs layout */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
        {/* Sidebar Nav */}
        <aside className="spotlight-card p-4 space-y-1 rounded-xl sticky top-20">
          <div className="relative z-10">
            {sections.map((sec) => (
              <button
                key={sec.id}
                onClick={() => setActiveSection(sec.id)}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  activeSection === sec.id
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/10"
                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                {sec.title}
              </button>
            ))}
          </div>
        </aside>

        {/* Content Panel */}
        <article className="md:col-span-3 spotlight-card p-8 space-y-6 min-h-60 rounded-xl">
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-white font-outfit border-b border-white/[0.06] pb-4">
              {sections.find((s) => s.id === activeSection)?.title}
            </h3>
            <div className="space-y-4 mt-6">
              {sections.find((s) => s.id === activeSection)?.content}
            </div>
          </div>
        </article>
      </section>

      {/* FAQ Accordion Section */}
      <section className="max-w-4xl mx-auto space-y-10">
        <div className="section-divider" />
        <h3 className="text-2xl font-bold text-white font-outfit text-center tracking-tight pt-4">Frequently Asked Questions</h3>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className={`border rounded-xl overflow-hidden transition-all duration-300 cursor-pointer select-none ${
                faqOpen[i]
                  ? "border-violet-500/20 bg-violet-500/[0.03]"
                  : "border-white/[0.06] bg-white/[0.01] hover:border-white/[0.1]"
              }`}
              onClick={() => toggleFaq(i)}
            >
              <div className="px-6 py-5 flex items-center justify-between">
                <span className="text-white font-semibold text-sm font-outfit">{faq.q}</span>
                <svg
                  className={`w-4 h-4 text-zinc-500 transition-transform duration-300 shrink-0 ml-4 ${faqOpen[i] ? "rotate-180 text-violet-400" : ""}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
              {faqOpen[i] && (
                <div className="border-t border-white/[0.06]">
                  <p className="px-6 py-5 text-zinc-400 text-sm leading-relaxed font-light font-sans">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
