"use client";

export default function AccountError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
      <h2 className="text-lg font-bold text-rose-900">
        Something went wrong in your account view
      </h2>
      <p className="mt-1 text-sm text-rose-700">
        {error.message || "Unable to load account details right now."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-4 rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800"
      >
        Retry
      </button>
    </div>
  );
}
