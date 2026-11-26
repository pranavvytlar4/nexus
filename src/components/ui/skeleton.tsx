import React from "react";

export function Skeleton({
  className = "",
  ariaLabel = "Loading content",
}: {
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <div
      role="status"
      aria-label={ariaLabel}
      className={`skeleton-shimmer rounded-lg border border-white/[0.04] ${className}`}
    />
  );
}

/**
 * Matches the standard 12-column Welcome / Tickets / Module Settings dashboard UI.
 */
export function ModulePageSkeleton({
  cardCount = 3,
}: {
  cardCount?: number;
}) {
  return (
    <div className="space-y-6 animate-in fade-in duration-300" aria-busy="true" aria-label="Loading module settings">
      {/* Header + Top Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Skeleton className="h-3.5 w-16 rounded-md" />
            <Skeleton className="h-3.5 w-2 rounded-md" />
            <Skeleton className="h-3.5 w-28 rounded-md" />
          </div>
          <Skeleton className="h-8 w-64 rounded-xl" />
          <Skeleton className="h-4 w-96 max-w-full rounded-md" />
        </div>
        <div className="flex items-center flex-wrap gap-3">
          <Skeleton className="h-10 w-36 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {Array.from({ length: cardCount }).map((_, idx) => (
            <div
              key={idx}
              className="bg-[#1a1d24] rounded-xl border border-white/5 p-6 shadow-xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="flex items-center space-x-3">
                  <Skeleton className="h-7 w-7 rounded-lg" />
                  <Skeleton className="h-5 w-44 rounded-md" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-28 rounded" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-32 rounded" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#11131a]/60 border border-white/5 flex items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-40 rounded" />
                  <Skeleton className="h-3 w-64 max-w-full rounded" />
                </div>
                <Skeleton className="h-6 w-11 rounded-full shrink-0" />
              </div>

              {idx === 0 && (
                <div className="space-y-2">
                  <Skeleton className="h-3 w-24 rounded" />
                  <Skeleton className="h-24 w-full rounded-xl" />
                </div>
              )}
            </div>
          ))}

          {/* Bottom Save Bar */}
          <div className="bg-[#1a1d24] rounded-xl border border-white/5 p-4 flex items-center justify-between">
            <Skeleton className="h-4 w-48 rounded" />
            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>
        </div>

        {/* Sticky Discord Live Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-6">
          <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <Skeleton className="h-4 w-32 rounded" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <div className="bg-[#313338] p-5 space-y-4">
              <div className="flex items-center space-x-2 border-b border-white/10 pb-2.5">
                <Skeleton className="h-4 w-4 rounded" />
                <Skeleton className="h-4 w-28 rounded" />
              </div>
              <div className="flex items-start space-x-3">
                <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-4 w-20 rounded" />
                    <Skeleton className="h-4 w-10 rounded" />
                    <Skeleton className="h-3 w-16 rounded" />
                  </div>
                  <Skeleton className="h-4 w-4/5 rounded" />
                  <div className="rounded-lg bg-[#2b2d31] border-l-4 border-violet-500/50 p-4 space-y-3">
                    <Skeleton className="h-5 w-48 rounded" />
                    <Skeleton className="h-3.5 w-full rounded" />
                    <Skeleton className="h-3.5 w-11/12 rounded" />
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1.5">
                        <Skeleton className="h-3 w-16 rounded" />
                        <Skeleton className="h-4 w-24 rounded" />
                      </div>
                      <div className="space-y-1.5">
                        <Skeleton className="h-3 w-20 rounded" />
                        <Skeleton className="h-4 w-20 rounded" />
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Skeleton className="h-8 w-28 rounded-md" />
                    <Skeleton className="h-8 w-24 rounded-md" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Guild Overview dashboard skeleton (`dashboard/[guildId]/page.tsx`).
 */
export function GuildOverviewSkeleton() {
  return (
    <div className="space-y-10" aria-busy="true" aria-label="Loading server overview">
      <div className="glass-panel p-8 space-y-3">
        <Skeleton className="h-8 w-80 max-w-full rounded-xl" />
        <Skeleton className="h-4 w-full max-w-xl rounded" />
        <Skeleton className="h-4 w-2/3 max-w-md rounded" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-11 w-11 rounded-xl" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-8 w-24 rounded-lg" />
              <Skeleton className="h-3.5 w-32 rounded" />
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel p-6 space-y-4">
        <Skeleton className="h-6 w-52 rounded-lg" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-12 rounded-lg" />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="glass-panel p-5 space-y-3">
            <div className="flex items-center space-x-3">
              <Skeleton className="h-9 w-9 rounded-lg" />
              <Skeleton className="h-5 w-28 rounded" />
            </div>
            <Skeleton className="h-3.5 w-full rounded" />
            <Skeleton className="h-3.5 w-4/5 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Manageable Discord server picker skeleton (`dashboard/page.tsx` and `/dashboard/loading.tsx`).
 */
export function ServerSelectorSkeleton() {
  return (
    <div className="min-h-screen flex flex-col max-w-7xl mx-auto px-6 py-8 bg-transparent" aria-busy="true" aria-label="Loading manageable servers">
      <header className="flex items-center justify-between mb-16 border-b border-white/[0.06] pb-5">
        <div className="flex items-center space-x-3">
          <Skeleton className="w-9 h-9 rounded-xl" />
          <Skeleton className="h-6 w-24 rounded-lg" />
          <Skeleton className="h-5 w-20 rounded-lg" />
        </div>
        <div className="flex items-center space-x-3">
          <Skeleton className="h-9 w-32 rounded-xl" />
          <Skeleton className="h-9 w-9 rounded-xl" />
        </div>
      </header>

      <div className="flex-grow flex flex-col justify-center py-6">
        <div className="flex flex-col items-center space-y-4 mb-12">
          <Skeleton className="h-7 w-44 rounded-full" />
          <Skeleton className="h-12 w-72 rounded-xl" />
          <Skeleton className="h-4 w-96 max-w-full rounded" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-5xl mx-auto w-full">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="glass-panel border border-white/[0.08] bg-[#0a0820]/60 p-6 rounded-2xl flex flex-col items-center text-center space-y-4"
            >
              <Skeleton className="w-16 h-16 rounded-2xl" />
              <div className="space-y-2 w-full flex flex-col items-center">
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
              </div>
              <Skeleton className="h-9 w-full rounded-xl mt-2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Public servers grid skeleton (`(marketing)/servers/page.tsx`).
 */
export function PublicServersSkeleton() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-6" aria-busy="true" aria-label="Loading public servers">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="spotlight-card p-6 space-y-5">
          <div className="flex items-start space-x-4">
            <Skeleton className="w-14 h-14 rounded-2xl shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-5 w-40 rounded" />
                <Skeleton className="h-5 w-24 rounded-lg" />
              </div>
              <Skeleton className="h-3.5 w-full rounded" />
              <Skeleton className="h-3.5 w-5/6 rounded" />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-white/[0.05]">
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-9 w-28 rounded-xl" />
          </div>
        </div>
      ))}
    </section>
  );
}

/**
 * Commands directory skeleton (`(marketing)/commands/page.tsx`).
 */
export function CommandsListSkeleton() {
  return (
    <section className="space-y-12 max-w-4xl mx-auto" aria-busy="true" aria-label="Loading commands">
      {Array.from({ length: 3 }).map((_, grpIdx) => (
        <div key={grpIdx} className="space-y-4">
          <div className="flex items-center space-x-3">
            <Skeleton className="w-1 h-6 rounded-full" />
            <Skeleton className="h-5 w-36 rounded" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((__, cmdIdx) => (
              <div key={cmdIdx} className="spotlight-card p-6 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <Skeleton className="h-6 w-32 rounded-lg" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-8 w-56 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

/**
 * Permissions matrix & audit feed skeleton.
 */
export function PermissionsMatrixSkeleton() {
  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12" aria-busy="true" aria-label="Loading permissions matrix">
      <div className="space-y-2">
        <Skeleton className="h-8 w-80 max-w-full rounded-xl" />
        <Skeleton className="h-4 w-96 max-w-full rounded" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-6 space-y-4">
          <Skeleton className="h-6 w-48 rounded" />
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <Skeleton className="w-3.5 h-3.5 rounded-full" />
                <Skeleton className="h-4 w-36 rounded" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-7 w-16 rounded-lg" />
                <Skeleton className="h-7 w-16 rounded-lg" />
                <Skeleton className="h-7 w-16 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
        <div className="glass-panel p-6 space-y-4">
          <Skeleton className="h-6 w-40 rounded" />
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
              <Skeleton className="h-3.5 w-32 rounded" />
              <Skeleton className="h-3 w-full rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Announcements tab + composer skeleton.
 */
export function AnnouncementsSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading announcements">
      <div className="flex space-x-4 border-b border-gray-800 pb-3">
        <Skeleton className="h-9 w-40 rounded-lg" />
        <Skeleton className="h-9 w-36 rounded-lg" />
        <Skeleton className="h-9 w-36 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-panel p-6 space-y-5">
          <Skeleton className="h-6 w-52 rounded" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
          <Skeleton className="h-10 w-44 rounded-xl" />
        </div>
        <div className="lg:col-span-5 glass-panel p-6 space-y-4">
          <Skeleton className="h-5 w-36 rounded" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Logging dashboard skeleton (`dashboard/[guildId]/logging/page.tsx`).
 */
export function LoggingPageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading server logs">
      <div className="p-6 glass-panel rounded-2xl border border-white/5 flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-24 rounded" />
          <Skeleton className="h-7 w-44 rounded-lg" />
          <Skeleton className="h-3.5 w-72 rounded" />
        </div>
        <Skeleton className="h-7 w-14 rounded-full" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 glass-panel p-6 space-y-4">
          <Skeleton className="h-5 w-48 rounded" />
          <div className="flex flex-wrap gap-3">
            <Skeleton className="h-9 w-44 rounded-lg" />
            <Skeleton className="h-9 w-44 rounded-lg" />
            <Skeleton className="h-9 w-36 rounded-lg" />
          </div>
        </div>
        <div className="glass-panel p-6 space-y-3">
          <Skeleton className="h-5 w-32 rounded" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </div>
      {Array.from({ length: 3 }).map((_, idx) => (
        <div key={idx} className="glass-panel p-6 space-y-4">
          <Skeleton className="h-5 w-40 rounded" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Inline live Discord chat log skeleton for Tickets transcript drawer.
 */
export function TicketsTranscriptSkeleton() {
  return (
    <div className="space-y-4 py-2" aria-busy="true" aria-label="Fetching transcript logs">
      {Array.from({ length: 5 }).map((_, idx) => (
        <div key={idx} className="flex items-start space-x-3">
          <Skeleton className="w-8 h-8 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center space-x-2">
              <Skeleton className="h-3.5 w-24 rounded" />
              <Skeleton className="h-2.5 w-12 rounded" />
            </div>
            <Skeleton className={`h-3.5 rounded ${idx % 2 === 0 ? "w-5/6" : "w-2/3"}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Inline card / history list skeleton for async widgets (Reaction panels, AI Builder, Dashboard logs).
 */
export function InlineListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading items">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="p-3.5 rounded-xl bg-[#14161d] border border-white/5 flex items-center justify-between gap-4"
        >
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-44 rounded" />
            <Skeleton className="h-3 w-64 max-w-full rounded" />
          </div>
          <Skeleton className="h-8 w-20 rounded-lg shrink-0" />
        </div>
      ))}
    </div>
  );
}

/**
 * Top-level App Router suspense fallback (`app/loading.tsx`).
 */
export function AppPageSkeleton() {
  return (
    <div className="min-h-screen max-w-7xl mx-auto px-6 py-10 space-y-12" aria-busy="true" aria-label="Loading Nexus">
      <div className="flex items-center justify-between border-b border-white/[0.06] pb-5">
        <div className="flex items-center space-x-3">
          <Skeleton className="w-9 h-9 rounded-xl" />
          <Skeleton className="h-6 w-28 rounded-lg" />
        </div>
        <div className="flex items-center space-x-3">
          <Skeleton className="h-9 w-24 rounded-xl" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>

      <div className="space-y-4 max-w-2xl mx-auto flex flex-col items-center text-center pt-6">
        <Skeleton className="h-7 w-48 rounded-full" />
        <Skeleton className="h-14 w-full max-w-lg rounded-2xl" />
        <Skeleton className="h-5 w-4/5 rounded-lg" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="glass-panel p-6 space-y-4">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="h-5 w-40 rounded" />
            <Skeleton className="h-3.5 w-full rounded" />
            <Skeleton className="h-3.5 w-3/4 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
