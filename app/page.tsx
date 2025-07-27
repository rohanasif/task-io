import { Suspense } from "react";
import Board from "@/components/board";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700">
      <header className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-white">TASK.IO</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Suspense fallback={<BoardSkeleton />}>
          <Board />
        </Suspense>
      </main>
    </div>
  );
}

function BoardSkeleton() {
  return (
    <div className="flex gap-6 overflow-x-auto pb-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex-shrink-0 w-80">
          <Skeleton className="h-8 w-32 mb-4" />
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
