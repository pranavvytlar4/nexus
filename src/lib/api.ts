export function getApiBase(): string {
  const configured = (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/+$/, "");
  if (configured) {
    // Avoid HTTPS Mixed Content failures if an http:// URL was configured for NEXT_PUBLIC_API_URL
    if (
      typeof window !== "undefined" &&
      window.location.protocol === "https:" &&
      configured.startsWith("http://")
    ) {
      return "/proxy-api";
    }
    return configured;
  }

  // On deployed/non-local origins, route through Next.js same-origin server proxy
  if (
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    return "/proxy-api";
  }

  return "http://localhost:8000";
}
