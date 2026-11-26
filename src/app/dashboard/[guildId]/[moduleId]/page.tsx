"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ModulePageSkeleton } from "@/components/ui/skeleton";

const LEGACY_REDIRECTS: Record<string, string> = {
  music: "music",
  roles: "auto-role",
  forms: "forms",
  events: "giveaways",
  games: "games",
  logging: "logging",
  security: "verification",
  automod: "ai-moderation",
  youtube: "youtube-notify",
  instagram: "insta-notify",
};

export default function ModuleAliasRedirect() {
  const { guildId, moduleId } = useParams<{ guildId: string; moduleId: string }>();
  const router = useRouter();

  useEffect(() => {
    const target = LEGACY_REDIRECTS[moduleId];
    if (target && target !== moduleId) {
      router.replace(`/dashboard/${guildId}/${target}`);
    } else {
      router.replace(`/dashboard/${guildId}`);
    }
  }, [guildId, moduleId, router]);

  return <ModulePageSkeleton />;
}
