import { PublicServersSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function ServersLoading() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-20 space-y-12">
      <div className="flex flex-col items-center space-y-4">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-4 w-96 max-w-full rounded" />
      </div>
      <PublicServersSkeleton />
    </div>
  );
}
