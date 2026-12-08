"use client";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-rose-500/30 bg-rose-950/50 p-8 text-center">
      <h2 className="text-lg font-bold text-rose-200">Admin Console Error</h2>
      <p className="mt-1 text-sm text-rose-300">
        {error.message || "Failed to load admin data."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
      >
        Retry
      </button>
    </div>
  );
}
