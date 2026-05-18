/**
 * Reusable skeleton loading components for WonderTales.
 * Replaces all plain "Loading..." text with animated placeholders.
 */

export function SkeletonCard() {
  return (
    <div className="bg-white p-8 rounded-[40px] border-4 border-gray-100 animate-pulse">
      <div className="w-12 h-12 bg-gray-200 rounded-2xl mb-6"></div>
      <div className="h-8 bg-gray-200 rounded-xl w-3/4 mb-3"></div>
      <div className="h-5 bg-gray-100 rounded-lg w-full mb-2"></div>
      <div className="h-5 bg-gray-100 rounded-lg w-2/3"></div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center gap-4 animate-pulse">
      <div className="w-12 h-12 bg-gray-200 rounded-full flex-shrink-0"></div>
      <div className="flex-1">
        <div className="h-5 bg-gray-200 rounded-lg w-1/2 mb-2"></div>
        <div className="h-4 bg-gray-100 rounded-lg w-3/4"></div>
      </div>
    </div>
  );
}

export function SkeletonPage({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="min-h-screen bg-[#FFFDD0] flex flex-col items-center justify-center">
      <div className="w-16 h-16 bg-gray-200 rounded-full animate-pulse mb-4"></div>
      <p className="text-xl font-bold text-[#A0A0A0] animate-pulse">{message}</p>
    </div>
  );
}

/**
 * Module hub tile skeleton — matches the bold gradient cards used by
 * learn-pillar hubs (Reading, Islamic, Pakistan, Science, etc.). Fills
 * the same physical footprint as a real tile so layout doesn't shift
 * when the fetch resolves.
 */
export function SkeletonHubTile() {
  return (
    <div
      className="relative rounded-3xl overflow-hidden min-h-[200px] shadow-lg animate-pulse"
      style={{ background: "linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%)" }}
      aria-hidden
    >
      <div className="p-5 sm:p-7 flex flex-col h-full">
        <div className="flex items-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-white/40" />
          <div className="h-5 w-20 rounded-full bg-white/40" />
        </div>
        <div className="mt-4 h-7 rounded-lg bg-white/40 w-3/4" />
        <div className="mt-2 h-5 rounded-lg bg-white/30 w-5/6" />
        <div className="mt-auto pt-5">
          <div className="h-9 w-24 rounded-full bg-white/60" />
        </div>
      </div>
    </div>
  );
}

/**
 * Tiny placeholder dots used while a module's mastery state is being
 * fetched — keeps the dot strip from flashing "all unmastered" before
 * the real data arrives.
 */
export function SkeletonProgressDots({ count = 10 }: { count?: number }) {
  return (
    <div className="flex justify-center items-center gap-1 flex-wrap" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full bg-gray-200 animate-pulse"
        />
      ))}
    </div>
  );
}
