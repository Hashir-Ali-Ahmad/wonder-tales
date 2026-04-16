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
    <div className="min-h-screen bg-[#FDF9F0] flex flex-col items-center justify-center">
      <div className="w-16 h-16 bg-gray-200 rounded-full animate-pulse mb-4"></div>
      <p className="text-xl font-bold text-[#A0A0A0] animate-pulse">{message}</p>
    </div>
  );
}
